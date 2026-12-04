import { useLanguage } from '../../context/LanguageContext';

export default function ReviewSummary({ data, courses = [], paymentAccounts = [] }) {
  const { t } = useLanguage();
  const selectedIds = Array.isArray(data.courseIds) && data.courseIds.length
    ? data.courseIds
    : data.courseId
      ? [data.courseId]
      : [];
  const selectedCourses = courses.filter((c) => selectedIds.includes(c.id) || selectedIds.includes(c.category));
  const courseDisplay = selectedCourses.length
    ? selectedCourses.map((c) => c.title).join(', ')
    : selectedIds.join(', ');
  const totalFee = selectedCourses.reduce((sum, c) => sum + Number(c.fee || 0), 0);
  const account = paymentAccounts.find((a) => String(a.id) === String(data.paymentAccountId));
  const rows = [
    [t('regForm.review.fullName'), data.fullName],
    [t('regForm.review.gender'), data.gender],
    [t('regForm.review.age'), data.age],
    [t('regForm.review.phone'), data.phone],
    [t('regForm.review.phone2'), data.phone2],
    [t('regForm.review.email'), data.email],
    [t('regForm.review.address'), [data.woreda, data.kebele, data.houseNo].filter(Boolean).join(', ')],
    [t('regForm.review.education'), data.educationLevel],
    [t('regForm.review.selectedCourses'), courseDisplay],
    [t('regForm.review.totalFee'), totalFee ? `ETB ${totalFee.toLocaleString()}` : '—'],
    [t('regForm.review.shift'), data.shift],
    [t('regForm.review.paymentAccount'), account ? `${account.bankName} (${account.accountNumber})` : '—'],
    [t('regForm.review.paymentReceipt'), data.receipt instanceof File ? `${data.receipt.name} ✓` : t('regForm.review.notUploaded')],
    [t('regForm.review.emergencyContact'), data.emergencyName],
    [t('regForm.review.emergencyRelation'), data.emergencyRelation],
    [t('regForm.review.emergencyPhone'), data.emergencyPhone],
    [t('regForm.review.declarationAccepted'), data.declarationAccepted ? t('regForm.review.yes') : t('regForm.review.no')],
    [t('regForm.review.signature'), data.signatureUrl ? t('regForm.review.provided') : t('regForm.review.notProvided')],
  ];

  return (
    <div className="space-y-5">
      <h3 className="text-lg font-bold text-navy border-b border-gold/40 pb-2">
        {t('regForm.review.title')}
      </h3>
      <p className="text-sm text-slateBrand">
        {t('regForm.review.subtitle')}
      </p>

      <div className="bg-white rounded-xl border divide-y">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-4 px-4 py-3 text-sm">
            <span className="sm:w-44 text-slateBrand font-medium shrink-0">{label}</span>
            <span className="text-navy font-semibold break-words">{value || '—'}</span>
          </div>
        ))}
      </div>

      {data.signatureUrl && (
        <div>
          <p className="text-sm font-medium text-navy mb-1">{t('regForm.review.signaturePreview')}</p>
          <img
            src={data.signatureUrl}
            alt="Signature"
            className="border rounded-lg max-h-20 bg-white"
          />
        </div>
      )}
    </div>
  );
}
