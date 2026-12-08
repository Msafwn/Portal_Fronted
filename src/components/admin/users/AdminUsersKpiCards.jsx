import { Users, GraduationCap, Briefcase, ShieldAlert } from 'lucide-react';

export const AdminUsersKpiCards = ({ candidates }) => {
  const total = candidates.length;
  const students = candidates.filter((c) => c.role === 'student').length;
  const graduates = candidates.filter((c) => c.role === 'fresh_graduate').length;
  const professionals = candidates.filter((c) => c.role === 'professional').length;
  const activeCount = candidates.filter((c) => c.status === 'active').length;
  const bannedCount = candidates.filter((c) => c.status === 'banned').length;

  const cards = [
    {
      title: 'Active Candidates',
      value: `${activeCount} / ${total}`,
      suffix: null,
      subLabel: `${Math.round((activeCount / (total || 1)) * 100)}% verified active roster`,
      tag: 'Verified Access',
      icon: Users,
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      borderColor: 'border-blue-100',
    },
    {
      title: 'Enrolled Students',
      value: students,
      suffix: null,
      subLabel: 'University scholars exploring internships & AI jobs',
      tag: `${Math.round((students / (total || 1)) * 100)}% of total pool`,
      icon: GraduationCap,
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-600',
      borderColor: 'border-indigo-100',
    },
    {
      title: 'Fresh Graduates',
      value: graduates,
      suffix: null,
      subLabel: 'Degree holders actively matched to entry roles',
      tag: 'Available Now',
      icon: Briefcase,
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      borderColor: 'border-emerald-100',
    },
    {
      title: 'Professionals',
      value: professionals,
      suffix: 'Pros',
      subLabel: `${bannedCount} ${bannedCount === 1 ? 'account' : 'accounts'} suspended for compliance review`,
      tag: bannedCount > 0 ? `${bannedCount} Suspended` : 'All Compliant',
      icon: ShieldAlert,
      bgColor: bannedCount > 0 ? 'bg-rose-50' : 'bg-purple-50',
      textColor: bannedCount > 0 ? 'text-rose-600' : 'text-purple-600',
      borderColor: bannedCount > 0 ? 'border-rose-100' : 'border-purple-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 2xl:gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
                <span
                  className="text-[11px] 2xl:text-xs font-semibold text-slate-500 uppercase tracking-normal truncate whitespace-nowrap min-w-0"
                  title={card.title}
                >
                  {card.title}
                </span>
                <div
                  className={`w-8 h-8 rounded-lg ${card.bgColor} ${card.textColor} border ${card.borderColor} flex items-center justify-center shrink-0`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="flex items-baseline gap-1.5 2xl:gap-2 flex-wrap">
                <span className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {card.value}
                </span>
                {card.suffix && (
                  <span className="text-xs font-semibold text-slate-500">
                    {card.suffix}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-500 mt-1 font-medium leading-relaxed line-clamp-2">
                {card.subLabel}
              </p>
            </div>

            <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between gap-1.5 text-[11px]">
              <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md truncate max-w-[72%] shrink min-w-0">
                {card.tag}
              </span>
              <span className="text-slate-400 font-medium whitespace-nowrap shrink-0 text-[10.5px]">
                Live Roster
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AdminUsersKpiCards;
