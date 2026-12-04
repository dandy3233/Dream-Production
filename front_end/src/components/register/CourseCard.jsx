import { Link } from 'react-router-dom';

export default function CourseCard({ title, category, duration, description, imageGradient }) {
  const gradient =
    imageGradient ||
    (category === 'CINEMATOGRAPHY'
      ? 'from-navy via-brandBlue to-slate-800'
      : 'from-slate-800 via-navy to-brandBlue');

  return (
    <div className="rounded-2xl overflow-hidden border shadow-sm bg-white flex flex-col">
      <div
        className={`h-48 bg-gradient-to-br ${gradient} flex items-center justify-center`}
      >
        <span className="text-5xl">{category === 'CINEMATOGRAPHY' ? '🎬' : '📸'}</span>
      </div>
      <div className="p-6 flex flex-col flex-1">
        <span className="text-xs font-semibold uppercase tracking-widest text-gold mb-1">
          {duration}
        </span>
        <h3 className="text-xl font-bold text-navy mb-2">{title}</h3>
        <p className="text-sm text-slateBrand mb-6 flex-1">{description}</p>
        <Link
          to={`/register/form?category=${category}`}
          className="block text-center bg-gold text-navy font-semibold px-5 py-3 rounded-xl hover:brightness-95 transition"
        >
          Register — {category === 'CINEMATOGRAPHY' ? 'Cinematography' : 'Photography'}
        </Link>
      </div>
    </div>
  );
}
