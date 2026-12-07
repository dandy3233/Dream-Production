import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LuClapperboard as Clapperboard,
  LuHouse as Home,
  LuArrowLeft as ArrowLeft,
  LuFilm as Film,
  LuNewspaper as Newspaper,
  LuMegaphone as Megaphone,
  LuUsers as Users,
  LuPhone as Phone,
} from 'react-icons/lu';

const QUICK_LINKS = [
  { to: '/news', label: 'Latest News', icon: Newspaper },
  { to: '/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/team', label: 'Our Team', icon: Users },
  { to: '/contact', label: 'Contact Us', icon: Phone },
];

export default function NotFound() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <section className="relative min-h-[82vh] flex items-center justify-center overflow-hidden bg-offwhite px-4 py-16">
      {/* Ambient studio lighting */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-brandBlue/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-gold/15 blur-3xl" />

      <div className="relative w-full max-w-2xl">
        {/* Camera Viewfinder Frame Card */}
        <div className="relative bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-3xl shadow-xl px-6 sm:px-12 py-12 sm:py-14 text-center">
          {/* Viewfinder Corner Brackets */}
          <span className="pointer-events-none absolute top-4 left-4 w-5 h-5 border-t-2 border-l-2 border-gold rounded-tl-md" />
          <span className="pointer-events-none absolute top-4 right-4 w-5 h-5 border-t-2 border-r-2 border-gold rounded-tr-md" />
          <span className="pointer-events-none absolute bottom-4 left-4 w-5 h-5 border-b-2 border-l-2 border-gold rounded-bl-md" />
          <span className="pointer-events-none absolute bottom-4 right-4 w-5 h-5 border-b-2 border-r-2 border-gold rounded-br-md" />

          {/* Studio Timecode Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-navy/5 border border-navy/10 text-xs font-mono text-navy/80 mb-6">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span>REC · TC 00:04:04:00</span>
          </div>

          {/* Clapperboard Emblem */}
          <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-navy to-brandBlue text-gold flex items-center justify-center shadow-lg shadow-navy/20 mb-6">
            <Clapperboard className="w-10 h-10" />
          </div>

          {/* 404 Display */}
          <h1 className="font-heading text-7xl sm:text-8xl font-extrabold tracking-tight leading-none bg-gradient-to-r from-navy via-brandBlue to-gold bg-clip-text text-transparent mb-3">
            404
          </h1>

          <h2 className="font-heading text-xl sm:text-2xl font-bold text-navy mb-2">
            Scene Cut From The Final Edit
          </h2>

          <p className="text-sm sm:text-base text-slateBrand max-w-md mx-auto mb-5 leading-relaxed">
            The page you&apos;re looking for doesn&apos;t exist or may have been moved to a different reel.
          </p>

          {pathname && (
            <div className="inline-block max-w-full truncate px-3.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-mono text-slate-600 mb-8">
              {pathname}
            </div>
          )}

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-9">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-navy text-sm font-semibold hover:bg-slate-50 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Go Back
            </button>

            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-navy text-white text-sm font-semibold hover:bg-brandBlue shadow-md shadow-navy/15 transition"
            >
              <Home className="w-4 h-4 text-gold" />
              Back to Home
            </Link>

            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold/15 border border-gold/40 text-navy text-sm font-semibold hover:bg-gold hover:text-navy transition"
            >
              <Film className="w-4 h-4" />
              View Portfolio
            </Link>
          </div>

          {/* Quick Links */}
          <div className="pt-6 border-t border-slate-200/80">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Jump To Another Section
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {QUICK_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-offwhite border border-slate-200 text-xs font-medium text-navy hover:border-brandBlue hover:text-brandBlue transition"
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
