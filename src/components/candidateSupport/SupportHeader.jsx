import { Headphones } from 'lucide-react';

export const SupportHeader = ({ className = '' }) => {
  return (
    <div className={`p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white shadow-xs border border-blue-900/30 relative overflow-hidden ${className}`}>
      <div className="relative z-10 space-y-1.5 max-w-xl">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/10 text-cyan-300 border border-white/15">
          <Headphones className="w-3 h-3 text-cyan-300" />
          <span>Candidate Support</span>
        </div>
        <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
          Help & Support Desk
        </h1>
        <p className="text-xs text-blue-100/80 leading-relaxed">
          Support ticket submission and contact details are not configured in this portal.
        </p>
      </div>
    </div>
  );
};

export default SupportHeader;
