import { Link } from 'react-router-dom';
import { LuArrowRight as ArrowRight, LuUser as User, LuSparkles as Sparkles } from 'react-icons/lu';
import { FaInstagram, FaLinkedinIn, FaTelegramPlane } from 'react-icons/fa';
import { useFetch } from '../hooks/useFetch';
import { teamService } from '../services/teamService';
import { FALLBACK_TEAM } from '../data/teamData';

import { API_HOST } from '../utils/constants';
const resolvePhoto = (url) => (url && url.startsWith('/uploads') ? `${API_HOST}${url}` : url);

const CARD_THEMES = [
  { bg: 'bg-[#A78BFA]', tilt: '-rotate-2' },
  { bg: 'bg-gold', tilt: 'rotate-1' },
  { bg: 'bg-[#BAE6FD]', tilt: '-rotate-1' },
  { bg: 'bg-brandBlue', tilt: 'rotate-2' },
];

export default function Team() {
  const { data: teamData } = useFetch(() => teamService.getAll(), []);
  const team = teamData && teamData.length > 0 ? teamData : FALLBACK_TEAM;

  return (
    <div className="bg-offwhite min-h-screen">
      {/* Header Banner */}
      <section className="relative bg-navy text-white overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-brandBlue/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-gold/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-gold/40 text-gold text-xs font-semibold uppercase tracking-wider mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Dream Production Crew &amp; Faculty
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Meet Our Full <span className="text-gold">Creative Team</span>
            </h1>
            <p className="text-white/75 text-sm sm:text-base mt-3 leading-relaxed">
              Directors, cinematographers, photographers, and post-production artists shaping
              Ethiopian cinema and mentoring the next generation of visual storytellers.
            </p>
          </div>

          <Link
            to="/contact"
            className="self-start md:self-auto inline-flex items-center gap-2 bg-gold text-navy font-bold px-6 py-3 rounded-xl shadow-lg hover:brightness-105 hover:-translate-y-0.5 transition-all duration-200 shrink-0"
          >
            Book Our Crew
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* All Team Members Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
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
              <div key={m.id} className="group flex flex-col">
                <div className="relative h-72 sm:h-80 flex items-end justify-center">
                  <div
                    className={`absolute inset-x-0 bottom-0 h-[78%] rounded-2xl ${theme.bg} ${theme.tilt} group-hover:rotate-0 transition-transform duration-300 shadow-lg`}
                  />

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
                      <div className="w-20 h-20 rounded-full bg-white/25 backdrop-blur-sm flex items-center justify-center mb-3">
                        <User className="w-10 h-10 text-white" />
                      </div>
                    </div>
                  )}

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

                <div className="mt-5 px-1">
                  <h2 className="font-bold text-navy text-lg leading-snug">{m.name}</h2>
                  <p className="text-xs font-semibold text-brandBlue mt-0.5">{m.role}</p>
                  {m.bio && (
                    <p className="text-xs text-slateBrand mt-2 leading-relaxed">{m.bio}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
