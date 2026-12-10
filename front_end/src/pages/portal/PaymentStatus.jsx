import { useEffect, useState } from 'react';
import {
  LuUpload as Upload,
  LuCircleCheck as CheckCircle,
  LuClock as Clock,
  LuCircleX as XCircle,
  LuWallet as Wallet,
} from 'react-icons/lu';
import { portalService } from '../../services/portalService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import { formatDate } from '../../utils/formatDate';
import { API_HOST } from '../../utils/constants';

function getRegTotalFee(reg) {
  if (!reg) return 0;
  if (Array.isArray(reg.selectedCourses) && reg.selectedCourses.length > 0) {
    const sum = reg.selectedCourses.reduce((acc, c) => acc + Number(c.fee || 0), 0);
    if (sum > 0) return sum;
  }
  return Number(reg.course?.fee || 0);
}

const INSTALLMENT_BADGE = {
  PENDING: { label: 'Pending Review', cls: 'bg-amber-100 text-amber-800', icon: Clock },
  APPROVED: { label: 'Approved', cls: 'bg-emerald-100 text-emerald-800', icon: CheckCircle },
  COMPLETED: { label: 'Approved', cls: 'bg-emerald-100 text-emerald-800', icon: CheckCircle },
  REJECTED: { label: 'Rejected', cls: 'bg-red-100 text-red-700', icon: XCircle },
};

