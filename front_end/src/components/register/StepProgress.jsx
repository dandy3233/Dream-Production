import { useLanguage } from '../../context/LanguageContext';

// Step progress bar for the registration wizard
export default function StepProgress({ currentStep, totalSteps, labels = [] }) {
  const { t } = useLanguage();
  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between relative">
        {/* connector line */}
        <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-200 z-0" />
        <div
          className="absolute top-4 left-0 h-0.5 bg-gold z-0 transition-all duration-500"
          style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
        />

        {Array.from({ length: totalSteps }).map((_, i) => {
          const step = i + 1;
          const done = step < currentStep;
          const active = step === currentStep;
          return (
            <div key={step} className="flex flex-col items-center z-10">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                  done
                    ? 'bg-gold border-gold text-navy'
                    : active
                    ? 'bg-navy border-navy text-white'
                    : 'bg-white border-slate-300 text-slate-400'
                }`}
              >
                {done ? '✓' : step}
              </div>
              {labels[i] && (
                <span
                  className={`mt-1 text-xs hidden sm:block ${
                    active ? 'text-navy font-semibold' : done ? 'text-gold' : 'text-slate-400'
                  }`}
                >
                  {labels[i]}
                </span>
              )}
            </div>
          );
        })}
      </div>
      {labels[currentStep - 1] && (
        <p className="mt-3 text-center text-xs font-semibold text-navy sm:hidden">
          {t('regForm.stepOf')} {currentStep} {t('regForm.of')} {totalSteps}: {labels[currentStep - 1]}
        </p>
      )}
    </div>
  );
}
