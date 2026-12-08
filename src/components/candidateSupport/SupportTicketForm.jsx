import { MessageSquare } from 'lucide-react';

export const SupportTicketForm = ({ className = '' }) => (
  <div className={`bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-3 ${className}`}>
    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
      <MessageSquare className="w-5 h-5 text-blue-600" />
      <span>Support requests</span>
    </h2>
    <p className="text-sm text-slate-600">
      Support ticket submission is not connected yet. No request has been sent.
    </p>
  </div>
);

export default SupportTicketForm;
