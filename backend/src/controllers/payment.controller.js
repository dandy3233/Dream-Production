import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { ensurePendingCertificateForRegistration } from '../services/certificate.service.js';

export const getPayments = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT p.id, p.registration_id AS "registrationId", p.amount, p.method,
              p.reference_no AS "referenceNo", p.status, p.paid_at AS "paidAt",
              p.recorded_by AS "recordedBy", p.notes,
              json_build_object(
                'id', r.id,
                'registrationNo', r.registration_no,
                'fullName', r.full_name,
                'course', json_build_object('id', c.id, 'title', c.title)
              ) AS registration
       FROM payments p
       JOIN registrations r ON p.registration_id = r.id
       LEFT JOIN courses c ON r.course_id = c.id
       ORDER BY p.paid_at DESC`
    );
    return sendSuccess(res, rows);
  } catch (err) {
    next(err);
  }
};

export const recordPayment = async (req, res, next) => {
  try {
    const { registrationId, amount, method, referenceNo, notes, paymentStatus } = req.body;
    const regCheck = await query('SELECT id FROM registrations WHERE id::text = $1', [registrationId]);
    if (!regCheck.rows[0]) return sendError(res, 'Registration not found', 404);

    const { rows } = await query(
      `INSERT INTO payments (registration_id, amount, method, reference_no, notes, recorded_by)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id, registration_id AS "registrationId", amount, method, reference_no AS "referenceNo",
                 status, paid_at AS "paidAt", recorded_by AS "recordedBy", notes`,
      [registrationId, Number(amount), method, referenceNo || null, notes || null, req.user?.fullName || 'Staff']
    );

    if (paymentStatus) {
      await query('UPDATE registrations SET payment_status = $1, updated_at = NOW() WHERE id::text = $2', [
        paymentStatus,
        registrationId,
      ]);
      if (paymentStatus === 'PAID') {
        try {
          await ensurePendingCertificateForRegistration(registrationId);
        } catch {
          // Non-blocking
        }
      }
    }

    return sendSuccess(res, rows[0], 'Payment recorded', 201);
  } catch (err) {
    next(err);
  }
};

export const deletePayment = async (req, res, next) => {
  try {
    await query('DELETE FROM payments WHERE id::text = $1', [req.params.id]);
    return sendSuccess(res, null, 'Payment deleted');
  } catch (err) {
    next(err);
  }
};
