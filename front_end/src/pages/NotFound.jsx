import { Link } from 'react-router-dom';
import BackButton from '../components/common/BackButton';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="text-8xl mb-6">🎬</div>
      <h1 className="text-5xl font-extrabold text-navy mb-3">404</h1>
      <p className="text-lg text-slateBrand mb-8">
        Oops — this scene was cut from the final edit.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <BackButton to="/" label="Back to Home" className="px-5 py-3" />
        <Link to="/portfolio" className="border-2 border-navy text-navy px-6 py-2.5 rounded-xl font-medium hover:bg-navy hover:text-white transition">
          View Portfolio
        </Link>
      </div>
    </div>
  );
}
