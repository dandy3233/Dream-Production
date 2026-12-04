import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  LuSearch as Search,
  LuDownload as Download,
  LuX as X,
  LuPlus as Plus,
  LuEye as Eye,
  LuPencil as Pencil,
  LuTrash2 as Trash2,
  LuFileDown as FileDown,
  LuArrowUpDown as ArrowUpDown,
  LuArrowUp as ArrowUp,
  LuArrowDown as ArrowDown,
  LuChevronLeft as ChevronLeft,
  LuChevronRight as ChevronRight,
  LuChevronsLeft as ChevronsLeft,
  LuChevronsRight as ChevronsRight,
} from 'react-icons/lu';
import { STATUS_COLORS } from '../../utils/constants';

const API_HOST = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('blob:') || url.startsWith('data:') || url.startsWith('http')) return url;
  return url.startsWith('/') ? `${API_HOST}${url}` : `${API_HOST}/${url}`;
}

export function PhotoAvatar({
  src,
  name = '',
  shape = 'circle',
  size = 'md',
  fallbackIcon = null,
}) {
  const [broken, setBroken] = useState(false);
  const resolved = resolveMediaUrl(src || (!fallbackIcon ? '/uploads/defaults/avatar-male.png' : ''));

  useEffect(() => {
    setBroken(false);
  }, [src]);

  const sizes = {
    sm: 'w-8 h-8 text-[11px]',
    md: 'w-10 h-10 text-xs',
    lg: 'w-12 h-12 text-sm',
    thumb: 'w-14 h-10 text-xs',
  };
  const radius = shape === 'circle' ? 'rounded-full' : 'rounded-xl';
  const initials = (name || '?')
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={`${sizes[size] || sizes.md} ${radius} relative overflow-hidden shrink-0 bg-gradient-to-br from-slate-100 to-slate-200/80 border border-slate-200/80 ring-1 ring-black/[0.03] flex items-center justify-center font-bold text-navy shadow-sm`}
    >
      {resolved && !broken ? (
        <img
          src={resolved}
          alt={name || 'Photo'}
          onError={() => setBroken(true)}
          className="w-full h-full object-cover transition-transform duration-200 hover:scale-105"
        />
      ) : fallbackIcon ? (
        <span className="text-slate-400">{fallbackIcon}</span>
      ) : (
        <span className="text-slate-600">{initials}</span>
      )}
    </div>
  );
}

