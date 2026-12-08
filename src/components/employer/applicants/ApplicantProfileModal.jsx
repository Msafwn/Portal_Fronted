import {
  X,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Phone,
  GraduationCap,
  Briefcase,
  Calendar,
  ExternalLink,
  FileText,
  Download,
} from 'lucide-react';
import { axiosPrivate } from '../../../services/apiClient';

export const ApplicantProfileModal = ({
  isOpen,
  onClose,
  applicant,
  onShortlist,
  onScheduleClick,
  onReject,
}) => {
  if (!isOpen || !applicant) return null;

  const score = applicant.atsMatchScore ?? 0;
  const matchedSkills = applicant.atsMatchedSkills || [];
  const missingSkills = applicant.atsMissingSkills || [];
  const requiredSkillsCount = applicant.atsRequiredSkills?.length || 0;
  const academicCredentials = Array.isArray(applicant.academicCredentials)
    ? applicant.academicCredentials
    : [];
  const professionalExperience = Array.isArray(applicant.professionalExperience)
    ? applicant.professionalExperience
    : [];
  const legacyEducation =
    applicant.education && applicant.education !== 'Not provided'
      ? applicant.education
      : '';
  const legacyExperience =
    applicant.experienceYears && applicant.experienceYears !== 'Not provided'
      ? applicant.experienceYears
      : '';
  const resumeUrl =
    typeof applicant.resumeUrl === 'string' &&
    /^(https?:\/\/|\/|blob:)/i.test(applicant.resumeUrl.trim())
      ? applicant.resumeUrl.trim()
      : '';
  const storedResumeMatch = resumeUrl.match(/^\/uploads\/resumes\/([^/]+)$/i);
  const resumeAccessUrl = storedResumeMatch
    ? axiosPrivate.getUri({
        url: `/candidate/resume/${encodeURIComponent(storedResumeMatch[1])}`,
      })
    : resumeUrl;
  const isShortlisted = applicant.status === 'Shortlisted';
  const isRejected = applicant.status === 'Rejected';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-2xl 2xl:max-w-4xl 3xl:max-w-5xl rounded-2xl 2xl:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 2xl:px-8 2xl:py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5 2xl:gap-3.5">
            <span className="text-xs 2xl:text-sm 3xl:text-base font-bold uppercase tracking-wider text-slate-500">
              Candidate Dossier
            </span>
            <span className="w-1.5 h-1.5 2xl:w-2 2xl:h-2 rounded-full bg-slate-300" />
            <span className="text-xs 2xl:text-sm 3xl:text-base text-slate-600 font-medium">ID: {applicant.id}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 2xl:p-2 rounded-lg 2xl:rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 2xl:w-6 2xl:h-6" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 2xl:p-8 space-y-6 2xl:space-y-8 overflow-y-auto flex-1 text-xs sm:text-sm 2xl:text-base">
          {/* Top Profile Card */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50/80 border border-slate-200/80">
            <div className="flex items-center gap-3.5">
              {applicant.avatar ? (
                <img
                  src={applicant.avatar}
                  alt={applicant.name}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-2xs shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xl shrink-0">
                  {applicant.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg font-bold text-slate-900">{applicant.name}</h3>
                  <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                    {applicant.roleTarget || 'Not specified'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 font-medium mt-0.5">
                  Applied for: <strong className="text-slate-900">{applicant.appliedJobTitle}</strong>
                </p>
                <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {applicant.email}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {applicant.phone || 'Not provided'}
                  </span>
                </div>
              </div>
            </div>

            {/* Live profile skill match */}
            <div className="text-right sm:border-l sm:border-slate-200 sm:pl-4 shrink-0 flex flex-col items-end">
              <div className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-sm font-extrabold bg-blue-50 text-blue-800 border border-blue-200">
                <FileText className="w-4 h-4 text-blue-600" />
                <span>{applicant.atsMatchScore == null ? 'N/A' : `${score}% Skill Match`}</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {matchedSkills.length} of {requiredSkillsCount} required skills listed
              </p>
            </div>
          </div>

          {/* Resume access */}
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Candidate Resume</h4>
                  <p className="mt-1 text-xs text-slate-500">
                    {resumeUrl
                      ? applicant.resumeFileName || 'Uploaded resume'
                      : 'No resume uploaded'}
                  </p>
                </div>
              </div>
              {resumeUrl ? (
                <div className="flex items-center gap-2">
                  <a
                    href={resumeAccessUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View Resume
                  </a>
                  <a
                    href={resumeAccessUrl}
                    download={applicant.resumeFileName || 'candidate-resume'}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                </div>
              ) : null}
            </div>
          </section>

          {/* Live profile skill match */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              <span>Profile Skill Match</span>
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">
                  Required skills found: {matchedSkills.length} / {requiredSkillsCount}
                </span>
                <span className="font-bold text-slate-900">
                  {applicant.atsMatchScore == null ? 'Not available' : `${score}%`}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{ width: `${applicant.atsMatchScore == null ? 0 : score}%` }}
                />
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                Calculated from the candidate&apos;s saved profile skills against this job&apos;s required skills.
              </p>
            </div>
          </div>

          {/* Education & Experience Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                <span>Academic Credentials</span>
              </span>
              {academicCredentials.length > 0 ? (
                <div className="mt-2 space-y-3">
                  {academicCredentials.map((credential, index) => {
                    const details = [
                      credential.field,
                      credential.graduationYear,
                      credential.cgpa ? `CGPA ${credential.cgpa}` : '',
                      credential.status,
                    ].filter(Boolean);

                    return (
                      <div key={`${credential.degree}-${credential.institute}-${index}`}>
                        <p className="text-xs font-bold text-slate-900">
                          {credential.degree || credential.field || 'Education'}
                        </p>
                        {credential.institute && (
                          <p className="mt-0.5 text-xs text-slate-600">
                            {credential.institute}
                          </p>
                        )}
                        {details.length > 0 && (
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {details.join(' • ')}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs font-bold text-slate-900">
                  {legacyEducation || 'No education details provided'}
                </p>
              )}
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                <span>Professional Experience</span>
              </span>
              {professionalExperience.length > 0 ? (
                <div className="mt-2 space-y-3">
                  {professionalExperience.map((experience, index) => {
                    const dateRange = [
                      experience.startDate
                        ? new Date(experience.startDate).getFullYear()
                        : '',
                      experience.current
                        ? 'Present'
                        : experience.endDate
                          ? new Date(experience.endDate).getFullYear()
                          : '',
                    ].filter(Boolean);
                    const duration = experience.duration || dateRange.join(' – ');

                    return (
                      <div key={`${experience.title}-${experience.company}-${index}`}>
                        <p className="text-xs font-bold text-slate-900">
                          {experience.title || 'Experience'}
                          {experience.type === 'project' ? ' · Project' : ''}
                        </p>
                        {(experience.company || duration) && (
                          <p className="mt-0.5 text-xs text-slate-600">
                            {[experience.company, duration].filter(Boolean).join(' · ')}
                          </p>
                        )}
                        {experience.location && (
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {experience.location}
                          </p>
                        )}
                        {experience.description && (
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                            {experience.description}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs font-bold text-slate-900">
                  {legacyExperience || 'No professional experience provided'}
                </p>
              )}
            </div>
          </div>

          {/* Matched vs Missing Skills */}
          <div className="space-y-3">
            {/* Matched Skills */}
            <div>
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Required Skills Found in Profile ({matchedSkills.length})</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {matchedSkills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1"
                  >
                    <span>✓</span>
                    <span>{skill}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Missing Skills / Growth Gaps */}
            {missingSkills.length > 0 && (
              <div className="pt-1">
                <span className="text-xs font-bold text-amber-800 uppercase tracking-wider block mb-1.5 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>Required Skills Not Listed ({missingSkills.length})</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {missingSkills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1"
                    >
                      <span>⚠</span>
                      <span>{skill}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Interview Details if Scheduled */}
          {applicant.interview && (
            <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-1.5">
              <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs uppercase tracking-wider">
                <Calendar className="w-4 h-4 text-indigo-600" />
                <span>Scheduled Interview Details</span>
              </div>
              <p className="text-xs text-indigo-800">
                <strong>When:</strong> {applicant.interview.date} at {applicant.interview.time}
              </p>
              <p className="text-xs text-indigo-800">
                <strong>Format:</strong> {applicant.interview.mode}
              </p>
              {applicant.interview.linkOrRoom && (
                <p className="text-xs text-indigo-800 break-all">
                  <strong>Room / Link:</strong> {applicant.interview.linkOrRoom}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/80">
          <div className="flex items-center gap-2">
            {!isRejected ? (
              <button
                type="button"
                onClick={() => {
                  onReject(applicant.id);
                  onClose();
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 hover:text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                Reject Candidate
              </button>
            ) : (
              <span className="text-xs font-semibold text-rose-600 px-3 py-1.5 bg-rose-50 rounded-lg border border-rose-200">
                Marked as Rejected
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Shortlist Button */}
            {!isShortlisted ? (
              <button
                type="button"
                onClick={() => {
                  onShortlist(applicant.id);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors cursor-pointer"
              >
                ⭐ Shortlist Candidate
              </button>
            ) : (
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg flex items-center gap-1">
                ✓ Shortlisted
              </span>
            )}

            {/* Schedule Interview CTA */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onScheduleClick(applicant);
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-xs hover:shadow transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Schedule Interview</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicantProfileModal;
