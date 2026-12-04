import { useLocation, Link } from 'react-router-dom';
import { registrationService } from '../services/registrationService';
import BackButton from '../components/common/BackButton';

export default function RegisterSuccess() {
  const { state } = useLocation();
  const reg = state?.registration;

  if (!reg) {
    return (
      <div className="text-center py-24">
        <h2 className="text-2xl font-bold text-navy">No registration data found.</h2>
        <Link to="/register" className="text-brandBlue hover:underline mt-4 block">Start Registration</Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center">
      <div className="text-6xl mb-6">🎉</div>
      <div className="bg-white rounded-2xl border shadow-sm p-8">
        <div className="text-xs font-bold text-gold uppercase tracking-widest mb-2">Registration Successful</div>
        <h1 className="text-2xl font-extrabold text-navy mb-2">Welcome to Dream Production!</h1>
        <p className="text-slateBrand text-sm mb-6">
          Your registration has been submitted and is pending approval. You will receive confirmation via phone.
        </p>

        <div className="bg-navy/5 rounded-xl p-5 mb-6 text-left space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slateBrand">Registration No.</span>
            <span className="font-bold text-navy">{reg.registrationNo}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slateBrand">Name</span>
            <span className="font-bold text-navy">{reg.fullName}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slateBrand">Status</span>
            <span className="font-semibold text-amber-600">Pending Review</span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <a
            href={registrationService.getPdfUrl(reg.registrationNo)}
            target="_blank"
            rel="noreferrer"
            className="block bg-gold text-navy font-semibold px-6 py-3 rounded-xl hover:brightness-95"
          >
            📄 Download Registration PDF
          </a>
          <Link
            to="/portal"
            className="block border-2 border-navy text-navy font-semibold px-6 py-3 rounded-xl hover:bg-navy hover:text-white transition"
          >
            Go to Student Portal
          </Link>
          <div className="pt-2">
            <BackButton to="/" label="Back to Home" />
          </div>
        </div>
      </div>
    </div>
  );
}
