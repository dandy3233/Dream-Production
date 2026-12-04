import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOGO_PATH = path.resolve(__dirname, '../assets/cert-logo.png');

export const buildRegistrationPdfBuffer = (registration) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fillColor('#001F54').fontSize(20).text('DREAM PRODUCTION ACADEMY', { align: 'center' });
    doc.fillColor('#DAA520').fontSize(12).text('NEW STUDENT REGISTRATION FORM', { align: 'center' });
    doc.moveDown();

    doc.fillColor('#000000').fontSize(11);
    doc.text(`Registration No: ${registration.registrationNo}`);
    doc.text(`Status: ${registration.approvalStatus} | Payment: ${registration.paymentStatus}`);
    doc.moveDown();

    doc.fillColor('#001F54').fontSize(13).text('Part 1: Personal Information');
    doc.fillColor('#000000').fontSize(10);
    doc.text(`Full Name: ${registration.fullName}`);
    doc.text(`Gender: ${registration.gender} | DOB: ${registration.dob}`);
    doc.text(`Phone: ${registration.phone} | Email: ${registration.email}`);
    doc.text(`Address: ${registration.address}, ${registration.city}`);
    doc.moveDown();

    doc.fillColor('#001F54').fontSize(13).text('Part 2: Course Selection');
    doc.fillColor('#000000').fontSize(10);
    doc.text(`Course: ${registration.course?.title || registration.courseId}`);
    doc.text(`Shift: ${registration.shift}`);
    doc.moveDown();

    doc.fillColor('#001F54').fontSize(13).text('Part 3: Emergency Contact');
    doc.fillColor('#000000').fontSize(10);
    doc.text(`Name: ${registration.emergencyName} (${registration.emergencyRelation})`);
    doc.text(`Phone: ${registration.emergencyPhone}`);
    doc.moveDown();

    doc.fillColor('#001F54').fontSize(13).text('Part 4: Declaration');
    doc.fillColor('#000000').fontSize(10);
    doc.text(`Declaration Accepted: ${registration.declarationAccepted ? 'Yes' : 'No'}`);
    doc.moveDown();

    doc.fillColor('#001F54').fontSize(13).text('Part 5: Office Use Only');
    doc.fillColor('#000000').fontSize(10);
    doc.text(`Staff Name: ${registration.staffName || 'Pending'}`);
    doc.text(`Remarks: ${registration.officeRemarks || 'None'}`);

    doc.end();
  });
};

