import { query } from '../config/db.js';

/**
 * Ensures a PENDING certificate exists for a registration once payment is PAID.
 * Safe to call multiple times (no duplicates).
 */
export async function ensurePendingCertificateForRegistration(registrationId) {
  if (!registrationId) return null;

  const existing = await query(
    'SELECT id FROM certificates WHERE registration_id::text = $1 LIMIT 1',
    [String(registrationId)]
  );
  if (existing.rows[0]) return existing.rows[0];

  const { rows: regRows } = await query(
    `SELECT r.id, r.registration_no AS "registrationNo", r.full_name AS "fullName",
            r.selected_courses AS "selectedCourses", r.created_at AS "startDate",
            c.title AS "courseTitle"
     FROM registrations r
     LEFT JOIN courses c ON r.course_id = c.id
     WHERE r.id::text = $1
     LIMIT 1`,
    [String(registrationId)]
  );
  const reg = regRows[0];
  if (!reg) return null;

  await query(`ALTER TABLE certificates ADD COLUMN IF NOT EXISTS start_date TIMESTAMPTZ`);

  const certSuffix =
    String(reg.registrationNo || '').split('-').pop() || Date.now().toString().slice(-4);
  const certNo = `DP-CERT-${new Date().getFullYear()}-${certSuffix}`;
  const certCourseTitle =
    Array.isArray(reg.selectedCourses) && reg.selectedCourses.length > 0
      ? reg.selectedCourses.map((c) => c.title).join(' & ')
      : reg.courseTitle || 'Cinematography & Photography';

  const { rows: inserted } = await query(
    `INSERT INTO certificates (certificate_no, student_name, course_title, start_date, status, registration_id)
     VALUES ($1, $2, $3, $4, 'PENDING', $5)
     ON CONFLICT (certificate_no) DO NOTHING
     RETURNING id`,
    [certNo, reg.fullName, certCourseTitle, reg.startDate || new Date(), reg.id]
  );
  return inserted[0] || null;
}
