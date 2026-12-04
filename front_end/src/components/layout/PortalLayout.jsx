import { useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import {
  LuLayoutDashboard as LayoutDashboard,
  LuFileText as FileText,
  LuCircleCheck as CheckCircle,
  LuCreditCard as CreditCard,
  LuAward as Award,
  LuUser as User,
  LuLogOut as LogOut,
  LuMenu as Menu,
  LuX as X,
  LuChevronRight as ChevronRight,
} from 'react-icons/lu';
import { useAuth } from '../../hooks/useAuth';
import BackButton from '../common/BackButton';

const NAV_GROUPS = [
  {
    label: 'Portal',
    items: [
      { to: '/portal', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/portal/registration', label: 'My Registration', icon: FileText },
      { to: '/portal/approval', label: 'Approval Status', icon: CheckCircle },
      { to: '/portal/payments', label: 'Payment Status', icon: CreditCard },
      { to: '/portal/certificate', label: 'My Certificate', icon: Award },
    ],
  },
  {
    label: 'Account',
    items: [{ to: '/portal/profile', label: 'Profile', icon: User }],
  },
];

function getInitials(name) {
  if (!name) return 'ST';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function SidebarContent({ user, logout, onNavigate, onCloseMobile }) {
  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-navy via-navy to-[#00153A] text-white select-none">
      {/* Brand Header */}
      <div className="px-5 pt-5 pb-4 flex items-center justify-between border-b border-white/10">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 group min-w-0"
        >
          <div className="w-10 h-10 rounded-xl bg-white ring-1 ring-white/15 flex items-center justify-center p-1.5 shrink-0 group-hover:bg-white transition">
            <img
              src="/Dlogo.png"
              alt="Dream Production"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <span className="block font-heading font-bold text-base tracking-tight text-gold leading-tight truncate">
              Dream Portal
            </span>
            <span className="block text-[11px] text-white/55 tracking-wide">
              Student Workspace
            </span>
          </div>
        </Link>

        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition"
            aria-label="Close portal menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Student Profile Card */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.06] border border-white/10">
          <div className="w-9 h-9 rounded-full bg-gold/20 border border-gold/40 text-gold font-heading font-semibold text-xs flex items-center justify-center shrink-0">
            {getInitials(user?.fullName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate leading-snug">
              {user?.fullName || 'Student'}
            </p>
            <p className="text-[11px] text-white/55 truncate">
              {user?.email || 'Student Account'}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/40">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `group flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                        isActive
                          ? 'bg-gold text-navy font-semibold shadow-md shadow-gold/20'
                          : 'text-white/75 hover:bg-white/[0.08] hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`w-[18px] h-[18px] shrink-0 transition-transform duration-200 ${
                              isActive ? 'text-navy' : 'text-white/65 group-hover:text-gold group-hover:scale-105'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {isActive && (
                          <ChevronRight className="w-4 h-4 shrink-0 text-navy/70" />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer / Logout */}
      <div className="p-3 border-t border-white/10">
        <button
          onClick={logout}
          className="flex items-center gap-3 text-sm font-medium text-white/70 hover:text-red-300 w-full px-3 py-2.5 rounded-xl hover:bg-red-500/15 transition-all duration-200"
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}

export default function PortalLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const allItems = NAV_GROUPS.flatMap((g) => g.items);
  const currentItem = allItems.find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
  );
  const pageTitle = currentItem?.label || 'Student Portal';

  return (
    <div className="min-h-screen flex bg-offwhite">
      {/* Desktop Sticky Sidebar */}
      <aside className="w-[268px] hidden md:flex flex-col shrink-0 sticky top-0 h-screen border-r border-white/10">
        <SidebarContent user={user} logout={logout} />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-navy/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-[272px] max-w-[85vw] flex flex-col z-10 h-full shadow-2xl">
            <SidebarContent
              user={user}
              logout={logout}
              onNavigate={() => setMobileOpen(false)}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-xl border border-slate-200 text-navy hover:bg-slate-100 transition"
              aria-label="Open portal menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 leading-none mb-1">
                Student Portal
              </p>
              <h1 className="font-heading font-semibold text-base sm:text-lg text-navy truncate leading-tight">
                {pageTitle}
              </h1>
            </div>
          </div>
          <BackButton to="/" label="Back to Website" />
        </header>

        <main className="p-4 sm:p-6 md:p-8 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
