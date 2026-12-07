import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { buildCertificatePdfBuffer, buildBulkCertificatesPdfBuffer } from '../services/pdf.service.js';

let certColumnsReady = false;
async function ensureCertDateColumns() {
  if (certColumnsReady) return;
  await query(`
    ALTER TABLE certificates
      ADD COLUMN IF NOT EXISTS start_date TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS batch_name TEXT
  `);
  certColumnsReady = true;
}

const CERT_SELECT = `
  c.id,
  c.certificate_no AS "certificateNo",
  c.student_name AS "studentName",
  c.course_title AS "courseTitle",
  c.batch_name AS "batchName",
  COALESCE(c.start_date, r.created_at, c.issue_date) AS "startDate",
  c.issue_date AS "completionDate",
  c.issue_date AS "issueDate",
  c.status,
  COALESCE(cr.duration, '6 Months') AS duration
`;

export const verifyCertificate = async (req, res, next) => {
  try {
    await ensureCertDateColumns();
    const { certificateNo } = req.params;
    const { rows } = await query(
      `SELECT ${CERT_SELECT}
       FROM certificates c
       LEFT JOIN registrations r ON c.registration_id = r.id
       LEFT JOIN courses cr ON r.course_id = cr.id
       WHERE c.certificate_no = $1`,
      [certificateNo]
    );
    if (!rows[0] || rows[0].status === 'PENDING') {
      return sendError(
        res,
        rows[0]?.status === 'PENDING' ? 'Certificate is pending admin approval' : 'Certificate not found',
        404
      );
    }
    return sendSuccess(res, rows[0]);
  } catch (err) {
    next(err);
  }
};

export const listCertificates = async (req, res, next) => {
  try {
    await ensureCertDateColumns();
    const { rows } = await query(
      `SELECT ${CERT_SELECT}
       FROM certificates c
       LEFT JOIN registrations r ON c.registration_id = r.id
       LEFT JOIN courses cr ON r.course_id = cr.id
       ORDER BY c.created_at DESC`
    );
    return sendSuccess(res, rows);
  } catch (err) {
    next(err);
  }
};

