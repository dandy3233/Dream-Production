import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  LuMapPin as MapPin,
  LuPhone as Phone,
  LuMail as Mail,
  LuClock as Clock,
  LuArrowUp as ArrowUp,
  LuChevronRight as ChevronRight,
} from 'react-icons/lu';
import {
  FaInstagram,
  FaYoutube,
  FaTelegramPlane,
  FaLinkedinIn,
  FaTiktok,
  FaFacebookF,
} from 'react-icons/fa';
import { useSocialLinks } from '../../hooks/useSocialLinks';

const EXPLORE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/certificate', label: 'Verify Certificate' },
  { to: '/news', label: 'Latest News' },
];

const ACADEMY_LINKS = [
  { to: '/contact', label: 'Book Film & Photo Studio' },
  { to: '/register', label: 'Cinematography Track' },
  { to: '/register', label: 'Photography Track' },
  { to: '/portal', label: 'Student Portal' },
  { to: '/login', label: 'Student Login' },
];

const SOCIAL_META = [
  { key: 'instagram', label: 'Instagram', Icon: FaInstagram },
  { key: 'youtube', label: 'YouTube', Icon: FaYoutube },
  { key: 'telegram', label: 'Telegram', Icon: FaTelegramPlane },
  { key: 'tiktok', label: 'TikTok', Icon: FaTiktok },
  { key: 'facebook', label: 'Facebook', Icon: FaFacebookF },
  { key: 'linkedin', label: 'LinkedIn', Icon: FaLinkedinIn },
];

export default function Footer() {
  const [showTop, setShowTop] = useState(false);
  const socials = useSocialLinks();
  const socialLinks = SOCIAL_META
    .map((s) => ({ ...s, href: socials[s.key] }))
    .filter((s) => Boolean(s.href));

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-navy text-white/85 overflow-hidden">
      {/* Subtle decorative radial accents */}
      <div className="pointer-events-none absolute -top-28 -right-28 w-80 h-80 rounded-full bg-brandBlue/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-gold/10 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        {/* ── Main Footer Columns ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          {/* Brand & Socials */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3.5 group">
              <div className="bg-white rounded-2xl p-1.5 shadow-md shrink-0 overflow-hidden transition-transform duration-300 group-hover:scale-105">
                <img
                  src="/Dlogo.png"
                  alt="Dream Production"
                  className="w-14 h-14 lg:w-16 lg:h-16 object-contain scale-110"
                />
              </div>
              <div>
                <span className="block font-heading font-bold text-white text-xl leading-tight">
                  Dream Production
                </span>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-gold mt-0.5">
                  Film · Photography · Academy
                </span>
              </div>
            </Link>

            <p className="text-sm text-white/70 leading-relaxed max-w-sm">
              Premier Cinematography &amp; Photography Academy and commercial visual production
              studio based in Metu, Oromia, Ethiopia.
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              {socialLinks.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white/80 hover:bg-gold hover:text-navy hover:border-gold hover:-translate-y-0.5 transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 text-white/70 hover:text-gold transition-all duration-200"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-gold/70 group-hover:translate-x-0.5 transition-transform duration-200" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Production & Academy Links */}
          <div className="lg:col-span-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Production &amp; Academy
            </h4>
            <ul className="space-y-2.5 text-sm">
              {ACADEMY_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 text-white/70 hover:text-gold transition-all duration-200"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-gold/70 group-hover:translate-x-0.5 transition-transform duration-200" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Studio Contact Info */}
          <div className="lg:col-span-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Studio Contact
            </h4>
            <ul className="space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-gold">
                  <MapPin className="w-4 h-4" />
                </span>
                <span>Metu, Oromia, Ethiopia</span>
              </li>
              <li>
                <a
                  href="tel:+251 942 228 812"
                  className="flex items-center gap-3 hover:text-gold transition-colors duration-200"
                >
                  <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-gold">
                    <Phone className="w-4 h-4" />
                  </span>
                  
                  <span>+251 942 228 812</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@dreamproduction.et"
                  className="flex items-center gap-3 hover:text-gold transition-colors duration-200"
                >
                  <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-gold">
                    <Mail className="w-4 h-4" />
                  </span>
                  <span>info@dreamproduction.et</span>
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-gold">
                  <Clock className="w-4 h-4" />
                </span>
                <span>Mon – Sat · 8:30 AM – 6:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        {/* ── Bottom Bar ── */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/55">
          <p>© {new Date().getFullYear()} Dream Production &amp; Academy. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy-policy" className="hover:text-gold transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-gold transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>

      {/* ── Floating Circular Back-to-Top Button ── */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        className={[
          'fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-brandBlue text-white',
          'flex items-center justify-center shadow-[0_8px_24px_rgba(0,119,204,0.38)]',
          'hover:bg-[#0088e6] hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(0,119,204,0.48)]',
          'active:scale-95 transition-all duration-300 ease-out',
          showTop
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-4 scale-90 pointer-events-none',
        ].join(' ')}
      >
        <ArrowUp className="w-5 h-5 stroke-[2.5]" />
      </button>
    </footer>
  );
}
