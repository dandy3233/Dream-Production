import { useLanguage } from '../../context/LanguageContext';

// Part 3: Emergency Contact Information
export default function Part3EmergencyContact({ data, onChange, errors = {} }) {
  const { t } = useLanguage();
  const field = (name, label, type = 'text', required = true) => (
    <div>
      <label className="block text-sm font-medium text-navy mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={data[name] || ''}
        onChange={onChange}
        className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue ${
          errors[name] ? 'border-red-400' : 'border-slate-300'
        }`}
      />
      {errors[name] && <p className="text-xs text-red-500 mt-1">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="space-y-5">
      <h3 className="text-lg font-bold text-navy border-b border-gold/40 pb-2">
        {t('regForm.part3.title')}
      </h3>

      {field('emergencyName', t('regForm.part3.emergencyName'))}

      <div>
        <label className="block text-sm font-medium text-navy mb-1">
          {t('regForm.part3.relation')} <span className="text-red-500">*</span>
        </label>
        <select
          name="emergencyRelation"
          value={data.emergencyRelation || ''}
          onChange={onChange}
          className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue ${
            errors.emergencyRelation ? 'border-red-400' : 'border-slate-300'
          }`}
        >
          <option value="">{t('regForm.part3.selectRelation')}</option>
          {['Father', 'Mother', 'Sibling', 'Relative', 'Spouse', 'Friend', 'Guardian', 'Other'].map((r) => (
            <option key={r} value={r}>{t(`regForm.part3.relations.${r}`)}</option>
          ))}
        </select>
        {errors.emergencyRelation && <p className="text-xs text-red-500 mt-1">{errors.emergencyRelation}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {field('emergencyPhone', t('regForm.part3.phone'))}
        {field('emergencyPhone2', t('regForm.part3.phone2'), 'text', false)}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {field('emergencyWoreda', t('regForm.part3.woreda'))}
        {field('emergencyKebele', t('regForm.part3.kebele'))}
      </div>
    </div>
  );
}
