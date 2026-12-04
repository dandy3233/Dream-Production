import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { contentService } from '../services/contentService';
import { DataTable, ConfirmDialog, ViewModal, FormModal, PhotoAvatar, ActionButtons } from '../components/common/index.jsx';

const emptyForm = { fullName: '', email: '', phone: '', password: '', role: 'STAFF' };

export default function StaffUsers() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewUser, setViewUser] = useState(null);
  const [delId, setDelId] = useState(null);
  const [saving, setSaving] = useState(false);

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
    setForm({ fullName: r.fullName || '', email: r.email || '', phone: r.phone || '', password: '', role: r.role || 'STAFF' });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await contentService.updateUser(editId, { fullName: form.fullName, phone: form.phone, role: form.role });
      } else {
        await contentService.createUser(form);
      }
      closeModal();
      load();
    } catch {}
    finally {
      setSaving(false);
    }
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
          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${r.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}
        >
          {r.isActive ? 'Active' : 'Inactive'}
        </button>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <ActionButtons
          onView={() => setViewUser(r)}
          onEdit={() => startEdit(r)}
          onDelete={() => setDelId(r.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Users &amp; Staff</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage staff accounts, roles, and active status</p>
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

      <FormModal isOpen={modalOpen} title={editId ? 'Edit User' : 'Add Staff / Admin'} onClose={closeModal}>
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
          {!editId && (
            <div>
              <label className="block text-xs font-medium text-navy mb-1">Default Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                required
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
              />
            </div>
          )}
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
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50">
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

      <ViewModal isOpen={Boolean(viewUser)} title={viewUser?.fullName} onClose={() => setViewUser(null)}>
        {viewUser && (
          <div className="space-y-2 text-sm">
            <div><strong className="text-navy">Email:</strong> {viewUser.email}</div>
            <div><strong className="text-navy">Phone:</strong> {viewUser.phone || '—'}</div>
            <div><strong className="text-navy">Role:</strong> {viewUser.role}</div>
            <div><strong className="text-navy">Status:</strong> {viewUser.isActive ? 'Active' : 'Inactive'}</div>
          </div>
        )}
      </ViewModal>
    </div>
  );
}
