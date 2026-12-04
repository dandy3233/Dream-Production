import crypto from 'crypto';
import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { generateRegistrationNo } from '../services/registrationNo.service.js';
import { buildRegistrationPdfBuffer } from '../services/pdf.service.js';
import { hashPassword } from '../utils/hashPassword.js';
import { sendEmail, sendStudentPortalCredentialsEmail } from '../services/email.service.js';
import { getDefaultAvatar } from '../utils/defaultAvatar.js';
import { ensurePendingCertificateForRegistration } from '../services/certificate.service.js';

let regColumnsReady = false;
async function ensureReceiptColumns() {
  if (regColumnsReady) return;
  await query(`ALTER TABLE registrations ADD COLUMN IF NOT EXISTS receipt_url TEXT`);
  await query(`ALTER TABLE registrations ADD COLUMN IF NOT EXISTS payment_account_id TEXT`);
  await query(`ALTER TABLE registrations ADD COLUMN IF NOT EXISTS selected_courses JSONB`);
  regColumnsReady = true;
}

const REG_SELECT = `
  r.id,
  r.registration_no AS "registrationNo",
  r.user_id AS "userId",
  r.course_id AS "courseId",
  r.selected_courses AS "selectedCourses",
  r.shift,
  r.full_name AS "fullName",
  r.gender,
  r.dob,
  r.phone,
  r.email,
  r.address,
  r.city,
  r.education_level AS "educationLevel",
  r.id_number AS "idNumber",
  r.photo_url AS "photoUrl",
  r.receipt_url AS "receiptUrl",
  r.payment_account_id AS "paymentAccountId",
  r.prior_experience AS "priorExperience",
  r.equipment_owned AS "equipmentOwned",
  r.goals,
  r.emergency_name AS "emergencyName",
  r.emergency_relation AS "emergencyRelation",
  r.emergency_phone AS "emergencyPhone",
  r.emergency_alt_phone AS "emergencyAltPhone",
  r.declaration_accepted AS "declarationAccepted",
  r.signature_url AS "signatureUrl",
  r.signed_at AS "signedAt",
  r.staff_name AS "staffName",
  r.staff_signature_url AS "staffSignatureUrl",
  r.office_remarks AS "officeRemarks",
  r.stamp_applied AS "stampApplied",
  r.payment_status AS "paymentStatus",
  r.approval_status AS "approvalStatus",
  r.reviewed_by_id AS "reviewedById",
  r.reviewed_at AS "reviewedAt",
  r.created_at AS "createdAt",
  r.updated_at AS "updatedAt",
  json_build_object('id', c.id, 'title', c.title, 'category', c.category, 'fee', c.fee) AS course
`;

export const checkEmailAvailability = async (req, res, next) => {
  try {
    const email = String(req.query.email || '').trim().toLowerCase();
    if (!email) return sendSuccess(res, { exists: false });

    const [dupReg, dupUser] = await Promise.all([
      query('SELECT id FROM registrations WHERE LOWER(email) = $1 LIMIT 1', [email]),
      query('SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1', [email]),
    ]);
    const exists = Boolean(dupReg.rows[0] || dupUser.rows[0]);
    return sendSuccess(res, {
      exists,
      message: exists
        ? 'This email is already registered. Only one account is allowed per email.'
        : '',
    });
  } catch (err) {
    next(err);
  }
};

