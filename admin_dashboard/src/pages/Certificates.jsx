import { useState, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as XLSX from 'xlsx';
import { LuFileSpreadsheet as FileSpreadsheet, LuUpload as Upload, LuDownload as Download } from 'react-icons/lu';
import { contentService } from '../services/contentService';
import { DataTable, ConfirmDialog, ViewModal, FormModal, StatusBadge, ActionButtons } from '../components/common/index.jsx';
import { formatters } from '../utils/formatters';

const toDateInput = (val) => {
  if (!val) return '';
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
};

const emptyForm = {
  studentName: '',
  courseTitle: '',
  startDate: '',
  completionDate: '',
  status: 'VALID',
  registrationId: '',
};

export default function Certificates() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewCert, setViewCert] = useState(null);
  const [delId, setDelId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [downloadingAllPdf, setDownloadingAllPdf] = useState(false);
  const [importMsg, setImportMsg] = useState(null);
  const fileInputRef = useRef(null);

  const { data: certs = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'certificates'],
    queryFn: () => contentService.getCertificates().then((r) => r.data || []),
  });

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'certificates'] });

  const openAdd = () => {
    setEditId(null);
    const today = new Date().toISOString().split('T')[0];
    setForm({ ...emptyForm, startDate: today, completionDate: today });
    setModalOpen(true);
  };

  const startEdit = (r) => {
    setEditId(r.id);
    setForm({
      studentName: r.studentName || '',
      courseTitle: r.courseTitle || '',
      startDate: toDateInput(r.startDate || r.issueDate),
      completionDate: toDateInput(r.completionDate || r.issueDate),
      status: r.status || 'VALID',
      registrationId: r.registrationId || '',
    });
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
        await contentService.updateCertificate(editId, form);
      } else {
        await contentService.issueCertificate(form);
      }
      closeModal();
      load();
    } catch {}
    finally {
      setSaving(false);
    }
  };

  const handleApprove = async (id) => {
    await contentService.updateCertificate(id, { status: 'VALID' });
    load();
  };

  const handleExportXlsx = () => {
    if (!certs.length) return;
    const rows = certs.map((c) => ({
      'Certificate No.': c.certificateNo || '',
      'Student Name': c.studentName || '',
      'Course Title': c.courseTitle || '',
      'Start Date': toDateInput(c.startDate || c.issueDate),
      'Completion Date': toDateInput(c.completionDate || c.issueDate),
      Status: c.status || 'VALID',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Certificates');
    XLSX.writeFile(wb, 'certificates.xlsx');
  };

  const handleDownloadAllPdf = async () => {
    if (!certs.length) return;
    setDownloadingAllPdf(true);
    try {
      const blob = await contentService.downloadAllCertificatesPdf();
      const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'all-certificates.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setImportMsg({ ok: false, text: 'Failed to generate bulk PDF.' });
    } finally {
      setDownloadingAllPdf(false);
    }
  };

  const handleDownloadTemplate = () => {
    const today = new Date().toISOString().split('T')[0];
    const sample = [
      {
        'Certificate No.': '',
        'Student Name': 'Abebe Kebede',
        'Course Title': 'Cinematography & Photography',
        'Start Date': today,
        'Completion Date': today,
        Status: 'VALID',
      },
    ];
    const ws = XLSX.utils.json_to_sheet(sample);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'certificates_template.xlsx');
  };

  const handleImportXlsx = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportMsg(null);
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array', cellDates: true });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const grid = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

      const nameKeys = ['student name', 'studentname', 'student', 'trainee name', 'trainee', 'full name', 'fullname', 'name', 'candidate'];
      const courseKeys = ['course title', 'coursetitle', 'course', 'program', 'training', 'department', 'subject'];
      const certKeys = ['certificate no.', 'certificate no', 'certificateno', 'cert no', 'certificate id', 'cert id', 'no.', 'no'];
      const startKeys = ['start date', 'startdate', 'start'];
      const completionKeys = ['completion date', 'completiondate', 'end date', 'enddate', 'issue date', 'issuedate', 'issued', 'date'];
      const statusKeys = ['status'];

      let headerIdx = grid.findIndex((r) =>
        Array.isArray(r) &&
        r.some((cell) => {
          const norm = String(cell || '').trim().toLowerCase();
          return nameKeys.includes(norm) || courseKeys.includes(norm) || certKeys.includes(norm);
        })
      );
      if (headerIdx === -1) headerIdx = 0;

      const headers = (grid[headerIdx] || []).map((h) => String(h || '').trim().toLowerCase());
      const dataRows = grid.slice(headerIdx + 1).filter((r) => Array.isArray(r) && r.some((c) => String(c || '').trim() !== ''));

      const findCol = (aliases) => headers.findIndex((h) => aliases.includes(h));
      let nameCol = findCol(nameKeys);
      const courseCol = findCol(courseKeys);
      const certCol = findCol(certKeys);
      const startCol = findCol(startKeys);
      const completionCol = findCol(completionKeys);
      const statusCol = findCol(statusKeys);

      if (nameCol === -1 && dataRows.length > 0) {
        nameCol = headers.findIndex((_, idx) => String(dataRows[0][idx] || '').trim() !== '');
      }

      const formatCellDate = (cell) => {
        if (cell instanceof Date) return cell.toISOString();
        return String(cell ?? '').trim();
      };

      const items = dataRows.map((row) => ({
        certificateNo: certCol >= 0 ? String(row[certCol] ?? '').trim() : '',
        studentName: nameCol >= 0 ? String(row[nameCol] ?? '').trim() : '',
        courseTitle: courseCol >= 0 ? String(row[courseCol] ?? '').trim() : '',
        startDate: startCol >= 0 ? formatCellDate(row[startCol]) : '',
        completionDate: completionCol >= 0 ? formatCellDate(row[completionCol]) : '',
        status: statusCol >= 0 ? String(row[statusCol] ?? '').trim() || 'VALID' : 'VALID',
      }));

      const res = await contentService.importCertificates(items);
      const { importedCount = 0, skippedCount = 0 } = res.data || {};
      setImportMsg({
        ok: true,
        text: `Imported ${importedCount} certificate(s)${skippedCount ? ` (${skippedCount} skipped)` : ''}.`,
      });
      load();
    } catch (err) {
      setImportMsg({
        ok: false,
        text: err.response?.data?.message || 'Failed to import XLSX file. Check columns and try again.',
      });
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const cols = [
    { key: 'certificateNo', label: 'Certificate No.' },
    { key: 'studentName', label: 'Student' },
    { key: 'courseTitle', label: 'Course' },
    {
      key: 'startDate',
      label: 'Start Date',
      render: (r) => formatters.date(r.startDate || r.issueDate),
    },
    {
      key: 'completionDate',
      label: 'Completion Date',
      render: (r) => formatters.date(r.completionDate || r.issueDate),
    },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          {r.status === 'PENDING' && (
            <button
              type="button"
              onClick={() => handleApprove(r.id)}
              className="h-8 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
            >
              ✓ Approve
            </button>
          )}
          <ActionButtons
            onView={() => setViewCert(r)}
            onEdit={() => startEdit(r)}
            pdfHref={`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/certificates/${r.certificateNo}/pdf`}
            onDelete={() => setDelId(r.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy">Certificates</h1>
          <p className="text-sm text-slate-500 mt-0.5">Issue, verify, import/export XLSX, and manage student graduation certificates</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 shadow-sm transition cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            Template (.xlsx)
          </button>

          <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-navy shadow-sm transition cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-brandBlue" />
            {importing ? 'Importing...' : 'Import XLSX'}
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleImportXlsx}
              disabled={importing}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={handleExportXlsx}
            disabled={!certs.length}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export XLSX
          </button>

          <button
            type="button"
            onClick={handleDownloadAllPdf}
            disabled={!certs.length || downloadingAllPdf}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-navy hover:bg-brandBlue text-white text-xs font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {downloadingAllPdf ? 'Preparing PDF...' : 'Download All PDF'}
          </button>
        </div>
      </div>

      {importMsg && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium flex items-center justify-between ${
            importMsg.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <span>{importMsg.text}</span>
          <button type="button" onClick={() => setImportMsg(null)} className="ml-3 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      <DataTable
        columns={cols}
        data={certs}
        loading={loading}
        emptyMsg="No certificates issued."
        searchKeys={['studentName', 'courseTitle', 'certificateNo', 'status']}
        searchPlaceholder="Search student, course, certificate no..."
        filename="certificates"
        pageSize={10}
        onAdd={openAdd}
        addLabel="Issue Certificate"
        defaultSort={{ key: 'completionDate', direction: 'desc' }}
      />

      <FormModal isOpen={modalOpen} title={editId ? 'Edit Certificate' : 'Issue Certificate'} onClose={closeModal}>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Student Name</label>
            <input
              value={form.studentName}
              onChange={(e) => setForm((f) => ({ ...f, studentName: e.target.value }))}
              required
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Course Title</label>
            <input
              value={form.courseTitle}
              onChange={(e) => setForm((f) => ({ ...f, courseTitle: e.target.value }))}
              required
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Start Date</label>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              required
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy mb-1">Completion Date</label>
            <input
              type="date"
              value={form.completionDate}
              onChange={(e) => setForm((f) => ({ ...f, completionDate: e.target.value }))}
              required
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
            />
          </div>
          {!editId && (
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-navy mb-1">Registration ID (optional)</label>
              <input
                value={form.registrationId}
                onChange={(e) => setForm((f) => ({ ...f, registrationId: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
              />
            </div>
          )}
          {editId && (
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-navy mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-brandBlue"
              >
                <option value="PENDING">PENDING</option>
                <option value="VALID">VALID (Approved)</option>
                <option value="REVOKED">REVOKED</option>
              </select>
            </div>
          )}
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeModal} className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-gold text-navy font-semibold px-5 py-2 rounded-lg text-sm hover:brightness-95 disabled:opacity-50"
            >
              {saving ? 'Saving...' : editId ? 'Save Changes' : 'Issue Certificate'}
            </button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(delId)}
        message="Delete this certificate?"
        onConfirm={async () => {
          await contentService.deleteCertificate(delId);
          setDelId(null);
          load();
        }}
        onCancel={() => setDelId(null)}
      />

      <ViewModal isOpen={Boolean(viewCert)} title={`Certificate: ${viewCert?.certificateNo}`} onClose={() => setViewCert(null)}>
        {viewCert && (
          <div className="space-y-3 text-sm">
            <div><strong className="text-navy">Student:</strong> {viewCert.studentName}</div>
            <div><strong className="text-navy">Course:</strong> {viewCert.courseTitle}</div>
            <div><strong className="text-navy">Start Date:</strong> {formatters.date(viewCert.startDate || viewCert.issueDate)}</div>
            <div><strong className="text-navy">Completion Date:</strong> {formatters.date(viewCert.completionDate || viewCert.issueDate)}</div>
            <div><strong className="text-navy">Status:</strong> <StatusBadge status={viewCert.status} /></div>
          </div>
        )}
      </ViewModal>
    </div>
  );
}
