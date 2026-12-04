import { useFetch } from '../../hooks/useFetch';
import { portalService } from '../../services/portalService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import { formatDate } from '../../utils/formatDate';

export default function PaymentStatus() {
  const { data, loading } = useFetch(() => portalService.getSummary(), []);
  const reg = data?.registrations?.[0];

  if (loading) return <Loader />;
  if (!reg) return <p className="text-slateBrand py-10">No registration found.</p>;

  const totalFee = reg.course?.fee || 0;
  const paid = reg.payments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const balance = totalFee - paid;

  return (
    <div className="max-w-xl">
      <h2 className="text-xl font-bold text-navy mb-6">Payment Status</h2>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Fee', value: `${totalFee.toLocaleString()} ETB`, color: 'text-navy' },
          { label: 'Paid', value: `${paid.toLocaleString()} ETB`, color: 'text-emerald-600' },
          { label: 'Balance', value: `${balance.toLocaleString()} ETB`, color: balance > 0 ? 'text-red-600' : 'text-emerald-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white border rounded-xl p-4 text-center">
            <div className="text-xs text-slateBrand uppercase mb-1">{label}</div>
            <div className={`text-lg font-bold ${color}`}>{value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border p-5 mb-6 flex items-center justify-between">
        <span className="text-sm text-slateBrand">Payment Status</span>
        <StatusBadge status={reg.paymentStatus} />
      </div>

      {reg.payments?.length > 0 ? (
        <div className="bg-white rounded-2xl border overflow-hidden">
          <div className="px-5 py-3 border-b bg-slate-50 text-xs font-semibold text-slateBrand uppercase tracking-wide">
            Payment History
          </div>
          {reg.payments.map((p) => (
            <div key={p.id} className="flex items-center justify-between px-5 py-3 border-b last:border-b-0 text-sm">
              <div>
                <div className="font-medium text-navy">{p.amount.toLocaleString()} ETB</div>
                <div className="text-xs text-slateBrand">{p.method} · {formatDate(p.paidAt)}</div>
              </div>
              {p.referenceNo && <span className="text-xs text-slateBrand">Ref: {p.referenceNo}</span>}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slateBrand mt-4">No payments recorded yet.</p>
      )}
    </div>
  );
}
