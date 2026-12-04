import { Link } from 'react-router-dom';
import {
  LuCheck as Check,
  LuClock as Clock,
  LuFilm as Film,
  LuCamera as Camera,
} from 'react-icons/lu';
import SectionTitle from '../common/SectionTitle';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { FALLBACK_TRACKS } from '../../data/trainingData';

export default function TrainingCards({ courses = [] }) {
  const { ref, isVisible } = useScrollAnimation(0.1);
  const tracks = courses.length ? courses : FALLBACK_TRACKS;

  return (
    <section ref={ref} className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionTitle subtitle="Training Academy" title="Choose Your Creative Track" />
      <div
        className={`grid grid-cols-1 md:grid-cols-2 gap-8 transition-all duration-700 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        {tracks.map((t) => {
          const isCinema = t.category === 'CINEMATOGRAPHY';
          const Icon = isCinema ? Film : Camera;
          const accent = isCinema
            ? 'bg-gold text-navy hover:brightness-95'
            : 'bg-navy text-white hover:bg-brandBlue';

          return (
            <div
              key={t.id}
              className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div className="w-12 h-12 rounded-xl bg-navy/5 text-navy flex items-center justify-center">
                    <Icon className="w-6 h-6 text-gold" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-brandBlue/10 text-brandBlue">
                    <Clock className="w-3.5 h-3.5" />
                    {t.duration}
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-navy mb-2">{t.title}</h3>
                {t.fee !== undefined && (
                  <p className="text-xs font-semibold text-gold mb-3">
                    Tuition: {Number(t.fee).toLocaleString()} ETB
                  </p>
                )}
                <p className="text-slateBrand mb-6 leading-relaxed">{t.description}</p>

                {Array.isArray(t.shifts) && t.shifts.length > 0 && (
                  <ul className="space-y-2.5 mb-8">
                    {t.shifts.map((shift) => (
                      <li key={shift} className="flex items-center gap-2.5 text-sm text-navy">
                        <span className="w-5 h-5 rounded-full bg-gold/20 text-navy flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        {shift} Shift Available
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <Link
                to={`/register/form?category=${t.id || t.category}`}
                className={`inline-flex justify-center items-center px-6 py-3.5 rounded-xl font-semibold transition-all ${accent}`}
              >
                Register for {isCinema ? 'Cinematography' : 'Photography'}
              </Link>
            </div>
          );
        })}
      </div>
      </div>
    </section>
  );
}
