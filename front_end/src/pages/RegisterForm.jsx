import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import StepProgress from '../components/register/StepProgress';
import Part1PersonalInfo from '../components/register/Part1PersonalInfo';
import Part2CourseSelection from '../components/register/Part2CourseSelection';
import Part3EmergencyContact from '../components/register/Part3EmergencyContact';
import Part4Declaration from '../components/register/Part4Declaration';
import ReviewSummary from '../components/register/ReviewSummary';
import Button from '../components/common/Button';
import Toast from '../components/common/Toast';
import BackButton from '../components/common/BackButton';
import { registrationService } from '../services/registrationService';
import { useLanguage } from '../context/LanguageContext';

import { isValidEmail, isValidPhone } from '../utils/validators';

const DRAFT_KEY = 'dp_reg_draft';

function validate(step, data, t) {
  const errs = {};
  if (step === 1) {
    if (!data.fullName?.trim()) errs.fullName = t('regForm.errors.fullName');
    if (!data.gender) errs.gender = t('regForm.errors.gender');
    if (!data.age || Number(data.age) < 10 || Number(data.age) > 100) {
      errs.age = t('regForm.errors.age');
    }
    if (!data.phone?.trim()) errs.phone = t('regForm.errors.phone');
    else if (!isValidPhone(data.phone)) errs.phone = t('regForm.errors.phoneInvalid');
    if (data.phone2?.trim() && !isValidPhone(data.phone2)) {
      errs.phone2 = t('regForm.errors.phone2Invalid');
    }
    if (!data.email?.trim()) errs.email = t('regForm.errors.emailRequired');
    else if (!isValidEmail(data.email)) {
      errs.email = t('regForm.errors.emailInvalid');
    }
    if (!data.woreda?.trim()) errs.woreda = t('regForm.errors.woreda');
    if (!data.kebele?.trim()) errs.kebele = t('regForm.errors.kebele');
    if (!data.educationLevel) errs.educationLevel = t('regForm.errors.educationLevel');
    if (data.educationLevel === 'Other' && !data.educationOther?.trim()) {
      errs.educationLevel = t('regForm.errors.educationOther');
    }
  }
  if (step === 2) {
    const selectedIds = Array.isArray(data.courseIds) && data.courseIds.length
      ? data.courseIds
      : data.courseId
        ? [data.courseId]
        : [];
    if (selectedIds.length === 0) errs.courseId = t('regForm.errors.courseId');
    if (!data.shift) errs.shift = t('regForm.errors.shift');
    if (!(data.receipt instanceof File)) errs.receipt = t('regForm.errors.receipt');
  }
  if (step === 3) {
    if (!data.emergencyName?.trim()) errs.emergencyName = t('regForm.errors.emergencyName');
    if (!data.emergencyRelation) errs.emergencyRelation = t('regForm.errors.emergencyRelation');
    if (!data.emergencyPhone?.trim()) errs.emergencyPhone = t('regForm.errors.emergencyPhone');
    else if (!isValidPhone(data.emergencyPhone)) errs.emergencyPhone = t('regForm.errors.phoneInvalid');
    if (!data.emergencyWoreda?.trim()) errs.emergencyWoreda = t('regForm.errors.emergencyWoreda');
    if (!data.emergencyKebele?.trim()) errs.emergencyKebele = t('regForm.errors.emergencyKebele');
  }
  if (step === 4) {
    if (!data.declarationName?.trim()) errs.declarationName = t('regForm.errors.declarationName');
    if (!data.declarationAccepted) errs.declarationAccepted = t('regForm.errors.declarationAccepted');
    if (!data.signatureUrl) errs.signatureUrl = t('regForm.errors.signatureUrl');
  }
  return errs;
}

