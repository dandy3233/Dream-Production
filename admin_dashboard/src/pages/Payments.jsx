import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { paymentService } from '../services/paymentService';
import { registrationService } from '../services/registrationService';
import { DataTable, ConfirmDialog, ViewModal, FormModal, PhotoAvatar, ActionButtons } from '../components/common/index.jsx';
import { formatters } from '../utils/formatters';

export default function Payments() {
  const queryClient = useQueryClient();
  const emptyForm = { registrationId: '', amount: '', method: 'Cash', referenceNo: '', notes: '', paymentStatus: 'PAID' };
  const [form, setForm] = useState(emptyForm);
  const [modalOpen, setModalOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [delId, setDelId] = useState(null);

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

  const handleRecord = async (e) => {
    e.preventDefault();
    setRecording(true);
    try {
      await paymentService.record(form);
      setForm(emptyForm);
      setModalOpen(false);
      refresh();
    } catch {}
    finally {
      setRecording(false);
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
    { key: 'referenceNo', label: 'Ref. No.' },
    { key: 'recordedBy', label: 'Recorded By' },
    { key: 'paidAt', label: 'Date', render: (r) => formatters.date(r.paidAt) },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => <ActionButtons onView={() => setViewItem(r)} onDelete={() => setDelId(r.id)} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Payments</h1>
        <p className="text-sm text-slate-500 mt-0.5">Track tuition payments and record new receipts</p>
      </div>

      <DataTable
        columns={cols}
        data={payments}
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
              onChange={(e) => setForm((f) => ({ ...f, registrationId: e.target.value }))}
              required
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-brandBlue"
            >
              <option value="">Select registration...</option>
              {regs.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.registrationNo} — {r.fullName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Amount (ETB)</label>
            <input
              type="number"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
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
              {['Cash', 'Bank Transfer', 'Mobile Money', 'Other'].map((m) => (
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
              <option value="PARTIAL">Partial</option>
              <option value="PAID">Paid in Full</option>
            </select>
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50">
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
            <div><strong className="text-navy">Student:</strong> {viewItem.registration?.fullName} ({viewItem.registration?.registrationNo})</div>
            <div><strong className="text-navy">Amount:</strong> {formatters.currency(viewItem.amount)}</div>
            <div><strong className="text-navy">Method:</strong> {viewItem.method}</div>
            <div><strong className="text-navy">Reference:</strong> {viewItem.referenceNo || '—'}</div>
            <div><strong className="text-navy">Recorded By:</strong> {viewItem.recordedBy}</div>
            <div><strong className="text-navy">Date:</strong> {formatters.date(viewItem.paidAt)}</div>
            {viewItem.notes && <div><strong className="text-navy">Notes:</strong> {viewItem.notes}</div>}
          </div>
        )}
      </ViewModal>
    </div>
  );
}
