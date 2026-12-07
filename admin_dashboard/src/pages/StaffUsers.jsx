import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LuKeyRound as KeyRound, LuCopy as Copy, LuCheck as Check } from 'react-icons/lu';
import { contentService } from '../services/contentService';
import {
  DataTable,
  ConfirmDialog,
  ViewModal,
  FormModal,
  PhotoAvatar,
  ActionButtons,
} from '../components/common/index.jsx';

const emptyForm = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  role: 'STAFF',
  status: 'ACTIVE',
};

export default function StaffUsers() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewUser, setViewUser] = useState(null);
  const [delId, setDelId] = useState(null);
  const [saving, setSaving] = useState(false);

  // Reset / Forgot Password Modal state
  const [resetTarget, setResetTarget] = useState(null);
  const [resetPasswordInput, setResetPasswordInput] = useState('');
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [resetting, setResetting] = useState(false);
  const [resetResult, setResetResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const { data: users = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => contentService.getUsers().then((r) => r.data || []),
  });

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });

  const openAdd = () => {
    setEditId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const startEdit = (r) => {
    setEditId(r.id);
    setForm({
      fullName: r.fullName || '',
      email: r.email || '',
      phone: r.phone || '',
      password: '',
      role: r.role || 'STAFF',
      status: r.isActive ? 'ACTIVE' : 'SUSPENDED',
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditId(null);
    setForm(emptyForm);
  };

  const openResetModal = (user) => {
    setResetTarget(user);
    setResetPasswordInput('');
    setNotifyEmail(true);
    setResetResult(null);
    setCopied(false);
  };

  const closeResetModal = () => {
    setResetTarget(null);
    setResetPasswordInput('');
    setResetResult(null);
    setCopied(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await contentService.updateUser(editId, {
          fullName: form.fullName,
          phone: form.phone,
          role: form.role,
          status: form.status,
          ...(form.password.trim() ? { password: form.password.trim() } : {}),
        });
      } else {
        await contentService.createUser(form);
      }
      closeModal();
      load();
    } catch {
      // handled by axios / UI
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResetting(true);
    try {
      const res = await contentService.resetUserPassword(resetTarget.id, {
        password: resetPasswordInput.trim() || undefined,
        notifyEmail,
      });
      setResetResult(res.data);
    } finally {
      setResetting(false);
    }
  };

  const copyPassword = (pw) => {
    navigator.clipboard.writeText(pw);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const cols = [
    {
      key: 'fullName',
      label: 'Staff Member',
      render: (r) => (
        <div className="flex items-center gap-3">
          <PhotoAvatar src={r.photoUrl} name={r.fullName} size="sm" />
          <div className="min-w-0">
            <div className="font-semibold text-navy truncate">{r.fullName}</div>
            <div className="text-xs text-slate-400 truncate">{r.email}</div>
          </div>
        </div>
      ),
    },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    {
      key: 'isActive',
      label: 'Status',
      render: (r) => (
        <button
          onClick={async () => {
            await contentService.toggleUser(r.id);
            load();
          }}
          title={r.isActive ? 'Click to suspend user' : 'Click to activate user'}
          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full transition ${
            r.isActive
              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
              : 'bg-red-100 text-red-800 hover:bg-red-200'
          }`}
        >
          {r.isActive ? 'Active' : 'Suspended'}
        </button>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => openResetModal(r)}
            title="Reset / Forgot Password"
            aria-label="Reset password"
            className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-amber-600 hover:bg-amber-50 hover:border-amber-200 transition"
          >
            <KeyRound className="w-4 h-4" />
          </button>
          <ActionButtons
            onView={() => setViewUser(r)}
            onEdit={() => startEdit(r)}
            onDelete={() => setDelId(r.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Users &amp; Staff</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage staff accounts, roles, suspended status, and password resets
        </p>
      </div>

      <DataTable
        columns={cols}
        data={users}
        loading={loading}
        emptyMsg="No users found."
        searchKeys={['fullName', 'email', 'role', 'phone']}
        searchPlaceholder="Search name, email, role..."
        filename="users"
        pageSize={10}
        onAdd={openAdd}
        addLabel="Add Staff"
      />

      <FormModal
        isOpen={modalOpen}
        title={editId ? 'Edit User' : 'Add Staff / Admin'}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Full Name</label>
            <input
              value={form.fullName}
              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
              required
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              disabled={Boolean(editId)}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              required={!editId}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue disabled:bg-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              {editId ? 'New Password (optional)' : 'Default Password'}
            </label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              required={!editId}
              placeholder={editId ? 'Leave blank to keep current' : ''}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-brandBlue"
            >
              <option value="STAFF">Staff</option>
              <option value="ADMIN">Admin</option>
              <option value="STUDENT">Student</option>
            </select>
          </div>
          {editId && (
            <div>
              <label className="block text-xs font-medium text-navy mb-1">Account Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-brandBlue"
              >
                <option value="ACTIVE">Active</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
            </div>
          )}
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-navy text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-brandBlue disabled:opacity-50"
            >
              {saving ? 'Saving...' : editId ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </FormModal>

      {/* Reset / Forgot Password Modal */}
      <FormModal
        isOpen={Boolean(resetTarget)}
        title={`Reset Password — ${resetTarget?.fullName || ''}`}
        onClose={closeResetModal}
      >
        {resetResult ? (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
              <div className="font-semibold">Password has been reset!</div>
              <div>
                <span className="text-slate-600">Email:</span>{' '}
                <span className="font-mono font-medium">{resetResult.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-600">New Password:</span>
                <span className="font-mono font-bold bg-white px-2.5 py-1 rounded border border-emerald-200">
                  {resetResult.password}
                </span>
                <button
                  type="button"
                  onClick={() => copyPassword(resetResult.password)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-navy text-white text-xs hover:bg-brandBlue"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="text-xs text-slate-600">
                {resetResult.emailSent
                  ? 'An email with the new password was sent to the user.'
                  : 'Email was not sent (SMTP not configured or disabled). Share the password above manually.'}
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={closeResetModal}
                className="bg-navy text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-brandBlue"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <p className="text-xs text-slate-500">
              Reset password for <strong className="text-navy">{resetTarget?.email}</strong>. Leave
              the field blank to auto-generate a secure password.
            </p>
            <div>
              <label className="block text-xs font-medium text-navy mb-1">
                New Password (optional)
              </label>
              <input
                type="text"
                value={resetPasswordInput}
                onChange={(e) => setResetPasswordInput(e.target.value)}
                placeholder="Leave blank to auto-generate (e.g. DP-A1B2C3)"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-navy cursor-pointer">
              <input
                type="checkbox"
                checked={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.checked)}
                className="accent-brandBlue"
              />
              Send new password to user&apos;s email
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={closeResetModal}
                className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={resetting}
                className="bg-navy text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-brandBlue disabled:opacity-50"
              >
                {resetting ? 'Resetting...' : 'Reset Password'}
              </button>
            </div>
          </form>
        )}
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(delId)}
        message="Delete this user?"
        onConfirm={async () => {
          await contentService.deleteUser(delId);
          setDelId(null);
          load();
        }}
        onCancel={() => setDelId(null)}
      />

      <ViewModal
        isOpen={Boolean(viewUser)}
        title={viewUser?.fullName}
        onClose={() => setViewUser(null)}
      >
        {viewUser && (
          <div className="space-y-2 text-sm">
            <div>
              <strong className="text-navy">Email:</strong> {viewUser.email}
            </div>
            <div>
              <strong className="text-navy">Phone:</strong> {viewUser.phone || '—'}
            </div>
            <div>
              <strong className="text-navy">Role:</strong> {viewUser.role}
            </div>
            <div>
              <strong className="text-navy">Status:</strong>{' '}
              <span className={viewUser.isActive ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'}>
                {viewUser.isActive ? 'Active' : 'Suspended'}
              </span>
            </div>
          </div>
        )}
      </ViewModal>
    </div>
  );
}
