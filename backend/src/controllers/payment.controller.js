import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { ensurePendingCertificateForRegistration } from '../services/certificate.service.js';

let paymentColsPromise = null;

function ensurePaymentColumns() {
  if (!paymentColsPromise) {
    paymentColsPromise = query(`
      ALTER TABLE payments
        ADD COLUMN IF NOT EXISTS receipt_url TEXT,
        ADD COLUMN IF NOT EXISTS rejection_reason TEXT
    `).catch((err) => {
      paymentColsPromise = null;
      throw err;
    });
  }
  return paymentColsPromise;
}

export async function recalculateRegistrationPaymentStatus(registrationId) {
  if (!registrationId) return null;

  const { rows: regRows } = await query(
    `SELECT r.id, r.selected_courses AS "selectedCourses", COALESCE(c.fee, 0) AS "courseFee"
     FROM registrations r
     LEFT JOIN courses c ON r.course_id = c.id
     WHERE r.id::text = $1
     LIMIT 1`,
    [String(registrationId)]
  );
  const reg = regRows[0];
  if (!reg) return null;

  let totalFee = Number(reg.courseFee || 0);
  if (Array.isArray(reg.selectedCourses) && reg.selectedCourses.length > 0) {
    const sum = reg.selectedCourses.reduce((acc, c) => acc + Number(c.fee || 0), 0);
    if (sum > 0) totalFee = sum;
  }

  const { rows: paidRows } = await query(
    `SELECT COALESCE(SUM(amount), 0)::float AS "totalPaid"
     FROM payments
     WHERE registration_id::text = $1
       AND UPPER(status) IN ('COMPLETED', 'APPROVED')`,
    [String(registrationId)]
  );
  const totalPaid = Number(paidRows[0]?.totalPaid || 0);

  let nextStatus = 'UNPAID';
  if (totalPaid > 0 && (totalFee <= 0 || totalPaid >= totalFee)) {
    nextStatus = 'PAID';
  } else if (totalPaid > 0) {
    nextStatus = 'PARTIAL';
  }

  await query(
    'UPDATE registrations SET payment_status = $1, updated_at = NOW() WHERE id::text = $2',
    [nextStatus, String(registrationId)]
  );

  if (nextStatus === 'PAID') {
    try {
      await ensurePendingCertificateForRegistration(registrationId);
    } catch {
      // Non-blocking
    }
  }

  return { totalFee, totalPaid, balance: Math.max(0, totalFee - totalPaid), paymentStatus: nextStatus };
}

export const getPayments = async (req, res, next) => {
  try {
    await ensurePaymentColumns();
    const { rows } = await query(
      `SELECT p.id, p.registration_id AS "registrationId", p.amount, p.method,
              p.reference_no AS "referenceNo", p.status, p.paid_at AS "paidAt",
              p.recorded_by AS "recordedBy", p.notes,
              p.receipt_url AS "receiptUrl", p.rejection_reason AS "rejectionReason",
              json_build_object(
                'id', r.id,
                'registrationNo', r.registration_no,
                'fullName', r.full_name,
                'paymentStatus', r.payment_status,
                'course', json_build_object('id', c.id, 'title', c.title, 'fee', c.fee)
              ) AS registration
       FROM payments p
       JOIN registrations r ON p.registration_id = r.id
       LEFT JOIN courses c ON r.course_id = c.id
       ORDER BY
         CASE WHEN UPPER(p.status) = 'PENDING' THEN 0 ELSE 1 END,
         p.paid_at DESC`
    );
    return sendSuccess(res, rows);
  } catch (err) {
    next(err);
  }
};

