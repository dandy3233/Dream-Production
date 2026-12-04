import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

function fmtDate(val) {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function GoldSeal() {
  const spikes = 32;
  const points = Array.from({ length: spikes * 2 }, (_, i) => {
    const angle = (i * Math.PI) / spikes;
    const r = i % 2 === 0 ? 48 : 42;
    return `${(50 + Math.cos(angle) * r).toFixed(2)},${(50 + Math.sin(angle) * r).toFixed(2)}`;
  }).join(' ');

  return (
    <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 select-none">
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
        <defs>
          <radialGradient id="goldSealGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#F5E199" />
            <stop offset="55%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#9C7321" />
          </radialGradient>
        </defs>
        <polygon points={points} fill="url(#goldSealGrad)" stroke="#8C6723" strokeWidth="1.2" />
        <circle cx="50" cy="50" r="34" fill="none" stroke="#6E4E12" strokeWidth="1" />
        <circle cx="50" cy="50" r="24" fill="none" stroke="#6E4E12" strokeWidth="0.7" />
        <text x="50" y="42" textAnchor="middle" fill="#543A0C" fontSize="6.5" fontWeight="bold" fontFamily="serif">
          DREAM PRODUCTION
        </text>
        <text x="50" y="51" textAnchor="middle" fill="#543A0C" fontSize="6" fontWeight="bold" fontFamily="serif">
          INSTITUTION
        </text>
        <text x="50" y="62" textAnchor="middle" fill="#543A0C" fontSize="5" fontFamily="serif">
          OFFICIAL SEAL
        </text>
      </svg>
    </div>
  );
}

export default function CertificatePreview({ certificate }) {
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    if (!certificate?.certificateNo) return;
    const verifyUrl = `${window.location.origin}/certificate?no=${encodeURIComponent(
      certificate.certificateNo
    )}`;
    QRCode.toDataURL(verifyUrl, {
      width: 160,
      margin: 1,
      color: { dark: '#0B213F', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [certificate?.certificateNo]);

  if (!certificate) return null;

  const duration = certificate.duration || '6 Months';
  const completionRaw = certificate.completionDate || certificate.issueDate;
  const startDateStr = fmtDate(certificate.startDate || completionRaw);
  const completionDateStr = fmtDate(completionRaw);

  return (
    <div className="relative bg-[#0B213F] rounded-xl shadow-2xl overflow-hidden p-3 sm:p-5 print:shadow-none">
      {/* Top & Bottom Metallic Gold Accent Strips */}
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#A68036] via-[#E8CC7D] to-[#A68036]" />
      <div className="absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-r from-[#A68036] via-[#E8CC7D] to-[#A68036]" />

      {/* Outer Thin Gold Border */}
      <div className="border border-[#C8A253]/80 rounded-lg p-1.5 sm:p-2">
        {/* Inner Cream Parchment Card */}
        <div className="relative bg-[#FBF7EE] rounded-[20px] sm:rounded-[26px] border-2 border-[#B89146] p-1 sm:p-1.5 overflow-hidden">
          <div className="relative border border-[#DFC27D] rounded-[16px] sm:rounded-[20px] px-4 py-6 sm:px-10 sm:py-8 overflow-hidden">
            {/* Subtle Corner Flourishes */}
            <div className="pointer-events-none absolute top-2.5 left-2.5 w-6 h-6 border-t-2 border-l-2 border-[#B89146]/70 rounded-tl-md" />
            <div className="pointer-events-none absolute top-2.5 right-2.5 w-6 h-6 border-t-2 border-r-2 border-[#B89146]/70 rounded-tr-md" />
            <div className="pointer-events-none absolute bottom-2.5 left-2.5 w-6 h-6 border-b-2 border-l-2 border-[#B89146]/70 rounded-bl-md" />
            <div className="pointer-events-none absolute bottom-2.5 right-2.5 w-6 h-6 border-b-2 border-r-2 border-[#B89146]/70 rounded-br-md" />

            {/* Top-Left & Top-Right Corner Watermarks */}
            <img
              src="/cert-logo.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute top-4 left-4 w-20 sm:w-28 object-contain opacity-[0.09]"
            />
            <img
              src="/cert-logo.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute top-4 right-4 w-20 sm:w-28 object-contain opacity-[0.09]"
            />

            {/* Center Logo Watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 flex items-center justify-center"
            >
              <img
                src="/cert-logo.png"
                alt=""
                className="w-52 sm:w-64 object-contain opacity-[0.14]"
              />
            </div>

            {/* Foreground Content */}
            <div className="relative z-10 text-center font-serif">
              {/* Top Logo */}
              <img
                src="/cert-logo.png"
                alt="Dream Production Institution"
                className="w-12 h-14 sm:w-14 sm:h-16 mx-auto mb-2 object-contain"
              />

              {/* Institution & Certificate Headings */}
              <h2 className="text-lg sm:text-2xl md:text-[26px] font-bold text-[#0B213F] tracking-wide uppercase leading-tight">
                DREAM PRODUCTION INSTITUTION
              </h2>
              <h3 className="text-xl sm:text-3xl md:text-[32px] font-bold text-[#A68036] tracking-wide uppercase mt-1 leading-tight">
                CERTIFICATE OF COMPLETION
              </h3>
              <p className="text-xs sm:text-sm font-medium text-[#0B213F] tracking-[0.18em] uppercase mt-2">
                THIS IS AWARDED TO
              </p>

              {/* Trainee Name & Decorative Rule */}
              <div className="mt-5 sm:mt-6 max-w-lg mx-auto">
                <p className="text-2xl sm:text-3xl font-bold text-[#0B213F] tracking-tight pb-1.5">
                  {certificate.studentName}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[#7A6642]">❧</span>
                  <div className="flex-1 h-[1px] bg-slate-600" />
                  <span className="text-[10px] text-[#7A6642]">❧</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1">Trainee Name</p>
              </div>

              {/* Completion Statement */}
              <p className="text-sm sm:text-base text-slate-900 max-w-xl mx-auto mt-4 leading-relaxed">
                For successfully completing a {duration.toLowerCase()} professional training course in{' '}
                <span className="font-semibold text-[#0B213F]">{certificate.courseTitle}</span>.
              </p>

              {/* 2x2 Details Table */}
              <div className="mt-5 max-w-2xl mx-auto text-xs sm:text-sm text-slate-800 border-collapse">
                <div className="grid grid-cols-1 sm:grid-cols-2 border-b border-slate-500/80">
                  <div className="flex items-center py-2 px-2 sm:border-r border-slate-500/80">
                    <span className="w-24 sm:w-20 text-right pr-2.5 text-slate-600 shrink-0">Course:</span>
                    <span className="font-bold text-[#0B213F] text-left truncate">
                      {certificate.courseTitle}
                    </span>
                  </div>
                  <div className="flex items-center py-2 px-2">
                    <span className="w-28 text-right pr-2.5 text-slate-600 shrink-0">Duration:</span>
                    <span className="font-bold text-[#0B213F] text-left">{duration}</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2">
                  <div className="flex items-center py-2 px-2 sm:border-r border-slate-500/80">
                    <span className="w-24 sm:w-20 text-right pr-2.5 text-slate-600 shrink-0">Start Date:</span>
                    <span className="font-bold text-[#0B213F] text-left">{startDateStr}</span>
                  </div>
                  <div className="flex items-center py-2 px-2">
                    <span className="w-28 text-right pr-2.5 text-slate-600 shrink-0">Completion Date:</span>
                    <span className="font-bold text-[#0B213F] text-left">{completionDateStr}</span>
                  </div>
                </div>
              </div>

              {/* Bottom Section: Gold Seal + 3 Signatures + QR Code */}
              <div className="mt-7 pt-2 flex flex-col md:flex-row items-center md:items-end justify-between gap-6">
                {/* Left: Gold Seal */}
                <div className="flex flex-col items-center">
                  <GoldSeal />
                </div>

                {/* Center: Manager, Instructor, Date */}
                <div className="flex-1 w-full grid grid-cols-3 gap-3 sm:gap-6 items-end pb-1">
                  <div className="text-center">
                    <div className="h-6" />
                    <div className="border-t border-slate-700 pt-1 text-xs sm:text-sm text-slate-900">
                      Manager
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="h-6" />
                    <div className="border-t border-slate-700 pt-1 text-xs sm:text-sm text-slate-900">
                      Instructor
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="h-6 text-[11px] sm:text-xs text-slate-700 flex items-end justify-center pb-0.5">
                      {completionDateStr}
                    </div>
                    <div className="border-t border-slate-700 pt-1 text-xs sm:text-sm text-slate-900">
                      Date
                    </div>
                  </div>
                </div>

                {/* Right: QR Code */}
                <div className="flex flex-col items-center shrink-0">
                  <span className="font-sans text-[9px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Scan for Verification
                  </span>
                  {qrDataUrl && (
                    <div className="p-1.5 bg-white border border-slate-300 rounded shadow-sm">
                      <img
                        src={qrDataUrl}
                        alt={`QR verification for ${certificate.certificateNo}`}
                        className="w-16 h-16 sm:w-20 sm:h-20"
                      />
                    </div>
                  )}
                  <span className="font-sans text-[9px] text-slate-500 mt-1">
                    {certificate.certificateNo}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
