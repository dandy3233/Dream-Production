import { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LuLayoutDashboard as LayoutDashboard,
  LuUsers as Users,
  LuFileText as FileText,
  LuCreditCard as CreditCard,
  LuImage as Image,
  LuNewspaper as Newspaper,
  LuMegaphone as Megaphone,
  LuAward as Award,
  LuMessageSquare as MessageSquare,
  LuUserCog as UserCog,
  LuHistory as History,
  LuSettings as Settings,
  LuLogOut as LogOut,
  LuTrendingUp as TrendingUp,
  LuMenu as Menu,
  LuX as X,
  LuChevronsLeft as ChevronsLeft,
  LuChevronsRight as ChevronsRight,
  LuBell as Bell,
  LuSearch as Search,
} from 'react-icons/lu';
import { useAuth } from '../../context/AuthContext';

const navGroups = [
  {
    label: 'Main',
    items: [
      { to: '/dashboard',     label: 'Dashboard',     icon: LayoutDashboard },
      { to: '/registrations', label: 'Registrations', icon: FileText },
      { to: '/students',      label: 'Students',      icon: Users },
      { to: '/payments',      label: 'Payments',      icon: CreditCard },
      { to: '/courses',       label: 'Courses',       icon: Award },
    ],
  },
  {
    label: 'Content',
    items: [
      { to: '/portfolio',    label: 'Portfolio',    icon: Image },
      { to: '/news',          label: 'News',          icon: Newspaper },
      { to: '/announcements', label: 'Announcements', icon: Megaphone },
      { to: '/team',          label: 'Team',          icon: Users },
      { to: '/stats',        label: 'Stats',        icon: TrendingUp },
      { to: '/testimonials', label: 'Testimonials', icon: MessageSquare },
      { to: '/certificates', label: 'Certificates', icon: Award },
      { to: '/messages',     label: 'Messages',     icon: MessageSquare },
    ],
  },
  {
    label: 'Admin',
    adminOnly: true,
    items: [
      { to: '/staff',         label: 'Staff Users',   icon: UserCog },
      { to: '/activity-logs', label: 'Activity Logs', icon: History },
      { to: '/settings',      label: 'Settings',      icon: Settings },
    ],
  },
];

const EXPANDED_W = 240;
const COLLAPSED_W = 68;

