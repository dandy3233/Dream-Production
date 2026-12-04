import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LuImage as ImageIcon, LuFilm as FilmIcon } from 'react-icons/lu';
import { contentService } from '../services/contentService';
import { DataTable, ConfirmDialog, ViewModal, FormModal, PhotoAvatar, resolveMediaUrl, ActionButtons } from '../components/common/index.jsx';

const emptyForm = { title: '', category: 'CINEMATOGRAPHY', mediaType: 'IMAGE', client: '', description: '', featured: false };

export default function PortfolioManager() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [delId, setDelId] = useState(null);

  const { data: items = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'portfolio'],
    queryFn: () => contentService.getPortfolio().then((r) => r.data || []),
  });

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'portfolio'] });

  useEffect(
    () => () => {
      if (mediaPreview) URL.revokeObjectURL(mediaPreview);
    },
    [mediaPreview]
  );

  const openAdd = () => {
    setEditId(null);
    setForm(emptyForm);
    setMediaFile(null);
    setMediaPreview('');
    setModalOpen(true);
  };

  const startEdit = (row) => {
    setEditId(row.id);
    setForm({
      title: row.title || '',
      category: row.category || 'CINEMATOGRAPHY',
      mediaType: row.mediaType || 'IMAGE',
      client: row.client || '',
      description: row.description || '',
      featured: Boolean(row.featured),
    });
    setMediaFile(null);
    setMediaPreview('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditId(null);
    setForm(emptyForm);
    setMediaFile(null);
    setMediaPreview('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaFile(file);
    if (file.type.startsWith('image/')) {
      setMediaPreview(URL.createObjectURL(file));
    } else {
      setMediaPreview('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (mediaFile) fd.append('media', mediaFile);

      if (editId) {
        await contentService.updatePortfolio(editId, fd);
      } else {
        await contentService.createPortfolio(fd);
      }
      closeModal();
      load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    await contentService.deletePortfolio(delId);
    setDelId(null);
    load();
  };

  const editingItem = editId ? items.find((x) => x.id === editId) : null;
  const currentThumb = mediaPreview || (editingItem?.mediaType !== 'VIDEO' ? resolveMediaUrl(editingItem?.thumbnailUrl || editingItem?.mediaUrl) : '');

  const cols = [
    {
      key: 'title',
      label: 'Project',
      render: (r) => (
        <div className="flex items-center gap-3">
          <PhotoAvatar
            src={r.mediaType === 'VIDEO' ? r.thumbnailUrl : r.thumbnailUrl || r.mediaUrl}
            name={r.title}
            shape="rounded"
            size="thumb"
            fallbackIcon={r.mediaType === 'VIDEO' ? <FilmIcon className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
          />
          <div className="min-w-0">
            <div className="font-semibold text-navy truncate max-w-[200px]">{r.title}</div>
            {r.client && <div className="text-xs text-slate-400 truncate">{r.client}</div>}
          </div>
        </div>
      ),
    },
    { key: 'category', label: 'Category' },
    { key: 'mediaType', label: 'Type' },
    { key: 'client', label: 'Client' },
    { key: 'featured', label: 'Featured', render: (r) => (r.featured ? '⭐ Yes' : 'No') },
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
        <h1 className="text-2xl font-bold text-navy">Portfolio Manager</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage studio films, photography, and featured projects</p>
      </div>

      <DataTable
        columns={cols}
        data={items}
        loading={loading}
        emptyMsg="No portfolio items."
        searchKeys={['title', 'category', 'mediaType', 'client']}
        searchPlaceholder="Search portfolio..."
        filename="portfolio"
        onAdd={openAdd}
        addLabel="Add Portfolio"
      />

      <FormModal isOpen={modalOpen} title={editId ? 'Edit Portfolio Item' : 'Add Portfolio Item'} onClose={closeModal}>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Client</label>
            <input
              type="text"
              value={form.client}
              onChange={(e) => setForm((f) => ({ ...f, client: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-brandBlue"
            >
              {['CINEMATOGRAPHY', 'PHOTOGRAPHY', 'COMMERCIAL', 'DOCUMENTARY', 'EVENTS'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Media Type</label>
            <select
              value={form.mediaType}
              onChange={(e) => setForm((f) => ({ ...f, mediaType: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-brandBlue"
            >
              <option value="IMAGE">Image</option>
              <option value="VIDEO">Video</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={2}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1.5">Media File</label>
            <div className="flex items-center gap-4">
              {currentThumb && (
                <img
                  src={currentThumb}
                  alt="Preview"
                  className="w-20 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                />
              )}
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="w-full text-sm text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-navy file:text-white"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer sm:col-span-2">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
              className="accent-navy"
            />
            Featured on Homepage
          </label>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="bg-navy text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-brandBlue disabled:opacity-50">
              {saving ? 'Saving...' : editId ? 'Save Changes' : 'Add Item'}
            </button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(delId)}
        message="Delete this portfolio item?"
        onConfirm={handleDelete}
        onCancel={() => setDelId(null)}
      />

      <ViewModal isOpen={Boolean(viewItem)} title={viewItem?.title} onClose={() => setViewItem(null)}>
        {viewItem && (
          <div className="space-y-3 text-sm">
            {viewItem.mediaUrl && viewItem.mediaType !== 'VIDEO' && (
              <img src={resolveMediaUrl(viewItem.mediaUrl)} alt={viewItem.title} className="w-full rounded-xl max-h-72 object-cover border border-slate-100" />
            )}
            {viewItem.mediaUrl && viewItem.mediaType === 'VIDEO' && (
              <video src={resolveMediaUrl(viewItem.mediaUrl)} controls className="w-full rounded-xl max-h-72 bg-black" />
            )}
            <div><strong className="text-navy">Category:</strong> {viewItem.category}</div>
            <div><strong className="text-navy">Client:</strong> {viewItem.client || '—'}</div>
            <div><strong className="text-navy">Featured:</strong> {viewItem.featured ? 'Yes' : 'No'}</div>
            <p className="text-slateBrand">{viewItem.description || 'No description.'}</p>
          </div>
        )}
      </ViewModal>
    </div>
  );
}
