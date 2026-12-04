import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LuNewspaper as NewsIcon } from 'react-icons/lu';
import { contentService } from '../services/contentService';
import { DataTable, ConfirmDialog, ViewModal, FormModal, PhotoAvatar, resolveMediaUrl, ActionButtons } from '../components/common/index.jsx';
import { formatters } from '../utils/formatters';

const emptyForm = { title: '', category: 'Academy', excerpt: '', content: '' };

export default function NewsManager() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewPost, setViewPost] = useState(null);
  const [cover, setCover] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [delId, setDelId] = useState(null);

  const { data: posts = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'news'],
    queryFn: () => contentService.getNews().then((r) => r.data || []),
  });

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'news'] });

  useEffect(
    () => () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview);
    },
    [coverPreview]
  );

  const openAdd = () => {
    setEditId(null);
    setForm(emptyForm);
    setCover(null);
    setCoverPreview('');
    setModalOpen(true);
  };

  const startEdit = (r) => {
    setEditId(r.id);
    setForm({ title: r.title || '', category: r.category || 'Academy', excerpt: r.excerpt || '', content: r.content || '' });
    setCover(null);
    setCoverPreview('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditId(null);
    setForm(emptyForm);
    setCover(null);
    setCoverPreview('');
  };

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCover(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (cover) fd.append('cover', cover);
      if (editId) {
        await contentService.updateNews(editId, fd);
      } else {
        await contentService.createNews(fd);
      }
      closeModal();
      load();
    } finally {
      setSaving(false);
    }
  };

  const editingPost = editId ? posts.find((x) => x.id === editId) : null;
  const currentCover = coverPreview || resolveMediaUrl(editingPost?.coverUrl);

  const cols = [
    {
      key: 'title',
      label: 'Article',
      render: (r) => (
        <div className="flex items-center gap-3">
          <PhotoAvatar
            src={r.coverUrl}
            name={r.title}
            shape="rounded"
            size="thumb"
            fallbackIcon={<NewsIcon className="w-4 h-4" />}
          />
          <div className="min-w-0">
            <div className="font-semibold text-navy truncate max-w-[220px]">{r.title}</div>
            {r.excerpt && <div className="text-xs text-slate-400 truncate max-w-[220px]">{r.excerpt}</div>}
          </div>
        </div>
      ),
    },
    { key: 'category', label: 'Category' },
    { key: 'authorName', label: 'Author' },
    { key: 'publishedAt', label: 'Published', render: (r) => formatters.date(r.publishedAt) },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <ActionButtons
          onView={() => setViewPost(r)}
          onEdit={() => startEdit(r)}
          onDelete={() => setDelId(r.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">News Manager</h1>
        <p className="text-sm text-slate-500 mt-0.5">Publish and edit academy news, events, and announcements</p>
      </div>

      <DataTable
        columns={cols}
        data={posts}
        loading={loading}
        emptyMsg="No articles."
        searchKeys={['title', 'category', 'authorName', 'excerpt']}
        searchPlaceholder="Search articles..."
        filename="news"
        onAdd={openAdd}
        addLabel="Publish Article"
        defaultSort={{ key: 'publishedAt', direction: 'desc' }}
      />

      <FormModal isOpen={modalOpen} title={editId ? 'Edit Article' : 'Create Article'} onClose={closeModal}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-navy mb-1">Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                required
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
                {['Academy', 'Productions', 'Events', 'Announcements'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Excerpt</label>
            <input
              value={form.excerpt}
              onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
              required
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Content</label>
            <textarea
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              rows={5}
              required
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue resize-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1.5">Cover Image</label>
            <div className="flex items-center gap-4">
              {currentCover && (
                <img
                  src={currentCover}
                  alt="Cover preview"
                  className="w-20 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverChange}
                className="text-sm text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-navy file:text-white"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="bg-navy text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-brandBlue disabled:opacity-50">
              {saving ? 'Saving...' : editId ? 'Save Changes' : 'Publish Article'}
            </button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(delId)}
        message="Delete this article?"
        onConfirm={async () => {
          await contentService.deleteNews(delId);
          setDelId(null);
          load();
        }}
        onCancel={() => setDelId(null)}
      />

      <ViewModal isOpen={Boolean(viewPost)} title={viewPost?.title} onClose={() => setViewPost(null)}>
        {viewPost && (
          <div className="space-y-3 text-sm">
            {viewPost.coverUrl && (
              <img src={resolveMediaUrl(viewPost.coverUrl)} alt={viewPost.title} className="w-full rounded-xl max-h-64 object-cover border border-slate-100" />
            )}
            <div className="text-xs text-brandBlue font-semibold uppercase">
              {viewPost.category} · {formatters.date(viewPost.publishedAt)}
            </div>
            <p className="font-medium text-navy">{viewPost.excerpt}</p>
            <div className="text-slateBrand whitespace-pre-line">{viewPost.content}</div>
          </div>
        )}
      </ViewModal>
    </div>
  );
}
