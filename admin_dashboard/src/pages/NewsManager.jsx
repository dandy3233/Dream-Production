import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LuNewspaper as NewsIcon } from 'react-icons/lu';
import { contentService } from '../services/contentService';
import {
  DataTable,
  ConfirmDialog,
  ViewModal,
  FormModal,
  PhotoAvatar,
  resolveMediaUrl,
  ActionButtons,
} from '../components/common/index.jsx';
import NewsForm from '../components/news/NewsForm.jsx';
import { formatters } from '../utils/formatters';

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

const createEmptyForm = () => ({
  title: '',
  catagory: 'Academy',
  author: 'Dream Production',
  descriptionOne: '',
  descriptionTwo: '',
  discriptionThree: '',
  discriptionFour: '',
  tags: '',
  tagInput: '',
  happenedOn: getTodayDate(),
  status: 'published',
  imageCover: null,
  imageCoverCleared: false,
  images: [],
});

export default function NewsManager() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(createEmptyForm);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewPost, setViewPost] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [delId, setDelId] = useState(null);

  const { data: posts = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'news'],
    queryFn: () => contentService.getNews().then((r) => r.data || []),
  });

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'news'] });

  const openAdd = () => {
    setEditId(null);
    setForm(createEmptyForm());
    setErrors({});
    setModalOpen(true);
  };

  const startEdit = (r) => {
    setEditId(r.id);
    setErrors({});
    setForm({
      title: r.title || '',
      catagory: r.category || 'Academy',
      author: r.authorName || 'Dream Production',
      descriptionOne: r.descriptionOne || r.excerpt || '',
      descriptionTwo: r.descriptionTwo || '',
      discriptionThree: r.discriptionThree || '',
      discriptionFour: r.discriptionFour || '',
      tags: Array.isArray(r.tags) ? r.tags.join(',') : r.tags || '',
      tagInput: '',
      happenedOn: r.publishedAt ? String(r.publishedAt).slice(0, 10) : getTodayDate(),
      status: r.published === false ? 'draft' : 'published',
      imageCover: r.coverUrl || null,
      imageCoverCleared: false,
      images: Array.isArray(r.images) ? r.images : [],
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditId(null);
    setErrors({});
    setForm(createEmptyForm());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.title?.trim()) nextErrors.title = 'Title is required';
    if (!form.catagory?.trim()) nextErrors.catagory = 'Category is required';
    if (!form.author?.trim()) nextErrors.author = 'Author is required';
    if (!form.imageCover && !editId) nextErrors.imageCover = 'Cover image is required';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title.trim());
      fd.append('category', form.catagory.trim());
      fd.append('authorName', form.author.trim());
      fd.append('excerpt', (form.descriptionOne || '').trim());
      fd.append('descriptionOne', (form.descriptionOne || '').trim());
      fd.append('descriptionTwo', (form.descriptionTwo || '').trim());
      fd.append('discriptionThree', (form.discriptionThree || '').trim());
      fd.append('discriptionFour', (form.discriptionFour || '').trim());
      fd.append('tags', form.tags || '');
      fd.append('status', form.status || 'published');
      fd.append('published', form.status === 'published' ? 'true' : 'false');
      if (form.happenedOn) fd.append('publishedAt', form.happenedOn);

      if (form.imageCover instanceof File) {
        fd.append('cover', form.imageCover);
      } else if (form.imageCoverCleared) {
        fd.append('coverCleared', 'true');
      }

      const existingImages = (form.images || []).filter((img) => typeof img === 'string');
      const newImageFiles = (form.images || []).filter((img) => img instanceof File);
      fd.append('existingImages', JSON.stringify(existingImages));
      newImageFiles.forEach((file) => fd.append('images', file));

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
            {(r.descriptionOne || r.excerpt) && (
              <div className="text-xs text-slate-400 truncate max-w-[220px]">
                {r.descriptionOne || r.excerpt}
              </div>
            )}
          </div>
        </div>
      ),
    },
    { key: 'category', label: 'Category' },
    { key: 'authorName', label: 'Author' },
    {
      key: 'published',
      label: 'Status',
      render: (r) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            r.published === false
              ? 'bg-amber-100 text-amber-800'
              : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          {r.published === false ? 'Draft' : 'Published'}
        </span>
      ),
    },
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
        <p className="text-sm text-slate-500 mt-0.5">
          Publish and edit academy news, events, and announcements
        </p>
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

      <FormModal
        isOpen={modalOpen}
        title={editId ? 'Edit Article' : 'Create Article'}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <NewsForm formData={form} onChange={setForm} errors={errors} />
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

      <ViewModal
        isOpen={Boolean(viewPost)}
        title={viewPost?.title}
        onClose={() => setViewPost(null)}
      >
        {viewPost && (
          <div className="space-y-4 text-sm">
            {viewPost.coverUrl && (
              <img
                src={resolveMediaUrl(viewPost.coverUrl)}
                alt={viewPost.title}
                className="w-full rounded-xl max-h-64 object-cover border border-slate-100"
              />
            )}
            <div className="text-xs text-brandBlue font-semibold uppercase">
              {viewPost.category} · {viewPost.authorName} · {formatters.date(viewPost.publishedAt)}
            </div>
            {(viewPost.descriptionOne || viewPost.excerpt) && (
              <p className="font-medium text-navy">{viewPost.descriptionOne || viewPost.excerpt}</p>
            )}
            {viewPost.descriptionTwo && (
              <p className="text-slateBrand whitespace-pre-line">{viewPost.descriptionTwo}</p>
            )}
            {Array.isArray(viewPost.images) && viewPost.images.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {viewPost.images.map((img, i) => (
                  <img
                    key={i}
                    src={resolveMediaUrl(img)}
                    alt={`Gallery ${i + 1}`}
                    className="w-full h-32 object-cover rounded-lg border border-slate-100"
                  />
                ))}
              </div>
            )}
            {viewPost.discriptionThree && (
              <p className="text-slateBrand whitespace-pre-line">{viewPost.discriptionThree}</p>
            )}
            {viewPost.discriptionFour && (
              <p className="text-slateBrand whitespace-pre-line">{viewPost.discriptionFour}</p>
            )}
            {!viewPost.descriptionTwo && viewPost.content && (
              <div className="text-slateBrand whitespace-pre-line">{viewPost.content}</div>
            )}
            {Array.isArray(viewPost.tags) && viewPost.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {viewPost.tags.map((t) => (
                  <span
                    key={t}
                    className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#136ECA] text-xs font-medium"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </ViewModal>
    </div>
  );
}
