import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  FaInstagram,
  FaYoutube,
  FaTelegramPlane,
  FaTiktok,
  FaFacebookF,
  FaLinkedinIn,
} from 'react-icons/fa';
import { contentService } from '../services/contentService';
import { registrationService } from '../services/registrationService';
import { DataTable, StatusBadge, ConfirmDialog, ViewModal, FormModal, PhotoAvatar, resolveMediaUrl, ActionButtons } from '../components/common/index.jsx';
import { formatters } from '../utils/formatters';

export function Students() {
  const queryClient = useQueryClient();
  const [delId, setDelId] = useState(null);

  const { data: items = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'students'],
    queryFn: () => registrationService.getAll({ status: 'APPROVED' }).then((r) => r.data || []),
  });

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'students'] });

  const cols = [
    { key: 'registrationNo', label: 'Reg. No.' },
    {
      key: 'fullName',
      label: 'Student',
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
    {
      key: 'course',
      label: 'Course',
      sortValue: (r) => r.course?.title || '',
      render: (r) => r.course?.title || '—',
    },
    { key: 'shift', label: 'Shift' },
    { key: 'paymentStatus', label: 'Payment', render: (r) => <StatusBadge status={r.paymentStatus} /> },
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Approved Students</h1>
        <p className="text-sm text-slate-500 mt-0.5">All approved students enrolled in academy programs</p>
      </div>
      <DataTable
        columns={cols}
        data={items}
        loading={loading}
        emptyMsg="No approved students yet."
        searchKeys={['registrationNo', 'fullName', 'phone', 'course.title', 'shift']}
        searchPlaceholder="Search student, reg. no., course..."
        filename="students"
      />
      <ConfirmDialog
        isOpen={Boolean(delId)}
        message="Delete this student registration?"
        onConfirm={async () => {
          await registrationService.delete(delId);
          setDelId(null);
          load();
        }}
        onCancel={() => setDelId(null)}
      />
    </div>
  );
}

export function Courses() {
  const queryClient = useQueryClient();
  const empty = { title: '', category: 'CINEMATOGRAPHY', description: '', duration: '', fee: '', shifts: 'Morning, Afternoon, Weekend' };
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [delId, setDelId] = useState(null);
  const [saving, setSaving] = useState(false);

  const { data: courses = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'courses'],
    queryFn: () => contentService.getCourses().then((r) => r.data || []),
  });

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });

  const openAdd = () => {
    setEditId(null);
    setForm(empty);
    setModalOpen(true);
  };

  const startEdit = (r) => {
    setEditId(r.id);
    setForm({
      title: r.title || '',
      category: r.category || 'CINEMATOGRAPHY',
      description: r.description || '',
      duration: r.duration || '',
      fee: r.fee ?? '',
      shifts: Array.isArray(r.shifts) ? r.shifts.join(', ') : '',
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditId(null);
    setForm(empty);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        fee: Number(form.fee),
        shifts: String(form.shifts).split(',').map((s) => s.trim()).filter(Boolean),
      };
      if (editId) await contentService.updateCourse(editId, payload);
      else await contentService.createCourse(payload);
      closeModal();
      load();
    } finally {
      setSaving(false);
    }
  };

  const cols = [
    { key: 'title', label: 'Course Title' },
    { key: 'category', label: 'Category' },
    { key: 'duration', label: 'Duration' },
    { key: 'fee', label: 'Fee', render: (r) => formatters.currency(r.fee) },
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
        <h1 className="text-2xl font-bold text-navy">Courses Manager</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage training courses, durations, and tuition fees</p>
      </div>

      <DataTable
        columns={cols}
        data={courses}
        loading={loading}
        emptyMsg="No courses."
        searchKeys={['title', 'category', 'duration']}
        searchPlaceholder="Search courses..."
        filename="courses"
        onAdd={openAdd}
        addLabel="Add Course"
      />

      <FormModal
        isOpen={modalOpen}
        title={editId ? 'Edit Course' : 'Add New Course'}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Course Title</label>
            <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Category</label>
            <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white">
              <option value="CINEMATOGRAPHY">CINEMATOGRAPHY</option>
              <option value="PHOTOGRAPHY">PHOTOGRAPHY</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Duration</label>
            <input value={form.duration} onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))} required placeholder="e.g. 6 Months" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Fee (ETB)</label>
            <input type="number" value={form.fee} onChange={(e) => setForm((f) => ({ ...f, fee: e.target.value }))} required className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1">Shifts (comma-separated)</label>
            <input value={form.shifts} onChange={(e) => setForm((f) => ({ ...f, shifts: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} required rows={3} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="bg-navy text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-brandBlue disabled:opacity-60">
              {saving ? 'Saving...' : editId ? 'Save Changes' : 'Add Course'}
            </button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(delId)}
        message="Delete this course?"
        onConfirm={async () => {
          await contentService.deleteCourse(delId);
          setDelId(null);
          load();
        }}
        onCancel={() => setDelId(null)}
      />

      <ViewModal isOpen={Boolean(viewItem)} title={viewItem?.title} onClose={() => setViewItem(null)}>
        {viewItem && (
          <div className="space-y-2 text-sm">
            <div><strong className="text-navy">Category:</strong> {viewItem.category}</div>
            <div><strong className="text-navy">Duration:</strong> {viewItem.duration}</div>
            <div><strong className="text-navy">Fee:</strong> {formatters.currency(viewItem.fee)}</div>
            <div><strong className="text-navy">Shifts:</strong> {(viewItem.shifts || []).join(', ')}</div>
            <p className="text-slateBrand pt-1">{viewItem.description}</p>
          </div>
        )}
      </ViewModal>
    </div>
  );
}

