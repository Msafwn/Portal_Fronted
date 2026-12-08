export const SupportContactCards = ({ className = '' }) => (
  <div className={`rounded-2xl border border-amber-200 bg-amber-50 p-5 ${className}`}>
    <h3 className="text-sm font-bold text-amber-900">Support contact details unavailable</h3>
    <p className="mt-1 text-xs text-amber-800">
      No verified support email, service hours, or office location is configured.
    </p>
  </div>
);

export default SupportContactCards;
