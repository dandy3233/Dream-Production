import { useLanguage } from '../../context/LanguageContext';

// Part 1: Student Personal Information
export default function Part1PersonalInfo({ data, onChange, errors = {} }) {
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

  const educationOptions = [
    { value: 'Primary School (Grades 1–8)', label: t('regForm.part1.eduOptions.primary') },
    { value: 'Secondary School (Grades 9–12)', label: t('regForm.part1.eduOptions.secondary') },
    { value: 'College / TVET (Level / Diploma)', label: t('regForm.part1.eduOptions.college') },
    { value: "University (Degree / Master's)", label: t('regForm.part1.eduOptions.university') },
    { value: 'Other', label: t('regForm.part1.eduOptions.other') },
  ];

  return (
    <div className="space-y-5">
      <h3 className="text-lg font-bold text-navy border-b border-gold/40 pb-2">
        {t('regForm.part1.title')}
      </h3>

      {field('fullName', t('regForm.part1.fullName'))}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-navy mb-1">
            {t('regForm.part1.gender')} <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-4 mt-1">
            {[
              { value: 'Male', label: t('regForm.part1.male') },
              { value: 'Female', label: t('regForm.part1.female') },
            ].map((g) => (
              <label key={g.value} className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="gender"
                  value={g.value}
                  checked={data.gender === g.value}
                  onChange={onChange}
                  className="accent-navy"
                />
                {g.label}
              </label>
            ))}
          </div>
          {errors.gender && <p className="text-xs text-red-500 mt-1">{errors.gender}</p>}
        </div>
        {field('age', t('regForm.part1.age'), 'number')}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {field('phone', t('regForm.part1.phone'))}
        {field('phone2', t('regForm.part1.phone2'), 'text', false)}
      </div>

      {field('email', t('regForm.part1.email'), 'email', true)}

      <div className="border rounded-xl p-4 space-y-4 bg-slate-50">
        <p className="text-sm font-semibold text-navy">{t('regForm.part1.addressTitle')}</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {field('woreda', t('regForm.part1.woreda'))}
          {field('kebele', t('regForm.part1.kebele'))}
          {field('houseNo', t('regForm.part1.houseNo'), 'text', false)}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-navy mb-2">
          {t('regForm.part1.educationLevel')} <span className="text-red-500">*</span>
        </label>
        <div className="space-y-2">
          {educationOptions.map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="educationLevel"
                value={opt.value}
                checked={data.educationLevel === opt.value}
                onChange={onChange}
                className="accent-navy"
              />
              {opt.label}
            </label>
          ))}
        </div>
        {data.educationLevel === 'Other' && (
          <input
            name="educationOther"
            value={data.educationOther || ''}
            onChange={onChange}
            placeholder={t('regForm.part1.specifyOther')}
            className="mt-2 w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brandBlue"
          />
        )}
        {errors.educationLevel && <p className="text-xs text-red-500 mt-1">{errors.educationLevel}</p>}
      </div>
    </div>
  );
}