function drawCertificatePage(doc, certificate, qrBuffer, hasLogo) {
  const fmtDate = (d) =>
    d
      ? new Date(d).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        })
      : '—';

  const durationLabel = certificate.duration || '6 Months';
  const completionRaw = certificate.completionDate || certificate.issueDate;
  const startDateStr = fmtDate(certificate.startDate || completionRaw);
  const completionDateStr = fmtDate(completionRaw);

  const w = doc.page.width;
  const h = doc.page.height;

  // 1. Deep Navy Outer Background & Gold Top/Bottom Strips
  doc.rect(0, 0, w, h).fill('#0B213F');
  doc.rect(0, 0, w, 10).fill('#C8A253');
  doc.rect(0, h - 10, w, 10).fill('#C8A253');

  // Outer thin gold frame
  doc.rect(16, 16, w - 32, h - 32).lineWidth(1.2).stroke('#C8A253');

  // 2. Inner Cream Parchment Card with Rounded Corners & Double Gold Border
  doc.roundedRect(26, 26, w - 52, h - 52, 26).fill('#FBF7EE');
  doc.roundedRect(26, 26, w - 52, h - 52, 26).lineWidth(2.2).stroke('#B89146');
  doc.roundedRect(33, 33, w - 66, h - 66, 20).lineWidth(0.8).stroke('#DFC27D');

  // 3. Center & Corner Watermarks
  if (hasLogo) {
    doc.save();
    doc.opacity(0.14);
    doc.image(LOGO_PATH, w / 2 - 105, h / 2 - 115, { width: 210 });
    doc.opacity(0.09);
    doc.image(LOGO_PATH, 46, 42, { width: 90 });
    doc.image(LOGO_PATH, w - 136, 42, { width: 90 });
    doc.restore();
  }

  // 4. Top Logo & Institution Headers
  if (hasLogo) {
    doc.image(LOGO_PATH, w / 2 - 26, 40, { width: 52 });
  }

  doc
    .font('Times-Bold')
    .fillColor('#0B213F')
    .fontSize(22)
    .text('DREAM PRODUCTION INSTITUTION', 0, 114, { align: 'center' });

  doc
    .font('Times-Bold')
    .fillColor('#A68036')
    .fontSize(26)
    .text('CERTIFICATE OF COMPLETION', 0, 145, { align: 'center' });

  doc
    .font('Times-Roman')
    .fillColor('#0B213F')
    .fontSize(13)
    .text('THIS IS AWARDED TO', 0, 183, { align: 'center' });

  // 5. Trainee Name & Decorative Underline
  doc
    .font('Times-Bold')
    .fillColor('#0B213F')
    .fontSize(24)
    .text(certificate.studentName || 'Trainee Name', 80, 214, {
      width: w - 160,
      align: 'center',
    });

  const lineStart = 185;
  const lineEnd = w - 185;
  doc.moveTo(lineStart, 248).lineTo(lineEnd, 248).lineWidth(0.9).stroke('#374151');
  doc
    .font('Times-Roman')
    .fillColor('#4B5563')
    .fontSize(9.5)
    .text('Trainee Name', 0, 253, { align: 'center' });

  // 6. Completion Statement
  doc
    .font('Times-Roman')
    .fillColor('#111827')
    .fontSize(13.5)
    .text(
      `For successfully completing a ${durationLabel.toLowerCase()} professional training course in ${certificate.courseTitle}.`,
      120,
      280,
      { width: w - 240, align: 'center', lineGap: 3 }
    );

  // 7. 2x2 Details Grid Table
  const tableX = 145;
  const tableY = 332;
  const tableW = w - 290;
  const rowH = 26;
  const midX = tableX + tableW * 0.52;

  doc.moveTo(tableX, tableY + rowH).lineTo(tableX + tableW, tableY + rowH).lineWidth(0.7).stroke('#4B5563');
  const col1Split = tableX + 78;
  const col2Split = midX + 102;
  doc.moveTo(col1Split, tableY).lineTo(col1Split, tableY + rowH * 2).lineWidth(0.7).stroke('#4B5563');
  doc.moveTo(col2Split, tableY).lineTo(col2Split, tableY + rowH * 2).lineWidth(0.7).stroke('#4B5563');

  doc.font('Times-Roman').fontSize(11).fillColor('#1F2937');
  doc.text('Course:', tableX + 6, tableY + 7, { width: 66, align: 'right' });
  doc.font('Times-Bold').text(certificate.courseTitle || '—', col1Split + 8, tableY + 7, {
    width: midX - col1Split - 12,
    ellipsis: true,
  });
  doc.font('Times-Roman').text('Duration:', midX + 4, tableY + 7, { width: 92, align: 'right' });
  doc.font('Times-Bold').text(durationLabel, col2Split + 8, tableY + 7, {
    width: tableX + tableW - col2Split - 8,
  });

  doc.font('Times-Roman').text('Start Date:', tableX + 6, tableY + rowH + 7, { width: 66, align: 'right' });
  doc.font('Times-Bold').text(startDateStr, col1Split + 8, tableY + rowH + 7, {
    width: midX - col1Split - 12,
  });
  doc.font('Times-Roman').text('Completion Date:', midX + 4, tableY + rowH + 7, { width: 92, align: 'right' });
  doc.font('Times-Bold').text(completionDateStr, col2Split + 8, tableY + rowH + 7, {
    width: tableX + tableW - col2Split - 8,
  });

  // 8. Bottom Left: Gold Scalloped Seal
  const sealX = 110;
  const sealY = h - 102;
  const spikes = 32;
  const outerR = 44;
  const innerR = 39;
  doc.save();
  for (let i = 0; i < spikes * 2; i += 1) {
    const angle = (i * Math.PI) / spikes;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = sealX + Math.cos(angle) * r;
    const py = sealY + Math.sin(angle) * r;
    if (i === 0) doc.moveTo(px, py);
    else doc.lineTo(px, py);
  }
  doc.closePath().fillAndStroke('#DFBE6F', '#A68036');
  doc.circle(sealX, sealY, 31).lineWidth(1).stroke('#8C6723');
  doc.circle(sealX, sealY, 22).lineWidth(0.7).stroke('#8C6723');
  doc
    .font('Times-Bold')
    .fillColor('#5C4110')
    .fontSize(5.5)
    .text('DREAM', sealX - 24, sealY - 14, { width: 48, align: 'center', lineBreak: false });
  doc
    .font('Times-Bold')
    .fontSize(5.5)
    .text('PRODUCTION', sealX - 24, sealY - 6.5, { width: 48, align: 'center', lineBreak: false });
  doc
    .font('Times-Bold')
    .fontSize(5)
    .text('INSTITUTION', sealX - 24, sealY + 1, { width: 48, align: 'center', lineBreak: false });
  doc
    .font('Times-Roman')
    .fontSize(4.6)
    .text('OFFICIAL SEAL', sealX - 24, sealY + 8.5, { width: 48, align: 'center', lineBreak: false });
  doc.restore();

  // 9. Bottom Right: QR Code
  const qrX = w - 146;
  const qrY = h - 154;
  doc
    .font('Helvetica-Bold')
    .fillColor('#1F2937')
    .fontSize(6.8)
    .text('SCAN FOR VERIFICATION', qrX - 6, qrY - 12, { width: 94, align: 'center' });
  doc.rect(qrX - 3, qrY - 3, 86, 86).fill('#FFFFFF').stroke('#D1D5DB');
  doc.image(qrBuffer, qrX, qrY, { width: 80, height: 80 });
  doc
    .font('Helvetica')
    .fillColor('#6B7280')
    .fontSize(6.5)
    .text(certificate.certificateNo, qrX - 10, qrY + 86, { width: 100, align: 'center' });

  // 10. Bottom 3 Signature Lines: Manager | Instructor | Date
  const sigY = h - 78;
  const sigCols = [
    { label: 'Manager', x: 195, val: '' },
    { label: 'Instructor', x: w / 2 - 65, val: '' },
    { label: 'Date', x: w - 325, val: completionDateStr },
  ];
  sigCols.forEach(({ label, x, val }) => {
    if (val) {
      doc
        .font('Times-Roman')
        .fillColor('#1F2937')
        .fontSize(10.5)
        .text(val, x, sigY - 16, { width: 130, align: 'center' });
    }
    doc.moveTo(x, sigY).lineTo(x + 130, sigY).lineWidth(0.9).stroke('#374151');
    doc
      .font('Times-Roman')
      .fillColor('#111827')
      .fontSize(11)
      .text(label, x, sigY + 6, { width: 130, align: 'center' });
  });
}

