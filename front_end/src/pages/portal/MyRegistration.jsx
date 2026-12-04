import { Link } from 'react-router-dom';
import {
  LuFileDown as FileDown,
  LuUser as User,
  LuGraduationCap as GraduationCap,
  LuPhoneCall as PhoneCall,
  LuFileCheck2 as FileCheck2,
  LuBuilding2 as Building2,
  LuCalendar as Calendar,
  LuClock as Clock,
} from 'react-icons/lu';
import { useFetch } from '../../hooks/useFetch';
import { portalService } from '../../services/portalService';
import { registrationService } from '../../services/registrationService';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import { formatDate } from '../../utils/formatDate';

function InfoRow({ label, value }) {
  return (
    <div className="bg-offwhite/70 rounded-xl px-4 py-3 border border-slate-100">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-slateBrand">
        {label}
      </div>
      <div className="text-sm font-semibold text-navy mt-1 break-words">{value || '—'}</div>
    </div>
  );
}

function SectionCard({ icon: Icon, title, badge, children }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-navy text-gold flex items-center justify-center">
            <Icon className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-navy">{title}</h3>
        </div>
        {badge}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

export default function MyRegistration() {
  const { data, loading } = useFetch(() => portalService.getSummary(), []);
  const reg = data?.registrations?.[0];

  if (loading) return <Loader />;

  if (!reg) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border p-10 text-center shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-navy/5 text-navy flex items-center justify-center mx-auto mb-4">
          <GraduationCap className="w-7 h-7 text-gold" />
        </div>
        <h2 className="text-xl font-bold text-navy mb-2">No Registration Found</h2>
        <p className="text-sm text-slateBrand mb-6">
          You haven't submitted a student registration form yet. Choose your track to get started.
        </p>
        <Link
          to="/register"
          className="inline-block bg-gold text-navy font-semibold px-6 py-3 rounded-xl hover:brightness-95 transition"
        >
          Start Registration
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Top Summary Banner */}
      <div className="bg-navy text-white rounded-2xl p-6 md:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-gold text-xs font-bold tracking-wider uppercase mb-3">
            Registration No: {reg.registrationNo}
          </div>
          <h2 className="text-2xl font-bold">{reg.course?.title || 'Academy Program'}</h2>
          <div className="flex flex-wrap items-center gap-4 text-xs text-white/75 mt-2">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-gold" />
              Shift: {reg.shift}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-gold" />
              Submitted: {formatDate(reg.createdAt)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-white/10 px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs">
            <span className="text-white/70">Approval:</span>
            <StatusBadge status={reg.approvalStatus} />
          </div>
          <div className="bg-white/10 px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs">
            <span className="text-white/70">Payment:</span>
            <StatusBadge status={reg.paymentStatus} />
          </div>
          <a
            href={registrationService.getPdfUrl(reg.registrationNo)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-gold text-navy font-semibold px-5 py-2.5 rounded-xl text-sm hover:brightness-95 transition"
          >
            <FileDown className="w-4 h-4" />
            Download PDF
          </a>
        </div>
      </div>

      {/* Part 1: Personal Information */}
      <SectionCard icon={User} title="Part 1: Student Personal Information">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <InfoRow label="Full Name" value={reg.fullName} />
          <InfoRow label="Gender" value={reg.gender} />
          <InfoRow label="Date of Birth" value={reg.dob} />
          <InfoRow label="Phone Number" value={reg.phone} />
          <InfoRow label="Email Address" value={reg.email} />
          <InfoRow label="Education Level" value={reg.educationLevel} />
          <InfoRow
            label="Residential Address"
            value={[reg.address, reg.city].filter(Boolean).join(', ')}
          />
        </div>
      </SectionCard>

      {/* Part 2 & Part 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard icon={GraduationCap} title="Part 2: Course Selection">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoRow label="Selected Course" value={reg.course?.title} />
            <InfoRow label="Preferred Shift" value={reg.shift} />
            <InfoRow label="Prior Experience" value={reg.priorExperience} />
            <InfoRow label="Equipment Owned" value={reg.equipmentOwned} />
          </div>
        </SectionCard>

        <SectionCard icon={PhoneCall} title="Part 3: Emergency Contact">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoRow label="Contact Full Name" value={reg.emergencyName} />
            <InfoRow label="Relationship" value={reg.emergencyRelation} />
            <InfoRow label="Primary Phone" value={reg.emergencyPhone} />
            <InfoRow label="Secondary Phone" value={reg.emergencyAltPhone} />
          </div>
        </SectionCard>
      </div>

      {/* Part 4 & Part 5 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard
          icon={FileCheck2}
          title="Part 4: Student Declaration"
          badge={<StatusBadge status={reg.declarationAccepted ? 'APPROVED' : 'PENDING'} />}
        >
          <p className="text-xs text-slateBrand mb-4 leading-relaxed">
            Declaration accepted on {formatDate(reg.signedAt || reg.createdAt)}.
          </p>
          {reg.signatureUrl ? (
            <div>
              <div className="text-xs font-semibold text-navy mb-2">Student Signature</div>
              <img
                src={reg.signatureUrl}
                alt="Student Signature"
                className="border border-slate-200 rounded-xl max-h-24 bg-white p-2"
              />
            </div>
          ) : (
            <InfoRow label="Signature" value="Recorded on file" />
          )}
        </SectionCard>

        <SectionCard icon={Building2} title="Part 5: Office Review">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoRow label="Approval Status" value={reg.approvalStatus} />
            <InfoRow label="Payment Status" value={reg.paymentStatus} />
            <InfoRow label="Reviewed Date" value={formatDate(reg.reviewedAt)} />
            <InfoRow label="Office Remarks" value={reg.officeRemarks || 'No remarks yet'} />
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
