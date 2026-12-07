import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LuArrowRight as ArrowRight } from 'react-icons/lu';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../services/api';
import heroFilmmaker from '../../assets/images/hero-filmmaker.jpg';
import heroPhotographer from '../../assets/images/hero-photographer.jpg';

const FALLBACK_HERO_STATS = [
  { id: 'hero-1', prefix: 'Up to', target: 120, suffix: '+', label: 'Films & Commercials' },
  { id: 'hero-2', prefix: 'Over', target: 500, suffix: '+', label: 'Academy Graduates' },
];

export default function Hero() {
  const { t } = useLanguage();
  const { data: apiHeroStats = [] } = useQuery({
    queryKey: ['stats', 'HERO'],
    queryFn: async () => {
      const res = await api.get('/stats', { params: { placement: 'HERO' } });
      return Array.isArray(res.data?.data) ? res.data.data : [];
    },
    staleTime: 60_000,
    retry: 1,
  });

  const heroStats = (apiHeroStats.length > 0 ? apiHeroStats : FALLBACK_HERO_STATS).slice(0, 2);

  return (
    <section className="relative bg-white overflow-hidden py-12 sm:py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* ── Left Column: Text, CTA & Stats (centered on mobile, left-aligned on desktop) ── */}
          <div className="lg:col-span-6 text-center lg:text-left">
            <p className="text-sm sm:text-base font-medium text-slateBrand mb-2">
              {t('hero.badge')}
            </p>

            <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold uppercase tracking-tight leading-[1.08] text-brandBlue mb-5">
              {t('hero.title')}
            </h1>

            <p className="text-sm sm:text-base text-slateBrand max-w-lg mx-auto lg:mx-0 mb-8 leading-relaxed">
              {t('hero.subtitle')}
            </p>

            {/* Primary CTA */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4">
              <Link
                to="/contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brandBlue text-white font-semibold px-7 py-3.5 rounded-xl shadow-lg shadow-brandBlue/25 hover:bg-navy hover:-translate-y-0.5 transition-all duration-200"
              >
                {t('hero.ctaPrimary')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Two Stat Highlights (managed from Stats Counter Manager) */}
            <div className="mt-10 grid grid-cols-2 gap-6 max-w-xs sm:max-w-sm mx-auto lg:mx-0 text-left">
              {heroStats.map((stat) => (
                <div key={stat.id || stat.label}>
                  {stat.prefix && (
                    <p className="text-xs font-medium text-slateBrand">{stat.prefix}</p>
                  )}
                  <p className="text-2xl sm:text-3xl font-extrabold text-brandBlue leading-tight">
                    {stat.target}
                    {stat.suffix}
                  </p>
                  <p className="text-xs text-slateBrand mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right Column: 4-Pill Staggered Collage (Desktop & Mobile) ── */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-[300px] h-[340px] sm:w-[390px] sm:h-[440px] lg:w-[460px] lg:h-[510px] select-none">
              {/* Top-left horizontal gold pill */}
              <div
                aria-hidden="true"
                className="absolute top-[4%] left-0 w-[47%] h-[23%] rounded-full bg-gold shadow-lg"
              />

              {/* Top-right vertical gold pill with filmmaker portrait */}
              <div className="absolute top-[5%] right-[2%] w-[39%] h-[67%] rounded-full bg-gold overflow-hidden shadow-xl">
                <img
                  src={heroFilmmaker}
                  alt="Dream Production cinematographer"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              {/* Bottom-left vertical blue pill with photographer portrait */}
              <div className="absolute top-[30%] left-[11%] w-[39%] h-[66%] rounded-full bg-brandBlue overflow-hidden shadow-xl">
                <img
                  src={heroPhotographer}
                  alt="Dream Production photographer"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              {/* Bottom-right horizontal blue pill */}
              <div
                aria-hidden="true"
                className="absolute bottom-[4%] right-0 w-[46%] h-[23%] rounded-full bg-brandBlue shadow-lg"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
