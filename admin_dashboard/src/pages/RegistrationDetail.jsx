import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { registrationService } from '../services/registrationService';
import { paymentService } from '../services/paymentService';
import { StatusBadge, resolveMediaUrl } from '../components/common/index.jsx';
import { formatters } from '../utils/formatters';

function getRegTotalFee(reg) {
  if (!reg) return 0;
  if (Array.isArray(reg.selectedCourses) && reg.selectedCourses.length > 0) {
    const sum = reg.selectedCourses.reduce((acc, c) => acc + Number(c.fee || 0), 0);
    if (sum > 0) return sum;
  }
  return Number(reg.course?.fee || 0);
}

export default function RegistrationDetail() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [office, setOffice] = useState({
    staffName: '', officeRemarks: '', paymentStatus: '', approvalStatus: '', stampApplied: false,
  });
  const [partialAmount, setPartialAmount] = useState('');
  const [partialMethod, setPartialMethod] = useState('Cash');
  const [partialRef, setPartialRef] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [credentials, setCredentials] = useState(null);
  const [copied, setCopied] = useState(false);

  const { data: reg = null, isLoading: loading } = useQuery({
    queryKey: ['admin', 'registration', id],
    queryFn: () => registrationService.getOne(id).then((r) => r.data),
  });

  useEffect(() => {
    if (!reg) return;
    setOffice({
      staffName: reg.staffName || '',
      officeRemarks: reg.officeRemarks || '',
      paymentStatus: reg.paymentStatus || '',
      approvalStatus: reg.approvalStatus || '',
      stampApplied: reg.stampApplied || false,
    });
  }, [reg]);

  const balanceInfo = useMemo(() => {
    const totalFee = getRegTotalFee(reg);
    const alreadyPaid = (reg?.payments || [])
      .filter((p) => ['APPROVED', 'COMPLETED'].includes(String(p.status || 'COMPLETED').toUpperCase()))
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const currentBalance = Math.max(0, totalFee - alreadyPaid);
    const payingNow = Math.max(0, Number(partialAmount || 0));
    const remainingAfter = Math.max(0, currentBalance - payingNow);
    return { totalFee, alreadyPaid, currentBalance, payingNow, remainingAfter };
  }, [reg, partialAmount]);

  const saveOffice = async (extra = {}) => {
    setSaving(true);
    try {
      const payingNow = Number(partialAmount || 0);
      if (office.paymentStatus === 'PARTIAL' && payingNow > 0) {
        await paymentService.record({
          registrationId: reg.id,
          amount: payingNow,
          method: partialMethod,
          referenceNo: partialRef.trim() || undefined,
          paymentStatus:
            balanceInfo.currentBalance > 0 && payingNow >= balanceInfo.currentBalance
              ? 'PAID'
              : 'PARTIAL',
        });
        setPartialAmount('');
        setPartialRef('');
      }
      const res = await registrationService.updateOfficeUse(id, { ...office, ...extra });
      queryClient.setQueryData(['admin', 'registration', id], res.data);
      queryClient.invalidateQueries({ queryKey: ['admin', 'registration', id] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'registrations'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'payments'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'certificates'] });
      if (res.data?.studentCredentials) {
        setCredentials(res.data.studentCredentials);
      }
      setMsg({ text: 'Saved!', ok: true });
    } catch {
      setMsg({ text: 'Save failed.', ok: false });
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(null), 3000);
    }
  };

  const copyCredentials = () => {
    if (!credentials || !navigator?.clipboard) return;
    navigator.clipboard.writeText(
      `Student Portal Login\nEmail: ${credentials.email}\nPassword: ${credentials.password}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <div className="text-center py-16 text-slateBrand">Loading...</div>;
  if (!reg) return <div className="text-center py-16 text-red-500">Not found.</div>;

  const rows = [
    ['Registration No.', reg.registrationNo],
    ['Full Name', reg.fullName],
    ['Gender', reg.gender],
    ['Phone', reg.phone],
    ['Email', reg.email],
    ['Address', [reg.address, reg.city].filter(Boolean).join(', ')],
    ['Course', Array.isArray(reg.selectedCourses) && reg.selectedCourses.length > 0
      ? reg.selectedCourses.map((c) => c.title).join(', ')
      : reg.course?.title],
    ['Shift', reg.shift],
    ['Education', reg.educationLevel],
    ['Emergency Contact', reg.emergencyName + ' (' + reg.emergencyRelation + ')'],
    ['Emergency Phone', reg.emergencyPhone],
    ['Declaration', reg.declarationAccepted ? 'Accepted ✓' : 'No'],
    ['Submitted', formatters.date(reg.createdAt)],
  ];

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex items-center gap-4">
        <Link to="/registrations" className="text-sm text-brandBlue hover:underline">← Registrations</Link>
        <h1 className="text-2xl font-bold text-navy">{reg.registrationNo}</h1>
        <StatusBadge status={reg.approvalStatus} />
        <StatusBadge status={reg.paymentStatus} />
      </div>

      {/* Full Form View */}
      <div className="bg-white rounded-2xl border divide-y">
        {rows.map(([label, value]) => (
          <div key={label} className="flex px-5 py-3 text-sm">
            <span className="w-44 text-slateBrand font-medium shrink-0">{label}</span>
            <span className="text-navy font-semibold">{value || '—'}</span>
          </div>
        ))}
      </div>

      {reg.signatureUrl && (
        <div>
          <p className="text-sm font-medium text-navy mb-1">Student Signature</p>
          <img src={reg.signatureUrl} alt="signature" className="border rounded-lg max-h-20 bg-white" />
        </div>
      )}

      {reg.receiptUrl && (
        <div className="bg-white rounded-2xl border p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-navy">Uploaded Payment Receipt</p>
            <a
              href={resolveMediaUrl(reg.receiptUrl)}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-brandBlue hover:underline"
            >
              Open Full Receipt ↗
            </a>
          </div>
          {reg.receiptUrl.toLowerCase().endsWith('.pdf') ? (
            <a
              href={resolveMediaUrl(reg.receiptUrl)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-navy transition"
            >
              📄 View PDF Receipt
            </a>
          ) : (
            <img
              src={resolveMediaUrl(reg.receiptUrl)}
              alt="Payment receipt"
              className="border rounded-xl max-h-80 object-contain bg-slate-50"
            />
          )}
        </div>
      )}

      {/* Part 5: Office Use Only */}
      <div className="bg-white rounded-2xl border p-6 space-y-4">
        <h3 className="font-bold text-navy border-b border-gold/40 pb-2">Part 5: Office Use Only</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-navy mb-1">Staff Name</label>
            <input
              value={office.staffName}
              onChange={(e) => setOffice((o) => ({ ...o, staffName: e.target.value }))}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-navy mb-1">Approval Status</label>
            <select
              value={office.approvalStatus}
              onChange={(e) => setOffice((o) => ({ ...o, approvalStatus: e.target.value }))}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
            >
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-navy mb-1">Payment Status</label>
            <select
              value={office.paymentStatus}
              onChange={(e) => setOffice((o) => ({ ...o, paymentStatus: e.target.value }))}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
            >
              <option value="UNPAID">Unpaid</option>
              <option value="PARTIAL">Partial Payment</option>
              <option value="PAID">Paid in Full</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer self-end pb-1">
            <input
              type="checkbox"
              checked={office.stampApplied}
              onChange={(e) => setOffice((o) => ({ ...o, stampApplied: e.target.checked }))}
              className="accent-navy"
            />
            Official Stamp Applied
          </label>
        </div>

        {/* Partial Payment Amount & Live Balance Breakdown */}
        {office.paymentStatus === 'PARTIAL' && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Partial Payment Details
              </span>
              {balanceInfo.currentBalance > 0 && (
                <button
                  type="button"
                  onClick={() => setPartialAmount(String(Math.round(balanceInfo.currentBalance / 2)))}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-800 hover:bg-amber-100 transition"
                >
                  Fill 50% ({formatters.currency(Math.round(balanceInfo.currentBalance / 2))})
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-navy mb-1">
                  Amount Paid Now (ETB)
                </label>
                <input
                  type="number"
                  min="0"
                  value={partialAmount}
                  onChange={(e) => setPartialAmount(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full border border-slate-300 bg-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-navy mb-1">Payment Method</label>
                <select
                  value={partialMethod}
                  onChange={(e) => setPartialMethod(e.target.value)}
                  className="w-full border border-slate-300 bg-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
                >
                  {['Cash', 'Bank Transfer', 'Telebirr', 'Mobile Money', 'Other'].map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-navy mb-1">
                  Reference No. (optional)
                </label>
                <input
                  value={partialRef}
                  onChange={(e) => setPartialRef(e.target.value)}
                  placeholder="e.g. FT261234"
                  className="w-full border border-slate-300 bg-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-amber-200/80 text-xs">
              <div>
                <div className="text-slate-500">Total Fee</div>
                <div className="font-bold text-navy text-sm">
                  {formatters.currency(balanceInfo.totalFee)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Paid So Far</div>
                <div className="font-bold text-emerald-700 text-sm">
                  {formatters.currency(balanceInfo.alreadyPaid)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Paying Now</div>
                <div className="font-bold text-brandBlue text-sm">
                  {formatters.currency(balanceInfo.payingNow)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Remaining Left</div>
                <div
                  className={`font-bold text-sm ${
                    balanceInfo.remainingAfter > 0 ? 'text-red-600' : 'text-emerald-700'
                  }`}
                >
                  {formatters.currency(balanceInfo.remainingAfter)}
                </div>
              </div>
            </div>
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-navy mb-1">Remarks</label>
          <textarea
            value={office.officeRemarks}
            onChange={(e) => setOffice((o) => ({ ...o, officeRemarks: e.target.value }))}
            rows={3}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => saveOffice()}
            disabled={saving}
            className="bg-navy text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-brandBlue transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          {reg.approvalStatus === 'APPROVED' && (
            <button
              type="button"
              onClick={() => saveOffice({ resetStudentPassword: true })}
              disabled={saving}
              className="border border-slate-300 bg-slate-50 hover:bg-slate-100 text-navy px-4 py-2.5 rounded-lg text-sm font-medium transition disabled:opacity-50"
            >
              🔑 {reg.userId ? 'Reset Portal Password' : 'Create Portal Login'}
            </button>
          )}
          {msg && (
            <span className={`text-sm font-medium ${msg.ok ? 'text-emerald-600' : 'text-red-500'}`}>
              {msg.text}
            </span>
          )}
          <a
            href={registrationService.getPdfUrl(reg.id)}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-brandBlue hover:underline ml-auto"
          >
            📄 Download PDF
          </a>
        </div>

        {/* Newly generated or reset Student Portal Credentials */}
        {credentials && (
          <div className="mt-4 rounded-xl border-2 border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-bold text-emerald-900">
                {credentials.isReset ? 'Student Portal Password Reset' : 'Student Portal Account Created'}
              </div>
              <button
                type="button"
                onClick={copyCredentials}
                className="text-xs font-semibold px-3 py-1 rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 transition"
              >
                {copied ? '✓ Copied!' : 'Copy Email & Password'}
              </button>
            </div>
            <p className="text-xs text-emerald-800">
              {credentials.emailSent
                ? `✓ Login credentials were automatically emailed to ${credentials.email}.`
                : `Share these credentials with the student so they can sign in at /login:`}
            </p>
            {credentials.emailError && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                Email delivery note: {credentials.emailError}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-white rounded-lg border border-emerald-200 p-3">
              <div>
                <span className="text-slate-500">Email:</span>{' '}
                <span className="font-mono font-bold text-navy">{credentials.email}</span>
              </div>
              <div>
                <span className="text-slate-500">Password:</span>{' '}
                <span className="font-mono font-bold text-navy">{credentials.password}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
