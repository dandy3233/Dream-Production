import SignaturePad from './SignaturePad';
import { useLanguage } from '../../context/LanguageContext';

export default function Part4Declaration({ data, onChange, errors = {} }) {
  const { t } = useLanguage();
  return (
    <div className="space-y-5">
      <h3 className="text-lg font-bold text-navy border-b border-gold/40 pb-2">
        {t('regForm.part4.title')}
      </h3>

      <div className="bg-navy/5 border border-navy/20 rounded-xl p-5 text-sm text-slate-700 leading-relaxed">
        {t('regForm.part4.statement')}
      </div>

      <div>
        <label className="block text-sm font-medium text-navy mb-1">
          {t('regForm.part4.studentName')} <span className="text-red-500">*</span>
        </label>
        <input
          name="declarationName"
          value={data.declarationName || ''}
          onChange={onChange}
          className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue ${
            errors.declarationName ? 'border-red-400' : 'border-slate-300'
          }`}
        />
        {errors.declarationName && <p className="text-xs text-red-500 mt-1">{errors.declarationName}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-navy mb-2">
          {t('regForm.part4.signature')} <span className="text-red-500">*</span>
        </label>
        <SignaturePad
          value={data.signatureUrl}
          onChange={(val) => onChange({ target: { name: 'signatureUrl', value: val } })}
        />
        {errors.signatureUrl && <p className="text-xs text-red-500 mt-1">{errors.signatureUrl}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-navy mb-1">{t('regForm.part4.date')}</label>
        <input
          type="date"
          name="declarationDate"
          value={data.declarationDate || new Date().toISOString().split('T')[0]}
          onChange={onChange}
          className="border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
        />
      </div>

      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          name="declarationAccepted"
          checked={Boolean(data.declarationAccepted)}
          onChange={(e) => onChange({ target: { name: 'declarationAccepted', value: e.target.checked } })}
          className="mt-0.5 w-4 h-4 accent-navy"
        />
        <span className="text-sm text-slate-700">
          {t('regForm.part4.agree')}{' '}
          <span className="text-red-500">*</span>
        </span>
      </label>
      {errors.declarationAccepted && (
        <p className="text-xs text-red-500">{errors.declarationAccepted}</p>
      )}

      <div>
        <label className="block text-sm font-medium text-navy mb-1">
          {t('regForm.part4.photoId')}
        </label>
        <input
          type="file"
          name="photo"
          accept="image/*"
          onChange={onChange}
          className="text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-navy file:text-white file:text-sm file:cursor-pointer"
        />
      </div>
    </div>
  );
}
