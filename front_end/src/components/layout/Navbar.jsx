import { useState, useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  LuMenu as Menu,
  LuX as X,
  LuGlobe as Globe,
  LuPhone as Phone,
  LuChevronDown as ChevronDown,
} from 'react-icons/lu';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../context/LanguageContext';

/* ─── modern segmented language switcher ─── */
function LanguageSwitch({ lang, toggleLanguage }) {
  return (
    <div
      className="inline-flex items-center gap-0.5 bg-slate-100 border border-slate-200/80 rounded-full p-0.5 shadow-inner"
      role="group"
      aria-label="Language switcher"
    >
      <Globe className="w-3.5 h-3.5 text-brandBlue ml-2 mr-1 shrink-0" />
      <button
        type="button"
        onClick={() => toggleLanguage('en')}
        className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
          lang === 'en'
            ? 'bg-navy text-white shadow-sm'
            : 'text-slate-600 hover:text-navy'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => toggleLanguage('am')}
        className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
          lang === 'am'
            ? 'bg-navy text-white shadow-sm'
            : 'text-slate-600 hover:text-navy'
        }`}
      >
        አማ
      </button>
    </div>
  );
}

/* ─── animated underline NavLink ─── */
function NavItem({ to, label, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      end={to === '/'}
      className={({ isActive }) =>
        [
          'relative group text-sm font-medium tracking-wide py-1 transition-colors duration-200',
          isActive ? 'text-navy' : 'text-slateBrand hover:text-navy',
        ].join(' ')
      }
    >
      {({ isActive }) => (
        <>
          {label}
          {/* animated gold underline */}
          <span
            className={[
              'absolute left-0 -bottom-0.5 h-[2px] bg-gold rounded-full transition-all duration-300',
              isActive ? 'w-full' : 'w-0 group-hover:w-full',
            ].join(' ')}
          />
        </>
      )}
    </NavLink>
  );
}

/* ─── mobile drawer link ─── */
function DrawerLink({ to, label, onClick, isActive }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={[
        'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
        isActive
          ? 'bg-navy/8 text-navy font-semibold border-l-[3px] border-gold'
          : 'text-slateBrand hover:bg-navy/5 hover:text-navy border-l-[3px] border-transparent',
      ].join(' ')}
    >
      {label}
    </Link>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const drawerRef = useRef(null);
  const { user, logout } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();

  /* scroll detection */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* close drawer on outside click */
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  /* lock body scroll when mobile menu open */
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const links = [
    { to: '/',            label: t('nav.home') },
    { to: '/about',       label: t('nav.about') },
    { to: '/portfolio',   label: t('nav.portfolio') },
    { to: '/certificate', label: t('nav.certificate') },
    { to: '/news',        label: t('nav.news') },
    { to: '/contact',     label: t('nav.contact') },
  ];

  return (
    <>
      {/* ── Main navbar ── */}
      <header
        className={[
          'sticky top-0 z-40 transition-all duration-500 will-change-transform',
          scrolled
            ? 'bg-white/95 backdrop-blur-xl shadow-[0_2px_24px_rgba(0,31,84,0.08)] border-b border-slate-200/60'
            : 'bg-white/90 backdrop-blur-md border-b border-transparent',
        ].join(' ')}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18 lg:h-[72px]">

            {/* ── Logo ── */}
            <Link
              to="/"
              className="flex items-center gap-3 group select-none shrink-0"
              aria-label="Dream Production — Home"
            >
              <div className="relative">
                <img
                  src="/Dlogo.png"
                  alt="Dream Production"
                  className="w-11 h-11 lg:w-20 lg:h-20 object-contain rounded-xl transition-transform duration-300 group-hover:scale-105"
                />
                {/* subtle glow on hover */}
                <span className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 ring-2 ring-gold/40 ring-offset-1" />
              </div>
              <div className="hidden sm:flex flex-col leading-tight">
                <span className="font-heading font-bold text-navy text-base lg:text-lg tracking-tight">
                  Dream Production
                </span>
                <span className="text-[10px] text-gold font-semibold tracking-[0.14em] uppercase">
                  Film · Photography · Academy
                </span>
              </div>
            </Link>

            {/* ── Desktop nav links ── */}
            <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
              {links.map((item) => (
                <NavItem key={item.to} to={item.to} label={item.label} />
              ))}
            </nav>

            {/* ── Desktop actions ── */}
            <div className="hidden lg:flex items-center gap-2.5">
              <LanguageSwitch lang={lang} toggleLanguage={toggleLanguage} />

              <Link
                to="/register"
                className={[
                  'bg-gold text-navy px-4 py-2 rounded-lg text-sm font-bold tracking-wide',
                  'shadow-sm hover:shadow-md hover:brightness-105 active:scale-95',
                  'transition-all duration-200',
                ].join(' ')}
              >
                {t('nav.register')}
              </Link>

              {user ? (
                <>
                  <Link
                    to="/portal"
                    className={[
                      'border-2 border-navy text-navy px-3.5 py-[7px] rounded-lg text-sm font-semibold',
                      'hover:bg-navy hover:text-white transition-all duration-200',
                    ].join(' ')}
                  >
                    {t('nav.portal')}
                  </Link>
                  <button
                    onClick={logout}
                    className="text-xs text-slateBrand hover:text-red-600 font-medium transition-colors duration-200 px-1"
                  >
                    {t('nav.logout')}
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className={[
                    'border-2 border-navy text-navy px-3.5 py-[7px] rounded-lg text-sm font-semibold',
                    'hover:bg-navy hover:text-white transition-all duration-200',
                  ].join(' ')}
                >
                  {t('nav.login')}
                </Link>
              )}
            </div>

            {/* ── Mobile hamburger ── */}
            <div className="lg:hidden flex items-center gap-2">
              {/* Mobile language toggle */}
              <button
                type="button"
                onClick={() => toggleLanguage()}
                className="flex items-center gap-1 text-xs font-bold text-navy border border-slate-200 px-2.5 py-1.5 rounded-lg hover:border-brandBlue transition-colors"
                aria-label="Toggle language"
              >
                <Globe className="w-3.5 h-3.5 text-brandBlue" />
                {lang === 'en' ? 'አማ' : 'EN'}
              </button>

              <button
                onClick={() => setOpen(!open)}
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                className={[
                  'relative w-10 h-10 flex items-center justify-center rounded-xl',
                  'transition-all duration-200',
                  open ? 'bg-navy text-white' : 'text-navy hover:bg-navy/8',
                ].join(' ')}
              >
                <span
                  className={[
                    'absolute transition-all duration-200',
                    open ? 'opacity-100 rotate-0' : 'opacity-0 rotate-90',
                  ].join(' ')}
                >
                  <X className="w-5 h-5" />
                </span>
                <span
                  className={[
                    'absolute transition-all duration-200',
                    open ? 'opacity-0 -rotate-90' : 'opacity-100 rotate-0',
                  ].join(' ')}
                >
                  <Menu className="w-5 h-5" />
                </span>
              </button>
            </div>

          </div>
        </div>

        {/* ── Animated scroll-progress bar ── */}
        <ScrollProgress />
      </header>

      {/* ── Mobile drawer overlay ── */}
      <div
        className={[
          'fixed inset-0 z-50 lg:hidden transition-all duration-300',
          open ? 'visible' : 'invisible',
        ].join(' ')}
      >
        {/* backdrop */}
        <div
          onClick={() => setOpen(false)}
          className={[
            'absolute inset-0 bg-navy/40 backdrop-blur-sm transition-opacity duration-300',
            open ? 'opacity-100' : 'opacity-0',
          ].join(' ')}
        />

        {/* panel */}
        <nav
          ref={drawerRef}
          aria-label="Mobile navigation"
          className={[
            'absolute top-0 right-0 h-full w-[min(85vw,320px)] bg-white shadow-2xl',
            'flex flex-col transition-transform duration-300 ease-out',
            open ? 'translate-x-0' : 'translate-x-full',
          ].join(' ')}
        >
          {/* panel header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <img src="/Dlogo.png" alt="Dream Production" className="w-9 h-9 object-contain rounded-lg" />
              <div className="flex flex-col leading-tight">
                <span className="font-heading font-bold text-navy text-sm">Dream Production</span>
                <span className="text-[10px] text-gold font-semibold tracking-widest uppercase">Academy</span>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 text-slateBrand hover:bg-slate-200 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* nav links */}
          <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
            {links.map((item) => (
              <DrawerLink
                key={item.to}
                to={item.to}
                label={item.label}
                onClick={() => setOpen(false)}
              />
            ))}
          </div>

          {/* CTA buttons */}
          <div className="px-4 pb-6 pt-3 border-t border-slate-100 space-y-2.5">
            <Link
              to="/register"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center w-full bg-gold text-navy py-3 rounded-xl text-sm font-bold tracking-wide shadow-sm hover:brightness-105 transition"
            >
              {t('nav.register')}
            </Link>
            <Link
              to={user ? '/portal' : '/login'}
              onClick={() => { setOpen(false); }}
              className="flex items-center justify-center w-full border-2 border-navy text-navy py-2.5 rounded-xl text-sm font-semibold hover:bg-navy hover:text-white transition"
            >
              {user ? t('nav.portal') : t('nav.login')}
            </Link>
            {user && (
              <button
                onClick={() => { logout(); setOpen(false); }}
                className="w-full text-center text-xs text-slateBrand hover:text-red-600 py-1 transition"
              >
                {t('nav.logout')}
              </button>
            )}

            {/* Studio contact strip */}
            <div className="mt-3 bg-navy/5 rounded-xl px-4 py-3 flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-gold shrink-0" />
              <div>
                <p className="text-[10px] text-slateBrand uppercase tracking-wider font-semibold">Studio / Production</p>
                <a href="tel:+251942228812" className="text-xs text-navy font-bold hover:text-brandBlue transition">
                  +251 942 228 812
                </a>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}

/* ─── Scroll-progress indicator ─── */
function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const calc = () => {
      const doc = document.documentElement;
      const scrolled = doc.scrollTop;
      const total = doc.scrollHeight - doc.clientHeight;
      setProgress(total > 0 ? (scrolled / total) * 100 : 0);
    };
    window.addEventListener('scroll', calc, { passive: true });
    return () => window.removeEventListener('scroll', calc);
  }, []);

  return (
    <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-transparent overflow-hidden">
      <div
        className="h-full bg-gradient-to-r from-gold via-brandBlue to-gold transition-[width] duration-100 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
