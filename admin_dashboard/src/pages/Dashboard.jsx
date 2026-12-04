import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  LuUsers as Users,
  LuClock as Clock,
  LuCircleCheck as CheckCircle,
  LuCreditCard as CreditCard,
  LuWallet as Wallet,
  LuArrowRight as ArrowRight,
  LuFileText as FileText,
  LuImage as Image,
  LuTrendingUp as TrendingUp,
  LuNewspaper as Newspaper,
} from 'react-icons/lu';
import { dashboardService } from '../services/dashboardService';
import { StatCard, DataTable, StatusBadge } from '../components/common/index.jsx';
import { formatters } from '../utils/formatters';

const QUICK_LINKS = [
  { to: '/registrations', label: 'Registrations', icon: FileText },
  { to: '/portfolio', label: 'Portfolio', icon: Image },
  { to: '/team', label: 'Team Members', icon: Users },
  { to: '/stats', label: 'Home Stats', icon: TrendingUp },
  { to: '/news', label: 'Latest News', icon: Newspaper },
];

export default function Dashboard() {
  const { data: stats = null, isLoading: loading } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => dashboardService.getStats().then((r) => r.data),
  });

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-56 bg-slate-200 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="h-24 bg-white rounded-2xl border border-slate-200/70" />
          ))}
        </div>
        <div className="h-64 bg-white rounded-2xl border border-slate-200/70" />
      </div>
    );
  }

  const cards = [
    { label: 'Total Students', value: stats?.totalRegistrations ?? 0, icon: <Users className="w-5 h-5" />, color: 'bg-navy' },
    { label: 'Pending Approval', value: stats?.pendingCount ?? 0, icon: <Clock className="w-5 h-5" />, color: 'bg-amber-500' },
    { label: 'Approved', value: stats?.approvedCount ?? 0, icon: <CheckCircle className="w-5 h-5" />, color: 'bg-emerald-600' },
    { label: 'Unpaid', value: stats?.unpaidCount ?? 0, icon: <CreditCard className="w-5 h-5" />, color: 'bg-red-500' },
    { label: 'Total Revenue', value: formatters.currency(stats?.totalRevenue), icon: <Wallet className="w-5 h-5" />, color: 'bg-gold text-navy' },
  ];

  const recentCols = [
    { key: 'registrationNo', label: 'Reg. No.' },
    { key: 'fullName', label: 'Name' },
    { key: 'shift', label: 'Shift' },
    { key: 'approvalStatus', label: 'Status', render: (r) => <StatusBadge status={r.approvalStatus} /> },
    { key: 'paymentStatus', label: 'Payment', render: (r) => <StatusBadge status={r.paymentStatus} /> },
    { key: 'createdAt', label: 'Date', render: (r) => formatters.date(r.createdAt) },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-slateBrand mt-1">Welcome back, here&apos;s what&apos;s happening today.</p>
        </div>
        <Link
          to="/registrations"
          className="self-start sm:self-auto inline-flex items-center gap-2 bg-navy text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-brandBlue shadow-sm transition-all duration-200"
        >
          Manage Registrations
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((c) => (
          <StatCard key={c.label} {...c} />
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {QUICK_LINKS.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group bg-white rounded-xl border border-slate-200/80 px-4 py-3 flex items-center justify-between hover:border-brandBlue hover:shadow-sm transition-all duration-200"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg bg-brandBlue/10 text-brandBlue flex items-center justify-center shrink-0 group-hover:bg-brandBlue group-hover:text-white transition-colors">
                <Icon className="w-4 h-4" />
              </span>
              <span className="text-xs font-semibold text-navy truncate">{label}</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-slateBrand group-hover:text-brandBlue group-hover:translate-x-0.5 transition-all shrink-0" />
          </Link>
        ))}
      </div>

      {/* Recent Registrations */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-navy">Recent Registrations</h2>
          <Link to="/registrations" className="text-xs font-semibold text-brandBlue hover:underline">
            View all →
          </Link>
        </div>
        <DataTable
          columns={recentCols}
          data={stats?.recentRegistrations || []}
          emptyMsg="No recent registrations."
        />
      </div>
    </div>
  );
}
