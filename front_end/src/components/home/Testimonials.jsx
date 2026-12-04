import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FaStar } from 'react-icons/fa';
import { FALLBACK_TESTIMONIALS } from '../../data/testimonialsData';

import { API_URL, API_HOST } from '../../utils/constants';
const resolvePhoto = (url) => (url && url.startsWith('/uploads') ? `${API_HOST}${url}` : url);

// Orbital positions along the curved SVG arc
const SLOT_STYLES = {
  '-2': { top: -18, left: 0, opacity: 0, scale: 0.78, zIndex: 1, pointerEvents: 'none' },
  '-1': { top: 22, left: 10, opacity: 0.75, scale: 0.88, zIndex: 5, pointerEvents: 'auto' },
  '0': { top: 106, left: 36, opacity: 1, scale: 1, zIndex: 10, pointerEvents: 'auto' },
  '1': { top: 196, left: 10, opacity: 0.75, scale: 0.88, zIndex: 5, pointerEvents: 'auto' },
  '2': { top: 240, left: 0, opacity: 0, scale: 0.78, zIndex: 1, pointerEvents: 'none' },
};

export default function Testimonials() {
  const { data: apiItems = [] } = useQuery({
    queryKey: ['testimonials'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/testimonials`);
      if (!res.ok) throw new Error('Failed to load testimonials');
      const json = await res.json();
      const rows = json?.data ?? json ?? [];
      return Array.isArray(rows) ? rows : [];
    },
  });

  const list = apiItems.length ? apiItems : FALLBACK_TESTIMONIALS;
  const [step, setStep] = useState(1);

  // Auto-rotate; resets when list changes (API loaded)
  useEffect(() => {
    if (list.length <= 1) return;
    const timer = setInterval(() => setStep((s) => s + 1), 4500);
    return () => clearInterval(timer);
  }, [list.length]);

  const len = list.length;
  const activeIdx = ((step % len) + len) % len;
  const current = list[activeIdx];

  // Render 5 virtual slots [-2, -1, 0, 1, 2] keyed by absoluteStep so items smoothly orbit along the curve
  const slots = [-2, -1, 0, 1, 2].map((offset) => {
    const absStep = step + offset;
    const itemIdx = ((absStep % len) + len) % len;
    return { absStep, offset, item: list[itemIdx], itemIdx };
  });

  return (
    <section className="py-16 sm:py-20 bg-white overflow-hidden">
      <style>{`
        @keyframes quoteSlideIn {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top-left accent bar + heading */}
        <div className="mb-10 sm:mb-12">
          <div className="w-10 h-1 bg-brandBlue rounded-full mb-3" />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
            Our Testimonials
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* ── Left Column: Animated Curved Arc Reviewer Wheel ── */}
          <div className="md:col-span-5 relative h-[275px] select-none">
            {/* Subtle curved arc line behind avatars */}
            <svg
              aria-hidden="true"
              viewBox="0 0 140 280"
              fill="none"
              className="pointer-events-none absolute left-2 sm:left-3 top-0 h-full w-24 text-slate-200"
            >
              <path
                d="M 10 10 Q 92 140 10 270"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>

            <div className="relative z-10 w-full h-full">
              {slots.map(({ absStep, offset, item }) => {
                const isActive = offset === 0;
                const pos = SLOT_STYLES[String(offset)];

                return (
                  <button
                    key={absStep}
                    type="button"
                    onClick={() => {
                      if (offset !== 0) setStep((s) => s + offset);
                    }}
                    style={{
                      transform: `translate3d(${pos.left}px, ${pos.top}px, 0) scale(${pos.scale})`,
                      opacity: pos.opacity,
                      zIndex: pos.zIndex,
                      pointerEvents: pos.pointerEvents,
                      transformOrigin: 'left center',
                    }}
                    className="absolute left-0 top-0 flex items-center gap-3.5 sm:gap-4 text-left group transition-all duration-700 ease-out focus:outline-none w-[calc(100%-36px)]"
                  >
                    {/* Circular grayscale avatar */}
                    <div
                      className={[
                        'rounded-full overflow-hidden shrink-0 bg-slate-100 border transition-all duration-700',
                        isActive
                          ? 'w-14 h-14 sm:w-16 sm:h-16 border-brandBlue/40 shadow-md ring-4 ring-brandBlue/10'
                          : 'w-12 h-12 border-slate-200',
                      ].join(' ')}
                    >
                      {item.photoUrl ? (
                        <img
                          src={resolvePhoto(item.photoUrl)}
                          alt={item.name}
                          className={[
                            'w-full h-full object-cover object-top transition-all duration-500',
                            isActive ? 'grayscale-0' : 'grayscale group-hover:grayscale-0',
                          ].join(' ')}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-navy/10 text-navy font-bold text-xs sm:text-sm">
                          {item.name
                            ?.split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)}
                        </div>
                      )}
                    </div>

                    {/* Name + Rating + Role */}
                    <div className="min-w-0">
                      <p
                        className={[
                          'font-bold leading-snug transition-colors duration-300 truncate',
                          isActive
                            ? 'text-navy text-base sm:text-xl'
                            : 'text-navy/75 text-sm sm:text-base group-hover:text-navy',
                        ].join(' ')}
                      >
                        {item.name}
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5 text-xs sm:text-sm text-slateBrand">
                        <FaStar className="w-3.5 h-3.5 text-gold shrink-0" />
                        <span className="font-semibold text-navy/80">
                          {(item.rating || 5).toFixed(1)}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="truncate">{item.role}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Right Column: Smooth Cross-Fading Editorial Quote ── */}
          <div className="md:col-span-7 relative pl-2 sm:pl-6">
            <div className="flex items-start gap-3 sm:gap-4">
              <span
                aria-hidden="true"
                className="font-serif text-4xl sm:text-5xl text-navy/70 leading-none select-none -mt-1 shrink-0"
              >
                &ldquo;
              </span>
              <blockquote
                key={step}
                style={{ animation: 'quoteSlideIn 0.55s ease-out both' }}
                className="font-serif italic text-lg sm:text-xl md:text-2xl text-navy/85 leading-relaxed first-letter:text-3xl sm:first-letter:text-4xl first-letter:font-bold first-letter:text-navy first-letter:mr-0.5"
              >
                {current.quote}
              </blockquote>
            </div>

            {/* Subtle indicator dots */}
            {len > 1 && (
              <div className="flex items-center gap-2 mt-7 pl-8 sm:pl-10">
                {list.map((item, i) => (
                  <button
                    key={item.id || i}
                    type="button"
                    aria-label={`Select testimonial ${i + 1}`}
                    onClick={() => {
                      const diff = (i - activeIdx + len) % len;
                      const shortest = diff > len / 2 ? diff - len : diff;
                      setStep((s) => s + shortest);
                    }}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === activeIdx ? 'w-6 bg-brandBlue' : 'w-2 bg-slate-200 hover:bg-slate-300'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