export function TeamManager() {
  const queryClient = useQueryClient();
  const empty = { name: '', role: '', bio: '', orderIndex: 0, instagram: '', linkedin: '', telegram: '' };
  const [form, setForm] = useState(empty);
  const [photo, setPhoto] = useState(null);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [delId, setDelId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const fileRef = useRef(null);

  const apiHost = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
  const resolvePhoto = (url) => (url && url.startsWith('/uploads') ? `${apiHost}${url}` : url);

  const { data: members = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'team'],
    queryFn: () => contentService.getTeam().then((r) => r.data || []),
  });

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'team'] });

  const resetForm = () => {
    setForm(empty);
    setPhoto(null);
    setEditId(null);
    setErr('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const openAdd = () => {
    resetForm();
    setModalOpen(true);
  };

  const startEdit = (r) => {
    setEditId(r.id);
    setErr('');
    setPhoto(null);
    setForm({
      name: r.name || '',
      role: r.role || '',
      bio: r.bio || '',
      orderIndex: r.orderIndex || 0,
      instagram: r.socials?.instagram || '',
      linkedin: r.socials?.linkedin || '',
      telegram: r.socials?.telegram || '',
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('role', form.role);
      fd.append('bio', form.bio || '');
      fd.append('orderIndex', String(form.orderIndex ?? 0));
      const socials = {};
      if (form.instagram) socials.instagram = form.instagram;
      if (form.linkedin) socials.linkedin = form.linkedin;
      if (form.telegram) socials.telegram = form.telegram;
      fd.append('socials', JSON.stringify(socials));
      if (photo) fd.append('photo', photo);

      if (editId) await contentService.updateTeam(editId, fd);
      else await contentService.createTeam(fd);
      closeModal();
      load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Could not save team member');
    } finally {
      setSaving(false);
    }
  };

  const cols = [
    {
      key: 'name',
      label: 'Member',
      render: (r) => (
        <div className="flex items-center gap-3">
          <PhotoAvatar src={r.photoUrl} name={r.name} shape="rounded" size="md" />
          <div className="min-w-0">
            <div className="font-semibold text-navy truncate">{r.name}</div>
            <div className="text-xs text-slate-400 truncate">{r.role}</div>
          </div>
        </div>
      ),
    },
    { key: 'role', label: 'Role' },
    { key: 'orderIndex', label: 'Order' },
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
        <h1 className="text-2xl font-bold text-navy">Team Manager</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage instructors and creative directors</p>
      </div>

      <DataTable
        columns={cols}
        data={members}
        loading={loading}
        emptyMsg="No team members."
        searchKeys={['name', 'role', 'bio']}
        searchPlaceholder="Search team members..."
        filename="team"
        onAdd={openAdd}
        addLabel="Add Member"
        defaultSort={{ key: 'orderIndex', direction: 'asc' }}
      />

      <FormModal isOpen={modalOpen} title={editId ? 'Edit Team Member' : 'Add Team Member'} onClose={closeModal}>
        {err && <p className="mb-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{err}</p>}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Full Name</label>
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Role</label>
            <input value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} required className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1">Bio</label>
            <textarea value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} rows={2} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1.5">Photo</label>
            <div className="flex items-center gap-4">
              <PhotoAvatar
                src={photo ? URL.createObjectURL(photo) : editId ? members.find((m) => m.id === editId)?.photoUrl : ''}
                name={form.name}
                shape="rounded"
                size="lg"
              />
              <input ref={fileRef} type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0] || null)} className="text-sm text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-navy file:text-white" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Display Order</label>
            <input type="number" value={form.orderIndex} onChange={(e) => setForm((f) => ({ ...f, orderIndex: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Instagram URL (Optional)</label>
            <input value={form.instagram} onChange={(e) => setForm((f) => ({ ...f, instagram: e.target.value }))} placeholder="https://instagram.com/..." className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">LinkedIn URL (Optional)</label>
            <input value={form.linkedin} onChange={(e) => setForm((f) => ({ ...f, linkedin: e.target.value }))} placeholder="https://linkedin.com/in/..." className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1">Telegram URL (Optional)</label>
            <input value={form.telegram} onChange={(e) => setForm((f) => ({ ...f, telegram: e.target.value }))} placeholder="https://t.me/..." className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="bg-navy text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-brandBlue disabled:opacity-60">
              {saving ? 'Saving...' : editId ? 'Save Changes' : 'Add Member'}
            </button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(delId)}
        message="Remove this team member?"
        onConfirm={async () => {
          await contentService.deleteTeam(delId);
          setDelId(null);
          load();
        }}
        onCancel={() => setDelId(null)}
      />

      <ViewModal isOpen={Boolean(viewItem)} title={viewItem?.name} onClose={() => setViewItem(null)}>
        {viewItem && (
          <div className="space-y-3 text-sm">
            {viewItem.photoUrl && <img src={resolvePhoto(viewItem.photoUrl)} alt={viewItem.name} className="w-24 h-24 rounded-xl object-cover" />}
            <div><strong className="text-navy">Role:</strong> {viewItem.role}</div>
            <p className="text-slateBrand">{viewItem.bio || 'No bio.'}</p>
          </div>
        )}
      </ViewModal>
    </div>
  );
}

export function Testimonials() {
  const queryClient = useQueryClient();
  const empty = { name: '', role: '', quote: '', rating: 5, isFeatured: true };
  const [form, setForm] = useState(empty);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [delId, setDelId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const fileRef = useRef(null);

  const API_HOST = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
  const resolvePhoto = (url) => (url && url.startsWith('/uploads') ? `${API_HOST}${url}` : url);

  const { data: items = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'testimonials'],
    queryFn: () => contentService.getTestimonials().then((r) => r.data || []),
  });

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'testimonials'] });

  useEffect(
    () => () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    },
    [photoPreview]
  );

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const clearPhoto = () => {
    setPhotoFile(null);
    setPhotoPreview('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const openAdd = () => {
    setEditId(null);
    setForm(empty);
    clearPhoto();
    setErr('');
    setModalOpen(true);
  };

  const startEdit = (r) => {
    setEditId(r.id);
    setForm({
      name: r.name,
      role: r.role,
      quote: r.quote,
      rating: r.rating || 5,
      isFeatured: r.isFeatured !== false,
    });
    clearPhoto();
    setErr('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditId(null);
    setForm(empty);
    clearPhoto();
    setErr('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.role.trim() || !form.quote.trim()) {
      setErr('Name, Role and Quote are required.');
      return;
    }
    setErr('');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('role', form.role);
      fd.append('quote', form.quote);
      fd.append('rating', String(form.rating));
      fd.append('isFeatured', String(form.isFeatured));
      if (photoFile) fd.append('photo', photoFile);

      if (editId) await contentService.updateTestimonial(editId, fd);
      else await contentService.createTestimonial(fd);

      closeModal();
      load();
    } catch {
      setErr('Save failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const stars = (n) =>
    Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={i < (n || 5) ? 'text-amber-400' : 'text-slate-200'}>
        ★
      </span>
    ));

  const currentPhoto = editId ? resolvePhoto(items.find((x) => x.id === editId)?.photoUrl) : null;
  const displayPhoto = photoPreview || currentPhoto || null;

  const cols = [
    {
      key: 'name',
      label: 'Reviewer',
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0 overflow-hidden">
            {r.photoUrl ? (
              <img src={resolvePhoto(r.photoUrl)} alt={r.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-xs font-bold text-amber-700">
                {(r.name || '?').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-navy truncate">{r.name}</div>
            <div className="text-xs text-slate-400 truncate">{r.role}</div>
          </div>
        </div>
      ),
    },
    { key: 'role', label: 'Role / Program' },
    {
      key: 'rating',
      label: 'Rating',
      render: (r) => <div className="flex gap-0.5 text-sm">{stars(r.rating)}</div>,
    },
    {
      key: 'quote',
      label: 'Quote',
      render: (r) => <p className="text-xs text-slate-600 line-clamp-2 max-w-xs">"{r.quote}"</p>,
    },
    {
      key: 'isFeatured',
      label: 'Featured',
      render: (r) => (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${r.isFeatured ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-slate-100 text-slate-500'}`}>
          {r.isFeatured ? 'Featured' : 'Hidden'}
        </span>
      ),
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
        <h1 className="text-2xl font-bold text-[#0d1b2e]">Testimonials</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage student & client reviews shown on the website</p>
      </div>

      <DataTable
        columns={cols}
        data={items}
        loading={loading}
        emptyMsg="No testimonials yet."
        searchKeys={['name', 'role', 'quote']}
        searchPlaceholder="Search testimonials..."
        filename="testimonials"
        onAdd={openAdd}
        addLabel="Add Testimonial"
      />

      <FormModal
        isOpen={modalOpen}
        title={editId ? 'Edit Testimonial' : 'Add New Testimonial'}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide">
              Full Name <span className="text-red-400">*</span>
            </label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Dawit Bekele"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide">
              Role / Program <span className="text-red-400">*</span>
            </label>
            <input
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              placeholder="e.g. Cinematography Graduate"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide">
              Testimonial Quote <span className="text-red-400">*</span>
            </label>
            <textarea
              value={form.quote}
              onChange={(e) => setForm((f) => ({ ...f, quote: e.target.value }))}
              rows={3}
              placeholder="What did this student or client say about Dream Production?"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 resize-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide">
              Photo (optional)
            </label>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full border-2 border-dashed border-slate-200 bg-slate-50 overflow-hidden shrink-0 flex items-center justify-center">
                {displayPhoto ? (
                  <img src={displayPhoto} alt="preview" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xl text-slate-300">👤</span>
                )}
              </div>
              <div className="flex-1 space-y-1.5">
                <label className="inline-flex items-center gap-2 cursor-pointer bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg px-3.5 py-2 text-xs font-medium text-slate-600 transition">
                  <span>📁</span>
                  {photoFile ? photoFile.name : 'Choose photo…'}
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} className="sr-only" />
                </label>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">JPG, PNG or WebP · max 10 MB</span>
                  {photoFile && (
                    <button type="button" onClick={clearPhoto} className="text-xs text-red-400 hover:text-red-600">
                      ✕ Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wide">Rating</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, rating: n }))}
                  className={`text-2xl transition-transform hover:scale-110 ${n <= form.rating ? 'text-amber-400' : 'text-slate-200'}`}
                >
                  ★
                </button>
              ))}
              <span className="ml-2 text-xs text-slate-500">{form.rating}/5</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, isFeatured: !f.isFeatured }))}
              className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${form.isFeatured ? 'bg-amber-400' : 'bg-slate-200'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${form.isFeatured ? 'translate-x-5' : ''}`} />
            </button>
            <span className="text-xs font-medium text-slate-600">{form.isFeatured ? 'Featured on website' : 'Not featured'}</span>
          </div>

          {err && <div className="sm:col-span-2 text-xs text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{err}</div>}

          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="bg-[#0d1b2e] text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-amber-500 hover:text-[#0d1b2e] transition disabled:opacity-50">
              {saving ? 'Saving…' : editId ? 'Save Changes' : 'Add Testimonial'}
            </button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(delId)}
        message="Delete this testimonial? This cannot be undone."
        onConfirm={async () => {
          await contentService.deleteTestimonial(delId);
          setDelId(null);
          load();
        }}
        onCancel={() => setDelId(null)}
      />

      <ViewModal isOpen={Boolean(viewItem)} title={viewItem?.name} onClose={() => setViewItem(null)}>
        {viewItem && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center text-xl font-bold text-amber-700 overflow-hidden shrink-0">
                {viewItem.photoUrl ? (
                  <img src={resolvePhoto(viewItem.photoUrl)} alt={viewItem.name} className="w-full h-full object-cover" />
                ) : (
                  (viewItem.name || '?').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                )}
              </div>
              <div>
                <div className="font-bold text-[#0d1b2e]">{viewItem.name}</div>
                <div className="text-xs text-slate-400">{viewItem.role}</div>
                <div className="flex gap-0.5 mt-1 text-sm">{stars(viewItem.rating)}</div>
              </div>
            </div>
            <blockquote className="italic text-slate-600 border-l-2 border-amber-300 pl-4 leading-relaxed">"{viewItem.quote}"</blockquote>
          </div>
        )}
      </ViewModal>
    </div>
  );
}

export function StatsManager() {
  const queryClient = useQueryClient();
  const empty = { label: '', prefix: '', target: '', suffix: '+', icon: 'graduation', placement: 'COUNTER', orderIndex: 0 };
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [delId, setDelId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const { data: items = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => contentService.getStats().then((r) => r.data || []),
  });

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });

  const openAdd = () => {
    setEditId(null);
    setForm(empty);
    setErr('');
    setModalOpen(true);
  };

  const startEdit = (r) => {
    setEditId(r.id);
    setErr('');
    setForm({
      label: r.label,
      prefix: r.prefix ?? '',
      target: r.target,
      suffix: r.suffix ?? '',
      icon: r.icon || 'graduation',
      placement: r.placement || 'COUNTER',
      orderIndex: r.orderIndex || 0,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditId(null);
    setForm(empty);
    setErr('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      const payload = {
        label: form.label,
        prefix: form.prefix,
        target: Number(form.target),
        suffix: form.suffix,
        icon: form.icon,
        placement: form.placement,
        orderIndex: Number(form.orderIndex || 0),
      };
      if (editId) await contentService.updateStat(editId, payload);
      else await contentService.createStat(payload);
      closeModal();
      load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Could not save stat');
    } finally {
      setSaving(false);
    }
  };

  const cols = [
    { key: 'label', label: 'Label' },
    {
      key: 'target',
      label: 'Display',
      render: (r) => (
        <span className="font-bold text-navy">
          {r.prefix ? `${r.prefix} ` : ''}
          {r.target}
          {r.suffix}
        </span>
      ),
    },
    {
      key: 'placement',
      label: 'Section',
      render: (r) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            r.placement === 'HERO'
              ? 'bg-amber-100 text-amber-800'
              : 'bg-blue-100 text-blue-700'
          }`}
        >
          {r.placement === 'HERO' ? 'Hero' : 'Counter'}
        </span>
      ),
    },
    { key: 'icon', label: 'Icon' },
    { key: 'orderIndex', label: 'Order' },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <ActionButtons
          onEdit={() => startEdit(r)}
          onDelete={() => setDelId(r.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Stats Counter Manager</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage homepage impact numbers and icons</p>
      </div>

      <DataTable
        columns={cols}
        data={items}
        loading={loading}
        emptyMsg="No stats configured."
        searchKeys={['label', 'icon']}
        searchPlaceholder="Search stats..."
        filename="stats"
        onAdd={openAdd}
        addLabel="Add Stat"
        defaultSort={{ key: 'orderIndex', direction: 'asc' }}
      />

      <FormModal isOpen={modalOpen} title={editId ? 'Edit Stat Counter' : 'Add Stat Counter'} onClose={closeModal}>
        {err && <p className="mb-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{err}</p>}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1">Label</label>
            <input value={form.label} onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))} placeholder="e.g. Students Trained" required className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Section</label>
            <select value={form.placement} onChange={(e) => setForm((f) => ({ ...f, placement: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white">
              <option value="COUNTER">Stats Counter Bar</option>
              <option value="HERO">Home Hero Highlights</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Prefix (optional)</label>
            <input value={form.prefix} onChange={(e) => setForm((f) => ({ ...f, prefix: e.target.value }))} placeholder="e.g. Up to or Over" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Target Number</label>
            <input type="number" value={form.target} onChange={(e) => setForm((f) => ({ ...f, target: e.target.value }))} placeholder="e.g. 850" required className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Suffix</label>
            <input value={form.suffix} onChange={(e) => setForm((f) => ({ ...f, suffix: e.target.value }))} placeholder="+ or %" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Icon</label>
            <select value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white">
              <option value="graduation">Graduation (Students)</option>
              <option value="film">Clapperboard (Projects)</option>
              <option value="sparkles">Sparkles (Years)</option>
              <option value="award">Award (Awards)</option>
              <option value="users">Users</option>
              <option value="camera">Camera</option>
              <option value="star">Star</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Display Order</label>
            <input type="number" value={form.orderIndex} onChange={(e) => setForm((f) => ({ ...f, orderIndex: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="bg-navy text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-brandBlue disabled:opacity-60">
              {saving ? 'Saving...' : editId ? 'Save Changes' : 'Add Stat'}
            </button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(delId)}
        message="Delete this stat counter?"
        onConfirm={async () => {
          await contentService.deleteStat(delId);
          setDelId(null);
          load();
        }}
        onCancel={() => setDelId(null)}
      />
    </div>
  );
}

export function Settings() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('payment');
  const empty = { bankName: '', accountName: '', accountNumber: '', instructions: '', isActive: true };
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [delId, setDelId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const emptySocials = {
    instagram: '',
    youtube: '',
    telegram: '',
    tiktok: '',
    facebook: '',
    linkedin: '',
  };
  const [socials, setSocials] = useState(emptySocials);
  const [socialsSaving, setSocialsSaving] = useState(false);
  const [socialsMsg, setSocialsMsg] = useState('');

  const emptyLegal = {
    contactPhone: '+251 942 228 812',
    contactEmail: 'kayesadawit@gmail.com',
    contactLocation: 'Metu, Oromia, Ethiopia',
    privacyTitle: 'Privacy Policy',
    privacyUpdatedAt: String(new Date().getFullYear()),
    privacySections: [],
    termsTitle: 'Terms of Service',
    termsUpdatedAt: String(new Date().getFullYear()),
    termsSections: [],
  };
  const [legal, setLegal] = useState(emptyLegal);
  const [legalSaving, setLegalSaving] = useState(false);
  const [legalMsg, setLegalMsg] = useState('');

  const { data: accounts = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'payment-accounts'],
    queryFn: () => contentService.getPaymentAccounts().then((r) => r.data || []),
  });

  const { data: fetchedSocials, isLoading: socialsLoading } = useQuery({
    queryKey: ['admin', 'socials'],
    queryFn: () => contentService.getSocialSettings().then((r) => r.data || {}),
  });

  const { data: fetchedLegal, isLoading: legalLoading } = useQuery({
    queryKey: ['admin', 'legal'],
    queryFn: () => contentService.getLegalSettings().then((r) => r.data || {}),
  });

  useEffect(() => {
    if (fetchedSocials) setSocials({ ...emptySocials, ...fetchedSocials });
  }, [fetchedSocials]);

  useEffect(() => {
    if (fetchedLegal) setLegal({ ...emptyLegal, ...fetchedLegal });
  }, [fetchedLegal]);

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'payment-accounts'] });

  const saveSocials = async (e) => {
    e.preventDefault();
    setSocialsSaving(true);
    setSocialsMsg('');
    try {
      const res = await contentService.updateSocialSettings(socials);
      setSocials({ ...emptySocials, ...(res.data || socials) });
      queryClient.invalidateQueries({ queryKey: ['admin', 'socials'] });
      setSocialsMsg('Social media links saved!');
      setTimeout(() => setSocialsMsg(''), 3000);
    } catch {
      setSocialsMsg('Failed to save social links.');
    } finally {
      setSocialsSaving(false);
    }
  };

  const saveLegal = async (e) => {
    e.preventDefault();
    setLegalSaving(true);
    setLegalMsg('');
    try {
      const res = await contentService.updateLegalSettings(legal);
      setLegal({ ...emptyLegal, ...(res.data || legal) });
      queryClient.invalidateQueries({ queryKey: ['admin', 'legal'] });
      setLegalMsg('Privacy Policy & Terms saved!');
      setTimeout(() => setLegalMsg(''), 3000);
    } catch {
      setLegalMsg('Failed to save legal pages.');
    } finally {
      setLegalSaving(false);
    }
  };

  const updateLegalSection = (field, idx, key, val) => {
    setLegal((prev) => {
      const list = [...(prev[field] || [])];
      list[idx] = { ...list[idx], [key]: val };
      return { ...prev, [field]: list };
    });
  };

  const addLegalSection = (field) => {
    setLegal((prev) => ({
      ...prev,
      [field]: [...(prev[field] || []), { heading: '', body: '' }],
    }));
  };

  const removeLegalSection = (field, idx) => {
    setLegal((prev) => ({
      ...prev,
      [field]: (prev[field] || []).filter((_, i) => i !== idx),
    }));
  };

  const openAdd = () => {
    setEditId(null);
    setForm(empty);
    setErr('');
    setModalOpen(true);
  };

  const startEdit = (r) => {
    setEditId(r.id);
    setErr('');
    setForm({
      bankName: r.bankName || '',
      accountName: r.accountName || '',
      accountNumber: r.accountNumber || '',
      instructions: r.instructions || '',
      isActive: r.isActive !== false,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditId(null);
    setForm(empty);
    setErr('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      if (editId) await contentService.updatePaymentAccount(editId, form);
      else await contentService.createPaymentAccount(form);
      closeModal();
      load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Could not save payment account');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id) => {
    await contentService.togglePaymentAccount(id);
    load();
  };

  const cols = [
    {
      key: 'bankName',
      label: 'Bank / Method',
      render: (r) => (
        <div>
          <div className="font-semibold text-navy">{r.bankName}</div>
          {r.instructions && <div className="text-xs text-slate-400 truncate max-w-xs">{r.instructions}</div>}
        </div>
      ),
    },
    { key: 'accountName', label: 'Account Name' },
    {
      key: 'accountNumber',
      label: 'Account Number',
      render: (r) => <span className="font-mono text-xs font-semibold bg-slate-100 px-2.5 py-1 rounded-md text-navy">{r.accountNumber}</span>,
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (r) => (
        <button
          type="button"
          onClick={() => handleToggle(r.id)}
          title={r.isActive ? 'Click to suspend' : 'Click to activate'}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full transition cursor-pointer ${
            r.isActive
              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
              : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${r.isActive ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          {r.isActive ? 'Active' : 'Suspended'}
        </button>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleToggle(r.id)}
            className={`h-8 px-2.5 rounded-lg border text-xs font-semibold transition ${
              r.isActive
                ? 'border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100'
                : 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
            }`}
          >
            {r.isActive ? 'Suspend' : 'Activate'}
          </button>
          <ActionButtons onEdit={() => startEdit(r)} onDelete={() => setDelId(r.id)} />
        </div>
      ),
    },
  ];

  const socialFields = [
    { key: 'instagram', label: 'Instagram URL', placeholder: 'https://instagram.com/dreamproduction', Icon: FaInstagram, color: 'text-pink-600 bg-pink-50' },
    { key: 'youtube', label: 'YouTube URL', placeholder: 'https://youtube.com/@dreamproduction', Icon: FaYoutube, color: 'text-red-600 bg-red-50' },
    { key: 'telegram', label: 'Telegram URL', placeholder: 'https://t.me/dreamproduction', Icon: FaTelegramPlane, color: 'text-sky-600 bg-sky-50' },
    { key: 'tiktok', label: 'TikTok URL', placeholder: 'https://tiktok.com/@dreamproduction', Icon: FaTiktok, color: 'text-slate-900 bg-slate-100' },
    { key: 'facebook', label: 'Facebook URL', placeholder: 'https://facebook.com/dreamproduction', Icon: FaFacebookF, color: 'text-blue-600 bg-blue-50' },
    { key: 'linkedin', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/company/dreamproduction', Icon: FaLinkedinIn, color: 'text-blue-700 bg-blue-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Site Settings</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Configure payment accounts and studio social media URLs shown on the website
          </p>
        </div>

        {/* Settings Tabs */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm self-start">
          <button
            type="button"
            onClick={() => setTab('payment')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
              tab === 'payment' ? 'bg-[#0d1b2e] text-white shadow-sm' : 'text-slate-600 hover:text-navy'
            }`}
          >
            Payment Accounts
          </button>
          <button
            type="button"
            onClick={() => setTab('socials')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
              tab === 'socials' ? 'bg-[#0d1b2e] text-white shadow-sm' : 'text-slate-600 hover:text-navy'
            }`}
          >
            Social Media URLs
          </button>
          <button
            type="button"
            onClick={() => setTab('legal')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
              tab === 'legal' ? 'bg-[#0d1b2e] text-white shadow-sm' : 'text-slate-600 hover:text-navy'
            }`}
          >
            Legal Pages (Privacy &amp; Terms)
          </button>
        </div>
      </div>

      {tab === 'legal' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 max-w-4xl space-y-6">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="font-bold text-navy text-base">Privacy Policy &amp; Terms of Service</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Edit the content displayed on /privacy-policy and /terms on the public website.
            </p>
          </div>

          {legalLoading ? (
            <div className="py-10 text-center text-sm text-slate-400">Loading legal pages...</div>
          ) : (
            <form onSubmit={saveLegal} className="space-y-8">
              {/* Contact Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">Contact Phone</label>
                  <input
                    value={legal.contactPhone || ''}
                    onChange={(e) => setLegal((l) => ({ ...l, contactPhone: e.target.value }))}
                    className="w-full border border-slate-200 bg-white rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={legal.contactEmail || ''}
                    onChange={(e) => setLegal((l) => ({ ...l, contactEmail: e.target.value }))}
                    className="w-full border border-slate-200 bg-white rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">Location</label>
                  <input
                    value={legal.contactLocation || ''}
                    onChange={(e) => setLegal((l) => ({ ...l, contactLocation: e.target.value }))}
                    className="w-full border border-slate-200 bg-white rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Privacy Policy Editor */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-navy text-sm uppercase tracking-wider">
                    Privacy Policy
                  </h3>
                  <button
                    type="button"
                    onClick={() => addLegalSection('privacySections')}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-brandBlue/10 text-brandBlue hover:bg-brandBlue hover:text-white transition"
                  >
                    + Add Section
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-navy mb-1">Page Title</label>
                    <input
                      value={legal.privacyTitle || ''}
                      onChange={(e) => setLegal((l) => ({ ...l, privacyTitle: e.target.value }))}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-navy mb-1">Last Updated</label>
                    <input
                      value={legal.privacyUpdatedAt || ''}
                      onChange={(e) => setLegal((l) => ({ ...l, privacyUpdatedAt: e.target.value }))}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  {(legal.privacySections || []).map((sec, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-slate-200 space-y-2.5 bg-slate-50/40">
                      <div className="flex items-center gap-2">
                        <input
                          value={sec.heading || ''}
                          onChange={(e) => updateLegalSection('privacySections', idx, 'heading', e.target.value)}
                          placeholder="Section heading..."
                          className="flex-1 border border-slate-200 bg-white rounded-lg px-3 py-1.5 text-sm font-semibold text-navy"
                        />
                        <button
                          type="button"
                          onClick={() => removeLegalSection('privacySections', idx)}
                          className="text-xs font-semibold text-red-600 hover:underline px-2"
                        >
                          Remove
                        </button>
                      </div>
                      <textarea
                        value={sec.body || ''}
                        onChange={(e) => updateLegalSection('privacySections', idx, 'body', e.target.value)}
                        rows={3}
                        placeholder="Section content..."
                        className="w-full border border-slate-200 bg-white rounded-lg px-3 py-2 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Terms of Service Editor */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-navy text-sm uppercase tracking-wider">
                    Terms of Service
                  </h3>
                  <button
                    type="button"
                    onClick={() => addLegalSection('termsSections')}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-brandBlue/10 text-brandBlue hover:bg-brandBlue hover:text-white transition"
                  >
                    + Add Section
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-navy mb-1">Page Title</label>
                    <input
                      value={legal.termsTitle || ''}
                      onChange={(e) => setLegal((l) => ({ ...l, termsTitle: e.target.value }))}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-navy mb-1">Last Updated</label>
                    <input
                      value={legal.termsUpdatedAt || ''}
                      onChange={(e) => setLegal((l) => ({ ...l, termsUpdatedAt: e.target.value }))}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  {(legal.termsSections || []).map((sec, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-slate-200 space-y-2.5 bg-slate-50/40">
                      <div className="flex items-center gap-2">
                        <input
                          value={sec.heading || ''}
                          onChange={(e) => updateLegalSection('termsSections', idx, 'heading', e.target.value)}
                          placeholder="Section heading..."
                          className="flex-1 border border-slate-200 bg-white rounded-lg px-3 py-1.5 text-sm font-semibold text-navy"
                        />
                        <button
                          type="button"
                          onClick={() => removeLegalSection('termsSections', idx)}
                          className="text-xs font-semibold text-red-600 hover:underline px-2"
                        >
                          Remove
                        </button>
                      </div>
                      <textarea
                        value={sec.body || ''}
                        onChange={(e) => updateLegalSection('termsSections', idx, 'body', e.target.value)}
                        rows={3}
                        placeholder="Section content..."
                        className="w-full border border-slate-200 bg-white rounded-lg px-3 py-2 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4 pt-2">
                <button
                  type="submit"
                  disabled={legalSaving}
                  className="bg-[#0d1b2e] hover:bg-brandBlue text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-50"
                >
                  {legalSaving ? 'Saving...' : 'Save Legal Pages'}
                </button>
                {legalMsg && (
                  <span className={`text-sm font-medium ${legalMsg.includes('Failed') ? 'text-red-500' : 'text-emerald-600'}`}>
                    {legalMsg}
                  </span>
                )}
              </div>
            </form>
          )}
        </div>
      ) : tab === 'socials' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 max-w-3xl">
          <div className="mb-5 pb-3 border-b border-slate-100">
            <h2 className="font-bold text-navy text-base">Social Media Links</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              These links appear in the website Footer and Contact page. Leave a field empty to hide that icon.
            </p>
          </div>

          {socialsLoading ? (
            <div className="py-10 text-center text-sm text-slate-400">Loading social settings...</div>
          ) : (
            <form onSubmit={saveSocials} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {socialFields.map(({ key, label, placeholder, Icon, color }) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold text-navy mb-1.5">{label}</label>
                    <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-brandBlue/30 focus-within:border-brandBlue transition">
                      <span className={`w-10 h-10 flex items-center justify-center shrink-0 ${color}`}>
                        <Icon className="w-4 h-4" />
                      </span>
                      <input
                        type="url"
                        value={socials[key] || ''}
                        onChange={(e) => setSocials((s) => ({ ...s, [key]: e.target.value }))}
                        placeholder={placeholder}
                        className="w-full px-3 py-2 text-sm text-navy focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-4 pt-2">
                <button
                  type="submit"
                  disabled={socialsSaving}
                  className="bg-[#0d1b2e] hover:bg-brandBlue text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-50"
                >
                  {socialsSaving ? 'Saving...' : 'Save Social Links'}
                </button>
                {socialsMsg && (
                  <span className={`text-sm font-medium ${socialsMsg.includes('Failed') ? 'text-red-500' : 'text-emerald-600'}`}>
                    {socialsMsg}
                  </span>
                )}
              </div>
            </form>
          )}
        </div>
      ) : (
        <>
          <DataTable
        columns={cols}
        data={accounts}
        loading={loading}
        emptyMsg="No payment accounts configured."
        searchKeys={['bankName', 'accountName', 'accountNumber', 'instructions']}
        searchPlaceholder="Search bank, account name, number..."
        filename="payment-accounts"
        onAdd={openAdd}
        addLabel="Add Account"
      />

      <FormModal isOpen={modalOpen} title={editId ? 'Edit Payment Account' : 'Add Payment Account'} onClose={closeModal}>
        {err && <p className="mb-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{err}</p>}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1">Bank / Payment Method</label>
            <input
              value={form.bankName}
              onChange={(e) => setForm((f) => ({ ...f, bankName: e.target.value }))}
              placeholder="e.g. Commercial Bank of Ethiopia (CBE)"
              required
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Account Holder Name</label>
            <input
              value={form.accountName}
              onChange={(e) => setForm((f) => ({ ...f, accountName: e.target.value }))}
              placeholder="e.g. Dream Production Studio"
              required
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Account / Phone Number</label>
            <input
              value={form.accountNumber}
              onChange={(e) => setForm((f) => ({ ...f, accountNumber: e.target.value }))}
              placeholder="e.g. 1000123456789"
              required
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1">Instructions (Optional)</label>
            <textarea
              value={form.instructions}
              onChange={(e) => setForm((f) => ({ ...f, instructions: e.target.value }))}
              rows={2}
              placeholder="e.g. Include your full name in transfer remarks and upload the receipt."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}
              className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${form.isActive ? 'bg-emerald-500' : 'bg-slate-200'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${form.isActive ? 'translate-x-5' : ''}`} />
            </button>
            <span className="text-xs font-medium text-slate-600">
              {form.isActive ? 'Active (visible on registration form)' : 'Suspended (hidden from registration form)'}
            </span>
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="bg-navy text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-brandBlue disabled:opacity-60">
              {saving ? 'Saving...' : editId ? 'Save Changes' : 'Add Account'}
            </button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(delId)}
        message="Delete this payment account?"
        onConfirm={async () => {
          await contentService.deletePaymentAccount(delId);
          setDelId(null);
          load();
        }}
        onCancel={() => setDelId(null)}
      />
        </>
      )}
    </div>
  );
}

export function NotFound() {
  return (
    <div className="p-4 text-center">
      <h1 className="text-4xl font-bold text-navy">404</h1>
      <p className="text-slateBrand">Page not found.</p>
    </div>
  );
}
