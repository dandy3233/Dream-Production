import { Link } from 'react-router-dom';
import { LuArrowRight as ArrowRight, LuUser as User } from 'react-icons/lu';
import { FaInstagram, FaLinkedinIn, FaTelegramPlane } from 'react-icons/fa';

import { API_HOST } from '../../utils/constants';
const resolvePhoto = (url) => (url && url.startsWith('/uploads') ? `${API_HOST}${url}` : url);

const CARD_THEMES = [
  {
    bg: 'bg-[#A78BFA]', // soft violet
    tilt: '-rotate-2',
    offset: 'lg:mt-8',
  },
  {
    bg: 'bg-gold', // brand gold
    tilt: 'rotate-1',
    offset: 'lg:mt-0',
  },
  {
    bg: 'bg-[#BAE6FD]', // soft sky blue
    tilt: '-rotate-1',
    offset: 'lg:mt-6',
  },
  {
    bg: 'bg-brandBlue', // brand blue
    tilt: 'rotate-2',
    offset: 'lg:mt-2',
  },
];

export default function TeamSection({
  team = [],
  ctaTo = '/team',
  ctaLabel = 'Work with our team',
}) {
  return (
    <section className="relative bg-offwhite py-16 sm:py-20 overflow-hidden">
      {/* Continuous curved decorative ribbon line weaving behind the cards */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 420"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/3 w-full h-[300px] sm:h-[380px] opacity-80"
      >
        <path
          d="M-60 280 C 160 360, 340 360, 400 220 C 450 100, 320 60, 360 150 C 420 270, 760 310, 1020 300 C 1220 292, 1360 265, 1500 250"
          stroke="#DAA520"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── Header Row ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-12 sm:mb-16">
          <div>
            <p className="text-xs sm:text-sm font-medium text-slateBrand mb-1.5">
              Our Creative Team
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-brandBlue">
              People behind
              <br />
              every great frame
            </h2>
          </div>

          <Link
            to={ctaTo}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-navy/30 bg-white/70 backdrop-blur-sm text-navy text-xs sm:text-sm font-semibold hover:bg-navy hover:text-white hover:border-navy transition-all duration-200 group"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* ── Team Cards: Horizontal swipeable peek on mobile, 4-col staggered grid on desktop ── */}
        <div className="flex overflow-x-auto snap-x snap-mandatory gap-6 sm:gap-8 pb-4 -mx-4 px-4 lg:mx-0 lg:px-0 lg:grid lg:grid-cols-4 lg:overflow-visible scrollbar-none">
          {team.map((m, idx) => {
            const theme = CARD_THEMES[idx % CARD_THEMES.length];
            const socials = m.socials || {
              instagram: 'https://instagram.com/dreamproduction',
              linkedin: 'https://linkedin.com',
              telegram: 'https://t.me/dreamproduction',
            };
            const socialItems = [
              { key: 'instagram', url: socials.instagram, Icon: FaInstagram, label: 'Instagram' },
              { key: 'linkedin', url: socials.linkedin, Icon: FaLinkedinIn, label: 'LinkedIn' },
              { key: 'telegram', url: socials.telegram, Icon: FaTelegramPlane, label: 'Telegram' },
            ].filter((s) => s.url);

            return (
              <div
                key={m.id}
                className={`group shrink-0 w-[235px] sm:w-[260px] lg:w-auto snap-center pt-8 ${theme.offset}`}
              >
                {/* Card stage: tilted colored square behind + upright pop-out portrait in front */}
                <div className="relative h-72 sm:h-80 flex items-end justify-center">
                  {/* Tilted colored square (leaves top ~22% open for head pop-out) */}
                  <div
                    className={`absolute inset-x-0 bottom-0 h-[78%] rounded-2xl ${theme.bg} ${theme.tilt} group-hover:rotate-0 transition-transform duration-300 shadow-lg`}
                  />

                  {/* Upright cutout portrait */}
                  {m.photoUrl ? (
                    <div className="relative z-10 w-full h-full flex items-end justify-center overflow-hidden rounded-b-2xl">
                      <img
                        src={resolvePhoto(m.photoUrl)}
                        alt={m.name}
                        className="h-full w-auto max-w-[92%] object-contain object-bottom drop-shadow-md transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  ) : (
                    <div className="relative z-10 w-full h-[78%] rounded-2xl flex flex-col items-center justify-center text-white/90 p-4">
                      <div className="w-20 h-20 rounded-full bg-white/25 backdrop-blur-sm flex items-center justify-center mb-3 shadow-inner">
                        <User className="w-10 h-10 text-white" />
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-widest text-white/85">
                        {m.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </span>
                    </div>
                  )}

                  {/* Floating social pills on hover */}
                  <div className="absolute bottom-3 right-3 z-20 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200">
                    {socialItems.map(({ key, url, Icon, label }) => (
                      <a
                        key={key}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${m.name} on ${label}`}
                        className="w-7 h-7 rounded-full bg-white/90 text-navy hover:bg-navy hover:text-gold flex items-center justify-center shadow-sm transition-colors"
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </a>
                    ))}
                  </div>
                </div>

                {/* Name & Role */}
                <div className="mt-5 px-1">
                  <h3 className="font-bold text-navy text-base sm:text-lg leading-snug">
                    {m.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slateBrand mt-0.5">
                    {m.role}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
