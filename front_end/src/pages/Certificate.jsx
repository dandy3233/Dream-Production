import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import VerifyForm from '../components/certificate/VerifyForm';
import VerifyResult from '../components/certificate/VerifyResult';
import CertificatePreview from '../components/certificate/CertificatePreview';
import SectionTitle from '../components/common/SectionTitle';
import { certificateService } from '../services/certificateService';

export default function Certificate() {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleVerify = useCallback(async (certNo) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await certificateService.verify(certNo);
      setResult(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Certificate not found. Please check the number and try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const noFromQr = searchParams.get('no');
    if (noFromQr) {
      handleVerify(noFromQr);
    }
  }, [searchParams, handleVerify]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <SectionTitle subtitle="Academic Records" title="Certificate Verification" />

      <VerifyForm onVerify={handleVerify} loading={loading} />
      <VerifyResult certificate={result} error={error} />

      <div className="mt-10">
        <h3 className="text-lg font-bold text-navy mb-4">
          {result ? 'Official Certificate Preview' : 'Sample Certificate Preview'}
        </h3>
        <CertificatePreview
          certificate={
            result || {
              certificateNo: 'DP-CERT-2026-001',
              studentName: 'Abebe Kebede',
              courseTitle: 'Cinematography & Photography',
              duration: '6 Months',
              startDate: '2026-05-01',
              completionDate: '2026-11-01',
              issueDate: '2026-11-01',
              status: 'VALID',
            }
          }
        />
      </div>

      <div className="mt-16 bg-navy text-white rounded-2xl p-8">
        <h3 className="text-xl font-bold text-gold mb-4">How to Earn Your Certificate</h3>
        <ol className="space-y-3 text-sm text-white/80 list-decimal list-inside">
          <li>Complete the full Cinematography or Photography program.</li>
          <li>Pass all assessments and practical evaluations.</li>
          <li>Settle all outstanding fees.</li>
          <li>Attend the graduation ceremony (or request delivery).</li>
          <li>Download your PDF certificate from the Student Portal.</li>
        </ol>
      </div>
    </div>
  );
}
