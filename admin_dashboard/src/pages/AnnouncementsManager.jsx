import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LuMegaphone as Megaphone } from 'react-icons/lu';
import { contentService } from '../services/contentService';
import {
  DataTable,
  ConfirmDialog,
  ViewModal,
  FormModal,
  ActionButtons,
} from '../components/common/index.jsx';
import { formatters } from '../utils/formatters';

const createEmptyForm = () => ({
  title: 'ANNOUNCEMENT',
  message: '',
  buttonLabel: 'Learn More',
  linkUrl: '/announcements',
  orderIndex: 0,
  isActive: true,
});

export default function AnnouncementsManager() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(createEmptyForm);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [delId, setDelId] = useState(null);

  const { data: items = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'announcements'],
    queryFn: () => contentService.getAnnouncements().then((r) => r.data || []),
  });

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'announcements'] });

  const openAdd = () => {
    setEditId(null);
    setForm(createEmptyForm());
    setModalOpen(true);
  };

  const startEdit = (r) => {
    setEditId(r.id);
    setForm({
      title: r.title || 'ANNOUNCEMENT',
      message: r.message || '',
      buttonLabel: r.buttonLabel || 'Learn More',
      linkUrl: r.linkUrl || '/announcements',
      orderIndex: r.orderIndex ?? 0,
      isActive: r.isActive !== false,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditId(null);
    setForm(createEmptyForm());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        orderIndex: Number(form.orderIndex || 0),
      };
      if (editId) {
        await contentService.updateAnnouncement(editId, payload);
      } else {
        await contentService.createAnnouncement(payload);
      }
      closeModal();
      load();
    } finally {
      setSaving(false);
    }
  };

  const cols = [
    {
      key: 'title',
      label: 'Announcement',
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0E8CE0]/10 text-[#0E8CE0] flex items-center justify-center shrink-0">
            <Megaphone className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-navy truncate max-w-[220px]">{r.title}</div>
            <div className="text-xs text-slate-400 truncate max-w-[260px]">{r.message}</div>
          </div>
        </div>
      ),
    },
    { key: 'buttonLabel', label: 'Button' },
    { key: 'orderIndex', label: 'Order' },
    {
      key: 'isActive',
      label: 'Status',
      render: (r) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            r.isActive
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {r.isActive ? 'Active' : 'Hidden'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (r) => formatters.date(r.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <ActionButtons
          onView={() => setViewItem(r)}
          onEdit={() => startEdit(r)}
          onDelete={() => setDelId(r.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Announcements</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage homepage announcement banners and public announcements
        </p>
      </div>

      <DataTable
        columns={cols}
        data={items}
        loading={loading}
        emptyMsg="No announcements yet."
        searchKeys={['title', 'message', 'buttonLabel']}
        searchPlaceholder="Search announcements..."
        filename="announcements"
        onAdd={openAdd}
        addLabel="New Announcement"
      />

      <FormModal
        isOpen={modalOpen}
        title={editId ? 'Edit Announcement' : 'Create Announcement'}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-navy mb-1">
                Badge Title
              </label>
              <input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="ANNOUNCEMENT"
                required
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-navy mb-1">
                Display Order
              </label>
              <input
                type="number"
                value={form.orderIndex}
                onChange={(e) => setForm((f) => ({ ...f, orderIndex: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              Announcement Message <span className="text-red-500">*</span>
            </label>
            <textarea
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              rows={4}
              required
              placeholder="Write the announcement text..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-navy mb-1">
                Button Text
              </label>
              <input
                value={form.buttonLabel}
                onChange={(e) => setForm((f) => ({ ...f, buttonLabel: e.target.value }))}
                placeholder="Learn More"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-navy mb-1">
                Link URL
              </label>
              <input
                value={form.linkUrl}
                onChange={(e) => setForm((f) => ({ ...f, linkUrl: e.target.value }))}
                placeholder="/announcements"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-navy cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="accent-brandBlue"
            />
            Active (visible on website)
          </label>

          <div className="flex justify-end gap-2 pt-2">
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
              {saving ? 'Saving...' : editId ? 'Save Changes' : 'Save Announcement'}
            </button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(delId)}
        message="Delete this announcement?"
        onConfirm={async () => {
          await contentService.deleteAnnouncement(delId);
          setDelId(null);
          load();
        }}
        onCancel={() => setDelId(null)}
      />

      <ViewModal
        isOpen={Boolean(viewItem)}
        title={viewItem?.title}
        onClose={() => setViewItem(null)}
      >
        {viewItem && (
          <div className="space-y-3 text-sm">
            <div className="text-xs font-semibold uppercase text-brandBlue">
              {viewItem.isActive ? 'Active' : 'Hidden'} · Order {viewItem.orderIndex}
            </div>
            <p className="text-slate-700 whitespace-pre-line">{viewItem.message}</p>
            <div className="text-xs text-slate-500">
              Button: <span className="font-medium text-navy">{viewItem.buttonLabel}</span> →{' '}
              <span className="font-mono">{viewItem.linkUrl}</span>
            </div>
          </div>
        )}
      </ViewModal>
    </div>
  );
}
