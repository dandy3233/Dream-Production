import { useState, useEffect } from 'react';
import { FaCopy, FaCheck, FaUniversity, FaCloudUploadAlt, FaTimes, FaFilePdf } from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';

// Part 2: Course Selection & Payment
export default function Part2CourseSelection({
  data,
  onChange,
  errors = {},
  courses = [],
  paymentAccounts = [],
}) {
  const { t } = useLanguage();
  const [copiedId, setCopiedId] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState('');

  const courseOptions = courses.length
    ? courses
    : [
        {
          id: 'cinema',
          title: 'Cinematography (Film & Video Production)',
          category: 'CINEMATOGRAPHY',
          fee: 15000,
          duration: '6 Months',
        },
        {
          id: 'photo',
          title: 'Photography (Still Photography)',
          category: 'PHOTOGRAPHY',
          fee: 10000,
          duration: '4 Months',
        },
        {
          id: 'both',
          title: 'Cinematography and Photography (Both Combined)',
          category: 'BOTH',
          fee: 22000,
          duration: '8 Months',
        },
      ];

  const shifts = [
    { value: 'Morning', label: t('regForm.part2.shifts.morning') },
    { value: 'Afternoon', label: t('regForm.part2.shifts.afternoon') },
    { value: 'Weekend (Saturday & Sunday)', label: t('regForm.part2.shifts.weekend') },
  ];

  const selectedIds = Array.isArray(data.courseIds) && data.courseIds.length
    ? data.courseIds
    : data.courseId
      ? [data.courseId]
      : [];

  const toggleCourse = (val) => {
    const next = selectedIds.includes(val)
      ? selectedIds.filter((id) => id !== val)
      : [...selectedIds, val];
    onChange({ target: { name: 'courseIds', value: next } });
    onChange({ target: { name: 'courseId', value: next[0] || '' } });
  };

  const selectedCourses = courseOptions.filter((c) =>
    selectedIds.includes(c.id || c.category)
  );
  const totalFee = selectedCourses.reduce((sum, c) => sum + Number(c.fee || 0), 0);

  const formatFee = (fee) =>
    fee ? `ETB ${Number(fee).toLocaleString()}` : t('regForm.part2.contactPricing');

  useEffect(() => {
    if (data.receipt instanceof File && data.receipt.type.startsWith('image/')) {
      const url = URL.createObjectURL(data.receipt);
      setReceiptPreview(url);
      return () => URL.revokeObjectURL(url);
    }
    setReceiptPreview('');
    return undefined;
  }, [data.receipt]);

  const copyAccount = (acc) => {
    if (!navigator?.clipboard) return;
    navigator.clipboard.writeText(acc.accountNumber);
    setCopiedId(acc.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-bold text-navy border-b border-gold/40 pb-2">
        {t('regForm.part2.title')}
      </h3>
      <p className="text-sm text-slateBrand">
        {t('regForm.part2.subtitle')}
      </p>

      {/* Course multi-select cards */}
      <div className="space-y-3">
        {courseOptions.map((course) => {
          const val = course.id || course.category;
          const isSelected = selectedIds.includes(val);
          return (
            <label
              key={val}
              className={`flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-xl border-2 cursor-pointer transition-all duration-150 ${
                isSelected
                  ? 'border-gold bg-gold/5 shadow-sm'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggleCourse(val)}
                className="w-4 h-4 accent-navy shrink-0 rounded"
              />
              <div className="flex-1 min-w-0">
                <span className="text-sm font-semibold text-navy block sm:inline">{course.title}</span>
                {course.duration && (
                  <span className="sm:ml-2 text-xs text-slateBrand block sm:inline">· {course.duration}</span>
                )}
              </div>
              {course.fee && (
                <span className={`shrink-0 text-sm font-bold ${isSelected ? 'text-gold' : 'text-slateBrand'}`}>
                  {formatFee(course.fee)}
                </span>
              )}
            </label>
          );
        })}
      </div>
      {errors.courseId && <p className="text-xs text-red-500">{errors.courseId}</p>}

      {/* ── Price Summary Card ── */}
      {selectedCourses.length > 0 && (
        <div className="rounded-2xl border-2 border-gold/40 bg-gradient-to-br from-gold/10 to-amber-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <div className="text-xs font-bold text-gold uppercase tracking-widest mb-1">
              {selectedCourses.length > 1
                ? `${selectedCourses.length} ${t('regForm.part2.coursesSelected')}`
                : t('regForm.part2.courseFee')}
            </div>
            <div className="font-bold text-navy text-sm sm:text-base leading-snug">
              {selectedCourses.map((c) => c.title).join(' + ')}
            </div>
            <div className="text-xs text-slateBrand mt-0.5">
              {selectedCourses.map((c) => c.duration).filter(Boolean).join(' · ')}
            </div>
          </div>
          <div className="sm:text-right shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gold/20">
            <div className="text-xl sm:text-2xl font-extrabold text-navy">
              {formatFee(totalFee)}
            </div>
            <div className="text-[11px] text-slateBrand mt-0.5">{t('regForm.part2.totalCourseFee')}</div>
          </div>
        </div>
      )}

      {/* Shift selector */}
      <div>
        <label className="block text-sm font-medium text-navy mb-2">
          {t('regForm.part2.preferredShift')} <span className="text-red-500">*</span>
        </label>
        <div className="flex flex-wrap gap-3">
          {shifts.map((shift) => (
            <label
              key={shift.value}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border cursor-pointer text-sm transition ${
                data.shift === shift.value
                  ? 'bg-navy text-white border-navy'
                  : 'border-slate-300 hover:border-navy text-slateBrand'
              }`}
            >
              <input
                type="radio"
                name="shift"
                value={shift.value}
                checked={data.shift === shift.value}
                onChange={onChange}
                className="sr-only"
              />
              {shift.label}
            </label>
          ))}
        </div>
        {errors.shift && <p className="text-xs text-red-500 mt-1">{errors.shift}</p>}
      </div>

      {/* ── Payment Accounts Display ── */}
      {paymentAccounts.length > 0 && (
        <div className="pt-2 border-t border-slate-200/80 space-y-3">
          <div className="flex items-center gap-2">
            <FaUniversity className="w-4 h-4 text-brandBlue" />
            <h4 className="text-sm font-bold text-navy">
              {t('regForm.part2.paymentAccounts')}
            </h4>
          </div>
          <p className="text-xs text-slateBrand">
            {t('regForm.part2.paymentHint')}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {paymentAccounts.map((acc) => {
              const selected = String(data.paymentAccountId || '') === String(acc.id);
              return (
                <div
                  key={acc.id}
                  onClick={() => onChange({ target: { name: 'paymentAccountId', value: String(acc.id) } })}
                  className={`rounded-xl border p-4 cursor-pointer transition-all ${
                    selected
                      ? 'border-brandBlue bg-brandBlue/5 ring-2 ring-brandBlue/20'
                      : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-brandBlue uppercase tracking-wide">
                        {acc.bankName}
                      </div>
                      <div className="text-sm font-semibold text-navy mt-0.5">
                        {acc.accountName}
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentAccountId"
                      value={String(acc.id)}
                      checked={selected}
                      onChange={onChange}
                      className="accent-navy mt-1"
                    />
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
                    <span className="font-mono text-xs font-bold text-navy tracking-wider">
                      {acc.accountNumber}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        copyAccount(acc);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-brandBlue hover:text-navy transition"
                    >
                      {copiedId === acc.id ? (
                        <>
                          <FaCheck className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-600">{t('regForm.part2.copied')}</span>
                        </>
                      ) : (
                        <>
                          <FaCopy className="w-3 h-3" />
                          <span>{t('regForm.part2.copy')}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {acc.instructions && (
                    <p className="text-[11px] text-slateBrand mt-2 leading-relaxed">
                      {acc.instructions}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Receipt Upload ── */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-navy">
          {t('regForm.part2.uploadReceipt')} <span className="text-red-500">*</span>{' '}
          <span className="text-xs font-normal text-slateBrand">{t('regForm.part2.imageOrPdf')}</span>
        </label>

        {!data.receipt ? (
          <label
            className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-slate-50/70 hover:bg-brandBlue/5 p-5 cursor-pointer transition ${
              errors.receipt ? 'border-red-400' : 'border-slate-300 hover:border-brandBlue'
            }`}
          >
            <FaCloudUploadAlt className="w-7 h-7 text-brandBlue" />
            <span className="text-sm font-medium text-navy">{t('regForm.part2.clickToUpload')}</span>
            <span className="text-xs text-slateBrand">{t('regForm.part2.fileTypes')}</span>
            <input
              type="file"
              name="receipt"
              accept="image/*,application/pdf"
              onChange={onChange}
              className="sr-only"
            />
          </label>
        ) : (
          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            {receiptPreview ? (
              <img
                src={receiptPreview}
                alt="Receipt preview"
                className="w-16 h-16 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-500 shrink-0">
                <FaFilePdf className="w-6 h-6" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-navy truncate">{data.receipt.name}</div>
              <div className="text-xs text-slateBrand">
                {(data.receipt.size / 1024).toFixed(0)} KB · {t('regForm.part2.readyToUpload')}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onChange({ target: { name: 'receipt', value: null, type: 'text' } })}
              className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-red-500 hover:border-red-200 flex items-center justify-center transition"
              title="Remove receipt"
            >
              <FaTimes className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        {errors.receipt && <p className="text-xs text-red-500">{errors.receipt}</p>}
      </div>
    </div>
  );
}
