export const SupportTicketList = ({ className = '' }) => (
  <div className={`bg-white rounded-3xl border border-slate-200 p-6 shadow-xs ${className}`}>
    <h3 className="text-sm font-bold text-slate-900">Support history</h3>
    <p className="mt-2 text-sm text-slate-600">
      Ticket history is unavailable because this portal is not connected to a support service.
    </p>
  </div>
);

export default SupportTicketList;
