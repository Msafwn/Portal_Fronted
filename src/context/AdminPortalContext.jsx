import { createContext, useContext, useState, useMemo, useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCurrentUser, logOut } from '../store/slices/authSlice';
import { useLogoutUserMutation } from '../store/api/authApiSlice';
import toast from 'react-hot-toast';
import { exportFypAuditAndSecurityPdf } from '../utils/pdfExport';
import { exportAuditLogsToCsv, exportLoginHistoryToCsv } from '../utils/excelExport';
import { axiosPrivate, isRequestCancelled } from '../services/apiClient';

const AdminPortalContext = createContext(null);
const reportLoadError = (error, fallback) => {
  if (!isRequestCancelled(error)) {
    toast.error(error.response?.data?.message || error.message || fallback);
  }
};

const EMPTY_KPIS = {
  totalCandidates: 0,
  studentsCount: 0,
  graduatesCount: 0,
  professionalsCount: 0,
  totalEmployers: 0,
  verifiedEmployersCount: 0,
  pendingEmployersCount: 0,
  totalJobs: 0,
  activeJobsCount: 0,
  flaggedJobsCount: 0,
  closedJobsCount: 0,
  totalScoredApplications: 0,
  avgMatchScore: 0,
  systemUptime: '—',
  apiLatencyMs: 0,
};
const EMPTY_CHARTS = {
  registrationTrends: { categories: [], candidates: [], employers: [] },
  disciplineBreakdown: { labels: [], series: [] },
};
const ALGORITHM_PRESETS = [];

