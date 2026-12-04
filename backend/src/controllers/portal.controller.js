import { query } from '../config/db.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getMyPortalSummary = async (req, res, next) => {
  try {
    const { rows: registrations } = await query(
      `SELECT r.id, r.registration_no AS "registrationNo", r.shift, r.full_name AS "fullName",
              r.gender, r.dob, r.phone, r.email, r.address, r.city, r.education_level AS "educationLevel",
              r.emergency_name AS "emergencyName", r.emergency_relation AS "emergencyRelation",
              r.emergency_phone AS "emergencyPhone", r.declaration_accepted AS "declarationAccepted",
              r.signature_url AS "signatureUrl", r.office_remarks AS "officeRemarks",
              r.payment_status AS "paymentStatus", r.approval_status AS "approvalStatus",
              r.reviewed_at AS "reviewedAt", r.created_at AS "createdAt",
              json_build_object('id', c.id, 'title', c.title, 'category', c.category, 'fee', c.fee) AS course
       FROM registrations r
       LEFT JOIN courses c ON r.course_id = c.id
       WHERE r.user_id = $1 OR (r.email <> '' AND LOWER(r.email) = LOWER($2))
       ORDER BY COALESCE(r.user_id = $1, false) DESC, COALESCE(r.approval_status = 'APPROVED', false) DESC, r.created_at DESC`,
      [req.user.id, req.user.email]
    );

    for (const reg of registrations) {
      const [paymentsRes, certsRes] = await Promise.all([
        query(
          `SELECT id, amount, method, reference_no AS "referenceNo", paid_at AS "paidAt"
           FROM payments WHERE registration_id = $1 ORDER BY paid_at DESC`,
          [reg.id]
        ),
        query(
          `SELECT id, certificate_no AS "certificateNo", student_name AS "studentName",
                  course_title AS "courseTitle", COALESCE(start_date, $2) AS "startDate",
                  issue_date AS "completionDate", issue_date AS "issueDate", status
           FROM certificates WHERE registration_id = $1 AND status = 'VALID'`,
          [reg.id, reg.createdAt]
        ),
      ]);
      reg.payments = paymentsRes.rows;
      reg.certificates = certsRes.rows;
    }

    return sendSuccess(res, { user: req.user, registrations });
  } catch (err) {
    next(err);
  }
};

export const updateMyProfile = async (req, res, next) => {
  try {
    const { fullName, phone } = req.body;
    const { rows } = await query(
      `UPDATE users SET full_name = $1, phone = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING id, full_name AS "fullName", email, phone, role`,
      [fullName, phone || null, req.user.id]
    );
    return sendSuccess(res, rows[0], 'Profile updated');
  } catch (err) {
    next(err);
  }
};
