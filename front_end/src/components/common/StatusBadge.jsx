const STATUS_STYLES = {
  PENDING: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-emerald-100 text-emerald-800',
  REJECTED: 'bg-red-100 text-red-800',
  PAID: 'bg-emerald-100 text-emerald-800',
  PARTIAL: 'bg-sky-100 text-sky-800',
  UNPAID: 'bg-rose-100 text-rose-800',
  VALID: 'bg-emerald-100 text-emerald-800',
  REVOKED: 'bg-red-100 text-red-800',
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toUpperCase();
  const cls = STATUS_STYLES[key] || 'bg-slate-100 text-slate-700';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cls}`}>
      {key || 'N/A'}
    </span>
  );
}