export default function PaymentStatus() {
  const [summary, setSummary] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('Bank Transfer');
  const [referenceNo, setReferenceNo] = useState('');
  const [notes, setNotes] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sumRes, accRes] = await Promise.all([
        portalService.getSummary(),
        portalService.getPaymentAccounts().catch(() => ({ data: [] })),
      ]);
      setSummary(sumRes.data);
      setAccounts(Array.isArray(accRes.data) ? accRes.data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const reg = summary?.registrations?.[0];

  if (loading) return <Loader />;
  if (!reg) return <p className="text-slateBrand py-10">No registration found.</p>;

  const totalFee = getRegTotalFee(reg);
  const payments = reg.payments || [];
  const paid = payments
    .filter((p) => ['APPROVED', 'COMPLETED'].includes(String(p.status || 'COMPLETED').toUpperCase()))
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const pendingAmount = payments
    .filter((p) => String(p.status).toUpperCase() === 'PENDING')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const balance = Math.max(0, totalFee - paid);
  const progressPct = totalFee > 0 ? Math.min(100, Math.round((paid / totalFee) * 100)) : 0;

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    if (!receiptFile) {
      setFeedback({ ok: false, text: 'Please upload your payment receipt screenshot.' });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append('registrationId', reg.id);
      fd.append('amount', amount);
      fd.append('method', method);
      if (referenceNo.trim()) fd.append('referenceNo', referenceNo.trim());
      if (notes.trim()) fd.append('notes', notes.trim());
      if (receiptFile) fd.append('receipt', receiptFile);

      await portalService.submitPayment(fd);
      setAmount('');
      setReferenceNo('');
      setNotes('');
      setReceiptFile(null);
      setFeedback({
        ok: true,
        text: 'Payment receipt submitted! It will update your balance once approved by admin.',
      });
      await loadData();
    } catch (err) {
      setFeedback({
        ok: false,
        text: err.response?.data?.message || 'Could not submit payment. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-navy">Payment Status &amp; Installments</h2>
        <p className="text-sm text-slateBrand mt-0.5">
          Track your tuition balance, submit partial or full payments, and view receipt approvals
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Fee', value: `${totalFee.toLocaleString()} ETB`, color: 'text-navy' },
          { label: 'Approved Paid', value: `${paid.toLocaleString()} ETB`, color: 'text-emerald-600' },
          {
            label: 'Remaining Balance',
            value: `${balance.toLocaleString()} ETB`,
            color: balance > 0 ? 'text-red-600' : 'text-emerald-600',
          },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white border border-slate-200 rounded-2xl p-4 text-center shadow-sm">
            <div className="text-xs text-slateBrand uppercase tracking-wider mb-1">{label}</div>
            <div className={`text-lg font-bold ${color}`}>{value}</div>
          </div>
        ))}
      </div>

      {/* Progress & Status Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-navy">Overall Payment Status</span>
          <StatusBadge status={reg.paymentStatus} />
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brandBlue to-emerald-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-xs text-slateBrand">
          <span>{progressPct}% paid</span>
          {pendingAmount > 0 && (
            <span className="text-amber-700 font-medium">
              {pendingAmount.toLocaleString()} ETB pending admin approval
            </span>
          )}
        </div>
      </div>

      {/* Submit Partial / Full Payment Form (when balance remains) */}
      {balance > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brandBlue/10 text-brandBlue flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-navy text-base">Submit Partial or Full Payment</h3>
              <p className="text-xs text-slateBrand">
                Transfer to one of the accounts below and upload your receipt for approval
              </p>
            </div>
          </div>

          {accounts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-0.5"
                >
                  <div className="font-bold text-navy">{acc.bankName}</div>
                  <div className="text-slate-600">{acc.accountName}</div>
                  <div className="font-mono font-semibold text-brandBlue">{acc.accountNumber}</div>
                </div>
              ))}
            </div>
          )}

          {feedback && (
            <div
              className={`rounded-xl px-4 py-3 text-xs font-medium border ${
                feedback.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <form onSubmit={handleSubmitPayment} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-navy">Amount (ETB)</label>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAmount(String(Math.round(balance / 2)))}
                    className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 hover:bg-amber-100"
                  >
                    50%
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmount(String(balance))}
                    className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  >
                    Full ({balance.toLocaleString()})
                  </button>
                </div>
              </div>
              <input
                type="number"
                min="1"
                max={balance}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount..."
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-navy mb-1">Payment Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-brandBlue"
              >
                {['Bank Transfer', 'Telebirr', 'CBE Birr', 'Cash', 'Other'].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-navy mb-1">
                Transaction Reference No.
              </label>
              <input
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                required
                placeholder="e.g. FT26123456"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-navy mb-1">
                Receipt Screenshot <span className="text-red-500">*</span>
              </label>
              <label
                className={`flex items-center gap-2 border border-dashed rounded-xl px-3 py-2 text-xs text-slateBrand hover:border-brandBlue cursor-pointer ${
                  !receiptFile ? 'border-slate-300' : 'border-emerald-400 bg-emerald-50/40'
                }`}
              >
                <Upload className="w-4 h-4 text-brandBlue shrink-0" />
                <span className="truncate">
                  {receiptFile ? receiptFile.name : 'Upload receipt image (required)...'}
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-navy mb-1">Notes (optional)</label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any extra note for the registrar..."
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
              />
            </div>

            <div className="sm:col-span-2 flex items-center justify-between pt-1">
              <span className="text-xs text-slateBrand">
                Remaining after this payment:{' '}
                <strong className="text-navy">
                  {Math.max(0, balance - Number(amount || 0)).toLocaleString()} ETB
                </strong>
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-navy text-white text-sm font-semibold hover:bg-brandBlue disabled:opacity-50 transition"
              >
                {submitting ? 'Submitting...' : 'Submit Payment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Payment History */}
      {payments.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-5 py-3 border-b bg-slate-50 text-xs font-semibold text-slateBrand uppercase tracking-wide">
            Payment History
          </div>
          {payments.map((p) => {
            const st = String(p.status || 'COMPLETED').toUpperCase();
            const meta = INSTALLMENT_BADGE[st] || INSTALLMENT_BADGE.APPROVED;
            const Icon = meta.icon;
            return (
              <div
                key={p.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3.5 border-b last:border-b-0 text-sm"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-navy">
                      {Number(p.amount).toLocaleString()} ETB
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${meta.cls}`}
                    >
                      <Icon className="w-3 h-3" />
                      {meta.label}
                    </span>
                  </div>
                  <div className="text-xs text-slateBrand mt-0.5">
                    {p.method} · {formatDate(p.paidAt)}
                    {p.referenceNo ? ` · Ref: ${p.referenceNo}` : ''}
                  </div>
                  {p.rejectionReason && (
                    <div className="text-xs text-red-600 mt-1">
                      Reason: {p.rejectionReason}
                    </div>
                  )}
                </div>

                {p.receiptUrl && (
                  <a
                    href={`${API_HOST}${p.receiptUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-brandBlue hover:underline shrink-0"
                  >
                    View Receipt →
                  </a>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-slateBrand mt-4">No payments recorded yet.</p>
      )}
    </div>
  );
}
