import { useFetch } from '../../hooks/useFetch';
import { portalService } from '../../services/portalService';
import { certificateService } from '../../services/certificateService';
import CertificatePreview from '../../components/certificate/CertificatePreview';
import Loader from '../../components/common/Loader';
import { formatDate } from '../../utils/formatDate';

export default function MyCertificate() {
  const { data, loading } = useFetch(() => portalService.getSummary(), []);
  const validCerts = (data?.registrations || []).flatMap((reg) =>
    (reg.certificates || []).filter((c) => c.status === 'VALID')
  );

  if (loading) return <Loader />;

  if (!validCerts.length) {
    return (
      <div className="max-w-xl">
        <h2 className="text-xl font-bold text-navy mb-6">My Certificate</h2>
        <div className="bg-white border rounded-2xl p-8 text-center">
          <div className="text-5xl mb-4">🎓</div>
          <h3 className="text-lg font-bold text-navy mb-2">Certificate Not Yet Issued</h3>
          <p className="text-sm text-slateBrand">
            Your certificate will appear here once you complete all course requirements and your grade is recorded.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-8">
      <h2 className="text-xl font-bold text-navy">My Certificate</h2>
      {validCerts.map((cert) => (
        <div key={cert.id || cert.certificateNo} className="space-y-4">
          <CertificatePreview certificate={cert} />
          <div className="flex gap-3">
            <a
              href={certificateService.getPdfUrl(cert.certificateNo)}
              target="_blank"
              rel="noreferrer"
              className="bg-gold text-navy font-semibold px-5 py-2.5 rounded-lg hover:brightness-95"
            >
              📄 Download PDF Certificate
            </a>
          </div>
          <div className="text-xs text-slateBrand">
            Start Date: {formatDate(cert.startDate || cert.issueDate)} · Completion Date: {formatDate(cert.completionDate || cert.issueDate)} · Certificate No: {cert.certificateNo}
          </div>
        </div>
      ))}
    </div>
  );
}
