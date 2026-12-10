import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  LuHistory as History,
  LuRefreshCw as RefreshCw,
  LuCirclePlus as PlusCircle,
  LuPencil as Pencil,
  LuTrash2 as Trash2,
} from 'react-icons/lu';
import { contentService } from '../services/contentService';
import { DataTable } from '../components/common/index.jsx';

const ACTION_BADGES = {
  CREATE: 'bg-emerald-100 text-emerald-800',
  APPROVE: 'bg-emerald-100 text-emerald-800',
  REJECT: 'bg-rose-100 text-rose-800',
  UPDATE: 'bg-blue-100 text-blue-800',
  DELETE: 'bg-red-100 text-red-800',
  LOGIN: 'bg-purple-100 text-purple-800',
  IMPORT: 'bg-indigo-100 text-indigo-800',
  RESET_PASSWORD: 'bg-amber-100 text-amber-800',
  TOGGLE_STATUS: 'bg-slate-100 text-slate-700',
};

function formatDateTime(val) {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ActivityLogs() {
  const queryClient = useQueryClient();
  const [actionFilter, setActionFilter] = useState('ALL');
  const [moduleFilter, setModuleFilter] = useState('ALL');

  const { data: logs = [], isLoading: loading, isFetching } = useQuery({
    queryKey: ['admin', 'activity-logs', actionFilter, moduleFilter],
    queryFn: () =>
      contentService
        .getActivityLogs({
          action: actionFilter !== 'ALL' ? actionFilter : undefined,
          module: moduleFilter !== 'ALL' ? moduleFilter : undefined,
          limit: 300,
        })
        .then((r) => r.data || []),
  });

  const modules = useMemo(() => {
    const set = new Set(logs.map((l) => l.module).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [logs]);

  const counts = useMemo(
    () => ({
      total: logs.length,
      creates: logs.filter((l) => l.action === 'CREATE' || l.action === 'IMPORT').length,
      updates: logs.filter((l) =>
        ['UPDATE', 'RESET_PASSWORD', 'TOGGLE_STATUS'].includes(l.action)
      ).length,
      deletes: logs.filter((l) => l.action === 'DELETE').length,
    }),
    [logs]
  );

  const cols = [
    {
      key: 'userName',
      label: 'User',
      render: (r) => (
        <div className="min-w-0">
          <div className="font-semibold text-navy truncate">{r.userName || 'System'}</div>
          <div className="text-xs text-slate-400 truncate">
            {r.userEmail} {r.userRole ? `· ${r.userRole}` : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (r) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
            ACTION_BADGES[r.action] || 'bg-slate-100 text-slate-700'
          }`}
        >
          {r.action}
        </span>
      ),
    },
    {
      key: 'module',
      label: 'Module',
      render: (r) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-navy/5 text-navy text-xs font-medium">
          {r.module}
        </span>
      ),
    },
    {
      key: 'description',
      label: 'Activity Details',
      render: (r) => (
        <div className="min-w-0 max-w-xs">
          <div className="text-sm text-slate-700 truncate">{r.description || '—'}</div>
          <div className="text-[11px] font-mono text-slate-400 truncate">
            {r.method} {r.path}
          </div>
        </div>
      ),
    },
    {
      key: 'ipAddress',
      label: 'IP',
      render: (r) => (
        <span className="font-mono text-xs text-slate-500">{r.ipAddress || '—'}</span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Time',
      render: (r) => (
        <span className="text-xs text-slate-600 whitespace-nowrap">
          {formatDateTime(r.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy">Activity Logs</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track every admin and staff action across the system
          </p>
        </div>

        <button
          type="button"
          onClick={() => queryClient.invalidateQueries({ queryKey: ['admin', 'activity-logs'] })}
          className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-navy shadow-sm transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-navy/10 text-navy flex items-center justify-center">
            <History className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Logged Events</p>
            <p className="text-xl font-bold text-navy">{counts.total}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Creates / Imports</p>
            <p className="text-xl font-bold text-emerald-700">{counts.creates}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
            <Pencil className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Updates / Resets</p>
            <p className="text-xl font-bold text-blue-700">{counts.updates}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Deletes</p>
            <p className="text-xl font-bold text-red-700">{counts.deletes}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-navy">Action:</label>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white text-navy focus:ring-2 focus:ring-brandBlue"
          >
            <option value="ALL">All Actions</option>
            <option value="LOGIN">Login</option>
            <option value="APPROVE">Approve</option>
            <option value="REJECT">Reject</option>
            <option value="CREATE">Create</option>
            <option value="UPDATE">Update</option>
            <option value="DELETE">Delete</option>
            <option value="IMPORT">Import</option>
            <option value="RESET_PASSWORD">Reset Password</option>
            <option value="TOGGLE_STATUS">Toggle Status</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-navy">Module:</label>
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white text-navy focus:ring-2 focus:ring-brandBlue"
          >
            {modules.map((m) => (
              <option key={m} value={m}>
                {m === 'ALL' ? 'All Modules' : m}
              </option>
            ))}
          </select>
        </div>
      </div>

      <DataTable
        columns={cols}
        data={logs}
        loading={loading}
        emptyMsg="No activity logs recorded yet."
        searchKeys={['userName', 'userEmail', 'action', 'module', 'description', 'path']}
        searchPlaceholder="Search user, action, module, details..."
        filename="activity-logs"
        pageSize={15}
      />
    </div>
  );
}