export const AdminPortalProvider = ({ children, initialUser }) => {
  const reduxUser = useSelector(selectCurrentUser);
  const currentUser = initialUser || reduxUser;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logoutUser] = useLogoutUserMutation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const getAdminProfileFromUser = (u) => {
    const name = u?.name || '';
    const words = name.trim().split(/\s+/);
    const initials = words.length > 1
      ? (words[0][0] + words[1][0]).toUpperCase()
      : name.slice(0, 2).toUpperCase();

    return {
      name,
      email: u?.email || '',
      role: u?.role === 'super_admin' || u?.role === 'admin'
        ? 'Super Administrator & Lead Auditor'
        : 'Sub-administrator',
      roleKey: u?.role,
      roleLabel: u?.role === 'super_admin' || u?.role === 'admin' ? 'Super Admin' : 'Sub-admin',
      avatar: u?.avatar || '',
      initials,
      accessLevel: u?.role === 'super_admin' || u?.role === 'admin'
        ? 'Tier-1 Root Access'
        : 'Administrative Access',
      department: u?.department || '',
    };
  };

  // Admin Profile
  const [adminProfile, setAdminProfile] = useState(() => getAdminProfileFromUser(currentUser));

  // Sync state whenever real authenticated user updates
  useEffect(() => {
    if (currentUser) {
      setAdminProfile(getAdminProfileFromUser(currentUser));
    }
  }, [currentUser]);

  // Master KPIs
  const [kpis, setKpis] = useState(EMPTY_KPIS);

  // Charts
  const [chartsData, setChartsData] = useState(EMPTY_CHARTS);
  const [candidates, setCandidates] = useState([]);
  const [employers, setEmployers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [aiSettings, setAiSettings] = useState({});
  const [skillsTaxonomy, setSkillsTaxonomy] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [loginHistory, setLoginHistory] = useState([]);
  const [securityAlerts, setSecurityAlerts] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const refreshDashboard = useCallback(async () => {
    try {
      const response = await axiosPrivate.get('/users/admin/dashboard');
      const data = response.data?.data;
      if (!data?.kpis || !data?.chartsData) {
        throw new Error('Admin dashboard response is incomplete.');
      }
      setKpis({ ...EMPTY_KPIS, ...data.kpis });
      setChartsData({ ...EMPTY_CHARTS, ...data.chartsData });
      return true;
    } catch (error) {
      reportLoadError(error, 'Could not load admin dashboard.');
      return false;
    }
  }, []);

  const refreshCandidates = useCallback(async () => {
    try {
      const response = await axiosPrivate.get('/users/admin/all');
      const data = response.data?.data;
      if (!Array.isArray(data?.candidates)) {
        throw new Error('Admin candidate response is invalid.');
      }
      setCandidates(data.candidates);
      if (data.kpis) setKpis((previous) => ({ ...previous, ...data.kpis }));
      return true;
    } catch (error) {
      reportLoadError(error, 'Could not load candidate records.');
      return false;
    }
  }, []);

  const refreshEmployers = useCallback(async () => {
    try {
      const response = await axiosPrivate.get('/users/admin/employers');
      const data = response.data?.data;
      if (!Array.isArray(data?.employers)) {
        throw new Error('Admin employer response is invalid.');
      }
      setEmployers(data.employers);
      return true;
    } catch (error) {
      reportLoadError(error, 'Could not load employer records.');
      return false;
    }
  }, []);

  const refreshJobs = useCallback(async () => {
    try {
      const response = await axiosPrivate.get('/jobs/admin/all');
      const data = response.data?.data;
      if (!Array.isArray(data?.jobs)) {
        throw new Error('Admin job response is invalid.');
      }
      setJobs(data.jobs);
      return true;
    } catch (error) {
      reportLoadError(error, 'Could not load job records.');
      return false;
    }
  }, []);

  const refreshAiSettings = useCallback(async () => {
    toast.error('AI settings are not available from the current backend.');
    return false;
  }, []);

  const refreshLogs = useCallback(async () => {
    try {
      const response = await axiosPrivate.get('/users/admin/logs');
      const data = response.data?.data;
      if (
        !Array.isArray(data?.auditLog) ||
        !Array.isArray(data?.loginHistory) ||
        !Array.isArray(data?.securityAlerts)
      ) {
        throw new Error('Admin security log response is invalid.');
      }
      setAuditLog(data.auditLog);
      setLoginHistory(data.loginHistory);
      setSecurityAlerts(data.securityAlerts);
      return true;
    } catch (error) {
      reportLoadError(error, 'Could not load security logs.');
      return false;
    }
  }, []);

  const refreshSkills = useCallback(async () => {
    try {
      const response = await axiosPrivate.get('/users/admin/skills');
      if (!Array.isArray(response.data?.data)) {
        throw new Error('Admin skills response is invalid.');
      }
      setSkillsTaxonomy(response.data.data);
      return true;
    } catch (error) {
      reportLoadError(error, 'Could not load skills taxonomy.');
      return false;
    }
  }, []);

  useEffect(() => {
    if (
      !currentUser?._id ||
      !['admin', 'super_admin'].includes(currentUser.role)
    ) {
      return;
    }

    refreshDashboard();
    refreshCandidates();
    refreshEmployers();
    refreshJobs();
    refreshLogs();
    refreshSkills();
    axiosPrivate.get('/notifications')
      .then((response) => {
        const records = response.data?.data?.notifications;
        setNotifications(Array.isArray(records) ? records.map((notification) => ({
          ...notification,
          id: notification._id,
          unread: !notification.read,
          time: notification.createdAt
            ? new Date(notification.createdAt).toLocaleString()
            : '',
        })) : []);
      })
      .catch((error) => {
        reportLoadError(error, 'Could not load admin notifications.');
      });
  }, [
    currentUser?._id,
    currentUser?.role,
    refreshDashboard,
    refreshCandidates,
    refreshEmployers,
    refreshJobs,
    refreshLogs,
    refreshSkills,
  ]);

  // Action: Resolve / Mitigate Security Alert
  const resolveSecurityAlert = async (alertId, resolutionNote = 'Mitigation applied by Super Admin') => {
    const target = securityAlerts.find(
      (alert) => alert.id === alertId || alert._id === alertId
    );
    if (!target) return;

    setSecurityAlerts((prev) =>
      prev.map((alert) => {
        if (alert.id === alertId || alert._id === alertId) {
          return {
            ...alert,
            status: 'Mitigated / Resolved',
            resolvedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            resolutionNote,
          };
        }
        return alert;
      })
    );

    try {
      await axiosPrivate.put(`/users/admin/security-alerts/${alertId}/resolve`, { resolutionNote });
      refreshLogs();
      toast.success(`Security threat "${target.title}" marked as mitigated! ✓`);
    } catch (error) {
      setSecurityAlerts((prev) =>
        prev.map((alert) =>
          alert.id === alertId || alert._id === alertId ? target : alert
        )
      );
      toast.error(error.response?.data?.message || 'Could not resolve security alert.');
    }
  };

  // Action: Block Malicious IP Address
  const blockIpAddress = async (ipAddress) => {
    const previousAlerts = securityAlerts;
    setSecurityAlerts((prev) =>
      prev.map((alert) => (alert.ipAddress === ipAddress ? { ...alert, status: 'Blocked' } : alert))
    );

    try {
      await axiosPrivate.post('/users/admin/security/block-ip', { ipAddress });
      refreshLogs();
      toast.success(`IP ${ipAddress} blocked successfully.`);
    } catch (error) {
      setSecurityAlerts(previousAlerts);
      toast.error(error.response?.data?.message || `Could not block IP ${ipAddress}.`);
    }
  };

  // Action: Trigger FYP Presentation Audit PDF
  const triggerExportFypPdf = () => {
    try {
      exportFypAuditAndSecurityPdf(auditLog, loginHistory, securityAlerts, adminProfile);
      toast.success('FYP Defense Audit PDF Report generated successfully! 📑');
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate PDF. Check browser popup settings.');
    }
  };

  // Action: Trigger Excel / CSV Audit Export
  const triggerExportAuditCsv = () => {
    try {
      exportAuditLogsToCsv(auditLog);
      toast.success('Audit Trail exported to CSV / Excel spreadsheet! 📊');
    } catch (err) {
      console.error(err);
      toast.error('Failed to export CSV.');
    }
  };

  // Action: Trigger Login History CSV Export
  const triggerExportLoginCsv = () => {
    try {
      exportLoginHistoryToCsv(loginHistory);
      toast.success('Login History exported to CSV / Excel spreadsheet! 📊');
    } catch (err) {
      console.error(err);
      toast.error('Failed to export CSV.');
    }
  };

  // Action: Toggle Candidate Status (Active <-> Banned)
  const toggleCandidateStatus = async (id) => {
    const target = candidates.find((c) => c.id === id);
    if (!target) return;

    const newStatus = target.status === 'banned' ? 'active' : 'banned';
    const banReason = newStatus === 'banned' ? 'Administrative restriction imposed.' : '';

    // Optimistic state update
    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: newStatus, banReason } : c))
    );

    try {
      await axiosPrivate.put(`/users/admin/${id}/status`, {
        status: newStatus,
        banReason,
      });

      refreshLogs();

      if (newStatus === 'active') {
        toast.success(`Candidate ${target.name} has been activated! ✓`);
      } else {
        toast.error(`Candidate ${target.name} has been restricted/banned! ⛔`);
      }
    } catch (err) {
      // Revert optimistic update
      setCandidates((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: target.status, banReason: target.banReason } : c))
      );
      toast.error(err.response?.data?.message || 'Failed to update candidate status');
    }
  };

  // Action: Ban Candidate with specific reason
  const banCandidate = async (id, reason) => {
    const target = candidates.find((c) => c.id === id);
    if (!target) return;

    const banReason = reason || 'Violation of portal usage standards.';

    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'banned', banReason } : c))
    );

    try {
      await axiosPrivate.put(`/users/admin/${id}/status`, {
        status: 'banned',
        banReason,
      });

      refreshLogs();
      toast.error(`Candidate ${target.name} suspended: ${banReason}`);
    } catch (err) {
      setCandidates((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: target.status, banReason: target.banReason } : c))
      );
      toast.error(err.response?.data?.message || 'Failed to suspend candidate');
    }
  };

  // Action: Activate Candidate
  const activateCandidate = async (id) => {
    const target = candidates.find((c) => c.id === id);
    if (!target) return;

    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'active', banReason: undefined } : c))
    );

    try {
      await axiosPrivate.put(`/users/admin/${id}/status`, {
        status: 'active',
        banReason: '',
      });

      refreshLogs();
      toast.success(`Candidate ${target.name} activated and approved! ✓`);
    } catch (err) {
      setCandidates((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: target.status, banReason: target.banReason } : c))
      );
      toast.error(err.response?.data?.message || 'Failed to activate candidate');
    }
  };

  // Action: Delete candidate permanently
  const deleteCandidate = async (id) => {
    const target = candidates.find((c) => c.id === id);
    const targetName = target ? target.name : 'Candidate';

    setCandidates((prev) => prev.filter((c) => c.id !== id));

    try {
      await axiosPrivate.delete(`/users/admin/${id}`);

      refreshLogs();
      toast.success(`Candidate ${targetName} deleted from platform roster.`);
    } catch (err) {
      if (target) {
        setCandidates((prev) => [target, ...prev]);
      }
      toast.error(err.response?.data?.message || 'Failed to delete candidate record');
    }
  };

  // Action: Bulk Activate
  const bulkActivate = async (ids) => {
    if (!ids || ids.length === 0) return;

    const previousCandidates = [...candidates];
    setCandidates((prev) =>
      prev.map((c) => (ids.includes(c.id) ? { ...c, status: 'active', banReason: undefined } : c))
    );

    try {
      await axiosPrivate.post('/users/admin/bulk-status', {
        ids,
        status: 'active',
        banReason: '',
      });
      toast.success(`${ids.length} candidates activated successfully! ✓`);
    } catch (err) {
      setCandidates(previousCandidates);
      toast.error(err.response?.data?.message || 'Bulk activation failed');
    }
  };

  // Action: Bulk Ban
  const bulkBan = async (ids) => {
    if (!ids || ids.length === 0) return;

    const previousCandidates = [...candidates];
    setCandidates((prev) =>
      prev.map((c) => (ids.includes(c.id) ? { ...c, status: 'banned', banReason: 'Batch security review.' } : c))
    );

    try {
      await axiosPrivate.post('/users/admin/bulk-status', {
        ids,
        status: 'banned',
        banReason: 'Batch security review.',
      });
      toast.error(`${ids.length} candidates restricted/suspended! ⛔`);
    } catch (err) {
      setCandidates(previousCandidates);
      toast.error(err.response?.data?.message || 'Bulk suspension failed');
    }
  };

  // Action: AI Candidate Re-Evaluation
  const evaluateCandidateAi = async (id) => {
    try {
      const res = await axiosPrivate.post(`/users/admin/${id}/ai-evaluate`);
      const data = res.data?.data;
      const matchScore = data?.aiData?.atsAnalysis?.overallScore;
      if (typeof matchScore === 'number') {
        setCandidates((prev) =>
          prev.map((candidate) =>
            candidate.id === id ? { ...candidate, matchScore } : candidate
          )
        );
        toast.success('Job-specific candidate evaluation completed.');
      } else {
        toast.error(
          res.data?.message ||
            'No job-specific ATS score is available without a target job.'
        );
      }
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI evaluation failed');
      throw err;
    }
  };

  // Action: Verify Employer & Corporate Credentials
  const verifyEmployer = async (id) => {
    const target = employers.find((e) => e.id === id);
    if (!target) return;

    setEmployers((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              verificationStatus: 'verified',
              verifiedDate: 'Just now',
              rejectionReason: undefined,
            }
          : e
      )
    );

    // Update KPI counter
    setKpis((prev) => ({
      ...prev,
      verifiedEmployersCount: prev.verifiedEmployersCount + 1,
      pendingEmployersCount: Math.max(0, prev.pendingEmployersCount - 1),
    }));

    try {
      await axiosPrivate.put(`/users/admin/employers/${id}/verification`, {
        verificationStatus: 'verified',
      });

      refreshLogs();
      toast.success(`Employer ${target.name} verified and approved to post jobs! ✓`);
    } catch (err) {
      setEmployers((prev) =>
        prev.map((e) => (e.id === id ? target : e))
      );
      toast.error(err.response?.data?.message || 'Failed to verify employer');
    }
  };

  // Action: Suspend / Reject Employer
  const suspendEmployer = async (id, reason) => {
    const target = employers.find((e) => e.id === id);
    if (!target) return;

    const rejectionReason = reason || 'Corporate credential discrepancies or unverified NTN registration.';

    setEmployers((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              verificationStatus: 'suspended',
              rejectionReason,
            }
          : e
      )
    );

    try {
      await axiosPrivate.put(`/users/admin/employers/${id}/verification`, {
        verificationStatus: 'suspended',
        rejectionReason,
      });

      refreshLogs();
      toast.error(`Employer ${target.name} has been suspended / rejected! ⛔`);
    } catch (err) {
      setEmployers((prev) =>
        prev.map((e) => (e.id === id ? target : e))
      );
      toast.error(err.response?.data?.message || 'Failed to suspend employer');
    }
  };

  // Action: Delete Employer record
  const deleteEmployer = async (id) => {
    const target = employers.find((e) => e.id === id);
    const deletedName = target ? target.name : 'Employer';

    setEmployers((prev) => prev.filter((e) => e.id !== id));

    try {
      await axiosPrivate.delete(`/users/admin/employers/${id}`);

      refreshLogs();
      toast.success(`Employer record for ${deletedName} deleted from platform.`);
    } catch (err) {
      if (target) {
        setEmployers((prev) => [target, ...prev]);
      }
      toast.error(err.response?.data?.message || 'Failed to delete employer record');
    }
  };

  // Action: Bulk Verify Employers
  const bulkVerifyEmployers = async (ids) => {
    if (!ids || ids.length === 0) return;

    const previousEmployers = [...employers];
    setEmployers((prev) =>
      prev.map((e) =>
        ids.includes(e.id)
          ? { ...e, verificationStatus: 'verified', verifiedDate: 'Just now', rejectionReason: undefined }
          : e
      )
    );

    try {
      await axiosPrivate.post('/users/admin/employers/bulk-verification', {
        ids,
        verificationStatus: 'verified',
      });
      toast.success(`${ids.length} employers verified and authorized! ✓`);
    } catch (err) {
      setEmployers(previousEmployers);
      toast.error(err.response?.data?.message || 'Bulk verification failed');
    }
  };

  // Action: Bulk Suspend Employers
  const bulkSuspendEmployers = async (ids) => {
    if (!ids || ids.length === 0) return;

    const previousEmployers = [...employers];
    setEmployers((prev) =>
      prev.map((e) =>
        ids.includes(e.id)
          ? { ...e, verificationStatus: 'suspended', rejectionReason: 'Batch compliance suspension.' }
          : e
      )
    );

    try {
      await axiosPrivate.post('/users/admin/employers/bulk-verification', {
        ids,
        verificationStatus: 'suspended',
        rejectionReason: 'Batch compliance suspension.',
      });
      toast.error(`${ids.length} employers suspended! ⛔`);
    } catch (err) {
      setEmployers(previousEmployers);
      toast.error(err.response?.data?.message || 'Bulk suspension failed');
    }
  };

  // Action: Approve Job Posting
  const approveJob = async (id) => {
    const target = jobs.find((j) => j.id === id);
    if (!target) return;

    setJobs((prev) =>
      prev.map((j) =>
        j.id === id ? { ...j, moderationStatus: 'approved', flagReason: undefined } : j
      )
    );

    try {
      await axiosPrivate.put(`/jobs/admin/${id}/status`, {
        moderationStatus: 'approved',
      });

      refreshLogs();
      toast.success(`Job "${target.title}" approved and published to candidate feed! ✓`);
    } catch (err) {
      setJobs((prev) => prev.map((j) => (j.id === id ? target : j)));
      toast.error(err.response?.data?.message || 'Failed to approve job vacancy');
    }
  };

  // Action: Flag Job Posting as Suspicious / Scam
  const flagJob = async (id, reason) => {
    const target = jobs.find((j) => j.id === id);
    if (!target) return;

    const flagReason = reason || 'Suspicious recruitment or unverified credentials reported.';

    setJobs((prev) =>
      prev.map((j) =>
        j.id === id
          ? {
              ...j,
              moderationStatus: 'flagged',
              flagReason,
            }
          : j
      )
    );

    try {
      await axiosPrivate.put(`/jobs/admin/${id}/status`, {
        moderationStatus: 'flagged',
        flagReason,
      });

      refreshLogs();
      toast.error(`Job "${target.title}" flagged as suspicious/scam! ⚠️`);
    } catch (err) {
      setJobs((prev) => prev.map((j) => (j.id === id ? target : j)));
      toast.error(err.response?.data?.message || 'Failed to flag job vacancy');
    }
  };

  // Action: Block Job Posting Permanently
  const blockJob = async (id, reason) => {
    const target = jobs.find((j) => j.id === id);
    if (!target) return;

    const flagReason = reason || 'Violated platform integrity and safety standards.';

    setJobs((prev) =>
      prev.map((j) =>
        j.id === id
          ? {
              ...j,
              moderationStatus: 'blocked',
              flagReason,
            }
          : j
      )
    );

    try {
      await axiosPrivate.put(`/jobs/admin/${id}/status`, {
        moderationStatus: 'blocked',
        flagReason,
      });

      refreshLogs();
      toast.error(`Job "${target.title}" blocked and hidden from candidate feed! ⛔`);
    } catch (err) {
      setJobs((prev) => prev.map((j) => (j.id === id ? target : j)));
      toast.error(err.response?.data?.message || 'Failed to block job vacancy');
    }
  };

  // Action: Delete Job Posting Permanently
  const deleteJob = async (id) => {
    const target = jobs.find((j) => j.id === id);
    const jobTitle = target ? target.title : 'Job';

    setJobs((prev) => prev.filter((j) => j.id !== id));

    try {
      await axiosPrivate.delete(`/jobs/admin/${id}`);

      refreshLogs();
      toast.success(`Job "${jobTitle}" permanently removed.`);
    } catch (err) {
      if (target) {
        setJobs((prev) => [target, ...prev]);
      }
      toast.error(err.response?.data?.message || 'Failed to delete job posting');
    }
  };

  // Action: Bulk Approve Jobs
  const bulkApproveJobs = async (ids) => {
    if (!ids || ids.length === 0) return;

    const previousJobs = [...jobs];
    setJobs((prev) =>
      prev.map((j) =>
        ids.includes(j.id) ? { ...j, moderationStatus: 'approved', flagReason: undefined } : j
      )
    );

    try {
      await axiosPrivate.post('/jobs/admin/bulk-status', {
        ids,
        moderationStatus: 'approved',
      });
      toast.success(`${ids.length} vacancies approved and published! ✓`);
    } catch (err) {
      setJobs(previousJobs);
      toast.error(err.response?.data?.message || 'Bulk job approval failed');
    }
  };

  // Action: Bulk Flag Jobs
  const bulkFlagJobs = async (ids) => {
    if (!ids || ids.length === 0) return;

    const previousJobs = [...jobs];
    setJobs((prev) =>
      prev.map((j) =>
        ids.includes(j.id)
          ? { ...j, moderationStatus: 'flagged', flagReason: 'Batch administrative spam flag.' }
          : j
      )
    );

    try {
      await axiosPrivate.post('/jobs/admin/bulk-status', {
        ids,
        moderationStatus: 'flagged',
        flagReason: 'Batch administrative spam flag.',
      });
      toast.error(`${ids.length} vacancies flagged as suspicious! ⚠️`);
    } catch (err) {
      setJobs(previousJobs);
      toast.error(err.response?.data?.message || 'Bulk job flagging failed');
    }
  };

  // Action: Bulk Delete Jobs
  const bulkDeleteJobs = async (ids) => {
    if (!ids || ids.length === 0) return;

    const previousJobs = [...jobs];
    setJobs((prev) => prev.filter((j) => !ids.includes(j.id)));

    try {
      await axiosPrivate.post('/jobs/admin/bulk-delete', { ids });
      toast.success(`${ids.length} vacancies removed.`);
    } catch (err) {
      setJobs(previousJobs);
      toast.error(err.response?.data?.message || 'Bulk job removal failed');
    }
  };

  // Action: Mark single notification read
  const markNotificationRead = async (id) => {
    try {
      await axiosPrivate.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true, unread: false } : n))
      );
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update notification.');
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await axiosPrivate.put('/notifications/mark-all-read');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true, unread: false })));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update notifications.');
    }
  };

  // Action: Update AI Algorithm Weights (Live Calibration)
  const updateAiWeights = async () => {
    toast.error('AI settings cannot be changed because the backend does not provide this feature.');
  };

  // Action: Apply Algorithm Preset
  const applyAlgorithmPreset = async (presetId) => {
    const preset = ALGORITHM_PRESETS.find((p) => p.id === presetId);
    toast.error(preset
      ? 'AI settings cannot be changed because the backend does not provide this feature.'
      : 'No AI settings presets are available.');
  };

  // Action: Reset Algorithm to Official FYP Baseline
  const resetAlgorithmDefaults = async () => {
    toast.error('AI settings cannot be reset because the backend does not provide this feature.');
  };

  // Action: Add New Taxonomy Skill
  const addTaxonomySkill = async (skill) => {
    const parsedAliases = skill.aliases
      ? (typeof skill.aliases === 'string' ? skill.aliases.split(',').map((s) => s.trim()) : skill.aliases)
      : [skill.name.toLowerCase()];

    try {
      await axiosPrivate.post('/users/admin/skills', {
        name: skill.name.trim(),
        category: skill.category || 'Computer Science & IT',
        aliases: parsedAliases,
        weightMultiplier: parseFloat(skill.weightMultiplier) || 1.0,
        demandLevel: skill.demandLevel || 'High',
      });
      await refreshSkills();
      refreshLogs();
      toast.success(`Skill "${skill.name.trim()}" added.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add skill to taxonomy');
    }
  };

  // Action: Remove Taxonomy Skill
  const removeTaxonomySkill = async (skillId) => {
    const target = skillsTaxonomy.find((s) => s.id === skillId || s._id === skillId);
    const skillName = target ? target.name : 'Skill';

    try {
      const targetDbId = target?._id || target?.id || skillId;
      await axiosPrivate.delete(`/users/admin/skills/${targetDbId}`);
      await refreshSkills();
      refreshLogs();
      toast.success(`Skill "${skillName}" removed from taxonomy.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove skill from database');
    }
  };

  // Action: Admin Logout
  const handleLogout = async () => {
    let logoutError;
    try {
      await logoutUser().unwrap();
    } catch (error) {
      logoutError = error;
    }

    dispatch(logOut());
    if (logoutError) {
      toast.error(
        logoutError?.data?.message ||
          'Could not confirm server logout. Please check your connection.'
      );
    } else {
      toast.success('Successfully logged out of Admin Portal');
    }
    navigate('/login');
  };

  const contextValue = useMemo(
    () => ({
      adminProfile,
      kpis,
      setKpis,
      chartsData,
      setChartsData,
      refreshDashboard,
      candidates,
      setCandidates,
      refreshCandidates,
      toggleCandidateStatus,
      banCandidate,
      activateCandidate,
      deleteCandidate,
      bulkActivate,
      bulkBan,
      evaluateCandidateAi,
      employers,
      setEmployers,
      refreshEmployers,
      verifyEmployer,
      suspendEmployer,
      deleteEmployer,
      bulkVerifyEmployers,
      bulkSuspendEmployers,
      jobs,
      setJobs,
      refreshJobs,
      approveJob,
      flagJob,
      blockJob,
      deleteJob,
      bulkApproveJobs,
      bulkFlagJobs,
      bulkDeleteJobs,
      aiSettings,
      setAiSettings,
      refreshAiSettings,
      algorithmPresets: ALGORITHM_PRESETS,
      skillsTaxonomy,
      updateAiWeights,
      applyAlgorithmPreset,
      resetAlgorithmDefaults,
      addTaxonomySkill,
      removeTaxonomySkill,
      auditLog,
      setAuditLog,
      refreshLogs,
      loginHistory,
      setLoginHistory,
      securityAlerts,
      setSecurityAlerts,
      resolveSecurityAlert,
      blockIpAddress,
      triggerExportFypPdf,
      triggerExportAuditCsv,
      triggerExportLoginCsv,
      notifications,
      setNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      sidebarOpen,
      setSidebarOpen,
      searchQuery,
      setSearchQuery,
      handleLogout,
    }),
    [
      adminProfile,
      kpis,
      chartsData,
      candidates,
      employers,
      jobs,
      aiSettings,
      skillsTaxonomy,
      auditLog,
      loginHistory,
      securityAlerts,
      notifications,
      sidebarOpen,
      searchQuery,
      handleLogout,
    ]
  );

  return (
    <AdminPortalContext.Provider value={contextValue}>
      {children}
    </AdminPortalContext.Provider>
  );
};

export const useAdminPortal = () => {
  const context = useContext(AdminPortalContext);
  if (!context) {
    throw new Error('useAdminPortal must be used within an AdminPortalProvider');
  }
  return context;
};

export default AdminPortalContext;
