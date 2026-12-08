import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import { axiosPrivate } from '../services/apiClient';
import { apiSlice } from '../store/api/apiSlice';
import { getCandidateJobSets, getDepartmentCategory } from '../utils/jobMatching';

const CandidatePortalContext = createContext(null);
const PERSONA_OPTIONS = [
  { key: 'it', label: 'IT / Software', short: 'IT', icon: '💻' },
  { key: 'medical', label: 'Medical / Healthcare', short: 'Medical', icon: '🩺' },
  { key: 'engineering', label: 'Engineering', short: 'Engineering', icon: '🏗️' },
  { key: 'business', label: 'Business / Finance', short: 'Business', icon: '📊' },
];
export const getPersonaKeyFromDept = (deptStr) => {
  return getDepartmentCategory(deptStr) || '';
};

export const CandidatePortalProvider = ({ children, initialUser, initialStats, onLogout }) => {
  const dispatch = useDispatch();
  const userPrimaryPersonaKey = getPersonaKeyFromDept(initialUser?.department);
  const [activePersonaKey, setActivePersonaKey] = useState(() => userPrimaryPersonaKey);
  const normalizeCandidateRole = (r) => {
    const lower = String(r).toLowerCase().trim();
    if (lower === 'student') return 'student';
    if (lower === 'experienced' || lower === 'professional') return 'experienced';
    if (lower === 'fresh_graduate' || lower === 'graduate') return 'fresh_graduate';
    return '';
  };
  const [candidateRole, setCandidateRole] = useState(() =>
    normalizeCandidateRole(initialUser?.role)
  );
  const [roleFilterTab, setRoleFilterTab] = useState('all');
  const [candidateSkills, setCandidateSkills] = useState(() => {
    return (initialUser?.skills || []).map((s) => (typeof s === 'string' ? s : s.name));
  });
  const [educationList, setEducationList] = useState(() => {
    return (initialUser?.education || []).map((edu) => ({
      ...edu,
      id: edu._id,
      cgpa: edu.gradeOrCgpa || edu.cgpa || '',
      graduationYear: edu.endYear ? String(edu.endYear) : '',
      status: edu.status || '',
    }));
  });
  const [experienceList, setExperienceList] = useState(() => {
    return (initialUser?.experience || []).map((exp) => ({
      ...exp,
      id: exp._id,
      duration: exp.current
        ? 'Present'
        : exp.startDate
          ? String(new Date(exp.startDate).getFullYear())
          : '',
    }));
  });
  const [availableJobs, setAvailableJobs] = useState([]);
  const [applicationsList, setApplicationsList] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(initialStats || {});
  const [nextInterview, setNextInterview] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!initialUser) return;
    if (initialUser.department) {
      const deptKey = getPersonaKeyFromDept(initialUser.department);
      setActivePersonaKey(deptKey);
    }
    if (initialUser.role) {
      setCandidateRole(normalizeCandidateRole(initialUser.role));
    }
    if (initialUser.skills && initialUser.skills.length > 0) {
      setCandidateSkills(
        initialUser.skills.map((s) => (typeof s === 'string' ? s : s.name))
      );
    }
    if (initialUser.education && initialUser.education.length > 0) {
      setEducationList(
        initialUser.education.map((edu) => ({
          ...edu,
          id: edu._id,
          degree: edu.degree,
          institute: edu.institute,
          cgpa: edu.gradeOrCgpa || edu.cgpa || '',
          graduationYear: edu.endYear ? String(edu.endYear) : '',
          status: edu.status || '',
        }))
      );
    } else {
      setEducationList([]);
    }
    if (initialUser.experience && initialUser.experience.length > 0) {
      setExperienceList(
        initialUser.experience.map((exp) => ({
          ...exp,
          id: exp._id,
          duration: exp.current
            ? 'Present'
            : exp.startDate
              ? String(new Date(exp.startDate).getFullYear())
              : '',
        }))
      );
    } else {
      setExperienceList([]);
    }
  }, [initialUser]);

  useEffect(() => {
    let active = true;
    const loadCandidateData = async () => {
      try {
        const [dashboardResponse, jobsResponse, applicationsResponse] = await Promise.all([
          axiosPrivate.get('/candidate/dashboard'),
          axiosPrivate.get('/jobs', { params: { status: 'Open', limit: 100, sortBy: 'match' } }),
          axiosPrivate.get('/applications/my', { params: { limit: 100 } }),
        ]);
        if (!active) return;
        const dashboard = dashboardResponse.data?.data || {};
        const jobsData = jobsResponse.data?.data || {};
        const applicationData = applicationsResponse.data?.data || {};
        const jobs = Array.isArray(jobsData.jobs) ? jobsData.jobs : [];
        const applications = Array.isArray(applicationData.applications)
          ? applicationData.applications
          : Array.isArray(applicationData)
            ? applicationData
            : [];
        setAvailableJobs(jobs);
        setApplicationsList(applications);
        setAppliedJobIds(
          Array.isArray(dashboard.appliedJobIds)
            ? dashboard.appliedJobIds
            : applications.map((application) => application.jobId).filter(Boolean)
        );
        setDashboardStats(dashboard.stats || {});
        setNextInterview(dashboard.nextInterview || null);
      } catch (error) {
        if (active) {
          toast.error(
            error.response?.data?.message || 'Could not load candidate dashboard data.'
          );
        }
      }
    };
    loadCandidateData();
    return () => {
      active = false;
    };
  }, [initialUser?._id]);

  // Switch Candidate Role (Student / Fresh Graduate / Experienced)
  const handleSelectRole = (newRole) => {
    setCandidateRole(newRole);
    setRoleFilterTab('all');
    const roleLabels = {
      student: '🎓 Student (Internships & Part-Time)',
      fresh_graduate: '🚀 Fresh Graduate (Entry-Level & Trainee)',
      experienced: '💼 Experienced Professional (Mid-Senior Roles)',
    };
    toast.success(`Role switched to ${roleLabels[newRole] || newRole}!`, {
      icon: newRole === 'student' ? '🎓' : newRole === 'experienced' ? '💼' : '🚀',
    });
  };

  // Switch persona (IT, Medical, Engineering, Business)
  const handleSelectPersona = (key) => {
    setActivePersonaKey(key);
    const persona = PERSONA_OPTIONS.find((option) => option.key === key);
    toast.success(`Showing ${persona?.label || 'selected department'} opportunities.`);
  };

  const handleAddEducation = async (newEdu) => {
    try {
      const response = await axiosPrivate.post('/candidate/education', newEdu);
      const savedEducation = response.data?.data;
      const item = Array.isArray(savedEducation) ? savedEducation[0] : savedEducation;
      if (item) {
        setEducationList((prev) => [{ ...item, id: item._id }, ...prev]);
      }
      dispatch(apiSlice.util.invalidateTags(['User']));
      toast.success('Education record saved.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save education record.');
      throw error;
    }
  };

  const handleDeleteEducation = async (id) => {
    try {
      await axiosPrivate.delete(`/candidate/education/${id}`);
      setEducationList((prev) => prev.filter((item) => item.id !== id));
      dispatch(apiSlice.util.invalidateTags(['User']));
      toast.success('Education record removed.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not remove education record.');
      throw error;
    }
  };

  const handleAddExperience = async (newExp) => {
    try {
      const response = await axiosPrivate.post('/candidate/experience', newExp);
      const savedExperience = response.data?.data;
      const item = Array.isArray(savedExperience) ? savedExperience[0] : savedExperience;
      if (item) {
        setExperienceList((prev) => [{ ...item, id: item._id }, ...prev]);
      }
      dispatch(apiSlice.util.invalidateTags(['User']));
      toast.success('Experience record saved.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not save experience record.');
      throw error;
    }
  };

  const handleDeleteExperience = async (id) => {
    try {
      await axiosPrivate.delete(`/candidate/experience/${id}`);
      setExperienceList((prev) => prev.filter((item) => (item.id || item.title) !== id));
      dispatch(apiSlice.util.invalidateTags(['User']));
      toast.success('Experience record removed.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not remove experience record.');
      throw error;
    }
  };

  const profile = {
    ...initialUser,
    name: initialUser?.name || '',
    headline: initialUser?.headline || '',
    bio: initialUser?.bio || '',
    phone: initialUser?.phone || '',
    location: initialUser?.location || '',
    email: initialUser?.email || '',
    avatar: initialUser?.avatar || '',
    department: initialUser?.department || '',
    role: initialUser?.role || candidateRole,
    links: initialUser?.links || { github: '', linkedin: '', portfolio: '' },
    resumeUrl: initialUser?.resumeUrl || '',
    skills: candidateSkills,
  };

  const candidateJobSets = useMemo(
    () =>
      getCandidateJobSets(
        availableJobs,
        candidateRole,
        roleFilterTab,
        profile.department
      ),
    [availableJobs, candidateRole, roleFilterTab, profile.department]
  );
  const finalDashboardJobs = candidateJobSets.jobs;

  const stats = {
    ...dashboardStats,
    ...(initialStats || {}),
    matchIndex: dashboardStats.matchIndex ?? finalDashboardJobs[0]?.matchPercentage ?? 0,
    totalRecommended: dashboardStats.totalRecommended ?? finalDashboardJobs.length,
    activeApplications: dashboardStats.activeApplications ?? applicationsList.length,
    shortlistedCount: dashboardStats.shortlistedCount ?? applicationsList.filter((a) => a.status === 'Shortlisted').length,
    interviewCount: dashboardStats.interviewCount ?? applicationsList.filter((a) => a.status === 'Interview Scheduled').length,
  };

  const handleApply = async (job) => {
    const jId = job.id || job._id;
    if (appliedJobIds.includes(jId)) {
      toast('You have already applied for this role.', { icon: 'ℹ️' });
      return;
    }
    if (!jId || String(jId).length !== 24) {
      toast.error('This vacancy does not have a valid application ID.');
      return;
    }

    try {
      await axiosPrivate.post('/applications', {
        jobId: jId,
        coverNote: '',
      });
      setAppliedJobIds((prev) => [...prev, jId]);
      const applicationsResponse = await axiosPrivate.get('/applications/my', {
        params: { limit: 100 },
      });
      setApplicationsList(applicationsResponse.data?.data?.applications || []);
      toast.success(`Application sent to ${job.company}.`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not submit application.');
    }
  };

  const handleAddSkill = async (skill) => {
    if (candidateSkills.length >= 15) {
      toast.error('Maximum 15 skills allowed.');
      return;
    }
    if (!candidateSkills.includes(skill)) {
      const updatedSkills = [...candidateSkills, skill];
      try {
        await axiosPrivate.post('/candidate/skills', { skills: updatedSkills });
        setCandidateSkills(updatedSkills);
        dispatch(apiSlice.util.invalidateTags(['User']));
        toast.success(`Added ${skill}.`);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not update skills.');
      }
    }
  };

  const handleRemoveSkill = async (skill) => {
    const updatedSkills = candidateSkills.filter((s) => s !== skill);
    try {
      await axiosPrivate.post('/candidate/skills', { skills: updatedSkills });
      setCandidateSkills(updatedSkills);
      dispatch(apiSlice.util.invalidateTags(['User']));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update skills.');
    }
  };

  const handleConfirmResumeDraft = async (draft) => {
    try {
      const response = await axiosPrivate.post('/candidate/resume-profile-confirm', draft);
      const confirmed = response.data?.data;
      if (!confirmed) {
        throw new Error('The server did not return the confirmed profile.');
      }

      setCandidateSkills(
        (confirmed.skills || []).map((skill) =>
          typeof skill === 'string' ? skill : skill.name
        )
      );
      setEducationList(
        (confirmed.education || []).map((edu) => ({
          ...edu,
          id: edu._id,
          cgpa: edu.gradeOrCgpa || edu.cgpa || '',
          graduationYear: edu.endYear
            ? String(edu.endYear)
            : edu.graduationYear || '',
        }))
      );
      setExperienceList(
        (confirmed.experience || []).map((exp) => ({
          ...exp,
          id: exp._id,
          duration: exp.duration || (exp.current ? 'Present' : ''),
        }))
      );
      dispatch(apiSlice.util.invalidateTags(['User']));
      toast.success('Reviewed resume details saved to your profile.');
      return confirmed;
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          'Could not save the reviewed resume details.'
      );
      throw error;
    }
  };

  return (
    <CandidatePortalContext.Provider
      value={{
        profile,
        stats,
        candidateRole,
        setCandidateRole,
        handleSelectRole,
        roleFilterTab,
        setRoleFilterTab,
        activePersonaKey,
        handleSelectPersona,
        candidateSkills,
        handleAddSkill,
        handleRemoveSkill,
        handleConfirmResumeDraft,
        appliedJobIds,
        handleApply,
        applicationsList,
        educationList,
        handleAddEducation,
        handleDeleteEducation,
        experienceList,
        handleAddExperience,
        handleDeleteExperience,
        jobs: finalDashboardJobs,
        allJobs: candidateJobSets.allJobs,
        skillGaps: [],
        nextInterview,
        sidebarOpen,
        setSidebarOpen,
        searchQuery,
        setSearchQuery,
        personaOptions: PERSONA_OPTIONS,
        userPrimaryPersonaKey,
        userDepartmentName: initialUser?.department || profile.department,
        onLogout,
      }}
    >
      {children}
    </CandidatePortalContext.Provider>
  );
};

export const useCandidatePortal = () => {
  const context = useContext(CandidatePortalContext);
  if (!context) {
    throw new Error('useCandidatePortal must be used within CandidatePortalProvider');
  }
  return context;
};
