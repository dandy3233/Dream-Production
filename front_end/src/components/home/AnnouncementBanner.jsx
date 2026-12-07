import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LuChevronLeft as ChevronLeft, LuChevronRight as ChevronRight } from 'react-icons/lu';

const FALLBACK_ANNOUNCEMENT = {
  id: 'default-announcement',
  title: 'ANNOUNCEMENT',
  message:
    'Registration is now open for our upcoming Cinematography & Photography cohorts. Reserve your seat today and train with experienced industry directors.',
  buttonLabel: 'Learn More',
  linkUrl: '/announcements',
};

function MonitorMegaphoneIllustration() {
  return (
    <svg
      viewBox="0 0 420 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-[340px] sm:max-w-[380px] h-auto drop-shadow-md select-none"
      aria-hidden="true"
    >
      {/* Ground shadow */}
      <ellipse cx="165" cy="318" rx="95" ry="11" fill="#001F54" opacity="0.14" />

      {/* Monitor stand */}
      <path d="M148 258 H182 L188 298 H142 L148 258 Z" fill="#001F54" />
      <rect x="108" y="294" width="114" height="20" rx="10" fill="#DCE9F8" />

      {/* Monitor frame */}
      <rect x="34" y="96" width="290" height="170" rx="14" fill="#001F54" />
      {/* Monitor bottom bezel */}
      <path
        d="M34 228 H324 V252 C324 259.732 317.732 266 310 266 H48 C40.268 266 34 259.732 34 252 V228 Z"
        fill="#E6EEF8"
      />
      <circle cx="179" cy="247" r="7" fill="#001F54" />

      {/* Monitor inner screen */}
      <rect x="46" y="108" width="266" height="120" rx="4" fill="#FFFFFF" />
      {/* Subtle brandBlue diagonal accent inside screen */}
      <path d="M180 108 H312 V204 L180 156 Z" fill="#0077CC" opacity="0.22" />

      {/* Megaphone shadow */}
      <path
        d="M174 52 L222 126 L188 158 L156 108 Z"
        fill="#001F54"
        opacity="0.25"
      />

      {/* Megaphone handle */}
      <g transform="rotate(-28 135 190)">
        <rect x="114" y="176" width="32" height="58" rx="8" fill="#001F54" />
        <rect x="104" y="160" width="52" height="22" rx="6" fill="#DAA520" />
      </g>

      {/* Megaphone navy back body */}
      <g transform="rotate(-28 118 150)">
        <rect x="52" y="116" width="76" height="66" rx="12" fill="#0077CC" />
        {/* Gold cap at back */}
        <rect x="42" y="128" width="16" height="42" rx="5" fill="#DAA520" />
      </g>

      {/* Megaphone gold cone */}
      <polygon points="104,132 192,46 244,142 132,184" fill="#F2C13A" />

      {/* Megaphone navy/brandBlue front rim */}
      <g transform="rotate(-28 218 94)">
        <rect x="210" y="34" width="16" height="118" rx="8" fill="#001F54" />
      </g>
    </svg>
  );
}

export default function AnnouncementBanner({ announcements = [] }) {
  const [index, setIndex] = useState(0);

  const activeList = announcements.length > 0 ? announcements : [FALLBACK_ANNOUNCEMENT];
  const current = activeList[index % activeList.length] || FALLBACK_ANNOUNCEMENT;
  const linkTarget = current.linkUrl || '/announcements';
  const isExternal = /^https?:\/\//i.test(linkTarget);

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + activeList.length) % activeList.length);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % activeList.length);
  };

  const buttonClasses =
    'inline-block px-7 py-2.5 rounded-xl bg-gold hover:bg-[#C69317] text-navy font-bold text-sm sm:text-base border-b-4 border-[#8A650C] shadow-md transition-all active:translate-y-0.5';

  return (
    <section className="py-10 sm:py-16 bg-offwhite">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-white shadow-xl border border-slate-200/80">
          {/* Flowing Brand Navy-to-Blue Gradient Wave */}
          <svg
            viewBox="0 0 1200 500"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="announceWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#001F54" />
                <stop offset="55%" stopColor="#004C97" />
                <stop offset="100%" stopColor="#0077CC" />
              </linearGradient>
              <linearGradient id="announceWaveSoft" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#003875" />
                <stop offset="100%" stopColor="#1B8EE0" />
              </linearGradient>
            </defs>
            {/* Main right-side curved wave */}
            <path
              d="M150,0 L1200,0 L1200,500 L1050,500 C980,445 780,455 580,455 C340,455 240,415 215,295 C190,175 195,70 150,0 Z"
              fill="url(#announceWaveGrad)"
            />
            {/* Secondary lighter bottom wave */}
            <path
              d="M320,390 C510,330 720,340 880,385 C1020,425 1130,395 1200,340 L1200,500 L1050,500 C980,445 780,455 580,455 C440,455 360,435 320,390 Z"
              fill="url(#announceWaveSoft)"
              opacity="0.55"
            />
          </svg>

          {/* Content Grid */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 px-6 sm:px-10 lg:px-14 py-10 sm:py-12">
            {/* Left: Monitor + Megaphone Illustration */}
            <div className="lg:col-span-5 flex justify-center lg:justify-start">
              <MonitorMegaphoneIllustration />
            </div>

            {/* Right: 3D Badge + Message + Learn More */}
            <div className="lg:col-span-7 flex flex-col items-center text-center bg-navy/90 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none rounded-2xl p-6 sm:p-8 lg:p-0">
              <div className="inline-block px-8 sm:px-12 py-3 rounded-2xl bg-brandBlue border-b-[5px] border-[#00153A] shadow-lg mb-7">
                <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-wider text-white uppercase">
                  {current.title || 'ANNOUNCEMENT'}
                </h2>
              </div>

              <p className="text-white/90 text-sm sm:text-base md:text-lg leading-relaxed max-w-xl mb-8">
                {current.message}
              </p>

              {isExternal ? (
                <a
                  href={linkTarget}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses}
                >
                  {current.buttonLabel || 'Learn More'}
                </a>
              ) : (
                <Link to={linkTarget} className={buttonClasses}>
                  {current.buttonLabel || 'Learn More'}
                </Link>
              )}

              {/* Carousel Controls when multiple active announcements exist */}
              {activeList.length > 1 && (
                <div className="flex items-center gap-3 mt-6">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
                    aria-label="Previous announcement"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {activeList.map((item, idx) => (
                      <button
                        key={item.id || idx}
                        type="button"
                        onClick={() => setIndex(idx)}
                        className={`h-2 rounded-full transition-all ${
                          idx === index % activeList.length
                            ? 'w-6 bg-gold'
                            : 'w-2 bg-white/40'
                        }`}
                        aria-label={`Show announcement ${idx + 1}`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
                    aria-label="Next announcement"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
