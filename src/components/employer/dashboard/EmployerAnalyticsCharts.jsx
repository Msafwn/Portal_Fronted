import { useMemo } from 'react';
import { useEmployerPortal } from '../../../context/EmployerPortalContext';

const COLORS = ['bg-blue-600', 'bg-emerald-500', 'bg-amber-500', 'bg-violet-500'];

export const EmployerAnalyticsCharts = () => {
  const { jobs = [], kpiStats } = useEmployerPortal();

  const sectorStats = useMemo(() => {
    const departments = jobs.reduce((counts, job) => {
      const department = job.department?.trim() || 'Department not specified';
      counts.set(
        department,
        (counts.get(department) || 0) + (Number(job.totalSeats) || 0)
      );
      return counts;
    }, new Map());

    return Array.from(departments, ([label, seats], index) => ({
      label,
      seats,
      color: COLORS[index % COLORS.length],
    })).filter((department) => department.seats > 0);
  }, [jobs]);

  const totalSeats = sectorStats.reduce((total, sector) => total + sector.seats, 0);
  const metrics = [
    { label: 'Active openings', value: kpiStats.activeJobsCount },
    { label: 'Total applicants', value: kpiStats.totalApplicantsCount },
    { label: 'Shortlisted', value: kpiStats.shortlistedCount },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 2xl:gap-8 3xl:gap-10">
      <section className="lg:col-span-7 bg-white p-5 sm:p-6 2xl:p-8 3xl:p-10 rounded-2xl 2xl:rounded-3xl border border-slate-200/90 shadow-2xs">
        <h3 className="font-bold text-sm sm:text-base 2xl:text-xl text-slate-900">
          Hiring overview
        </h3>
        <p className="text-xs 2xl:text-sm text-slate-500 mt-1">
          Current recruiting progress
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
          {metrics.map((metric) => (
            <div key={metric.label} className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
              <p className="text-xs font-medium text-slate-500">{metric.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{metric.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lg:col-span-5 bg-white p-5 sm:p-6 2xl:p-8 3xl:p-10 rounded-2xl 2xl:rounded-3xl border border-slate-200/90 shadow-2xs">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-bold text-sm sm:text-base 2xl:text-xl text-slate-900">
              Seats by department
            </h3>
            <p className="text-xs 2xl:text-sm text-slate-500 mt-1">
              {totalSeats} total seats across posted jobs
            </p>
          </div>
        </div>

        {sectorStats.length > 0 ? (
          <div className="space-y-4 mt-5">
            {sectorStats.map((sector) => (
              <div key={sector.label}>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="text-slate-600 truncate">{sector.label}</span>
                  <span className="font-semibold text-slate-800 shrink-0">{sector.seats}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden mt-1.5">
                  <div
                    className={`h-full rounded-full ${sector.color}`}
                    style={{ width: `${(sector.seats / totalSeats) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 mt-5">
            {jobs.length > 0
              ? 'No seat capacity available for the posted jobs.'
              : 'Post a job to see seat allocation.'}
          </p>
        )}
      </section>
    </div>
  );
};

export default EmployerAnalyticsCharts;