export const recordPayment = async (req, res, next) => {
  try {
    await ensurePaymentColumns();
    const { registrationId, amount, method, referenceNo, notes, paymentStatus } = req.body;
    const regCheck = await query('SELECT id FROM registrations WHERE id::text = $1', [registrationId]);
    if (!regCheck.rows[0]) return sendError(res, 'Registration not found', 404);

    if (!amount || Number(amount) <= 0) {
      return sendError(res, 'Payment amount must be greater than 0', 400);
    }

    const { rows } = await query(
      `INSERT INTO payments (registration_id, amount, method, reference_no, notes, status, recorded_by)
       VALUES ($1,$2,$3,$4,$5,'APPROVED',$6)
       RETURNING id, registration_id AS "registrationId", amount, method, reference_no AS "referenceNo",
                 status, paid_at AS "paidAt", recorded_by AS "recordedBy", notes, receipt_url AS "receiptUrl"`,
      [registrationId, Number(amount), method || 'Cash', referenceNo || null, notes || null, req.user?.fullName || 'Staff']
    );

    const summary = await recalculateRegistrationPaymentStatus(registrationId);

    // If admin explicitly passed a status override (and didn't rely on auto), keep auto unless explicitly forced
    if (paymentStatus && ['UNPAID', 'PARTIAL', 'PAID'].includes(paymentStatus) && summary?.paymentStatus !== paymentStatus) {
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

    return sendSuccess(res, { ...rows[0], summary }, 'Payment recorded', 201);
  } catch (err) {
    next(err);
  }
};

export const submitStudentPayment = async (req, res, next) => {
  try {
    await ensurePaymentColumns();
    const { registrationId, amount, method, referenceNo, notes } = req.body;
    if (!registrationId || !amount || Number(amount) <= 0) {
      return sendError(res, 'Registration and valid payment amount are required', 400);
    }
    if (!req.file) {
      return sendError(res, 'Receipt screenshot is required', 400);
    }

    const { rows: regRows } = await query(
      `SELECT id FROM registrations
       WHERE id::text = $1 AND (user_id = $2 OR LOWER(email) = LOWER($3))
       LIMIT 1`,
      [registrationId, req.user.id, req.user.email]
    );
    if (!regRows[0]) {
      return sendError(res, 'Registration not found for your account', 404);
    }

    const receiptUrl = req.file ? `/uploads/receipts/${req.file.filename}` : null;

    const { rows } = await query(
      `INSERT INTO payments (registration_id, amount, method, reference_no, notes, receipt_url, status, recorded_by)
       VALUES ($1,$2,$3,$4,$5,$6,'PENDING','Student Portal')
       RETURNING id, registration_id AS "registrationId", amount, method, reference_no AS "referenceNo",
                 status, paid_at AS "paidAt", notes, receipt_url AS "receiptUrl"`,
      [
        registrationId,
        Number(amount),
        method || 'Bank Transfer',
        referenceNo || null,
        notes || null,
        receiptUrl,
      ]
    );

    return sendSuccess(res, rows[0], 'Payment submitted for admin approval', 201);
  } catch (err) {
    next(err);
  }
};

export const reviewPayment = async (req, res, next) => {
  try {
    await ensurePaymentColumns();
    const { status, rejectionReason } = req.body;
    const nextStatus = String(status || '').toUpperCase();
    if (!['APPROVED', 'REJECTED'].includes(nextStatus)) {
      return sendError(res, 'Status must be APPROVED or REJECTED', 400);
    }

    const { rows } = await query(
      `UPDATE payments
       SET status = $1,
           rejection_reason = $2,
           recorded_by = COALESCE($3, recorded_by)
       WHERE id::text = $4
       RETURNING id, registration_id AS "registrationId", amount, method, reference_no AS "referenceNo",
                 status, paid_at AS "paidAt", recorded_by AS "recordedBy", notes,
                 receipt_url AS "receiptUrl", rejection_reason AS "rejectionReason"`,
      [
        nextStatus,
        nextStatus === 'REJECTED' ? rejectionReason || 'Rejected by admin' : null,
        req.user?.fullName || null,
        req.params.id,
      ]
    );
    if (!rows[0]) return sendError(res, 'Payment not found', 404);

    const summary = await recalculateRegistrationPaymentStatus(rows[0].registrationId);
    return sendSuccess(res, { ...rows[0], summary }, `Payment ${nextStatus.toLowerCase()}`);
  } catch (err) {
    next(err);
  }
};

export const deletePayment = async (req, res, next) => {
  try {
    const { rows } = await query(
      'DELETE FROM payments WHERE id::text = $1 RETURNING registration_id AS "registrationId"',
      [req.params.id]
    );
    if (rows[0]?.registrationId) {
      await recalculateRegistrationPaymentStatus(rows[0].registrationId);
    }
    return sendSuccess(res, null, 'Payment deleted');
  } catch (err) {
    next(err);
  }
};
