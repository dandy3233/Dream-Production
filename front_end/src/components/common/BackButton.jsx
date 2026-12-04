import { Link } from 'react-router-dom';
import { LuArrowLeft as ArrowLeft } from 'react-icons/lu';

export default function BackButton({ to, onClick, label = 'Back', className = '' }) {
  const base =
    'group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200/90 bg-white text-sm font-semibold text-navy/85 shadow-sm hover:bg-slate-50 hover:text-navy hover:border-slate-300 hover:shadow transition-all duration-200 cursor-pointer';

  const content = (
    <>
      <span className="w-5 h-5 rounded-lg bg-slate-100 group-hover:bg-navy group-hover:text-white flex items-center justify-center transition-colors duration-200">
        <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
      </span>
      <span>{label}</span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={`${base} ${className}`}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={`${base} ${className}`}>
      {content}
    </button>
  );
}
