import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useJobDetails } from './JobDetailsContext';

export const JobDetailsOverviewCard = ({ className = '' }) => {
  const { job } = useJobDetails();
  if (!job) return null;

  return (
    <div className={`bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-3 shadow-xs ${className}`}>
      <h2 className="text-base font-semibold text-slate-900">Role Overview</h2>
      <p className="text-xs text-slate-600 leading-relaxed">{job.description}</p>

      <h3 className="text-sm font-semibold text-slate-900 pt-1">Skills Match</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
          <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-2">
            Matched Skills ({job.matchedSkills?.length || 0})
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(job.matchedSkills || []).map((s) => (
              <span
                key={s}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-white text-slate-700 border border-slate-200"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
          <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider block mb-2">
            Skills to Learn ({job.missingSkills?.length || 0})
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(job.missingSkills || []).map((s) => (
              <span
                key={s}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-white text-slate-700 border border-slate-200"
              >
                <AlertCircle className="w-3 h-3 text-amber-600" />
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetailsOverviewCard;
