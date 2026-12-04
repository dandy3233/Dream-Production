import StatusBadge from '../common/StatusBadge';
import { formatDate } from '../../utils/formatDate';
import { certificateService } from '../../services/certificateService';

export default function VerifyResult({ certificate, error }) {
  if (error) {
    return <div className="mt-6 p-5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>;
  }
  if (!certificate) return null;

  return (
    <div className="mt-6 bg-white p-6 rounded-2xl border shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg text-navy">{certificate.studentName}</h3>
        <StatusBadge status={certificate.status} />
      </div>
      <p className="text-sm text-slateBrand">Course: <strong className="text-navy">{certificate.courseTitle}</strong></p>
      <p className="text-sm text-slateBrand">Certificate No: {certificate.certificateNo}</p>
      <p className="text-sm text-slateBrand">Start Date: {formatDate(certificate.startDate || certificate.issueDate)}</p>
      <p className="text-sm text-slateBrand">Completion Date: {formatDate(certificate.completionDate || certificate.issueDate)}</p>
      <a
        href={certificateService.getPdfUrl(certificate.certificateNo)}
        target="_blank"
        rel="noreferrer"
        className="inline-block mt-2 text-sm text-brandBlue font-semibold hover:underline"
      >
        Download Official PDF
      </a>
    </div>
  );
}
