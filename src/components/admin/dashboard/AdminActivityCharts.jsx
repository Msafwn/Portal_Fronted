import Chart from 'react-apexcharts';
import { PieChart as PieIcon } from 'lucide-react';
import { useAdminPortal } from '../../../context/AdminPortalContext';

export const AdminActivityCharts = () => {
  const { chartsData } = useAdminPortal();

  const latestCandidateCount = chartsData.registrationTrends.candidates.at(-1) || 0;
  const latestEmployerCount = chartsData.registrationTrends.employers.at(-1) || 0;

  // 2. University Faculty Distribution Donut Chart
  const totalStudentsInDisciplines = chartsData.disciplineBreakdown.series.reduce((a, b) => a + b, 0);

  const disciplineOptions = {
    chart: {
      type: 'donut',
      height: 320,
      fontFamily: 'Inter, system-ui, sans-serif',
    },
    colors: ['#2563eb', '#10b981', '#f59e0b', '#06b6d4'],
    labels: chartsData.disciplineBreakdown.labels,
    dataLabels: { enabled: false },
    legend: {
      position: 'bottom',
      fontSize: '12px',
      fontWeight: 600,
      labels: { colors: '#475569' },
      markers: { radius: 6 },
    },
    plotOptions: {
      pie: {
        donut: {
          size: '72%',
          labels: {
            show: true,
            total: {
              show: true,
              label: 'Total Users',
              fontSize: '13px',
              fontWeight: 600,
              color: '#64748b',
              formatter: () => `${totalStudentsInDisciplines}`,
            },
            value: {
              fontSize: '24px',
              fontWeight: 800,
              color: '#0f172a',
            },
          },
        },
      },
    },
    tooltip: {
      theme: 'light',
      y: {
        formatter: (val) => `${val} Candidates (${Math.round((val / totalStudentsInDisciplines) * 100)}%)`,
      },
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 2xl:gap-6">
      {/* 1. Registration summary */}
      <div className="lg:col-span-7 bg-white p-4 sm:p-5 2xl:p-6 rounded-xl border border-slate-200 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3 min-w-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="font-semibold text-sm sm:text-base 2xl:text-lg text-slate-900 flex items-center gap-2 truncate">
                <span className="truncate">Registrations</span>
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">Latest totals</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Candidates</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{latestCandidateCount.toLocaleString()}</p>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Employers</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{latestEmployerCount.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* 2. Right Chart: Faculty Discipline Breakdown (5 cols) */}
      <div className="lg:col-span-5 bg-white p-4 sm:p-5 2xl:p-6 rounded-xl border border-slate-200 space-y-3">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3 min-w-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="font-semibold text-sm sm:text-base 2xl:text-lg text-slate-900 flex items-center gap-2 truncate">
                <PieIcon className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="truncate">Faculty Distribution</span>
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              Candidate segmentation by discipline, including other
            </p>
          </div>
        </div>

        {/* Apex Donut Chart */}
        <div className="pt-1 flex items-center justify-center">
          <Chart
            options={disciplineOptions}
            series={chartsData.disciplineBreakdown.series}
            type="donut"
            height={320}
          />
        </div>
      </div>
    </div>
  );
};

export default AdminActivityCharts;