export const createRegistration = async (req, res, next) => {
  try {
    await ensureReceiptColumns();
    const registrationNo = await generateRegistrationNo();
    const {
      courseId,
      shift,
      fullName,
      gender,
      dob,
      age,
      phone,
      email,
      address,
      woreda,
      kebele,
      houseNo,
      city,
      educationLevel,
      educationOther,
      idNumber,
      priorExperience,
      equipmentOwned,
      goals,
      emergencyName,
      emergencyRelation,
      emergencyPhone,
      emergencyAltPhone,
      emergencyPhone2,
      declarationAccepted,
      signatureUrl,
    } = req.body;

    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!normalizedEmail) {
      return sendError(res, 'Email address is required', 400);
    }

    const [dupReg, dupUser] = await Promise.all([
      query('SELECT id FROM registrations WHERE LOWER(email) = $1 LIMIT 1', [normalizedEmail]),
      query('SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1', [normalizedEmail]),
    ]);
    if (dupReg.rows[0] || dupUser.rows[0]) {
      return sendError(
        res,
        'This email is already registered. Only one account is allowed per email.',
        409
      );
    }

    // Resolve courseId whether UUID, slug, category, or shorthand ('cinema', 'photo', 'both')
    const courseLookupMap = {
      cinema: 'CINEMATOGRAPHY',
      photo: 'PHOTOGRAPHY',
      both: 'CINEMATOGRAPHY',
    };
    const lookupKey = courseLookupMap[String(courseId).toLowerCase()] || courseId;

    const courseRes = await query(
      `SELECT id FROM courses
       WHERE id::text = $1 OR slug = $1 OR category = $1
       ORDER BY created_at ASC LIMIT 1`,
      [lookupKey]
    );
    let resolvedCourseId = courseRes.rows[0]?.id;
    if (!resolvedCourseId) {
      const fallbackCourse = await query(`SELECT id FROM courses ORDER BY created_at ASC LIMIT 1`);
      resolvedCourseId = fallbackCourse.rows[0]?.id;
    }
    if (!resolvedCourseId) {
      return sendError(res, 'No active courses found. Please seed the database first.', 400);
    }

    const fullAddress =
      address?.trim() ||
      [woreda && `Woreda ${woreda}`, kebele && `Kebele ${kebele}`, houseNo && `House ${houseNo}`]
        .filter(Boolean)
        .join(', ') ||
      'Addis Ababa';
    const resolvedDob = dob?.trim() || (age ? `Age ${age}` : 'Not specified');
    const resolvedEducation =
      educationLevel === 'Other' && educationOther ? `Other: ${educationOther}` : educationLevel;
    const photoFile = req.files?.photo?.[0] || req.file;
    const receiptFile = req.files?.receipt?.[0];
    if (!receiptFile) {
      return sendError(res, 'Payment receipt (Image or PDF) is required', 400);
    }
    const photoUrl = photoFile ? `/uploads/signatures/${photoFile.filename}` : getDefaultAvatar(gender);
    const receiptUrl = `/uploads/receipts/${receiptFile.filename}`;
    const paymentAccountId = req.body.paymentAccountId || null;

    let rawCourseIds = [];
    if (req.body.courseIds) {
      try {
        const parsed = JSON.parse(req.body.courseIds);
        if (Array.isArray(parsed)) rawCourseIds = parsed;
      } catch {
        rawCourseIds = String(req.body.courseIds).split(',').map((s) => s.trim()).filter(Boolean);
      }
    }
    if (!rawCourseIds.length && courseId) rawCourseIds = [courseId];

    let selectedCourses = [];
    if (rawCourseIds.length) {
      const mappedKeys = rawCourseIds.map((id) => courseLookupMap[String(id).toLowerCase()] || id);
      const multiRes = await query(
        `SELECT id, title, category, fee FROM courses
         WHERE id::text = ANY($1::text[]) OR slug = ANY($1::text[]) OR category = ANY($1::text[])`,
        [mappedKeys]
      );
      selectedCourses = multiRes.rows;
    }

    const { rows } = await query(
      `INSERT INTO registrations (
         registration_no, user_id, course_id, selected_courses, shift, full_name, gender, dob,
         phone, email, address, city, education_level, id_number, photo_url,
         receipt_url, payment_account_id,
         prior_experience, equipment_owned, goals, emergency_name, emergency_relation,
         emergency_phone, emergency_alt_phone, declaration_accepted, signature_url, signed_at
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,NOW())
       RETURNING id`,
      [
        registrationNo,
        req.user?.id || null,
        resolvedCourseId,
        selectedCourses.length ? JSON.stringify(selectedCourses) : null,
        shift,
        fullName,
        gender,
        resolvedDob,
        phone,
        normalizedEmail,
        fullAddress,
        city || 'Addis Ababa',
        resolvedEducation || null,
        idNumber || null,
        photoUrl,
        receiptUrl,
        paymentAccountId,
        priorExperience || null,
        equipmentOwned || null,
        goals || null,
        emergencyName,
        emergencyRelation,
        emergencyPhone,
        emergencyAltPhone || emergencyPhone2 || null,
        declarationAccepted === true || declarationAccepted === 'true',
        signatureUrl || null,
      ]
    );

    const created = await query(
      `SELECT ${REG_SELECT} FROM registrations r LEFT JOIN courses c ON r.course_id = c.id WHERE r.id = $1`,
      [rows[0].id]
    );

    return sendSuccess(res, created.rows[0], 'Registration submitted successfully', 201);
  } catch (err) {
    next(err);
  }
};