export const issueCertificate = async (req, res, next) => {
  try {
    await ensureCertDateColumns();
    const { certificateNo, studentName, courseTitle, batchName, startDate, completionDate, issueDate, registrationId } = req.body;
    const finalCertNo =
      certificateNo || `DP-CERT-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;

    const parsedCompletion = completionDate || issueDate;
    const finalCompletion =
      parsedCompletion && !Number.isNaN(Date.parse(parsedCompletion))
        ? new Date(parsedCompletion)
        : new Date();
    const finalStart =
      startDate && !Number.isNaN(Date.parse(startDate))
        ? new Date(startDate)
        : finalCompletion;

    const { rows } = await query(
      `INSERT INTO certificates (certificate_no, student_name, course_title, batch_name, start_date, issue_date, registration_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id, certificate_no AS "certificateNo", student_name AS "studentName",
                 course_title AS "courseTitle", batch_name AS "batchName", start_date AS "startDate",
                 issue_date AS "completionDate", issue_date AS "issueDate", status`,
      [finalCertNo, studentName, courseTitle, batchName?.trim() || null, finalStart, finalCompletion, registrationId || null]
    );
    return sendSuccess(res, rows[0], 'Certificate issued', 201);
  } catch (err) {
    next(err);
  }
};

export const importCertificates = async (req, res, next) => {
  try {
    await ensureCertDateColumns();
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (!items.length) return sendError(res, 'No certificate rows provided', 400);

    const inserted = [];
    let skippedCount = 0;

    for (let i = 0; i < items.length; i += 1) {
      const row = items[i] || {};
      const studentName = String(row.studentName || '').trim();
      const courseTitle = String(row.courseTitle || '').trim() || 'Cinematography & Photography';
      if (!studentName) {
        skippedCount += 1;
        continue;
      }

      const rawCertNo = String(row.certificateNo || '').trim();
      const certNo =
        rawCertNo ||
        `DP-CERT-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}${String(i + 1).padStart(2, '0')}`;
      const rawStatus = String(row.status || 'VALID').trim().toUpperCase();
      const status = ['VALID', 'PENDING', 'REVOKED'].includes(rawStatus) ? rawStatus : 'VALID';

      const rawCompletion = row.completionDate || row.issueDate;
      const completionDate =
        rawCompletion && !Number.isNaN(Date.parse(rawCompletion))
          ? new Date(rawCompletion)
          : new Date();
      const startDate =
        row.startDate && !Number.isNaN(Date.parse(row.startDate))
          ? new Date(row.startDate)
          : completionDate;

      const batchName = String(row.batchName || '').trim() || null;

      const { rows } = await query(
        `INSERT INTO certificates (certificate_no, student_name, course_title, batch_name, start_date, issue_date, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (certificate_no) DO UPDATE
         SET student_name = EXCLUDED.student_name,
             course_title = EXCLUDED.course_title,
             batch_name = COALESCE(EXCLUDED.batch_name, certificates.batch_name),
             start_date = COALESCE(EXCLUDED.start_date, certificates.start_date),
             issue_date = COALESCE(EXCLUDED.issue_date, certificates.issue_date),
             status = EXCLUDED.status
         RETURNING id, certificate_no AS "certificateNo", student_name AS "studentName",
                   course_title AS "courseTitle", batch_name AS "batchName", start_date AS "startDate",
                   issue_date AS "completionDate", issue_date AS "issueDate", status`,
        [certNo, studentName, courseTitle, batchName, startDate, completionDate, status]
      );
      if (rows[0]) inserted.push(rows[0]);
      else skippedCount += 1;
    }

    return sendSuccess(
      res,
      { importedCount: inserted.length, skippedCount, items: inserted },
      `Imported ${inserted.length} certificate(s)`
    );
  } catch (err) {
    next(err);
  }
};

export const downloadAllCertificatesPdf = async (req, res, next) => {
  try {
    await ensureCertDateColumns();
    const { batch, group } = req.query;
    const filterVal = String(batch || group || '').trim();

    const { rows } = await query(
      filterVal
        ? `SELECT ${CERT_SELECT}
           FROM certificates c
           LEFT JOIN registrations r ON c.registration_id = r.id
           LEFT JOIN courses cr ON r.course_id = cr.id
           WHERE COALESCE(NULLIF(TRIM(c.batch_name), ''), NULLIF(TRIM(c.course_title), ''), 'General') = $1
           ORDER BY c.created_at DESC`
        : `SELECT ${CERT_SELECT}
           FROM certificates c
           LEFT JOIN registrations r ON c.registration_id = r.id
           LEFT JOIN courses cr ON r.course_id = cr.id
           ORDER BY c.created_at DESC`,
      filterVal ? [filterVal] : []
    );
    if (!rows.length) return sendError(res, 'No certificates found', 404);
    const pdf = await buildBulkCertificatesPdfBuffer(rows);
    const safeName = filterVal
      ? `${filterVal.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-certificates.pdf`
      : 'all-certificates.pdf';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    return res.send(pdf);
  } catch (err) {
    next(err);
  }
};

export const downloadCertificatePdf = async (req, res, next) => {
  try {
    await ensureCertDateColumns();
    const { rows } = await query(
      `SELECT ${CERT_SELECT}
       FROM certificates c
       LEFT JOIN registrations r ON c.registration_id = r.id
       LEFT JOIN courses cr ON r.course_id = cr.id
       WHERE c.id::text = $1 OR c.certificate_no = $1`,
      [req.params.id]
    );
    const cert = rows[0];
    if (!cert) return sendError(res, 'Certificate not found', 404);
    const pdf = await buildCertificatePdfBuffer(cert);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${cert.certificateNo}.pdf"`);
    return res.send(pdf);
  } catch (err) {
    next(err);
  }
};

export const updateCertificate = async (req, res, next) => {
  try {
    await ensureCertDateColumns();
    const { studentName, courseTitle, batchName, startDate, completionDate, issueDate, status } = req.body;
    const rawCompletion = completionDate ?? issueDate;
    const parsedCompletion =
      rawCompletion && !Number.isNaN(Date.parse(rawCompletion))
        ? new Date(rawCompletion)
        : null;
    const parsedStart =
      startDate && !Number.isNaN(Date.parse(startDate))
        ? new Date(startDate)
        : null;

    const { rows } = await query(
      `UPDATE certificates
       SET student_name = COALESCE($1, student_name),
           course_title = COALESCE($2, course_title),
           batch_name = COALESCE($3, batch_name),
           start_date = COALESCE($4, start_date),
           issue_date = COALESCE($5, CASE WHEN $6 = 'VALID' AND status = 'PENDING' THEN NOW() ELSE issue_date END),
           status = COALESCE($6, status)
       WHERE id::text = $7
       RETURNING id, certificate_no AS "certificateNo", student_name AS "studentName",
                 course_title AS "courseTitle", batch_name AS "batchName",
                 COALESCE(start_date, issue_date) AS "startDate",
                 issue_date AS "completionDate", issue_date AS "issueDate", status`,
      [
        studentName ?? null,
        courseTitle ?? null,
        batchName !== undefined ? (batchName?.trim() || null) : null,
        parsedStart,
        parsedCompletion,
        status ?? null,
        req.params.id,
      ]
    );
    if (!rows[0]) return sendError(res, 'Certificate not found', 404);
    return sendSuccess(res, rows[0], 'Certificate updated');
  } catch (err) {
    next(err);
  }
};

export const deleteCertificate = async (req, res, next) => {
  try {
    await query('DELETE FROM certificates WHERE id::text = $1', [req.params.id]);
    return sendSuccess(res, null, 'Certificate deleted');
  } catch (err) {
    next(err);
  }
};
