import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LuCheck as Check, LuX as X, LuReceipt as Receipt } from 'react-icons/lu';
import { paymentService } from '../services/paymentService';
import { registrationService } from '../services/registrationService';
import {
  DataTable,
  ConfirmDialog,
  ViewModal,
  FormModal,
  PhotoAvatar,
  ActionButtons,
  resolveMediaUrl,
} from '../components/common/index.jsx';
import { formatters } from '../utils/formatters';

const PAYMENT_STATUS_BADGE = {
  PENDING: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-emerald-100 text-emerald-800',
  COMPLETED: 'bg-emerald-100 text-emerald-800',
  REJECTED: 'bg-red-100 text-red-800',
};

function getRegTotalFee(reg) {
  if (!reg) return 0;
  if (Array.isArray(reg.selectedCourses) && reg.selectedCourses.length > 0) {
    const sum = reg.selectedCourses.reduce((acc, c) => acc + Number(c.fee || 0), 0);
    if (sum > 0) return sum;
  }
  return Number(reg.course?.fee || 0);
}

export default function Payments() {
  const queryClient = useQueryClient();
  const emptyForm = {
    registrationId: '',
    amount: '',
    method: 'Cash',
    referenceNo: '',
    notes: '',
    paymentStatus: 'PARTIAL',
  };
  const [form, setForm] = useState(emptyForm);
  const [modalOpen, setModalOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [delId, setDelId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [reviewingId, setReviewingId] = useState('');

  const { data: payments = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'payments'],
    queryFn: () => paymentService.getAll().then((r) => r.data || []),
  });

  const { data: regs = [] } = useQuery({
    queryKey: ['admin', 'registrations', {}],
    queryFn: () => registrationService.getAll().then((r) => r.data || []),
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'payments'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'registrations'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'certificates'] });
  };

  const pendingCount = useMemo(
    () => payments.filter((p) => String(p.status).toUpperCase() === 'PENDING').length,
    [payments]
  );

  const filteredPayments = useMemo(() => {
    if (statusFilter === 'ALL') return payments;
    if (statusFilter === 'APPROVED') {
      return payments.filter((p) => ['APPROVED', 'COMPLETED'].includes(String(p.status).toUpperCase()));
    }
    return payments.filter((p) => String(p.status).toUpperCase() === statusFilter);
  }, [payments, statusFilter]);

  const selectedReg = useMemo(
    () => regs.find((r) => String(r.id) === String(form.registrationId)) || null,
    [regs, form.registrationId]
  );

  const balancePreview = useMemo(() => {
    if (!selectedReg) return null;
    const totalFee = getRegTotalFee(selectedReg);
    const alreadyPaid = payments
      .filter(
        (p) =>
          String(p.registrationId) === String(selectedReg.id) &&
          ['APPROVED', 'COMPLETED'].includes(String(p.status).toUpperCase())
      )
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const currentBalance = Math.max(0, totalFee - alreadyPaid);
    const payingNow = Math.max(0, Number(form.amount || 0));
    const remainingAfter = Math.max(0, currentBalance - payingNow);
    return { totalFee, alreadyPaid, currentBalance, payingNow, remainingAfter };
  }, [selectedReg, payments, form.amount]);

  const handleSelectReg = (regId) => {
    const reg = regs.find((r) => String(r.id) === String(regId));
    const totalFee = getRegTotalFee(reg);
    const alreadyPaid = payments
      .filter(
        (p) =>
          String(p.registrationId) === String(regId) &&
          ['APPROVED', 'COMPLETED'].includes(String(p.status).toUpperCase())
      )
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const bal = Math.max(0, totalFee - alreadyPaid);
    setForm((f) => ({
      ...f,
      registrationId: regId,
      paymentStatus: bal > 0 && Number(f.amount || 0) < bal ? 'PARTIAL' : 'PAID',
    }));
  };

  const handleAmountChange = (val) => {
    setForm((f) => {
      let nextStatus = f.paymentStatus;
      if (balancePreview) {
        const amt = Number(val || 0);
        nextStatus = amt > 0 && amt >= balancePreview.currentBalance ? 'PAID' : 'PARTIAL';
      }
      return { ...f, amount: val, paymentStatus: nextStatus };
    });
  };

  const handleRecord = async (e) => {
    e.preventDefault();
    setRecording(true);
    try {
      await paymentService.record(form);
      setForm(emptyForm);
      setModalOpen(false);
      refresh();
    } catch {
      // handled
    } finally {
      setRecording(false);
    }
  };

  const handleApprove = async (payment) => {
    setReviewingId(payment.id);
    try {
      await paymentService.review(payment.id, { status: 'APPROVED' });
      refresh();
    } finally {
      setReviewingId('');
    }
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setReviewingId(rejectTarget.id);
    try {
      await paymentService.review(rejectTarget.id, {
        status: 'REJECTED',
        rejectionReason: rejectionReason.trim() || 'Receipt could not be verified',
      });
      setRejectTarget(null);
      setRejectionReason('');
      refresh();
    } finally {
      setReviewingId('');
    }
  };

  const cols = [
    {
      key: 'registration',
      label: 'Student',
      sortValue: (r) => r.registration?.fullName || '',
      render: (r) => (
        <div className="flex items-center gap-3">
          <PhotoAvatar src={r.registration?.photoUrl} name={r.registration?.fullName} size="sm" />
          <div className="min-w-0">
            <div className="font-semibold text-navy truncate">{r.registration?.fullName || '—'}</div>
            {r.registration?.registrationNo && (
              <div className="text-xs text-slate-400 truncate">{r.registration.registrationNo}</div>
            )}
          </div>
        </div>
      ),
    },
    { key: 'amount', label: 'Amount', render: (r) => formatters.currency(r.amount) },
    { key: 'method', label: 'Method' },
    { key: 'referenceNo', label: 'Ref. No.', render: (r) => r.referenceNo || '—' },
    {
      key: 'status',
      label: 'Approval',
      render: (r) => {
        const st = String(r.status || 'COMPLETED').toUpperCase();
        const label = st === 'PENDING' ? 'Pending' : st === 'REJECTED' ? 'Rejected' : 'Approved';
        return (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              PAYMENT_STATUS_BADGE[st] || 'bg-slate-100 text-slate-700'
            }`}
          >
            {label}
          </span>
        );
      },
    },
    {
      key: 'receiptUrl',
      label: 'Receipt',
      render: (r) =>
        r.receiptUrl ? (
          <button
            type="button"
            onClick={() => setViewItem(r)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brandBlue hover:underline"
          >
            <Receipt className="w-3.5 h-3.5" />
            View
          </button>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    { key: 'paidAt', label: 'Date', render: (r) => formatters.date(r.paidAt) },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => {
        const isPending = String(r.status).toUpperCase() === 'PENDING';
        return (
          <div className="flex items-center gap-1.5">
            {isPending && (
              <>
                <button
                  type="button"
                  onClick={() => handleApprove(r)}
                  disabled={reviewingId === r.id}
                  title="Approve payment"
                  className="h-8 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 transition disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRejectTarget(r);
                    setRejectionReason('');
                  }}
                  disabled={reviewingId === r.id}
                  title="Reject payment"
                  className="h-8 px-2.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold inline-flex items-center gap-1 transition disabled:opacity-50"
                >
                  <X className="w-3.5 h-3.5" />
                  Reject
                </button>
              </>
            )}
            <ActionButtons onView={() => setViewItem(r)} onDelete={() => setDelId(r.id)} />
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy">Payments &amp; Approvals</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Approve student installment receipts, track partial balances, and record payments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          {[
            { key: 'ALL', label: `All (${payments.length})` },
            { key: 'PENDING', label: `Pending (${pendingCount})` },
            { key: 'APPROVED', label: 'Approved' },
            { key: 'REJECTED', label: 'Rejected' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === tab.key
                  ? 'bg-navy text-white'
                  : 'text-slate-600 hover:text-navy'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        columns={cols}
        data={filteredPayments}
        loading={loading}
        emptyMsg="No payments recorded."
        searchKeys={['registration.fullName', 'registration.registrationNo', 'method', 'referenceNo', 'recordedBy']}
        searchPlaceholder="Search student, method, reference..."
        filename="payments"
        pageSize={10}
        onAdd={() => {
          setForm(emptyForm);
          setModalOpen(true);
        }}
        addLabel="Record Payment"
        defaultSort={{ key: 'paidAt', direction: 'desc' }}
      />

      <FormModal isOpen={modalOpen} title="Record Payment" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleRecord} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1">Student Registration</label>
            <select
              value={form.registrationId}
              onChange={(e) => handleSelectReg(e.target.value)}
              required
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-brandBlue"
            >
              <option value="">Select registration...</option>
              {regs.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.registrationNo} — {r.fullName} ({r.paymentStatus || 'UNPAID'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-navy">Amount (ETB)</label>
              {balancePreview && balancePreview.currentBalance > 0 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleAmountChange(String(Math.round(balancePreview.currentBalance / 2)))
                    }
                    className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 hover:bg-amber-100"
                  >
                    50%
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAmountChange(String(balancePreview.currentBalance))}
                    className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  >
                    Full
                  </button>
                </div>
              )}
            </div>
            <input
              type="number"
              value={form.amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              required
              min="1"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-navy mb-1">Payment Method</label>
            <select
              value={form.method}
              onChange={(e) => setForm((f) => ({ ...f, method: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-brandBlue"
            >
              {['Cash', 'Bank Transfer', 'Telebirr', 'Mobile Money', 'Other'].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-navy mb-1">Reference No.</label>
            <input
              value={form.referenceNo}
              onChange={(e) => setForm((f) => ({ ...f, referenceNo: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-navy mb-1">Update Payment Status</label>
            <select
              value={form.paymentStatus}
              onChange={(e) => setForm((f) => ({ ...f, paymentStatus: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-brandBlue"
            >
              <option value="PARTIAL">PARTIAL</option>
              <option value="PAID">PAID (Full)</option>
            </select>
          </div>

          {/* Live Balance Summary Box (shown at bottom when student is selected or PARTIAL chosen) */}
          {balancePreview && (
            <div
              className={`sm:col-span-2 rounded-xl border p-4 space-y-2 text-xs ${
                form.paymentStatus === 'PARTIAL'
                  ? 'bg-amber-50/70 border-amber-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="font-semibold text-navy uppercase tracking-wider text-[11px]">
                {form.paymentStatus === 'PARTIAL'
                  ? 'Partial Payment Breakdown'
                  : 'Payment Balance Summary'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div>
                  <div className="text-slate-500">Total Fee</div>
                  <div className="font-bold text-navy text-sm">
                    {formatters.currency(balancePreview.totalFee)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Paid So Far</div>
                  <div className="font-bold text-emerald-700 text-sm">
                    {formatters.currency(balancePreview.alreadyPaid)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Paying Now</div>
                  <div className="font-bold text-brandBlue text-sm">
                    {formatters.currency(balancePreview.payingNow)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Remaining Left</div>
                  <div
                    className={`font-bold text-sm ${
                      balancePreview.remainingAfter > 0 ? 'text-red-600' : 'text-emerald-700'
                    }`}
                  >
                    {formatters.currency(balancePreview.remainingAfter)}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={recording}
              className="bg-navy text-white rounded-lg px-5 py-2 text-sm font-semibold hover:bg-brandBlue disabled:opacity-50"
            >
              {recording ? 'Recording...' : 'Record Payment'}
            </button>
          </div>
        </form>
      </FormModal>

      {/* Reject Payment Reason Modal */}
      <FormModal
        isOpen={Boolean(rejectTarget)}
        title="Reject Payment"
        onClose={() => setRejectTarget(null)}
      >
        <form onSubmit={handleConfirmReject} className="space-y-4">
          <p className="text-xs text-slate-500">
            Rejecting{' '}
            <strong className="text-navy">
              {rejectTarget ? formatters.currency(rejectTarget.amount) : ''}
            </strong>{' '}
            from <strong className="text-navy">{rejectTarget?.registration?.fullName}</strong>.
          </p>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              Reason for rejection (shown to student)
            </label>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={3}
              required
              placeholder="e.g., Unclear receipt or reference number not found..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={Boolean(reviewingId)}
              className="bg-red-600 text-white rounded-lg px-5 py-2 text-sm font-semibold hover:bg-red-700 disabled:opacity-50"
            >
              {reviewingId ? 'Rejecting...' : 'Reject Payment'}
            </button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(delId)}
        message="Delete this payment record?"
        onConfirm={async () => {
          await paymentService.delete(delId);
          setDelId(null);
          refresh();
        }}
        onCancel={() => setDelId(null)}
      />

      <ViewModal isOpen={Boolean(viewItem)} title="Payment Receipt" onClose={() => setViewItem(null)}>
        {viewItem && (
          <div className="space-y-3 text-sm">
            <div>
              <strong className="text-navy">Student:</strong> {viewItem.registration?.fullName} (
              {viewItem.registration?.registrationNo})
            </div>
            <div>
              <strong className="text-navy">Amount:</strong> {formatters.currency(viewItem.amount)}
            </div>
            <div>
              <strong className="text-navy">Method:</strong> {viewItem.method}
            </div>
            <div>
              <strong className="text-navy">Reference:</strong> {viewItem.referenceNo || '—'}
            </div>
            <div>
              <strong className="text-navy">Status:</strong> {viewItem.status}
            </div>
            <div>
              <strong className="text-navy">Recorded By:</strong> {viewItem.recordedBy}
            </div>
            <div>
              <strong className="text-navy">Date:</strong> {formatters.date(viewItem.paidAt)}
            </div>
            {viewItem.rejectionReason && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                <strong>Rejection Reason:</strong> {viewItem.rejectionReason}
              </div>
            )}
            {viewItem.notes && (
              <div>
                <strong className="text-navy">Notes:</strong> {viewItem.notes}
              </div>
            )}
            {viewItem.receiptUrl && (
              <div className="pt-2">
                <strong className="text-navy block mb-1.5">Uploaded Receipt:</strong>
                <img
                  src={resolveMediaUrl(viewItem.receiptUrl)}
                  alt="Payment receipt"
                  className="w-full max-h-72 object-contain rounded-xl border border-slate-200 bg-slate-50"
                />
              </div>
            )}
          </div>
        )}
      </ViewModal>
    </div>
  );
}
