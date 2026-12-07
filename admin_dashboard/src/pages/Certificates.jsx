import { useState, useRef, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as XLSX from 'xlsx';
import {
  LuFileSpreadsheet as FileSpreadsheet,
  LuUpload as Upload,
  LuDownload as Download,
  LuLayers as Layers,
  LuTable as TableIcon,
  LuChevronDown as ChevronDown,
  LuChevronRight as ChevronRight,
  LuPlus as Plus,
  LuCheckCheck as CheckCheck,
  LuGraduationCap as GraduationCap,
  LuAward as Award,
  LuClock as Clock,
  LuCircleCheck as CircleCheck,
} from 'react-icons/lu';
import { contentService } from '../services/contentService';
import {
  DataTable,
  ConfirmDialog,
  ViewModal,
  FormModal,
  StatusBadge,
  ActionButtons,
} from '../components/common/index.jsx';
import { formatters } from '../utils/formatters';

const toDateInput = (val) => {
  if (!val) return '';
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
};

const getGroupName = (cert) =>
  String(cert?.batchName || '').trim() ||
  String(cert?.courseTitle || '').trim() ||
  'General';

const emptyForm = {
  studentName: '',
  courseTitle: '',
  batchName: '',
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
  const [downloadingPdfKey, setDownloadingPdfKey] = useState('');
  const [approvingGroup, setApprovingGroup] = useState('');
  const [importMsg, setImportMsg] = useState(null);
  const [viewMode, setViewMode] = useState('groups'); // 'groups' | 'table'
  const [selectedBatchFilter, setSelectedBatchFilter] = useState('ALL');
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [importBatchName, setImportBatchName] = useState('');
  const fileInputRef = useRef(null);

  const { data: certs = [], isLoading: loading } = useQuery({
    queryKey: ['admin', 'certificates'],
    queryFn: () => contentService.getCertificates().then((r) => r.data || []),
  });

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'certificates'] });

  const groups = useMemo(() => {
    const map = new Map();
    certs.forEach((c) => {
      const key = getGroupName(c);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(c);
    });
    return Array.from(map.entries())
      .map(([name, items]) => {
        const latestTime = items.reduce((max, item) => {
          const t = Date.parse(item.completionDate || item.issueDate || item.startDate || 0) || 0;
          return t > max ? t : max;
        }, 0);
        return {
          name,
          items,
          latestTime,
          validCount: items.filter((i) => i.status === 'VALID').length,
          pendingCount: items.filter((i) => i.status === 'PENDING').length,
        };
      })
      .sort((a, b) => b.latestTime - a.latestTime);
  }, [certs]);

  const filteredCerts = useMemo(() => {
    if (selectedBatchFilter === 'ALL') return certs;
    return certs.filter((c) => getGroupName(c) === selectedBatchFilter);
  }, [certs, selectedBatchFilter]);

  const openAdd = (presetBatch = '') => {
    setEditId(null);
    const today = new Date().toISOString().split('T')[0];
    setForm({
      ...emptyForm,
      batchName: typeof presetBatch === 'string' ? presetBatch : '',
      startDate: today,
      completionDate: today,
    });
    setModalOpen(true);
  };

  const startEdit = (r) => {
    setEditId(r.id);
    setForm({
      studentName: r.studentName || '',
      courseTitle: r.courseTitle || '',
      batchName: r.batchName || '',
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
    } catch {
      // handled
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async (id) => {
    await contentService.updateCertificate(id, { status: 'VALID' });
    load();
  };

  const handleApproveGroup = async (group) => {
    const pendingItems = group.items.filter((i) => i.status === 'PENDING');
    if (!pendingItems.length) return;
    setApprovingGroup(group.name);
    try {
      await Promise.all(
        pendingItems.map((item) => contentService.updateCertificate(item.id, { status: 'VALID' }))
      );
      load();
    } finally {
      setApprovingGroup('');
    }
  };

  const handleExportXlsx = (itemsToExport = certs, filename = 'certificates.xlsx') => {
    if (!itemsToExport.length) return;
    const rows = itemsToExport.map((c) => ({
      'Certificate No.': c.certificateNo || '',
      'Student Name': c.studentName || '',
      'Course Title': c.courseTitle || '',
      'Batch / Group': getGroupName(c),
      'Start Date': toDateInput(c.startDate || c.issueDate),
      'Completion Date': toDateInput(c.completionDate || c.issueDate),
      Status: c.status || 'VALID',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Certificates');
    XLSX.writeFile(wb, filename);
  };

  const handleDownloadPdf = async (batchName = '') => {
    const key = batchName || '__ALL__';
    setDownloadingPdfKey(key);
    try {
      const blob = await contentService.downloadAllCertificatesPdf(
        batchName ? { batch: batchName } : undefined
      );
      const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = batchName
        ? `${batchName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-certificates.pdf`
        : 'all-certificates.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setImportMsg({ ok: false, text: 'Failed to generate bulk PDF.' });
    } finally {
      setDownloadingPdfKey('');
    }
  };

  const handleDownloadTemplate = () => {
    const today = new Date().toISOString().split('T')[0];
    const sample = [
      {
        'Certificate No.': '',
        'Student Name': 'Abebe Kebede',
        'Course Title': 'Cinematography & Photography',
        'Batch / Group': 'Batch 2026 - Group A',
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
      const batchKeys = ['batch / group', 'batch/group', 'batch', 'group', 'cohort', 'batch name', 'group name'];
      const certKeys = ['certificate no.', 'certificate no', 'certificateno', 'cert no', 'certificate id', 'cert id', 'no.', 'no'];
      const startKeys = ['start date', 'startdate', 'start'];
      const completionKeys = ['completion date', 'completiondate', 'end date', 'enddate', 'issue date', 'issuedate', 'issued', 'date'];
      const statusKeys = ['status'];

      let headerIdx = grid.findIndex(
        (r) =>
          Array.isArray(r) &&
          r.some((cell) => {
            const norm = String(cell || '').trim().toLowerCase();
            return nameKeys.includes(norm) || courseKeys.includes(norm) || certKeys.includes(norm);
          })
      );
      if (headerIdx === -1) headerIdx = 0;

      const headers = (grid[headerIdx] || []).map((h) => String(h || '').trim().toLowerCase());
      const dataRows = grid
        .slice(headerIdx + 1)
        .filter((r) => Array.isArray(r) && r.some((c) => String(c || '').trim() !== ''));

      const findCol = (aliases) => headers.findIndex((h) => aliases.includes(h));
      let nameCol = findCol(nameKeys);
      const courseCol = findCol(courseKeys);
      const batchCol = findCol(batchKeys);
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
        batchName:
          (batchCol >= 0 ? String(row[batchCol] ?? '').trim() : '') ||
          importBatchName.trim(),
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

  const toggleGroupCollapse = (name) => {
    setCollapsedGroups((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const cols = [
    { key: 'certificateNo', label: 'Certificate No.' },
    { key: 'studentName', label: 'Student' },
    { key: 'courseTitle', label: 'Course' },
    {
      key: 'batchName',
      label: 'Batch / Group',
      render: (r) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-brandBlue">
          {getGroupName(r)}
        </span>
      ),
    },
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
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy">Certificates</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage student graduation certificates organized by batch or group
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-sm">
            <button
              type="button"
              onClick={() => setViewMode('groups')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                viewMode === 'groups'
                  ? 'bg-navy text-white'
                  : 'text-slate-600 hover:text-navy'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              By Batch / Group
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                viewMode === 'table'
                  ? 'bg-navy text-white'
                  : 'text-slate-600 hover:text-navy'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              All Table
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 shadow-sm transition cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            Template (.xlsx)
          </button>

          <input
            type="text"
            value={importBatchName}
            onChange={(e) => setImportBatchName(e.target.value)}
            placeholder="Import Batch Name (optional)"
            className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-navy placeholder:text-slate-400 w-44 focus:outline-none focus:ring-2 focus:ring-brandBlue"
          />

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
            onClick={() => handleExportXlsx(filteredCerts)}
            disabled={!filteredCerts.length}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export XLSX
          </button>

          <button
            type="button"
            onClick={() => handleDownloadPdf('')}
            disabled={!certs.length || downloadingPdfKey === '__ALL__'}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-navy hover:bg-brandBlue text-white text-xs font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {downloadingPdfKey === '__ALL__' ? 'Preparing PDF...' : 'Download All PDF'}
          </button>

          <button
            type="button"
            onClick={() => openAdd('')}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-gold text-navy hover:brightness-95 text-xs font-bold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Issue Certificate
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-navy/10 text-navy flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Batches</p>
            <p className="text-xl font-bold text-navy">{groups.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-brandBlue/10 text-brandBlue flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Certificates</p>
            <p className="text-xl font-bold text-navy">{certs.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <CircleCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Approved / Valid</p>
            <p className="text-xl font-bold text-emerald-700">
              {certs.filter((c) => c.status === 'VALID').length}
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Pending Approval</p>
            <p className="text-xl font-bold text-amber-700">
              {certs.filter((c) => c.status === 'PENDING').length}
            </p>
          </div>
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

      {viewMode === 'groups' ? (
        loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            Loading certificate batches...
          </div>
        ) : groups.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            No certificates issued yet.
          </div>
        ) : (
          <div className="space-y-4">
            {groups.map((group) => {
              const isCollapsed = Boolean(collapsedGroups[group.name]);
              const approvedPct = group.items.length
                ? Math.round((group.validCount / group.items.length) * 100)
                : 0;
              return (
                <div
                  key={group.name}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                >
                  {/* Group Header */}
                  <div className="px-5 py-4 bg-gradient-to-r from-slate-50 via-white to-slate-50/70 border-b border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => toggleGroupCollapse(group.name)}
                      className="flex items-center gap-3.5 text-left min-w-0 flex-1"
                    >
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-navy to-brandBlue text-gold flex items-center justify-center shrink-0 shadow-sm">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-bold text-base text-navy truncate">
                            {group.name}
                          </h2>
                          <span className="px-2.5 py-0.5 rounded-full bg-navy/10 text-navy text-xs font-semibold">
                            {group.items.length} Student{group.items.length === 1 ? '' : 's'}
                          </span>
                          {group.validCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                              {group.validCount} Valid
                            </span>
                          )}
                          {group.pendingCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                              {group.pendingCount} Pending
                            </span>
                          )}
                        </div>
                        <div className="mt-2 flex items-center gap-2.5 max-w-xs">
                          <div className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-brandBlue to-emerald-500 transition-all duration-300"
                              style={{ width: `${approvedPct}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-medium text-slate-500">
                            {approvedPct}% approved
                          </span>
                        </div>
                      </div>
                      {isCollapsed ? (
                        <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                      )}
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      {group.pendingCount > 0 && (
                        <button
                          type="button"
                          onClick={() => handleApproveGroup(group)}
                          disabled={approvingGroup === group.name}
                          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition disabled:opacity-50"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          {approvingGroup === group.name ? 'Approving...' : 'Approve Group'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          handleExportXlsx(
                            group.items,
                            `${group.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-certificates.xlsx`
                          )
                        }
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-600" />
                        XLSX
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadPdf(group.name)}
                        disabled={downloadingPdfKey === group.name}
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-navy hover:bg-brandBlue text-white text-xs font-semibold transition disabled:opacity-50"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {downloadingPdfKey === group.name ? 'PDF...' : 'Group PDF'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openAdd(group.name)}
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-gold/20 hover:bg-gold text-navy text-xs font-semibold transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Group Table */}
                  {!isCollapsed && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-200/70 text-xs text-slate-500 bg-white">
                            <th className="py-2.5 px-4 text-left font-semibold">Certificate No.</th>
                            <th className="py-2.5 px-4 text-left font-semibold">Student</th>
                            <th className="py-2.5 px-4 text-left font-semibold">Course</th>
                            <th className="py-2.5 px-4 text-left font-semibold">Start Date</th>
                            <th className="py-2.5 px-4 text-left font-semibold">Completion</th>
                            <th className="py-2.5 px-4 text-left font-semibold">Status</th>
                            <th className="py-2.5 px-4 text-left font-semibold">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {group.items.map((r) => (
                            <tr key={r.id} className="hover:bg-slate-50/70 transition">
                              <td className="py-3 px-4 font-mono text-xs text-navy">
                                {r.certificateNo}
                              </td>
                              <td className="py-3 px-4 font-medium text-navy">{r.studentName}</td>
                              <td className="py-3 px-4 text-slate-600">{r.courseTitle}</td>
                              <td className="py-3 px-4 text-slate-500">
                                {formatters.date(r.startDate || r.issueDate)}
                              </td>
                              <td className="py-3 px-4 text-slate-500">
                                {formatters.date(r.completionDate || r.issueDate)}
                              </td>
                              <td className="py-3 px-4">
                                <StatusBadge status={r.status} />
                              </td>
                              <td className="py-3 px-4">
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
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-navy">Filter Batch / Group:</label>
            <select
              value={selectedBatchFilter}
              onChange={(e) => setSelectedBatchFilter(e.target.value)}
              className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white text-navy focus:ring-2 focus:ring-brandBlue"
            >
              <option value="ALL">All Batches ({certs.length})</option>
              {groups.map((g) => (
                <option key={g.name} value={g.name}>
                  {g.name} ({g.items.length})
                </option>
              ))}
            </select>
          </div>

          <DataTable
            columns={cols}
            data={filteredCerts}
            loading={loading}
            emptyMsg="No certificates issued."
            searchKeys={['studentName', 'courseTitle', 'batchName', 'certificateNo', 'status']}
            searchPlaceholder="Search student, batch, course, certificate no..."
            filename="certificates"
            pageSize={10}
            defaultSort={{ key: 'completionDate', direction: 'desc' }}
          />
        </div>
      )}

      <FormModal
        isOpen={modalOpen}
        title={editId ? 'Edit Certificate' : 'Issue Certificate'}
        onClose={closeModal}
      >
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
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1">
              Batch / Group (optional)
            </label>
            <input
              value={form.batchName}
              onChange={(e) => setForm((f) => ({ ...f, batchName: e.target.value }))}
              placeholder="e.g., Batch 2026 - Group A"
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
              <label className="block text-xs font-medium text-navy mb-1">
                Registration ID (optional)
              </label>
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

      <ViewModal
        isOpen={Boolean(viewCert)}
        title={`Certificate: ${viewCert?.certificateNo}`}
        onClose={() => setViewCert(null)}
      >
        {viewCert && (
          <div className="space-y-3 text-sm">
            <div>
              <strong className="text-navy">Student:</strong> {viewCert.studentName}
            </div>
            <div>
              <strong className="text-navy">Course:</strong> {viewCert.courseTitle}
            </div>
            <div>
              <strong className="text-navy">Batch / Group:</strong> {getGroupName(viewCert)}
            </div>
            <div>
              <strong className="text-navy">Start Date:</strong>{' '}
              {formatters.date(viewCert.startDate || viewCert.issueDate)}
            </div>
            <div>
              <strong className="text-navy">Completion Date:</strong>{' '}
              {formatters.date(viewCert.completionDate || viewCert.issueDate)}
            </div>
            <div>
              <strong className="text-navy">Status:</strong>{' '}
              <StatusBadge status={viewCert.status} />
            </div>
          </div>
        )}
      </ViewModal>
    </div>
  );
}