/* ─── Sidebar inner content ─────────────────────────────────────────── */
function SidebarContent({ collapsed, user, logout, onNavigate }) {
  return (
    <div className="flex flex-col h-full relative overflow-hidden
      bg-gradient-to-b from-[#0d1b2e] via-[#102040] to-[#0a1628] text-white">

      {/* Glow blobs */}
      <div className="pointer-events-none absolute -top-16 -left-8 w-48 h-48 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-24 -right-8 w-36 h-36 rounded-full bg-amber-400/8 blur-3xl" />

      {/* ── Logo ── */}
      <div className={`flex items-center border-b border-white/[0.07] transition-all duration-300
        ${collapsed ? 'justify-center py-4 px-0' : 'gap-3 px-4 py-4'}`}>
        <div className="shrink-0 w-9 h-9 rounded-xl bg-white p-1 shadow-lg">
          <img src="/Dlogo.png" alt="Dream Production" className="w-full h-full object-contain" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="font-bold text-amber-400 text-sm leading-tight whitespace-nowrap">Dream Production</div>
            <div className="text-[10px] text-white/40 uppercase tracking-widest mt-0.5 whitespace-nowrap">
              {user?.role || 'Staff'} Panel
            </div>
          </div>
        )}
      </div>

      {/* ── Nav ── */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-1 scrollbar-none"
        style={{ scrollbarWidth: 'none' }}>
        {navGroups.map((group) => {
          if (group.adminOnly && user?.role !== 'ADMIN') return null;
          return (
            <div key={group.label}>
              {/* Group label — only when expanded */}
              {!collapsed ? (
                <div className="text-[10px] font-bold text-white/30 uppercase tracking-[0.15em] px-4 pt-3 pb-1">
                  {group.label}
                </div>
              ) : (
                <div className="mx-3 my-2 border-t border-white/[0.07]" />
              )}

              <ul className="space-y-0.5 px-2">
                {group.items.map(({ to, label, icon: Icon }) => (
                  <li key={to} className="relative group/item">
                    <NavLink
                      to={to}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        [
                          'flex items-center rounded-xl text-sm font-medium transition-all duration-200 relative',
                          collapsed
                            ? 'justify-center w-11 h-11 mx-auto'
                            : 'gap-3 px-3 py-2.5',
                          isActive
                            ? 'bg-amber-400 text-[#0d1b2e] shadow-lg shadow-amber-400/20'
                            : 'text-white/60 hover:text-white hover:bg-white/[0.08]',
                        ].join(' ')
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {/* Left accent bar */}
                          {!collapsed && isActive && (
                            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-amber-300 rounded-r-full" />
                          )}
                          <Icon className={`shrink-0 ${collapsed ? 'w-5 h-5' : 'w-4 h-4'} ${isActive ? 'text-[#0d1b2e]' : ''}`} />
                          {!collapsed && <span className="truncate">{label}</span>}
                        </>
                      )}
                    </NavLink>

                    {/* Tooltip (collapsed only) */}
                    {collapsed && (
                      <div className="
                        pointer-events-none
                        absolute left-full top-1/2 -translate-y-1/2 ml-3 z-[100]
                        whitespace-nowrap rounded-lg
                        bg-[#0d1b2e] border border-white/15
                        px-3 py-1.5 text-xs text-white shadow-xl
                        opacity-0 group-hover/item:opacity-100
                        scale-95 group-hover/item:scale-100
                        transition-all duration-150
                      ">
                        {label}
                        <span className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-[#0d1b2e]" />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* ── User + Sign Out ── */}
      <div className={`border-t border-white/[0.07] p-3 ${collapsed ? 'flex flex-col items-center gap-2' : ''}`}>
        {/* Avatar row */}
        {!collapsed ? (
          <div className="flex items-center gap-2.5 mb-3 px-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-md">
              {(user?.fullName || 'A').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-white truncate">{user?.fullName || 'Admin'}</div>
              <div className="text-[10px] text-white/40 truncate">{user?.email}</div>
            </div>
          </div>
        ) : (
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-xs font-bold text-white shadow-md">
            {(user?.fullName || 'A').slice(0, 1).toUpperCase()}
          </div>
        )}

        {/* Sign out */}
        <button
          onClick={logout}
          title={collapsed ? 'Sign Out' : undefined}
          className={`
            flex items-center justify-center gap-2 rounded-xl
            bg-white/[0.05] hover:bg-red-500/20 hover:text-red-300
            text-white/50 text-xs font-medium transition-all duration-200
            ${collapsed ? 'w-9 h-9' : 'w-full py-2'}
          `}
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && 'Sign Out'}
        </button>
      </div>
    </div>
  );
}

/* ─── Layout ─────────────────────────────────────────────────────────── */
export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed,  setCollapsed]  = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const currentLabel =
    navGroups.flatMap((g) => g.items).find((i) => pathname.startsWith(i.to))?.label || 'Dashboard';

  const sidebarW = collapsed ? COLLAPSED_W : EXPANDED_W;

  return (
    <div className="min-h-screen bg-slate-100 flex">

      {/* ── Desktop sidebar (flex item — pushes content right) ── */}
      <aside
        className="hidden md:flex flex-col flex-shrink-0 h-screen sticky top-0 z-30 shadow-2xl transition-all duration-300 overflow-visible"
        style={{ width: sidebarW }}
      >
        <SidebarContent collapsed={collapsed} user={user} logout={logout} />

        {/* Collapse toggle — floats on the right edge */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="
            absolute -right-3.5 top-16
            w-7 h-7 rounded-full z-50
            bg-[#102040] border-2 border-white/20
            flex items-center justify-center
            text-white/70 hover:text-amber-400 hover:border-amber-400
            shadow-lg transition-all duration-200
          "
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed
            ? <ChevronsRight className="w-3.5 h-3.5" />
            : <ChevronsLeft  className="w-3.5 h-3.5" />
          }
        </button>
      </aside>

      {/* ── Mobile drawer overlay ── */}
      <div className={`fixed inset-0 z-40 md:hidden transition-all duration-300 ${mobileOpen ? 'visible' : 'invisible'}`}>
        <div
          onClick={() => setMobileOpen(false)}
          className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${mobileOpen ? 'opacity-100' : 'opacity-0'}`}
        />
        <div
          className={`relative h-full shadow-2xl transition-transform duration-300 ease-out ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
          style={{ width: EXPANDED_W }}
        >
          <button
            onClick={() => setMobileOpen(false)}
            className="absolute top-4 right-3 z-10 w-7 h-7 rounded-lg bg-white/10 text-white flex items-center justify-center hover:bg-white/20"
          >
            <X className="w-4 h-4" />
          </button>
          <SidebarContent collapsed={false} user={user} logout={logout} onNavigate={() => setMobileOpen(false)} />
        </div>
      </div>

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Topbar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/60 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="font-bold text-[#0d1b2e] text-sm sm:text-base leading-tight">{currentLabel}</h2>
              <p className="text-[11px] text-slate-400 hidden sm:block">Dream Production Admin</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-slate-100 hover:bg-slate-200 transition rounded-xl px-3 py-2 cursor-pointer">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs text-slate-400 select-none">Search…</span>
            </div>
            <button className="relative w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 transition">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-white" />
            </button>
            <span className="hidden sm:inline-block text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200/70">
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-400/15 text-amber-700 border border-amber-200">
              {user?.role || 'STAFF'}
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
