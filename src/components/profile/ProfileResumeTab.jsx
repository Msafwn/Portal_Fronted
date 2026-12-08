import {
  FileText,
  Upload,
  CheckCircle2,
  Check,
  GraduationCap,
  Briefcase,
} from 'lucide-react';
import { useProfile } from './ProfileContext';

export const ProfileResumeTab = ({ className = '' }) => {
  const {
    uploadedResume,
    resumeSize,
    profile,
    isUploading,
    handleResumeUpload,
    candidateSkills,
    resumeDraft,
    setResumeDraft,
    isConfirmingResumeDraft,
    confirmResumeDraft,
  } = useProfile();
  const hasResume = Boolean(uploadedResume || profile.resumeUrl);
  const updateDraft = (field, index, patch) => {
    setResumeDraft((current) => ({
      ...current,
      [field]: (current?.[field] || []).map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item
      ),
    }));
  };

  return (
    <div className={`space-y-6 pb-24 sm:pb-28 ${className}`}>
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-6 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Resume & Professional CV
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Upload your latest resume (PDF/DOCX) to keep your profile details up to date.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-50/90 via-indigo-50/50 to-slate-50/50 border border-blue-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                {uploadedResume || 'No resume uploaded'}
              </h4>
              {uploadedResume ? (
                <>
                  <p className="text-xs text-slate-500">
                    Size: {resumeSize || 'Unknown'} • Uploaded on {profile.resumeUploadedDate || 'Recent'}
                  </p>
                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-700 font-bold mt-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Uploaded & Synced with Profile</span>
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-500">
                  Upload your resume so employers can review it with your application.
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer shadow-xs inline-flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" />
              <span>
                {isUploading
                  ? 'Uploading...'
                  : hasResume
                    ? 'Replace Resume'
                    : 'Upload Resume'}
              </span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeUpload}
                disabled={isUploading}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {resumeDraft && (
          <div className="space-y-5 rounded-2xl border border-blue-200 bg-blue-50/40 p-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Review Detected Resume Information</h3>
              <p className="text-xs text-slate-500 mt-1">
                Select and edit only the details you want to add to your profile.
              </p>
            </div>

            {(resumeDraft.skills || []).length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {(resumeDraft.skills || []).map((item, index) => (
                    <label key={`${item.name}-${index}`} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700">
                      <input
                        type="checkbox"
                        checked={item.selected}
                        onChange={() => updateDraft('skills', index, { selected: !item.selected })}
                        className="accent-blue-600"
                      />
                      <input
                        value={item.name}
                        onChange={(event) => updateDraft('skills', index, { name: event.target.value })}
                        className="min-w-20 border-0 bg-transparent outline-none"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {(resumeDraft.education || []).length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-blue-600" /> Education
                </p>
                {(resumeDraft.education || []).map((item, index) => (
                  <label key={index} className="grid grid-cols-1 sm:grid-cols-12 gap-2 rounded-xl border border-slate-200 bg-white p-3">
                    <input type="checkbox" checked={item.selected} onChange={() => updateDraft('education', index, { selected: !item.selected })} className="sm:col-span-1 accent-blue-600" />
                    <input value={item.degree || ''} onChange={(event) => updateDraft('education', index, { degree: event.target.value })} placeholder="Degree" className="sm:col-span-4 rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                    <input value={item.institute || ''} onChange={(event) => updateDraft('education', index, { institute: event.target.value })} placeholder="Institute" className="sm:col-span-5 rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                    <input value={item.graduationYear || item.endYear || ''} onChange={(event) => updateDraft('education', index, { graduationYear: event.target.value })} placeholder="Year" className="sm:col-span-2 rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                  </label>
                ))}
              </div>
            )}

            {(resumeDraft.experience || []).length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-blue-600" /> Experience / Projects
                </p>
                {(resumeDraft.experience || []).map((item, index) => (
                  <label key={index} className="grid grid-cols-1 sm:grid-cols-12 gap-2 rounded-xl border border-slate-200 bg-white p-3">
                    <input type="checkbox" checked={item.selected} onChange={() => updateDraft('experience', index, { selected: !item.selected })} className="sm:col-span-1 accent-blue-600" />
                    <input value={item.title || ''} onChange={(event) => updateDraft('experience', index, { title: event.target.value })} placeholder="Job / project title" className="sm:col-span-4 rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                    <input value={item.company || ''} onChange={(event) => updateDraft('experience', index, { company: event.target.value })} placeholder="Company / organization" className="sm:col-span-4 rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                    <input value={item.duration || ''} onChange={(event) => updateDraft('experience', index, { duration: event.target.value })} placeholder="Duration" className="sm:col-span-3 rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                  </label>
                ))}
              </div>
            )}

            {(resumeDraft.certifications || []).length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700">Certifications</p>
                {(resumeDraft.certifications || []).map((item, index) => (
                  <label key={index} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                    <input type="checkbox" checked={item.selected} onChange={() => updateDraft('certifications', index, { selected: !item.selected })} className="accent-blue-600" />
                    <input value={item.name || ''} onChange={(event) => updateDraft('certifications', index, { name: event.target.value })} className="w-full border-0 bg-transparent outline-none" />
                  </label>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setResumeDraft(null)} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">
                Skip
              </button>
              <button
                type="button"
                disabled={isConfirmingResumeDraft}
                onClick={() => confirmResumeDraft({
                  skills: (resumeDraft.skills || []).filter((item) => item.selected && item.name.trim()).map((item) => item.name.trim()),
                  education: (resumeDraft.education || []).filter((item) => item.selected),
                  experience: (resumeDraft.experience || []).filter((item) => item.selected),
                  certifications: (resumeDraft.certifications || []).filter((item) => item.selected),
                })}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isConfirmingResumeDraft ? 'Saving...' : 'Confirm & Add to Profile'}
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3 pt-1">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Detected Core Competencies & Skills
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Synchronized with your profile for automated role compatibility scoring.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {candidateSkills.map((s) => (
              <span
                key={s}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100/90 text-slate-700 border border-slate-200/80 flex items-center gap-1 hover:bg-slate-200/70 transition-colors"
              >
                <Check className="w-3 h-3 text-emerald-600" />
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileResumeTab;
