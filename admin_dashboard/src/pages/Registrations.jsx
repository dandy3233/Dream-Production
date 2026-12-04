import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { registrationService } from '../services/registrationService';
import { DataTable, StatusBadge, ConfirmDialog, PhotoAvatar, ActionButtons } from '../components/common/index.jsx';
import { formatters } from '../utils/formatters';

export default function Registrations() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ status: '', paymentStatus: '', shift: '' });
  const [delId, setDelId] = useState(null);

  const queryParams = { search, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) };

  const { data: items = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'registrations', queryParams],
    queryFn: () => registrationService.getAll(queryParams).then((r) => r.data || []),
  });

  const handleDelete = async () => {
    await registrationService.delete(delId);
    setDelId(null);
    queryClient.invalidateQueries({ queryKey: ['admin', 'registrations'] });
  };

  const cols = [
    { key: 'registrationNo', label: 'Reg. No.' },
    {
      key: 'fullName',
      label: 'Applicant',
      render: (r) => (
        <div className="flex items-center gap-3">
          <PhotoAvatar src={r.photoUrl} name={r.fullName} size="sm" />
          <div className="min-w-0">
            <div className="font-semibold text-navy truncate">{r.fullName}</div>
            {r.email && <div className="text-xs text-slate-400 truncate">{r.email}</div>}
          </div>
        </div>
      ),
    },
    { key: 'phone', label: 'Phone' },
    { key: 'shift', label: 'Shift' },
    { key: 'approvalStatus', label: 'Status', render: (r) => <StatusBadge status={r.approvalStatus} /> },
    { key: 'paymentStatus', label: 'Payment', render: (r) => <StatusBadge status={r.paymentStatus} /> },
    { key: 'createdAt', label: 'Date', render: (r) => formatters.date(r.createdAt) },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <ActionButtons
          viewTo={`/registrations/${r.id}`}
          viewLabel="View / Edit"
          onDelete={() => setDelId(r.id)}
        />
      ),
    },
  ];

  const toolbarFilters = (
    <>
      {[
        { name: 'status', label: 'Status', options: ['', 'PENDING', 'APPROVED', 'REJECTED'] },
        { name: 'paymentStatus', label: 'Payment', options: ['', 'UNPAID', 'PARTIAL', 'PAID'] },
        { name: 'shift', label: 'Shift', options: ['', 'Morning', 'Afternoon', 'Evening', 'Weekend'] },
      ].map(({ name, label, options }) => (
        <select
          key={name}
          value={filters[name]}
          onChange={(e) => setFilters((f) => ({ ...f, [name]: e.target.value }))}
          className="h-9 border border-slate-200 bg-white rounded-lg px-3 text-xs font-medium text-navy focus:outline-none focus:ring-2 focus:ring-slate-900/10"
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o || `${label}: All`}
            </option>
          ))}
        </select>
      ))}
    </>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Registrations</h1>
        <p className="text-sm text-slate-500 mt-0.5">Review, filter, sort, and export student registrations</p>
      </div>

      <DataTable
        columns={cols}
        data={items}
        loading={loading}
        emptyMsg="No registrations match your filters."
        externalSearch={{ value: search, onChange: setSearch }}
        searchPlaceholder="Search name, reg. no., email..."
        toolbarFilters={toolbarFilters}
        filename="registrations"
        defaultSort={{ key: 'createdAt', direction: 'desc' }}
      />

      <ConfirmDialog
        isOpen={Boolean(delId)}
        message="Delete this registration permanently?"
        onConfirm={handleDelete}
        onCancel={() => setDelId(null)}
      />
    </div>
  );
}
