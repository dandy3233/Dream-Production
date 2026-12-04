import { useFetch } from '../../hooks/useFetch';
import { portalService } from '../../services/portalService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import { formatDate } from '../../utils/formatDate';

const timeline = {
  PENDING: ['Submitted', 'Under Review'],
  APPROVED: ['Submitted', 'Under Review', 'Approved ✓'],
  REJECTED: ['Submitted', 'Under Review', 'Rejected ✗'],
};

export default function ApprovalStatus() {
  const { data, loading } = useFetch(() => portalService.getSummary(), []);
  const reg = data?.registrations?.[0];

  if (loading) return <Loader />;
  if (!reg) return <p className="text-slateBrand py-10">No registration found.</p>;

  const steps = timeline[reg.approvalStatus] || timeline.PENDING;

  return (
    <div className="max-w-xl">
      <h2 className="text-xl font-bold text-navy mb-6">Approval Status</h2>

      <div className="bg-white rounded-2xl border p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-slateBrand text-sm">Current Status</span>
          <StatusBadge status={reg.approvalStatus} />
        </div>
        {reg.reviewedAt && (
          <p className="text-sm text-slateBrand">Reviewed on: {formatDate(reg.reviewedAt)}</p>
        )}
        {reg.officeRemarks && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
            <strong>Admin Remarks:</strong> {reg.officeRemarks}
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="relative pl-6 border-l-2 border-gold/40 space-y-6">
        {steps.map((step, i) => {
          const done = i < steps.length - 1 || reg.approvalStatus !== 'PENDING';
          return (
            <div key={step} className="relative">
              <div className={`absolute -left-9 top-0.5 w-4 h-4 rounded-full border-2 ${done ? 'bg-gold border-gold' : 'bg-white border-slate-300'}`} />
              <p className={`text-sm font-medium ${done ? 'text-navy' : 'text-slateBrand'}`}>{step}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
