import { useFetch } from '../../hooks/useFetch';
import { portalService } from '../../services/portalService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import { Link } from 'react-router-dom';

export default function PortalDashboard() {
  const { data, loading } = useFetch(() => portalService.getSummary(), []);

  if (loading) return <Loader />;

  const reg = data?.registrations?.[0];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-navy">Welcome back, {data?.user?.fullName?.split(' ')[0]} 👋</h2>
        <p className="text-sm text-slateBrand mt-1">Here's a summary of your enrollment status.</p>
      </div>

      {reg ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            { label: 'Registration No.', value: reg.registrationNo },
            { label: 'Course', value: reg.course?.title || reg.courseId },
            { label: 'Shift', value: reg.shift },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white rounded-xl border p-5">
              <div className="text-xs text-slateBrand uppercase tracking-wide mb-1">{label}</div>
              <div className="font-bold text-navy">{value}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border p-8 text-center">
          <p className="text-slateBrand mb-4">You haven't submitted a registration yet.</p>
          <Link to="/register" className="bg-gold text-navy font-semibold px-5 py-2.5 rounded-lg hover:brightness-95">
            Register Now
          </Link>
        </div>
      )}

      {reg && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl border p-5 flex items-center justify-between">
            <div>
              <div className="text-xs text-slateBrand uppercase tracking-wide mb-1">Approval Status</div>
              <StatusBadge status={reg.approvalStatus} />
            </div>
            <Link to="/portal/approval" className="text-xs text-brandBlue hover:underline">View details →</Link>
          </div>
          <div className="bg-white rounded-xl border p-5 flex items-center justify-between">
            <div>
              <div className="text-xs text-slateBrand uppercase tracking-wide mb-1">Payment Status</div>
              <StatusBadge status={reg.paymentStatus} />
            </div>
            <Link to="/portal/payments" className="text-xs text-brandBlue hover:underline">View details →</Link>
          </div>
        </div>
      )}
    </div>
  );
}