async function generateCertQrBuffer(certificateNo) {
  const verifyUrl = `${env.frontendUrl}/certificate?no=${encodeURIComponent(certificateNo)}`;
  return QRCode.toBuffer(verifyUrl, {
    width: 160,
    margin: 1,
    color: { dark: '#0B213F', light: '#FFFFFF' },
  });
}

export const buildCertificatePdfBuffer = async (certificate) => {
  const qrBuffer = await generateCertQrBuffer(certificate.certificateNo);
  const hasLogo = fs.existsSync(LOGO_PATH);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ layout: 'landscape', size: 'A4', margin: 0 });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    drawCertificatePage(doc, certificate, qrBuffer, hasLogo);
    doc.end();
  });
};

export const buildBulkCertificatesPdfBuffer = async (certificates) => {
  const hasLogo = fs.existsSync(LOGO_PATH);
  const qrBuffers = await Promise.all(
    certificates.map((cert) => generateCertQrBuffer(cert.certificateNo))
  );

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      layout: 'landscape',
      size: 'A4',
      margin: 0,
      autoFirstPage: false,
    });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    certificates.forEach((cert, idx) => {
      doc.addPage({ layout: 'landscape', size: 'A4', margin: 0 });
      drawCertificatePage(doc, cert, qrBuffers[idx], hasLogo);
    });

    doc.end();
  });
};
