import { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCurrentUser, logOut } from '../store/slices/authSlice';
import { useLogoutUserMutation } from '../store/api/authApiSlice';
import toast from 'react-hot-toast';
import { axiosPrivate } from '../services/apiClient';

const EmployerPortalContext = createContext(null);

export const EmployerPortalProvider = ({ children, initialUser }) => {
  const reduxUser = useSelector(selectCurrentUser);
  const currentUser = initialUser || reduxUser;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logoutUser] = useLogoutUserMutation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('All');

  const getCompanyFromUser = (u) => {
    const companyName = u?.companyProfile?.companyName || '';
    const words = companyName.trim().split(/\s+/);
    const logoInitials = words.length > 1
      ? (words[0][0] + words[1][0]).toUpperCase()
      : companyName.slice(0, 2).toUpperCase();

    return {
      name: companyName,
      industry: u?.companyProfile?.industry || '',
      tagline: u?.companyProfile?.tagline || '',
      website: u?.companyProfile?.website || '',
      about: u?.companyProfile?.description || '',
      location: u?.companyProfile?.headquarters || '',
      logoInitials: u?.companyProfile?.logoInitials || logoInitials,
      verified: u?.companyProfile?.verificationStatus === 'verified',
      tier: u?.companyProfile?.companySize || '',
      totalSeatsQuota: u?.companyProfile?.totalSeatsQuota || 0,
      filledSeatsCount: u?.companyProfile?.filledSeatsCount || 0,
    };
  };

  const getRecruiterFromUser = (u) => ({
    name: u?.name || '',
    email: u?.email || '',
    phone: u?.phone || '',
    department: u?.department || '',
    role: u?.headline || '',
    avatar: u?.avatar || '',
  });

  const [company, setCompany] = useState(() => getCompanyFromUser(currentUser));
  const [recruiter, setRecruiter] = useState(() => getRecruiterFromUser(currentUser));

  // Sync state whenever real authenticated user updates in Redux / Backend
  useEffect(() => {
    if (currentUser) {
      setCompany(getCompanyFromUser(currentUser));
      setRecruiter(getRecruiterFromUser(currentUser));
    }
  }, [currentUser]);

  const [rawJobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const jobs = useMemo(
    () =>
      rawJobs.map((job) => {
        const jobId = String(job._id || job.id || '');
        const jobApplicants = applicants.filter(
          (applicant) =>
            String(applicant.appliedJobId || applicant.jobId || '') === jobId &&
            applicant.status !== 'Withdrawn'
        );

        return {
          ...job,
          roleTarget: job.roleTarget || job.targetRole || '',
          totalSeats: Number(job.totalSeats) || 0,
          filledSeats: jobApplicants.filter(
            (applicant) => applicant.status === 'Accepted'
          ).length,
          applicantsCount: jobApplicants.length,
          highMatchCount: jobApplicants.filter(
            (applicant) => Number(applicant.atsMatchScore) >= 80
          ).length,
        };
      }),
    [rawJobs, applicants]
  );

  useEffect(() => {
    let active = true;
    const loadEmployerData = async () => {
      try {
        const [jobsResponse, applicantsResponse, notificationsResponse] = await Promise.all([
          axiosPrivate.get('/jobs/employer/my-jobs'),
          axiosPrivate.get('/applications/employer/all'),
          axiosPrivate.get('/notifications'),
        ]);
        if (!active) return;
        const jobsData = jobsResponse.data?.data || {};
        const applicantsData = applicantsResponse.data?.data || {};
        const notificationsData = notificationsResponse.data?.data || {};
        setJobs(Array.isArray(jobsData.jobs) ? jobsData.jobs : []);
        setApplicants(
          Array.isArray(applicantsData.applicants)
            ? applicantsData.applicants.filter(
                (applicant) => applicant.status !== 'Withdrawn'
              )
            : []
        );
        setNotifications(Array.isArray(notificationsData.notifications)
          ? notificationsData.notifications.map((notification) => ({
              ...notification,
              id: notification._id,
              unread: !notification.read,
              time: notification.createdAt
                ? new Date(notification.createdAt).toLocaleString()
                : '',
            }))
          : []);
      } catch (error) {
        if (active) {
          toast.error(error.response?.data?.message || 'Could not load employer workspace data.');
        }
      }
    };
    if (currentUser?._id) loadEmployerData();
    return () => {
      active = false;
    };
  }, [currentUser?._id]);

  // Derived KPI calculations
  const kpiStats = useMemo(() => {
    const activeJobsCount = jobs.filter((j) => j.status === 'Active' || j.status === 'Open').length;
    const activeApplicants = applicants.filter((a) => a.status !== 'Withdrawn');
    const totalApplicantsCount = activeApplicants.length;
    const shortlistedCount = activeApplicants.filter((a) => a.status === 'Shortlisted').length;
    const acceptedApplicationsCount = activeApplicants.filter(
      (a) => a.status === 'Accepted'
    ).length;
    const highMatchCount = activeApplicants.filter(
      (a) => Number(a.atsMatchScore) >= 80
    ).length;
    const interviewScheduledCount = activeApplicants.filter(
      (a) => a.status === 'Interview Scheduled'
    ).length;
    const skillMatchScores = activeApplicants
      .filter((a) => a.atsMatchScore != null)
      .map((a) => Number(a.atsMatchScore))
      .filter(Number.isFinite);
    const averageSkillMatch =
      skillMatchScores.length > 0
        ? Math.round(
            skillMatchScores.reduce((total, score) => total + score, 0) /
              skillMatchScores.length
          )
        : null;
    const activeDepartmentCount = new Set(
      jobs
        .filter((job) => job.status === 'Active' || job.status === 'Open')
        .map((job) => job.department?.trim().toLowerCase())
        .filter(Boolean)
    ).size;
    const totalSeats = Number(company?.totalSeatsQuota) || 0;
    const openVacancies = Math.max(0, totalSeats - acceptedApplicationsCount);
    const utilizationPct = totalSeats > 0
      ? Math.min(100, Math.round((acceptedApplicationsCount / totalSeats) * 100))
      : 0;

    return {
      activeJobsCount,
      totalApplicantsCount,
      shortlistedCount,
      acceptedApplicationsCount,
      highMatchCount,
      interviewScheduledCount,
      averageSkillMatch,
      activeDepartmentCount,
      totalSeats,
      openVacancies,
      utilizationPct,
    };
  }, [jobs, applicants, company]);

  // Action: Toggle Job Status
  const handleToggleJobStatus = async (jobId) => {
    const current = jobs.find((j) => j.id === jobId || j._id === jobId);
    if (!current?._id) {
      toast.error('Cannot update a job without a valid server ID.');
      return;
    }
    const nextStatus = current?.status === 'Active' ? 'Paused' : 'Active';
    try {
      await axiosPrivate.put(`/jobs/${current._id}`, { status: nextStatus === 'Active' ? 'Open' : 'Paused' });
      setJobs((prev) => prev.map((job) =>
        job._id === current._id ? { ...job, status: nextStatus } : job
      ));
      toast.success(`Job "${current.title}" marked as ${nextStatus}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update job status.');
    }
  };

  // Action: Set Specific Job Status (Active, Paused, Closed)
  const handleUpdateJobStatus = async (jobId, newStatus) => {
    const current = jobs.find((j) => j.id === jobId || j._id === jobId);
    if (!current?._id) {
      toast.error('Cannot update a job without a valid server ID.');
      return;
    }
    try {
      await axiosPrivate.put(`/jobs/${current._id}`, { status: newStatus === 'Active' ? 'Open' : newStatus });
      setJobs((prev) => prev.map((job) =>
        job._id === current._id ? { ...job, status: newStatus } : job
      ));
      toast.success(`Job "${current.title}" marked as ${newStatus}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update job status.');
    }
  };

  // Action: Delete / Archive Job
  const handleDeleteJob = async (jobId) => {
    const target = jobs.find((j) => j.id === jobId || j._id === jobId);
    if (!target?._id) {
      toast.error('Cannot delete a job without a valid server ID.');
      return;
    }
    try {
      await axiosPrivate.delete(`/jobs/${target._id}`);
      setJobs((prev) => prev.filter((job) => job._id !== target._id));
      toast.success(`Job "${target.title}" archived successfully`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete job.');
    }
  };

  // Action: Update Applicant Status (Shortlist / Reject)
  const handleUpdateApplicantStatus = async (applicantId, newStatus) => {
    const target = applicants.find((app) => app.id === applicantId || app.applicationId === applicantId);
    if (!target?.applicationId || String(target.applicationId).length !== 24) {
      toast.error('Cannot update an applicant without a valid application ID.');
      return;
    }
    try {
      await axiosPrivate.patch(`/applications/${target.applicationId}/status`, { status: newStatus });
      setApplicants((prev) => prev.map((app) =>
        app.applicationId === target.applicationId ? { ...app, status: newStatus } : app
      ));
      toast.success(`Status updated for ${target.name}: ${newStatus}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update applicant status.');
    }
  };

  // Action: Schedule Candidate Interview
  const handleScheduleInterview = async (applicantId, interviewDetails) => {
    const targetCandidate = applicants.find(
      (app) => app.id === applicantId || app.applicationId === applicantId
    );

    const emailToSend = interviewDetails.candidateEmail || targetCandidate?.email;
    if (!emailToSend || !targetCandidate?.applicationId) {
      toast.error('Candidate contact and application details are required.');
      return false;
    }

    try {
      const payload = {
        candidateEmail: emailToSend,
        candidateName: targetCandidate.name,
        jobTitle: targetCandidate.appliedJobTitle || targetCandidate.jobTitle,
        company: targetCandidate.company,
        date: interviewDetails.date,
        time: interviewDetails.time,
        mode: interviewDetails.mode || 'Online',
        meetingLink: interviewDetails.linkOrRoom || interviewDetails.meetingLink || '',
        notes: interviewDetails.agenda || interviewDetails.notes || '',
        applicationId: targetCandidate.applicationId,
      };

      await axiosPrivate.post(`/applications/${targetCandidate.applicationId}/schedule-interview`, payload);
      setApplicants((prev) => prev.map((app) =>
        app.applicationId === targetCandidate.applicationId
          ? { ...app, status: 'Interview Scheduled', interview: interviewDetails }
          : app
      ));
      toast.success(`Interview scheduled with ${targetCandidate.name}.`);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not schedule interview.');
      return false;
    }
  };

  const markNotificationAsRead = async (notifId) => {
    try {
      await axiosPrivate.put(`/notifications/${notifId}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === notifId ? { ...n, read: true, unread: false } : n))
      );
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update notification.');
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      await axiosPrivate.put('/notifications/mark-all-read');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true, unread: false })));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update notifications.');
    }
  };

  const deleteNotification = async (notifId) => {
    try {
      await axiosPrivate.delete(`/notifications/${notifId}`);
      setNotifications((prev) => prev.filter((n) => n._id !== notifId));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete notification.');
    }
  };

  // Action: Create & Publish New Job
  const handleCreateJob = async (newJobData) => {
    try {
      const totalSeats = Number(newJobData.totalSeats);
      if (!Number.isInteger(totalSeats) || totalSeats < 1 || totalSeats > 100) {
        throw new Error('Total seats must be an integer between 1 and 100.');
      }
      const res = await axiosPrivate.post('/jobs', {
        title: newJobData.title,
        company: newJobData.company || company?.name,
        department: newJobData.department,
        category: newJobData.category || newJobData.department,
        jobType: newJobData.jobType,
        roleTarget: newJobData.roleTarget || '',
        location: newJobData.location,
        workMode: newJobData.workMode,
        requiredSkills: newJobData.skillsRequired || newJobData.requiredSkills || [],
        experienceRequired: newJobData.experienceRequired,
        qualifications: newJobData.qualifications,
        salary: newJobData.salary,
        deadline: newJobData.deadline,
        totalSeats,
        overview: newJobData.overview || newJobData.description,
        description: newJobData.description,
        requirements: newJobData.requirements || [],
        perks: newJobData.perks || [],
        status: newJobData.status || 'Open',
      });
      const createdJob = res.data?.data;
      if (!createdJob?._id) {
        throw new Error('The server did not return the created job.');
      }
      const jobsResponse = await axiosPrivate.get('/jobs/employer/my-jobs');
      setJobs(jobsResponse.data?.data?.jobs || []);
      toast.success(
        newJobData.status === 'Draft'
          ? `Job "${createdJob.title}" saved as a draft.`
          : `Job "${createdJob.title}" published successfully.`
      );
      return createdJob;
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Could not publish job.');
      throw err;
    }
  };

  // Action: Recruiter Logout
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
      toast.success('Successfully logged out of Employer Portal');
    }
    navigate('/login');
  };

  const contextValue = useMemo(
    () => ({
      company,
      setCompany,
      recruiter,
      setRecruiter,
      jobs,
      setJobs,
      applicants,
      setApplicants,
      kpiStats,
      notifications,
      setNotifications,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      deleteNotification,
      sidebarOpen,
      setSidebarOpen,
      searchQuery,
      setSearchQuery,
      selectedRoleFilter,
      setSelectedRoleFilter,
      handleToggleJobStatus,
      handleUpdateJobStatus,
      handleDeleteJob,
      handleUpdateApplicantStatus,
      handleScheduleInterview,
      handleCreateJob,
      handleLogout,
    }),
    [
      company,
      recruiter,
      jobs,
      applicants,
      kpiStats,
      notifications,
      sidebarOpen,
      searchQuery,
      selectedRoleFilter,
    ]
  );

  return (
    <EmployerPortalContext.Provider value={contextValue}>
      {children}
    </EmployerPortalContext.Provider>
  );
};

export const useEmployerPortal = () => {
  const context = useContext(EmployerPortalContext);
  if (!context) {
    throw new Error('useEmployerPortal must be used within an EmployerPortalProvider');
  }
  return context;
};
