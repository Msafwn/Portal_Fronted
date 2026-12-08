import React, { useState, useActionState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Briefcase,
  ChevronRight,
  Save,
  Send,
  Eye,
  CheckCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployerPortal } from '../../../context/EmployerPortalContext';
import { axiosPrivate } from '../../../services/apiClient';
import { CareerLoaderMark } from '../../common/PageLoader';

// Compound Components
import { JobTargetRoleSelector } from './JobTargetRoleSelector';
import { JobBasicDetailsForm } from './JobBasicDetailsForm';
import { JobSeatsQuotaInput } from './JobSeatsQuotaInput';
import { JobSkillsTagInput } from './JobSkillsTagInput';
import { JobDescriptionEditor } from './JobDescriptionEditor';
import { JobPostLivePreview } from './JobPostLivePreview';

export const EmployerPostJobView = () => {
  const navigate = useNavigate();
  const { company, handleCreateJob } = useEmployerPortal();

  // Form State
  const [formData, setFormData] = useState({
    targetRole: '',
    title: '',
    department: '',
    workMode: '',
    employmentType: '',
    location: company?.location || '',
    salary: '',
    deadline: '',
    totalSeats: '',
    experienceRequired: '',
    skills: [],
    overview: '',
    responsibilities: [],
    qualifications: '',
    perks: [],
  });

  const [showMobilePreviewModal, setShowMobilePreviewModal] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  // Field change helpers
  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddSkill = (newSkill) => {
    if (!formData.skills.includes(newSkill)) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkill],
      }));
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleAddResponsibility = (newResp) => {
    setFormData((prev) => ({
      ...prev,
      responsibilities: [...prev.responsibilities, newResp],
    }));
  };

  const handleRemoveResponsibility = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      responsibilities: prev.responsibilities.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleTogglePerk = (perk) => {
    setFormData((prev) => {
      const exists = prev.perks.includes(perk);
      return {
        ...prev,
        perks: exists
          ? prev.perks.filter((p) => p !== perk)
          : [...prev.perks, perk],
      };
    });
  };

  // Generate job details with the configured Groq LLM.
  const handleAutofillTemplate = async () => {
    if (!formData.title.trim() || !formData.department) {
      toast.error('Enter a job title and select a department before generating a description.');
      return;
    }

    const loadingToast = toast.loading('Groq AI is drafting the job description...', {
      icon: <CareerLoaderMark className="h-5 w-5" />,
    });

    try {
      const res = await axiosPrivate.post('/jobs/ai-generate-description', {
        title: formData.title.trim(),
        department: formData.department,
        targetRole: formData.targetRole,
        skills: formData.skills,
        companyName: company?.name || '',
      });

      const aiData = res.data?.data;
      if (!aiData?.overview || !Array.isArray(aiData.responsibilities)) {
        throw new Error('AI returned an incomplete job description. Please try again.');
      }

      setFormData((prev) => ({
        ...prev,
        title: prev.title.trim() ? prev.title : aiData.title,
        overview: aiData.overview,
        responsibilities: aiData.responsibilities,
        qualifications: aiData.qualifications || prev.qualifications,
        skills: prev.skills.length > 0
          ? prev.skills
          : (aiData.suggestedSkills || prev.skills),
        salary: prev.salary || aiData.salaryGuidance || prev.salary,
        perks: prev.perks.length > 0 ? prev.perks : (aiData.perks || prev.perks),
      }));

      toast.success(`AI generated description for "${aiData.title || formData.title}"!`);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.detail ||
        error.message ||
        'Could not generate the job description.';
      toast.error(message);
    } finally {
      toast.dismiss(loadingToast);
    }
  };

  // Validation
  const validateForm = () => {
    if (!company?.name?.trim()) {
      toast.error('Add your company name in Company Profile before posting a job');
      return false;
    }
    if (!formData.title.trim()) {
      toast.error('Please enter a Job Title / Designation');
      return false;
    }
    if (!formData.location.trim()) {
      toast.error('Please enter a primary Location');
      return false;
    }
    if (!formData.department) {
      toast.error('Please select a department');
      return false;
    }
    if (!formData.workMode) {
      toast.error('Please select a work mode');
      return false;
    }
    if (!formData.employmentType) {
      toast.error('Please select an employment type');
      return false;
    }
    if (!formData.deadline) {
      toast.error('Please select an application deadline');
      return false;
    }
    const totalSeats = Number(formData.totalSeats);
    if (!Number.isInteger(totalSeats) || totalSeats < 1 || totalSeats > 100) {
      toast.error('Select a total headcount between 1 and 100');
      return false;
    }
    if (!/^\d+\+?$/.test(String(formData.experienceRequired || '').trim())) {
      toast.error('Please select the minimum professional experience');
      return false;
    }
    if (formData.skills.length === 0) {
      toast.error('Please add at least 1 required skill');
      return false;
    }
    if (!formData.overview.trim()) {
      toast.error('Please add a job overview');
      return false;
    }
    return true;
  };

  const buildJobPayload = (status = 'Open') => {
    const mappedRoleTarget =
      formData.targetRole === 'student'
        ? 'Internship'
        : formData.targetRole === 'fresh_graduate'
        ? 'Entry-Level'
        : formData.targetRole === 'experienced'
        ? 'Experienced'
        : '';

    return {
      title: formData.title.trim(),
      department: formData.department,
      ...(mappedRoleTarget && { roleTarget: mappedRoleTarget }),
      workMode: formData.workMode,
      employmentType: formData.employmentType,
      jobType: formData.employmentType,
      location: formData.location.trim(),
      salary: formData.salary.trim(),
      deadline: formData.deadline,
      totalSeats: Number(formData.totalSeats),
      experienceRequired: Number.parseInt(formData.experienceRequired, 10),
      skillsRequired: formData.skills,
      description: formData.overview.trim(),
      overview: formData.overview.trim(),
      requirements: formData.responsibilities,
      qualifications: formData.qualifications,
      perks: formData.perks,
      status,
    };
  };

  // React 19: useActionState for job posting form action with automatic pending status
  const [formState, formAction, isSubmitting] = useActionState(
    async (_prevState) => {
      if (!validateForm()) return { success: false, error: 'Validation failed' };

      try {
        // Invoke Context Action (calls backend POST /api/jobs)
        await handleCreateJob(buildJobPayload());
        toast.success('Job published successfully! 🚀');

        // Navigate to Jobs
        await new Promise((resolve) => setTimeout(resolve, 500));
        navigate('/employer/jobs');
        return { success: true, error: null };
      } catch (err) {
        console.error('Error publishing job:', err);
        toast.error('Failed to publish job. Please check all fields.');
        return { success: false, error: err.message };
      }
    },
    { success: false, error: null }
  );

  const handlePublish = (e) => {
    if (e) e.preventDefault();
    formAction();
  };

  // Save as Draft Action
  const handleSaveDraft = async () => {
    if (!validateForm()) return;

    setIsSavingDraft(true);
    try {
      await handleCreateJob(buildJobPayload('Draft'));
      navigate('/employer/jobs');
    } catch {
      // The context reports the API error.
    } finally {
      setIsSavingDraft(false);
    }
  };

  return (
    <div className="space-y-6 2xl:space-y-8 3xl:space-y-10 pb-12">
      {/* Top Header & Breadcrumbs Card */}
      <div className="p-5 sm:p-6 2xl:p-8 3xl:p-10 bg-white border border-slate-200/90 rounded-2xl 2xl:rounded-3xl shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4 2xl:gap-6">
        {/* Breadcrumb + Title */}
        <div>
          <nav className="flex items-center gap-1.5 2xl:gap-2 text-xs 2xl:text-sm 3xl:text-base text-slate-500 mb-1 2xl:mb-2">
            <Link
              to="/employer/dashboard"
              className="hover:text-blue-600 transition-colors flex items-center gap-1 font-medium"
            >
              <Briefcase className="w-3.5 h-3.5 2xl:w-4 2xl:h-4 text-blue-600" />
              <span>Employer</span>
            </Link>
            <ChevronRight className="w-3 h-3 2xl:w-3.5 2xl:h-3.5 text-slate-400" />
            <Link to="/employer/dashboard" className="hover:text-blue-600 transition-colors font-medium">
              Jobs
            </Link>
            <ChevronRight className="w-3 h-3 2xl:w-3.5 2xl:h-3.5 text-slate-400" />
            <span className="text-blue-600 font-bold">Create New Vacancy</span>
          </nav>

          <div className="flex items-center gap-2.5 2xl:gap-3.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl 2xl:text-3xl 3xl:text-4xl 4k:text-5xl font-black text-slate-900 tracking-tight">
              Smart Job Posting Engine
            </h1>
            <span className="inline-flex items-center gap-1 2xl:gap-1.5 text-[11px] 2xl:text-xs 3xl:text-sm font-bold px-2.5 py-0.5 2xl:px-3.5 2xl:py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0 whitespace-nowrap">
              <CheckCircle className="w-3 h-3 2xl:w-4 2xl:h-4 shrink-0" />
              <span className="whitespace-nowrap">Profile Skill Matching</span>
            </span>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex items-center gap-2.5 2xl:gap-3 flex-wrap">
          {/* Save as Draft */}
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isSavingDraft || isSubmitting}
            className="flex items-center gap-1.5 2xl:gap-2 px-3.5 py-2 2xl:px-5 2xl:py-2.5 rounded-xl 2xl:rounded-2xl border border-slate-200 bg-slate-100/90 hover:bg-slate-200 text-slate-700 text-xs 2xl:text-sm 3xl:text-base font-bold transition-all cursor-pointer shadow-2xs disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" />
            <span>{isSavingDraft ? 'Saving Draft...' : 'Save as Draft'}</span>
          </button>

          {/* Preview Job Card (Mobile trigger) */}
          <button
            type="button"
            onClick={() => setShowMobilePreviewModal(true)}
            className="lg:hidden flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-300 text-blue-700 bg-blue-50/60 hover:bg-blue-100 text-xs font-bold transition-all cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Card</span>
          </button>

          {/* Publish Vacancy */}
          <button
            type="button"
            onClick={handlePublish}
            disabled={isSubmitting}
            className="flex items-center gap-2 2xl:gap-2.5 px-5 py-2 2xl:px-6 2xl:py-3 rounded-xl 2xl:rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs 2xl:text-sm 3xl:text-base font-bold transition-all shadow-md shadow-blue-500/20 cursor-pointer disabled:opacity-50 active:scale-95"
          >
            <Send className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" />
            <span>{isSubmitting ? 'Publishing...' : 'Publish Vacancy 🚀'}</span>
          </button>
        </div>
      </div>

      {/* Main Form Body (Split 2 Columns on Large Screens) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 2xl:gap-8 3xl:gap-10 items-start">
        {/* Left Column: Form Steps (7 cols on lg) */}
        <div className="lg:col-span-7 space-y-6 2xl:space-y-8 3xl:space-y-10">
          {/* 1. Target Role Selector */}
          <JobTargetRoleSelector
            targetRole={formData.targetRole}
            department={formData.department}
            onChangeTargetRole={(roleId) => handleFieldChange('targetRole', roleId)}
          />

          {/* 2. Basic Details Form */}
          <JobBasicDetailsForm
            formData={formData}
            onChangeField={handleFieldChange}
          />

          {/* 3. Seats & Quota Input ⭐ CRITICAL PRIVATE HR FIELD */}
          <JobSeatsQuotaInput
            totalSeats={formData.totalSeats}
            onChangeSeats={(count) => handleFieldChange('totalSeats', count)}
          />

          {/* 4. Skills & Experience Baseline */}
          <JobSkillsTagInput
            skills={formData.skills}
            onAddSkill={handleAddSkill}
            onRemoveSkill={handleRemoveSkill}
            experienceRequired={formData.experienceRequired}
            onChangeExperience={(val) => handleFieldChange('experienceRequired', val)}
            department={formData.department}
          />

          {/* 5. Description & Perks Editor */}
          <JobDescriptionEditor
            overview={formData.overview}
            onChangeOverview={(val) => handleFieldChange('overview', val)}
            responsibilities={formData.responsibilities}
            onAddResponsibility={handleAddResponsibility}
            onRemoveResponsibility={handleRemoveResponsibility}
            qualifications={formData.qualifications}
            onChangeQualifications={(val) => handleFieldChange('qualifications', val)}
            perks={formData.perks}
            onTogglePerk={handleTogglePerk}
            onAutofillTemplate={handleAutofillTemplate}
            department={formData.department}
          />

          {/* Bottom Final Action Bar */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 max-w-md">
              <h4 className="text-sm font-bold text-slate-900">Ready to start matching?</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Publishing distributes this vacancy to top-matched students and professionals.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 flex-wrap sm:flex-nowrap">
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isSavingDraft || isSubmitting}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer text-center whitespace-nowrap disabled:opacity-50"
              >
                {isSavingDraft ? 'Saving Draft...' : 'Save as Draft'}
              </button>
              <button
                type="button"
                onClick={handlePublish}
                disabled={isSubmitting}
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold transition-all shadow-md shadow-blue-500/20 cursor-pointer disabled:opacity-50 active:scale-95 whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Publishing...' : 'Publish Vacancy 🚀'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Live Interactive Preview (5 cols on lg) */}
        <div className="hidden lg:block lg:col-span-5">
          <JobPostLivePreview
            jobData={formData}
            companyName={company?.name || ''}
            companyLogo={company?.logoInitials || ''}
            companyLocation={company?.location || ''}
          />
        </div>
      </div>

      {/* Mobile Live Preview Modal */}
      {showMobilePreviewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-xl w-full max-h-[90vh] overflow-y-auto no-scrollbar rounded-2xl bg-white border border-slate-200 shadow-2xl">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">Live Preview</span>
              <button
                type="button"
                onClick={() => setShowMobilePreviewModal(false)}
                className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium cursor-pointer"
              >
                Close Preview
              </button>
            </div>
            <div className="p-2">
              <JobPostLivePreview
                jobData={formData}
                companyName={company?.name || ''}
                companyLogo={company?.logoInitials || ''}
                companyLocation={company?.location || ''}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployerPostJobView;
