import { Link } from 'react-router-dom';
import { LuArrowUpRight as ArrowUpRight, LuFilm as Film } from 'react-icons/lu';
import SectionTitle from '../common/SectionTitle';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { FALLBACK_PORTFOLIO } from '../../data/portfolioData';

const GRADIENTS = [
  'from-navy via-brandBlue/80 to-slate-900',
  'from-slate-800 via-navy to-brandBlue/70',
  'from-[#00163d] via-navy to-gold/30',
  'from-navy via-slate-800 to-brandBlue/60',
  'from-slate-900 via-navy to-brandBlue/80',
  'from-[#002855] via-navy to-slate-900',
];

export default function FeaturedPortfolio({ items = [] }) {
  const { ref, isVisible } = useScrollAnimation(0.1);
  const display = (items.length ? items : FALLBACK_PORTFOLIO).slice(0, 6);

  return (
    <section ref={ref} className="py-16 sm:py-20 bg-offwhite">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <SectionTitle subtitle="Selected Works" title="Featured Portfolio" align="left" />
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brandBlue hover:text-navy mb-12 transition"
          >
            Explore All Projects
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          {display.map((item, idx) => (
            <Link
              key={item.id}
              to={`/portfolio/${item.slug}`}
              className="group rounded-2xl overflow-hidden bg-navy text-white relative aspect-[4/3] flex items-end p-6 shadow-sm hover:shadow-xl transition-all duration-300"
            >
              {item.thumbnailUrl ? (
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${GRADIENTS[idx % GRADIENTS.length]} group-hover:scale-105 transition-transform duration-500 flex items-center justify-center`}
                >
                  <Film className="w-12 h-12 text-white/15" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/35 to-transparent" />
              <div className="relative z-10 w-full flex items-end justify-between gap-3">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-gold/20 text-gold text-[11px] uppercase tracking-wider font-semibold">
                    {item.category}
                  </span>
                  <h3 className="text-lg font-bold mt-2 group-hover:text-gold transition-colors">
                    {item.title}
                  </h3>
                  {item.client && <p className="text-xs text-white/70 mt-0.5">{item.client}</p>}
                </div>
                <span className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-gold group-hover:text-navy transition-colors shrink-0">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