export function ActionButtons({
  onView,
  viewTo,
  viewLabel = 'View',
  onEdit,
  editLabel = 'Edit',
  pdfHref,
  onDelete,
  deleteLabel = 'Delete',
}) {
  const base =
    'w-8 h-8 rounded-lg border border-slate-200/80 bg-white inline-flex items-center justify-center transition-all duration-150 shadow-sm cursor-pointer';

  return (
    <div className="flex items-center gap-1.5">
      {viewTo && (
        <Link
          to={viewTo}
          title={viewLabel}
          aria-label={viewLabel}
          className={`${base} text-slate-600 hover:text-navy hover:bg-slate-100 hover:border-slate-300`}
        >
          <Eye className="w-4 h-4" />
        </Link>
      )}
      {onView && (
        <button
          type="button"
          onClick={onView}
          title={viewLabel}
          aria-label={viewLabel}
          className={`${base} text-slate-600 hover:text-navy hover:bg-slate-100 hover:border-slate-300`}
        >
          <Eye className="w-4 h-4" />
        </button>
      )}
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          title={editLabel}
          aria-label={editLabel}
          className={`${base} text-blue-600 hover:text-blue-700 hover:bg-blue-50 hover:border-blue-200`}
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
      )}
      {pdfHref && (
        <a
          href={pdfHref}
          target="_blank"
          rel="noreferrer"
          title="Download PDF"
          aria-label="Download PDF"
          className={`${base} text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 hover:border-emerald-200`}
        >
          <FileDown className="w-4 h-4" />
        </a>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          title={deleteLabel}
          aria-label={deleteLabel}
          className={`${base} text-red-500 hover:text-red-600 hover:bg-red-50 hover:border-red-200`}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export function StatusBadge({ status }) {
  const cls = STATUS_COLORS[String(status).toUpperCase()] || 'bg-slate-100 text-slate-700';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cls}`}>
      {status || '—'}
    </span>
  );
}

export function StatCard({ label, value, icon, color = 'bg-navy' }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-4">
      <div className={`${color} w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl shrink-0 shadow-sm`}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-2xl font-extrabold text-navy tracking-tight leading-none">{value}</div>
        <div className="text-xs text-slateBrand mt-1.5 font-medium truncate">{label}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ isOpen, message, onConfirm, onCancel }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl p-6 max-w-sm w-full">
        <p className="text-navy font-semibold text-base mb-5 leading-relaxed">{message}</p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 border border-slate-200 text-slate-600 hover:text-navy hover:bg-slate-50 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-lg px-4 py-2 text-sm font-semibold shadow-sm transition-colors"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

export function SearchFilterBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className="relative w-full sm:w-72">
      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-9 pr-8 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition-all"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

function getNestedValue(obj, path) {
  if (!obj || !path) return undefined;
  if (typeof path === 'function') return path(obj);
  return String(path)
    .split('.')
    .reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

function compareValues(a, b) {
  if (a === b) return 0;
  if (a === null || a === undefined || a === '') return 1;
  if (b === null || b === undefined || b === '') return -1;

  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);

  const numA = Number(a);
  const numB = Number(b);
  if (!Number.isNaN(numA) && !Number.isNaN(numB) && String(a).trim() !== '' && String(b).trim() !== '') {
    return numA - numB;
  }

  const timeA = Date.parse(a);
  const timeB = Date.parse(b);
  if (!Number.isNaN(timeA) && !Number.isNaN(timeB) && typeof a === 'string' && a.length >= 8) {
    return timeA - timeB;
  }

  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

export function DataTable({
  columns,
  data = [],
  emptyMsg = 'No data found.',
  loading = false,
  searchKeys,
  searchPlaceholder = 'Search...',
  externalSearch,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [5, 10, 20, 50],
  defaultSort = null,
  filename,
  onAdd,
  addLabel = 'Add New',
  toolbarFilters,
  hideToolbar = false,
}) {
  const [internalSearch, setInternalSearch] = useState('');
  const [sortConfig, setSortConfig] = useState(defaultSort);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const searchValue = externalSearch ? externalSearch.value : internalSearch;
  const setSearchValue = externalSearch ? externalSearch.onChange : setInternalSearch;

  const sortableColumns = useMemo(
    () => columns.filter((c) => c.key !== 'actions' && c.sortable !== false),
    [columns]
  );

  // Client-side search (skipped if externalSearch is provided, since caller filters)
  const filteredData = useMemo(() => {
    if (externalSearch || !searchValue?.trim()) return data;
    const q = searchValue.trim().toLowerCase();
    const keys = searchKeys?.length
      ? searchKeys
      : columns.filter((c) => c.key !== 'actions').map((c) => c.key);

    return data.filter((row) =>
      keys.some((k) => {
        const val = getNestedValue(row, k);
        if (val === null || val === undefined) return false;
        if (typeof val === 'object') return JSON.stringify(val).toLowerCase().includes(q);
        return String(val).toLowerCase().includes(q);
      })
    );
  }, [data, searchValue, searchKeys, columns, externalSearch]);

  // Client-side sort
  const sortedData = useMemo(() => {
    if (!sortConfig?.key) return filteredData;
    const col = columns.find((c) => c.key === sortConfig.key);
    const dir = sortConfig.direction === 'desc' ? -1 : 1;
    return [...filteredData].sort((a, b) => {
      const valA = col?.sortValue ? col.sortValue(a) : getNestedValue(a, sortConfig.key);
      const valB = col?.sortValue ? col.sortValue(b) : getNestedValue(b, sortConfig.key);
      return compareValues(valA, valB) * dir;
    });
  }, [filteredData, sortConfig, columns]);

  const totalItems = sortedData.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  useEffect(() => {
    setPage(1);
  }, [searchValue, pageSize]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, page, pageSize]);

  const toggleSort = (key) => {
    setSortConfig((prev) => {
      if (!prev || prev.key !== key) return { key, direction: 'asc' };
      if (prev.direction === 'asc') return { key, direction: 'desc' };
      return null;
    });
  };

  const startIdx = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIdx = Math.min(page * pageSize, totalItems);

  // Page number pills (max 5 visible)
  const pageNumbers = useMemo(() => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);
    return pages;
  }, [page, totalPages]);

  return (
    <div className="space-y-4">
      {/* ── Toolbar (Search, Filters, Sort By, Export, Dynamic Add Button) ── */}
      {!hideToolbar && (
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <SearchFilterBar
              value={searchValue}
              onChange={setSearchValue}
              placeholder={searchPlaceholder}
            />
            {toolbarFilters}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Sort By dropdown */}
            {sortableColumns.length > 0 && (
              <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white h-9 overflow-hidden">
                <span className="px-2.5 text-xs font-medium text-slate-400 border-r border-slate-100 select-none">
                  Sort by
                </span>
                <select
                  value={sortConfig?.key || ''}
                  onChange={(e) => {
                    const key = e.target.value;
                    setSortConfig(key ? { key, direction: sortConfig?.direction || 'asc' } : null);
                  }}
                  className="h-full bg-transparent px-2.5 text-xs font-medium text-navy focus:outline-none cursor-pointer"
                >
                  <option value="">Default</option>
                  {sortableColumns.map((col) => (
                    <option key={col.key} value={col.key}>
                      {col.label}
                    </option>
                  ))}
                </select>
                {sortConfig?.key && (
                  <button
                    type="button"
                    onClick={() =>
                      setSortConfig((prev) => ({
                        ...prev,
                        direction: prev.direction === 'asc' ? 'desc' : 'asc',
                      }))
                    }
                    title={sortConfig.direction === 'asc' ? 'Ascending' : 'Descending'}
                    className="h-full px-2 border-l border-slate-100 text-slate-600 hover:bg-slate-50 flex items-center"
                  >
                    {sortConfig.direction === 'asc' ? (
                      <ArrowUp className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>
            )}

            {filename && <ExportButtons data={sortedData} filename={filename} />}

            {onAdd && (
              <button
                type="button"
                onClick={onAdd}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0d1b2e] hover:bg-amber-400 text-white hover:text-[#0d1b2e] text-sm font-semibold shadow-sm transition-all duration-200 cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>{addLabel}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Table Card (shadcn/ui style) ── */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full caption-bottom text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70">
                {columns.map((col) => {
                  const canSort = col.key !== 'actions' && col.sortable !== false;
                  const isSorted = sortConfig?.key === col.key;
                  return (
                    <th
                      key={col.key}
                      className={`h-11 px-4 text-left align-middle text-xs font-semibold text-slate-500 whitespace-nowrap ${col.className || ''}`}
                    >
                      {canSort ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key)}
                          className="inline-flex items-center gap-1.5 hover:text-navy transition-colors group -ml-1.5 px-1.5 py-1 rounded-md hover:bg-slate-200/50"
                        >
                          <span>{col.label}</span>
                          {isSorted ? (
                            sortConfig.direction === 'asc' ? (
                              <ArrowUp className="w-3.5 h-3.5 text-navy" />
                            ) : (
                              <ArrowDown className="w-3.5 h-3.5 text-navy" />
                            )
                          ) : (
                            <ArrowUpDown className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 transition-colors" />
                          )}
                        </button>
                      ) : (
                        col.label
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3.5">
                        <div className="h-4 bg-slate-100 rounded w-3/4" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-14 text-center text-slate-400">
                    {emptyMsg}
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, i) => (
                  <tr
                    key={row.id || i}
                    className="hover:bg-slate-50/80 transition-colors duration-150"
                  >
                    {columns.map((col) => (
                      <td key={col.key} className={`px-4 py-3 align-middle text-navy ${col.cellClassName || ''}`}>
                        {col.render ? col.render(row) : row[col.key] ?? '—'}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination Footer (shadcn/ui style) ── */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-200/80 bg-slate-50/40 text-xs text-slate-500">
          <div className="flex items-center gap-4">
            <span>
              Showing <strong className="text-navy">{startIdx}</strong>–<strong className="text-navy">{endIdx}</strong> of{' '}
              <strong className="text-navy">{totalItems}</strong>
            </span>
            <div className="flex items-center gap-2">
              <span>Rows</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="h-7 rounded-md border border-slate-200 bg-white px-2 text-xs font-medium text-navy focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              >
                {pageSizeOptions.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage(1)}
              disabled={page <= 1}
              aria-label="First page"
              className="w-8 h-8 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              aria-label="Previous page"
              className="w-8 h-8 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {pageNumbers.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setPage(num)}
                className={`min-w-[32px] h-8 px-2 rounded-md text-xs font-semibold transition-colors ${
                  num === page
                    ? 'bg-[#0d1b2e] text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                {num}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              aria-label="Next page"
              className="w-8 h-8 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPage(totalPages)}
              disabled={page >= totalPages}
              aria-label="Last page"
              className="w-8 h-8 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ExportButtons({ data, filename = 'export' }) {
  const downloadCSV = () => {
    if (!data?.length) return;
    const keys = Object.keys(data[0]);
    const csv = [keys.join(','), ...data.map((r) => keys.map((k) => `"${r[k] ?? ''}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={downloadCSV}
      className="inline-flex items-center gap-1.5 h-9 bg-white border border-slate-200 px-3 rounded-lg text-xs font-semibold text-navy hover:bg-slate-50 hover:border-slate-300 shadow-sm transition-all"
    >
      <Download className="w-3.5 h-3.5" />
      Export CSV
    </button>
  );
}

export function ViewModal({ isOpen, title, onClose, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <h3 className="font-bold text-navy text-base">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-navy hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 max-h-[78vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function FormModal({ isOpen, title, subtitle, onClose, children, maxWidth = 'max-w-2xl' }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className={`bg-white rounded-xl border border-slate-200 shadow-2xl ${maxWidth} w-full overflow-hidden`}>
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div>
            <h3 className="font-bold text-navy text-base">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-navy hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 max-h-[82vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
