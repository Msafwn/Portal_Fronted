import React from 'react';
import { useJobDetails } from './JobDetailsContext';

export const JobDetailsAlgorithmReport = React.memo(({ className = '' }) => {
  const { job } = useJobDetails();
  if (!job) return null;

  const breakdown = job.breakdown || {
    skillsScore: Math.round((job.matchPercentage || 0) * 0.5),
    experienceScore: Math.round((job.matchPercentage || 0) * 0.3),
    educationScore: Math.round((job.matchPercentage || 0) * 0.2),
  };

  return (
    <div className={`bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-3.5 shadow-xs ${className}`}>
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Match Score Breakdown</h2>
          <p className="text-xs text-slate-500">Score based on skills, experience, and education.</p>
        </div>
        <span className="text-lg font-bold text-blue-600">
          {job.matchPercentage}/100
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Skills Compatibility</span>
            <span className="text-xs font-bold text-blue-700">
              {breakdown.skillsScore} / 50
            </span>
          </div>
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              style={{ width: `${(breakdown.skillsScore / 50) * 100}%` }}
              className="bg-blue-600 h-full"
            />
          </div>
          <p className="text-[11px] text-slate-600 leading-tight">
            Matched {job.matchedSkills?.length || 0} core technical competencies requested by {job.company}.
          </p>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Experience Alignment</span>
            <span className="text-xs font-bold text-blue-700">
              {breakdown.experienceScore} / 30
            </span>
          </div>
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              style={{ width: `${(breakdown.experienceScore / 30) * 100}%` }}
              className="bg-blue-600 h-full"
            />
          </div>
          <p className="text-[11px] text-slate-600 leading-tight">
            Experience level ({job.jobType}) closely matches your status.
          </p>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Education Requirement</span>
            <span className="text-xs font-bold text-blue-700">
              {breakdown.educationScore} / 20
            </span>
          </div>
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              style={{ width: `${(breakdown.educationScore / 20) * 100}%` }}
              className="bg-blue-600 h-full"
            />
          </div>
          <p className="text-[11px] text-slate-600 leading-tight">
            Academic qualification aligns with degree requirement in {job.department}.
          </p>
        </div>
      </div>
    </div>
  );
});

export default JobDetailsAlgorithmReport;