export default function RegisterForm() {
  const { t } = useLanguage();
  const STEPS = [
    t('regForm.steps.personal'),
    t('regForm.steps.course'),
    t('regForm.steps.emergency'),
    t('regForm.steps.declaration'),
    t('regForm.steps.review'),
  ];
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [checkingStep, setCheckingStep] = useState(false);
  const [toast, setToast] = useState(null);
  const [errors, setErrors] = useState({});

  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => registrationService.getCourses().then((r) => r.data || []),
  });

  const { data: paymentAccounts = [] } = useQuery({
    queryKey: ['payment-accounts'],
    queryFn: () => registrationService.getPaymentAccounts().then((r) => r.data || []),
  });

  const initData = () => {
    const paramCat = params.get('category') || '';
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}');
      const initialIds = Array.isArray(draft.courseIds) && draft.courseIds.length
        ? draft.courseIds
        : draft.courseId
          ? [draft.courseId]
          : paramCat
            ? [paramCat]
            : [];
      return {
        courseId: initialIds[0] || paramCat,
        courseIds: initialIds,
        ...draft,
      };
    } catch {
      return {
        courseId: paramCat,
        courseIds: paramCat ? [paramCat] : [],
      };
    }
  };

  const [data, setData] = useState(initData);

  // Auto-save draft
  useEffect(() => {
    const { signatureUrl, photo, receipt, ...draftable } = data;
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draftable));
  }, [data]);

  const handleChange = useCallback((e) => {
    const { name, value, type, files } = e.target;
    const nextVal = type === 'file' ? files?.[0] || null : value;
    setData((d) => ({ ...d, [name]: nextVal }));
    if (errors[name]) setErrors((er) => { const copy = { ...er }; delete copy[name]; return copy; });
  }, [errors]);

  const nextStep = async () => {
    const errs = validate(step, data, t);
    if (Object.keys(errs).length) {
      setErrors(errs);
      setToast({ message: Object.values(errs)[0], type: 'error' });
      window.scrollTo(0, 0);
      return;
    }

    if (step === 1 && data.email?.trim()) {
      setCheckingStep(true);
      try {
        const res = await registrationService.checkEmail(data.email.trim());
        if (res.data?.exists) {
          const msg = res.data.message || t('regForm.errors.emailDuplicate');
          setErrors((er) => ({ ...er, email: msg }));
          setToast({ message: msg, type: 'error' });
          window.scrollTo(0, 0);
          return;
        }
      } catch {
        // Fallback to backend check on final submit if offline
      } finally {
        setCheckingStep(false);
      }
    }

    setErrors({});
    setToast(null);
    setStep((s) => s + 1);
    window.scrollTo(0, 0);
  };

  const prevStep = () => { setStep((s) => s - 1); window.scrollTo(0, 0); };

  const handleSubmit = async () => {
    // Re-validate all steps before final submit
    for (let s = 1; s <= 4; s += 1) {
      const errs = validate(s, data, t);
      if (Object.keys(errs).length) {
        setErrors(errs);
        setStep(s);
        setToast({ message: Object.values(errs)[0], type: 'error' });
        window.scrollTo(0, 0);
        return;
      }
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      const address = [data.woreda && `Woreda ${data.woreda}`, data.kebele && `Kebele ${data.kebele}`, data.houseNo && `House ${data.houseNo}`]
        .filter(Boolean)
        .join(', ');
      const selectedIds = Array.isArray(data.courseIds) && data.courseIds.length
        ? data.courseIds
        : data.courseId
          ? [data.courseId]
          : [];
      const payload = {
        ...data,
        courseId: selectedIds[0] || data.courseId || '',
        courseIds: JSON.stringify(selectedIds),
        address,
        city: data.city || 'Addis Ababa',
        dob: data.dob || (data.age ? `Age ${data.age}` : ''),
        declarationAccepted: data.declarationAccepted ? 'true' : 'false',
      };
      Object.entries(payload).forEach(([k, v]) => {
        if (v !== null && v !== undefined && v !== '' && k !== 'photo' && k !== 'receipt') {
          fd.append(k, String(v));
        }
      });
      if (data.photo instanceof File) fd.append('photo', data.photo);
      if (data.receipt instanceof File) fd.append('receipt', data.receipt);

      const res = await registrationService.submitRegistration(fd);
      localStorage.removeItem(DRAFT_KEY);
      navigate('/register/success', { state: { registration: res.data } });
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      const detail = Array.isArray(apiErrors) && apiErrors.length
        ? apiErrors.map((e) => e.msg).join(', ')
        : err.response?.data?.message;
      if (err.response?.status === 409) {
        const msg = detail || t('regForm.errors.emailDuplicate');
        setErrors((er) => ({ ...er, email: msg }));
        setStep(1);
        window.scrollTo(0, 0);
      }
      setToast({ message: detail || t('regForm.errors.submitFailed'), type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const stepProps = { data, onChange: handleChange, errors, courses, paymentAccounts };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="text-xs font-bold text-gold uppercase tracking-widest mb-1">{t('regForm.academy')}</div>
        <h1 className="text-2xl font-extrabold text-navy">{t('regForm.heading')}</h1>
        <p className="text-sm text-slateBrand mt-1">
          {t('regForm.regDate')}: {new Date().toLocaleDateString('en-GB')}
        </p>
      </div>

      <StepProgress currentStep={step} totalSteps={5} labels={STEPS} />

      <div className="bg-white rounded-2xl border shadow-sm p-6 md:p-8 mb-6">
        {step === 1 && <Part1PersonalInfo {...stepProps} />}
        {step === 2 && <Part2CourseSelection {...stepProps} />}
        {step === 3 && <Part3EmergencyContact {...stepProps} />}
        {step === 4 && <Part4Declaration {...stepProps} />}
        {step === 5 && <ReviewSummary data={data} courses={courses} paymentAccounts={paymentAccounts} />}
      </div>

      <div className="flex justify-between gap-4">
        {step > 1 ? (
          <BackButton onClick={prevStep} label={t('regForm.buttons.back')} />
        ) : <div />}

        {step < 5 ? (
          <Button onClick={nextStep} disabled={checkingStep}>
            {checkingStep ? t('regForm.buttons.checking') : t('regForm.buttons.continue')}
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={submitting} className="bg-gold text-navy font-bold">
            {submitting ? t('regForm.buttons.submitting') : t('regForm.buttons.submit')}
          </Button>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
