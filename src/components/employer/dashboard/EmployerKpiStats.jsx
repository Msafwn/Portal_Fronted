import {
  Briefcase,
  Users,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useEmployerPortal } from '../../../context/EmployerPortalContext';

export const EmployerKpiStats = () => {
  const { kpiStats } = useEmployerPortal();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 2xl:gap-4 3xl:gap-5">
      {/* 1. Active Jobs Card */}
      <div className="p-3 sm:p-4 2xl:p-5 3xl:p-6 rounded-xl 2xl:rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2 2xl:mb-3">
            <span className="text-[11px] 2xl:text-xs 3xl:text-sm font-semibold uppercase tracking-normal text-slate-500 whitespace-nowrap truncate min-w-0">
              Active Job Openings
            </span>
            <div className="p-1.5 2xl:p-2 rounded-lg 2xl:rounded-xl bg-blue-50 text-blue-600 shrink-0">
              <Briefcase className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-1.5 2xl:gap-2 mb-1 flex-wrap">
            <span className="text-lg sm:text-xl 2xl:text-2xl 3xl:text-3xl 4k:text-4xl font-bold text-slate-900 tracking-tight">
              {kpiStats.activeJobsCount}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] 2xl:text-xs 3xl:text-sm text-slate-500 border-t border-slate-100 pt-2 2xl:pt-3 mt-2 2xl:mt-3 whitespace-nowrap">
          <span>Active departments</span>
          <span className="text-slate-800 font-semibold">{kpiStats.activeDepartmentCount}</span>
        </div>
      </div>

      {/* 2. Total Applicants Pool */}
      <div className="p-3 sm:p-4 2xl:p-5 3xl:p-6 rounded-xl 2xl:rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2 2xl:mb-3">
            <span className="text-[11px] 2xl:text-xs 3xl:text-sm font-semibold uppercase tracking-normal text-slate-500 whitespace-nowrap truncate min-w-0">
              Total Candidates
            </span>
            <div className="p-1.5 2xl:p-2 rounded-lg 2xl:rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
              <Users className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-1.5 2xl:gap-2 mb-1 flex-wrap">
            <span className="text-lg sm:text-xl 2xl:text-2xl 3xl:text-3xl 4k:text-4xl font-bold text-slate-900 tracking-tight">
              {kpiStats.totalApplicantsCount}
            </span>
            <span className="text-[11px] 2xl:text-xs text-indigo-700 font-bold flex items-center bg-indigo-50 px-1.5 py-0.5 2xl:px-2 2xl:py-0.5 rounded-full border border-indigo-200 whitespace-nowrap">
              <Sparkles className="w-3 h-3 mr-1" />
              {kpiStats.highMatchCount} high skill matches
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] 2xl:text-xs 3xl:text-sm text-slate-500 border-t border-slate-100 pt-2 2xl:pt-3 mt-2 2xl:mt-3 whitespace-nowrap">
          <span>Profile skills matched</span>
          <span className="text-blue-600 font-semibold">From API</span>
        </div>
      </div>

      {/* 3. Shortlisted Talent */}
      <div className="p-3 sm:p-4 2xl:p-5 3xl:p-6 rounded-xl 2xl:rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2 2xl:mb-3">
            <span className="text-[11px] 2xl:text-xs 3xl:text-sm font-semibold uppercase tracking-normal text-slate-500 whitespace-nowrap truncate min-w-0">
              Shortlisted Talent
            </span>
            <div className="p-1.5 2xl:p-2 rounded-lg 2xl:rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" />
            </div>
          </div>

          <div className="flex items-baseline gap-1.5 2xl:gap-2 mb-1 flex-wrap">
            <span className="text-lg sm:text-xl 2xl:text-2xl 3xl:text-3xl 4k:text-4xl font-bold text-slate-900 tracking-tight">
              {kpiStats.shortlistedCount}
            </span>
            <span className="text-[11px] 2xl:text-xs text-emerald-700 font-bold flex items-center bg-emerald-50 px-1.5 py-0.5 2xl:px-2 2xl:py-0.5 rounded-full border border-emerald-200 whitespace-nowrap">
              {kpiStats.interviewScheduledCount} interviews scheduled
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] 2xl:text-xs 3xl:text-sm text-slate-500 border-t border-slate-100 pt-2 2xl:pt-3 mt-2 2xl:mt-3 whitespace-nowrap">
          <span>Average Match</span>
          <span className="text-emerald-700 font-semibold">
            {kpiStats.averageSkillMatch == null
              ? 'No data'
              : `${kpiStats.averageSkillMatch}%`}
          </span>
        </div>
      </div>

    </div>
  );
};

export default EmployerKpiStats;