export const getRegistrations = async (req, res, next) => {
  try {
    await ensureReceiptColumns();
    const { status, paymentStatus, courseId, shift, search } = req.query;
    const conditions = [];
    const params = [];

    if (status) {
      params.push(status);
      conditions.push(`r.approval_status = $${params.length}`);
    }
    if (paymentStatus) {
      params.push(paymentStatus);
      conditions.push(`r.payment_status = $${params.length}`);
    }
    if (courseId) {
      params.push(courseId);
      conditions.push(`r.course_id = $${params.length}`);
    }
    if (shift) {
      params.push(shift);
      conditions.push(`r.shift = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(
        `(r.full_name ILIKE $${params.length} OR r.registration_no ILIKE $${params.length} OR r.email ILIKE $${params.length})`
      );
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await query(
      `SELECT ${REG_SELECT}
       FROM registrations r
       LEFT JOIN courses c ON r.course_id = c.id
       ${whereClause}
       ORDER BY r.created_at DESC`,
      params
    );

    return sendSuccess(
      res,
      rows.map((r) => ({ ...r, photoUrl: r.photoUrl || getDefaultAvatar(r.gender) }))
    );
  } catch (err) {
    next(err);
  }
};

export const getRegistrationById = async (req, res, next) => {
  try {
    await ensureReceiptColumns();
    const { rows } = await query(
      `SELECT ${REG_SELECT}
       FROM registrations r
       LEFT JOIN courses c ON r.course_id = c.id
       WHERE r.id::text = $1 OR r.registration_no = $1`,
      [req.params.id]
    );
    const item = rows[0];
    if (!item) return sendError(res, 'Registration not found', 404);

    const [paymentsRes, certsRes] = await Promise.all([
      query(
        `SELECT id, amount, method, reference_no AS "referenceNo", status, paid_at AS "paidAt", recorded_by AS "recordedBy", notes
         FROM payments WHERE registration_id = $1 ORDER BY paid_at DESC`,
        [item.id]
      ),
      query(
        `SELECT id, certificate_no AS "certificateNo", student_name AS "studentName", course_title AS "courseTitle", issue_date AS "issueDate", grade, status
         FROM certificates WHERE registration_id = $1`,
        [item.id]
      ),
    ]);

    item.payments = paymentsRes.rows;
    item.certificates = certsRes.rows;
    item.photoUrl = item.photoUrl || getDefaultAvatar(item.gender);

    return sendSuccess(res, item);
  } catch (err) {
    next(err);
  }
};

export const updateOfficeUse = async (req, res, next) => {
  try {
    await ensureReceiptColumns();
    const {
      staffName,
      staffSignatureUrl,
      officeRemarks,
      stampApplied,
      paymentStatus,
      approvalStatus,
      resetStudentPassword,
      studentPassword,
    } = req.body;

    const { rows } = await query(
      `UPDATE registrations
       SET staff_name = COALESCE($1, staff_name),
           staff_signature_url = COALESCE($2, staff_signature_url),
           office_remarks = COALESCE($3, office_remarks),
           stamp_applied = COALESCE($4, stamp_applied),
           payment_status = COALESCE($5, payment_status),
           approval_status = COALESCE($6, approval_status),
           reviewed_by_id = $7,
           reviewed_at = NOW(),
           updated_at = NOW()
       WHERE id::text = $8
       RETURNING id`,
      [
        staffName ?? null,
        staffSignatureUrl ?? null,
        officeRemarks ?? null,
        stampApplied !== undefined ? Boolean(stampApplied) : null,
        paymentStatus || null,
        approvalStatus || null,
        req.user?.id || null,
        req.params.id,
      ]
    );

    if (!rows[0]) return sendError(res, 'Registration not found', 404);

    const updatedRes = await query(
      `SELECT ${REG_SELECT} FROM registrations r LEFT JOIN courses c ON r.course_id = c.id WHERE r.id = $1`,
      [rows[0].id]
    );
    let registration = updatedRes.rows[0];
    let studentCredentials = null;

    // Auto-create or reset STUDENT portal account when approved or explicitly requested
    if (registration.approvalStatus === 'APPROVED' || resetStudentPassword) {
      const loginEmail =
        (registration.email && registration.email.trim().toLowerCase()) ||
        `${registration.registrationNo.toLowerCase()}@student.dreamproduction.com`;

      let existingUser = null;
      if (registration.userId) {
        const uRes = await query('SELECT id, email, role FROM users WHERE id = $1', [registration.userId]);
        existingUser = uRes.rows[0] || null;
      }
      if (!existingUser) {
        const uRes = await query('SELECT id, email, role FROM users WHERE LOWER(email) = LOWER($1)', [loginEmail]);
        existingUser = uRes.rows[0] || null;
      }

      if (!existingUser) {
        const plainPassword =
          (studentPassword && String(studentPassword).trim()) ||
          `DP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
        const passwordHash = await hashPassword(plainPassword);
        const createdUser = await query(
          `INSERT INTO users (full_name, email, phone, password_hash, role)
           VALUES ($1, $2, $3, $4, 'STUDENT')
           RETURNING id, email`,
          [registration.fullName, loginEmail, registration.phone || null, passwordHash]
        );
        const newUser = createdUser.rows[0];
        await query('UPDATE registrations SET user_id = $1, email = COALESCE(NULLIF(email, \'\'), $2) WHERE id = $3', [
          newUser.id,
          loginEmail,
          registration.id,
        ]);
        registration = { ...registration, userId: newUser.id, email: registration.email || loginEmail };
        const emailResult = await sendStudentPortalCredentialsEmail({
          to: newUser.email,
          fullName: registration.fullName,
          registrationNo: registration.registrationNo,
          password: plainPassword,
          isReset: false,
        });
        studentCredentials = {
          email: newUser.email,
          password: plainPassword,
          isNew: true,
          emailSent: Boolean(emailResult.sent),
          emailError: emailResult.error || null,
        };
      } else {
        if (!registration.userId) {
          await query('UPDATE registrations SET user_id = $1 WHERE id = $2', [existingUser.id, registration.id]);
          registration = { ...registration, userId: existingUser.id };
        }
        if (resetStudentPassword) {
          const plainPassword =
            (studentPassword && String(studentPassword).trim()) ||
            `DP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
          const passwordHash = await hashPassword(plainPassword);
          await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [
            passwordHash,
            existingUser.id,
          ]);
          const emailResult = await sendStudentPortalCredentialsEmail({
            to: existingUser.email,
            fullName: registration.fullName,
            registrationNo: registration.registrationNo,
            password: plainPassword,
            isReset: true,
          });
          studentCredentials = {
            email: existingUser.email,
            password: plainPassword,
            isReset: true,
            emailSent: Boolean(emailResult.sent),
            emailError: emailResult.error || null,
          };
        }
      }
    }

    // Generate PENDING certificate only once payment is completed (PAID)
    if (registration.paymentStatus === 'PAID') {
      try {
        await ensurePendingCertificateForRegistration(registration.id);
      } catch {
        // Non-blocking
      }
    }

    return sendSuccess(res, { ...registration, studentCredentials }, 'Office use section updated');
  } catch (err) {
    next(err);
  }
};

export const downloadRegistrationPdf = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT ${REG_SELECT}
       FROM registrations r
       LEFT JOIN courses c ON r.course_id = c.id
       WHERE r.id::text = $1 OR r.registration_no = $1`,
      [req.params.id]
    );
    const item = rows[0];
    if (!item) return sendError(res, 'Registration not found', 404);

    const pdf = await buildRegistrationPdfBuffer(item);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${item.registrationNo}.pdf"`);
    return res.send(pdf);
  } catch (err) {
    next(err);
  }
};

export const deleteRegistration = async (req, res, next) => {
  try {
    await query('DELETE FROM registrations WHERE id::text = $1', [req.params.id]);
    return sendSuccess(res, null, 'Registration deleted');
  } catch (err) {
    next(err);
  }
};
