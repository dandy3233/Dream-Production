import { PORTFOLIO_CATEGORIES } from '../../utils/constants';

export default function FilterTabs({ active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2 mb-8">
      {PORTFOLIO_CATEGORIES.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
            active === cat ? 'bg-navy text-white' : 'bg-white text-slateBrand border hover:border-navy'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
