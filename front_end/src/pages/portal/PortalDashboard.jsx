import { Link } from 'react-router-dom';
import {
  LuFileText as FileText,
  LuCreditCard as CreditCard,
  LuAward as Award,
  LuUser as User,
  LuCircleCheck as CheckCircle,
  LuClock as Clock,
  LuArrowRight as ArrowRight,
  LuGraduationCap as GraduationCap,
  LuSparkles as Sparkles,
} from 'react-icons/lu';
import { useFetch } from '../../hooks/useFetch';
import { portalService } from '../../services/portalService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import { formatDate } from '../../utils/formatDate';

function getRegTotalFee(reg) {
  if (!reg) return 0;
  if (Array.isArray(reg.selectedCourses) && reg.selectedCourses.length > 0) {
    const sum = reg.selectedCourses.reduce((acc, c) => acc + Number(c.fee || 0), 0);
    if (sum > 0) return sum;
  }
  return Number(reg.course?.fee || 0);
}

export default function PortalDashboard() {
  const { data, loading } = useFetch(() => portalService.getSummary(), []);

  if (loading) return <Loader />;

  const user = data?.user;
  const reg = data?.registrations?.[0];
  const firstName = user?.fullName?.split(' ')[0] || 'Student';

  const totalFee = getRegTotalFee(reg);
  const payments = reg?.payments || [];
  const paid = payments
    .filter((p) => ['APPROVED', 'COMPLETED'].includes(String(p.status || 'COMPLETED').toUpperCase()))
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const balance = Math.max(0, totalFee - paid);
  const progressPct = totalFee > 0 ? Math.min(100, Math.round((paid / totalFee) * 100)) : 0;
  const cert = reg?.certificates?.[0];

  const courseDisplay =
    Array.isArray(reg?.selectedCourses) && reg.selectedCourses.length > 0
      ? reg.selectedCourses.map((c) => c.title).join(', ')
      : reg?.course?.title || '—';

  const steps = reg
    ? [
        {
          title: 'Application Submitted',
          desc: `Registered on ${formatDate(reg.createdAt)}`,
          done: true,
        },
        {
          title: 'Admin Approval',
          desc:
            reg.approvalStatus === 'APPROVED'
              ? 'Your enrollment is approved'
              : reg.approvalStatus === 'REJECTED'
              ? 'Needs attention — check remarks'
              : 'Waiting for registrar review',
          done: reg.approvalStatus === 'APPROVED',
        },
        {
          title: 'Tuition Payment',
          desc:
            balance === 0 && totalFee > 0
              ? 'Tuition paid in full'
              : `${paid.toLocaleString()} / ${totalFee.toLocaleString()} ETB paid`,
          done: reg.paymentStatus === 'PAID' || (totalFee > 0 && balance === 0),
        },
        {
          title: 'Graduation Certificate',
          desc: cert ? `Certificate ${cert.certificateNo} ready` : 'Issued upon completion',
          done: Boolean(cert),
        },
      ]
    : [];

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-navy via-[#00307A] to-brandBlue text-white p-6 sm:p-8 shadow-lg">
        <div className="pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-gold/15 blur-3xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-gold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Student Portal</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {firstName}
            </h2>
            <p className="text-sm text-white/80 mt-1 max-w-xl">
              {reg
                ? `Enrolled in ${courseDisplay} (${reg.shift} shift) · Reg No: ${reg.registrationNo}`
                : 'Complete your academy registration to track your classes, payments, and certificate.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            {!reg ? (
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold text-navy font-bold text-sm hover:brightness-95 shadow-md transition"
              >
                Register Now
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : balance > 0 ? (
              <Link
                to="/portal/payments"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold text-navy font-bold text-sm hover:brightness-95 shadow-md transition"
              >
                Pay Balance ({balance.toLocaleString()} ETB)
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : cert ? (
              <Link
                to="/portal/certificate"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold text-navy font-bold text-sm hover:brightness-95 shadow-md transition"
              >
                View Certificate
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                to="/portal/registration"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold text-sm transition"
              >
                My Registration
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {!reg ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center shadow-sm">
          <GraduationCap className="w-10 h-10 text-brandBlue mx-auto mb-3" />
          <h3 className="font-heading font-bold text-lg text-navy">No Registration Found</h3>
          <p className="text-sm text-slateBrand mt-1 mb-5">
            You haven&apos;t submitted a course registration yet.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-gold text-navy font-semibold px-6 py-2.5 rounded-xl hover:brightness-95 transition"
          >
            Register Now
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <>
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Enrollment
                </span>
                <FileText className="w-4 h-4 text-brandBlue" />
              </div>
              <div className="mb-1.5">
                <StatusBadge status={reg.approvalStatus} />
              </div>
              <p className="text-xs text-slateBrand truncate">{reg.registrationNo}</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Tuition Paid
                </span>
                <CreditCard className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-xl font-bold text-navy">
                {paid.toLocaleString()} <span className="text-xs font-medium text-slateBrand">ETB</span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brandBlue to-emerald-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="text-[11px] text-slateBrand mt-1">
                {progressPct}% of {totalFee.toLocaleString()} ETB
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Balance Due
                </span>
                <StatusBadge status={reg.paymentStatus} />
              </div>
              <div
                className={`text-xl font-bold ${
                  balance > 0 ? 'text-red-600' : 'text-emerald-600'
                }`}
              >
                {balance.toLocaleString()} <span className="text-xs font-medium">ETB</span>
              </div>
              <Link
                to="/portal/payments"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brandBlue hover:underline mt-1.5"
              >
                {balance > 0 ? 'Submit installment' : 'View receipts'}
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Certificate
                </span>
                <Award className="w-4 h-4 text-gold" />
              </div>
              <div className="text-base font-bold text-navy">
                {cert ? 'Issued & Valid' : 'Pending Completion'}
              </div>
              <Link
                to="/portal/certificate"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brandBlue hover:underline mt-2"
              >
                {cert ? 'Download certificate' : 'Check status'}
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Bottom 2-Column Grid: Enrollment Journey & Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Enrollment Progress Timeline */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <h3 className="font-heading font-bold text-base text-navy mb-5">
                Enrollment Progress
              </h3>
              <div className="space-y-4">
                {steps.map((step, i) => (
                  <div key={step.title} className="flex items-start gap-3.5">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        step.done
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {step.done ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-navy">
                          {i + 1}. {step.title}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            step.done
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {step.done ? 'Completed' : 'In Progress'}
                        </span>
                      </div>
                      <p className="text-xs text-slateBrand mt-0.5">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              {reg.officeRemarks && (
                <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <strong>Office Remarks:</strong> {reg.officeRemarks}
                </div>
              )}
            </div>

            {/* Quick Links & Recent Payments */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
                <h3 className="font-heading font-bold text-base text-navy mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { to: '/portal/registration', label: 'My Registration', icon: FileText },
                    { to: '/portal/payments', label: 'Payments', icon: CreditCard },
                    { to: '/portal/certificate', label: 'Certificate', icon: Award },
                    { to: '/portal/profile', label: 'My Profile', icon: User },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200/80 hover:border-brandBlue/40 hover:bg-brandBlue/5 text-sm font-medium text-navy transition"
                      >
                        <Icon className="w-4 h-4 text-brandBlue shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-heading font-bold text-base text-navy">Recent Payments</h3>
                  <Link
                    to="/portal/payments"
                    className="text-xs font-semibold text-brandBlue hover:underline"
                  >
                    View all
                  </Link>
                </div>
                {payments.length > 0 ? (
                  <div className="space-y-2.5">
                    {payments.slice(0, 3).map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between text-xs py-2 border-b border-slate-100 last:border-b-0"
                      >
                        <div>
                          <div className="font-semibold text-navy">
                            {Number(p.amount).toLocaleString()} ETB
                          </div>
                          <div className="text-slate-400">
                            {p.method} · {formatDate(p.paidAt)}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full font-semibold ${
                            String(p.status).toUpperCase() === 'PENDING'
                              ? 'bg-amber-100 text-amber-800'
                              : String(p.status).toUpperCase() === 'REJECTED'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {String(p.status).toUpperCase() === 'PENDING'
                            ? 'Pending'
                            : String(p.status).toUpperCase() === 'REJECTED'
                            ? 'Rejected'
                            : 'Approved'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slateBrand">No payments recorded yet.</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
