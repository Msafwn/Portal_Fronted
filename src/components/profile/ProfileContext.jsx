import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import { useUpdateCandidateProfileMutation } from '../../store/api/authApiSlice';
import { setCredentials } from '../../store/slices/authSlice';
import { apiSlice } from '../../store/api/apiSlice';
import apiClient, { uploadFile } from '../../services/apiClient';

const ProfileContext = createContext(null);

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('Profile subcomponents must be used within ProfileView / ProfileProvider');
  }
  return context;
};

export const ProfileProvider = ({
  profile = {},
  candidateSkills = [],
  handleAddSkill,
  handleRemoveSkill,
  stats = {},
  educationList = [],
  handleAddEducation,
  handleDeleteEducation,
  experienceList = [],
  handleAddExperience,
  handleDeleteExperience,
  handleConfirmResumeDraft: confirmResumeDraftWithServer,
  children,
}) => {
  // Local state for editable profile fields
  const [currentAvatar, setCurrentAvatar] = useState(profile.avatar || '');
  const [headline, setHeadline] = useState(profile.headline || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [location, setLocation] = useState(profile.location || '');
  const [github, setGithub] = useState(profile.links?.github || '');
  const [linkedin, setLinkedin] = useState(profile.links?.linkedin || '');
  const [portfolio, setPortfolio] = useState(profile.links?.portfolio || '');
  const [uploadedResume, setUploadedResume] = useState(profile.resumeFileName || '');
  const [resumeUrl, setResumeUrl] = useState(profile.resumeUrl || '');
  const [resumeSize, setResumeSize] = useState(profile.resumeFileSize || '');
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [resumeDraft, setResumeDraft] = useState(null);
  const [isConfirmingResumeDraft, setIsConfirmingResumeDraft] = useState(false);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'education' | 'skills' | 'experience' | 'resume'

  // Education modal & form state
  const [showEduModal, setShowEduModal] = useState(false);
  const [eduDegree, setEduDegree] = useState('');
  const [eduInstitute, setEduInstitute] = useState('');
  const [eduField, setEduField] = useState('');
  const [eduCgpa, setEduCgpa] = useState('');
  const [eduYear, setEduYear] = useState('');
  const [eduStatus, setEduStatus] = useState('');

  // Experience modal & form state
  const [showExpModal, setShowExpModal] = useState(false);
  const [expType, setExpType] = useState('experience'); // 'experience' | 'project'
  const [expTitle, setExpTitle] = useState('');
  const [expCompany, setExpCompany] = useState('');
  const [expDuration, setExpDuration] = useState('');
  const [expDescription, setExpDescription] = useState('');
  const [expLink, setExpLink] = useState('');

  // Sync when profile prop changes
  useEffect(() => {
    setCurrentAvatar(profile.avatar || '');
    setHeadline(profile.headline || '');
    setBio(profile.bio || '');
    setPhone(profile.phone || '');
    setLocation(profile.location || '');
    setGithub(profile.links?.github || '');
    setLinkedin(profile.links?.linkedin || '');
    setPortfolio(profile.links?.portfolio || '');
    setUploadedResume(profile.resumeFileName || '');
    setResumeUrl(profile.resumeUrl || '');
    setResumeSize(profile.resumeFileSize || '');
  }, [profile]);

  const handleSaveEducation = async (e) => {
    e.preventDefault();
    if (!eduDegree.trim() || !eduInstitute.trim()) {
      toast.error('Degree name and Institute are required.');
      return;
    }
    if (!eduStatus) {
      toast.error('Please select your enrollment status.');
      return;
    }
    if (!handleAddEducation) {
      toast.error('Education updates are unavailable.');
      return;
    }
    try {
      await handleAddEducation({
        degree: eduDegree.trim(),
        institute: eduInstitute.trim(),
        field: eduField.trim(),
        cgpa: eduCgpa.trim(),
        graduationYear: eduYear.trim(),
        status: eduStatus,
      });
    } catch {
      return;
    }
    setEduDegree('');
    setEduInstitute('');
    setEduField('');
    setEduCgpa('');
    setEduYear('');
    setEduStatus('');
    setShowEduModal(false);
  };

  const handleSaveExperience = async (e) => {
    e.preventDefault();
    if (!expTitle.trim()) {
      toast.error(expType === 'project' ? 'Project Title is required.' : 'Job Title is required.');
      return;
    }
    if (!expCompany.trim()) {
      toast.error(expType === 'project' ? 'Project organization is required.' : 'Company is required.');
      return;
    }
    if (!handleAddExperience) {
      toast.error('Experience updates are unavailable.');
      return;
    }
    try {
      await handleAddExperience({
        type: expType,
        title: expTitle.trim(),
        company: expCompany.trim(),
        duration: expDuration.trim(),
        description: expDescription.trim(),
        link: expLink.trim(),
      });
    } catch {
      return;
    }
    setExpTitle('');
    setExpCompany('');
    setExpDuration('');
    setExpDescription('');
    setExpLink('');
    setShowExpModal(false);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const input = e.currentTarget;
    setIsUploadingAvatar(true);
    try {
      const response = await uploadFile(
        apiClient,
        '/candidate/upload-avatar',
        file,
        { fieldName: 'avatar' }
      );
      const avatar = response.data?.data?.avatar;
      if (!avatar) {
        throw new Error('The server did not return the uploaded avatar URL.');
      }

      setCurrentAvatar(avatar);
      dispatch(setCredentials({ user: { ...profile, avatar } }));
      dispatch(apiSlice.util.invalidateTags(['User']));
      toast.success('Profile avatar uploaded successfully.');
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          'Avatar upload failed. Please try again.'
      );
    } finally {
      setIsUploadingAvatar(false);
      input.value = '';
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const input = e.currentTarget;
    setIsUploading(true);
    try {
      const response = await uploadFile(
        apiClient,
        '/candidate/upload-resume',
        file,
        { fieldName: 'resume' }
      );
      const resume = response.data?.data;
      if (!resume?.resumeUrl || !resume?.resumeFileName) {
        throw new Error('The server did not return the uploaded resume details.');
      }

      setUploadedResume(resume.resumeFileName);
      setResumeUrl(resume.resumeUrl);
      setResumeSize(resume.resumeFileSize || '');
      const profileDraft = resume.profileDraft;
      setResumeDraft(profileDraft ? {
        skills: (profileDraft.skills || []).map((item) =>
          typeof item === 'string'
            ? { name: item, selected: true }
            : { ...item, name: item.name || '', selected: true }
        ),
        education: (profileDraft.education || []).map((item) => ({ ...item, selected: true })),
        experience: (profileDraft.experience || []).map((item) => ({ ...item, selected: true })),
        certifications: (profileDraft.certifications || []).map((item) => ({ ...item, selected: true })),
      } : null);
      dispatch(apiSlice.util.invalidateTags(['User']));
      if (resume.profileDraft) {
        toast.success(`Resume "${resume.resumeFileName}" uploaded. Review the detected details.`);
      } else {
        toast.success(`Resume "${resume.resumeFileName}" uploaded successfully.`);
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          'Resume upload failed. Please try again.'
      );
    } finally {
      setIsUploading(false);
      input.value = '';
    }
  };

  const confirmResumeDraft = async (draft) => {
    if (!draft) return;
    if (typeof confirmResumeDraftWithServer !== 'function') {
      toast.error('Resume profile review is unavailable.');
      return;
    }
    setIsConfirmingResumeDraft(true);
    try {
      await confirmResumeDraftWithServer(draft);
      setResumeDraft(null);
    } finally {
      setIsConfirmingResumeDraft(false);
    }
  };

  const [updateCandidateProfileMutation, { isLoading: isSavingProfile }] =
    useUpdateCandidateProfileMutation();
  const dispatch = useDispatch();

  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    try {
      const payload = {
        name: profile.name,
        headline,
        bio,
        phone,
        location,
        avatar: currentAvatar,
        links: { github, linkedin, portfolio },
        resumeUrl,
        resumeFileName: uploadedResume,
        resumeFileSize: resumeSize,
        skills: candidateSkills,
        education: educationList,
        experience: experienceList,
      };
      const response = await updateCandidateProfileMutation(payload).unwrap();
      const updatedUser = response?.data?.profile || response?.data?.user || response?.data;
      if (updatedUser) {
        dispatch(setCredentials({ user: updatedUser }));
      }
      toast.success('Profile and credentials updated successfully to database! 🎉');
    } catch (err) {
      toast.error(
        err?.data?.message || err?.message || 'Failed to update profile. Please try again.'
      );
    }
  };

  const value = {
    isSaving: isSavingProfile,
    profile,
    candidateSkills,
    handleAddSkill,
    handleRemoveSkill,
    stats,
    educationList,
    handleAddEducation,
    handleDeleteEducation,
    experienceList,
    handleAddExperience,
    handleDeleteExperience,
    currentAvatar,
    setCurrentAvatar,
    headline,
    setHeadline,
    bio,
    setBio,
    phone,
    setPhone,
    location,
    setLocation,
    github,
    setGithub,
    linkedin,
    setLinkedin,
    portfolio,
    setPortfolio,
    uploadedResume,
    resumeSize,
    isUploading,
    resumeDraft,
    setResumeDraft,
    isConfirmingResumeDraft,
    confirmResumeDraft,
    isUploadingAvatar,
    activeTab,
    setActiveTab,
    showEduModal,
    setShowEduModal,
    eduDegree,
    setEduDegree,
    eduInstitute,
    setEduInstitute,
    eduField,
    setEduField,
    eduCgpa,
    setEduCgpa,
    eduYear,
    setEduYear,
    eduStatus,
    setEduStatus,
    showExpModal,
    setShowExpModal,
    expType,
    setExpType,
    expTitle,
    setExpTitle,
    expCompany,
    setExpCompany,
    expDuration,
    setExpDuration,
    expDescription,
    setExpDescription,
    expLink,
    setExpLink,
    handleSaveEducation,
    handleSaveExperience,
    handlePhotoUpload,
    handleResumeUpload,
    handleSave,
  };

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
};

export default ProfileContext;
