import crypto from 'crypto';
import { query } from '../config/db.js';
import { hashPassword } from '../utils/hashPassword.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { getDefaultAvatar } from '../utils/defaultAvatar.js';
import { sendEmail, sendStudentPortalCredentialsEmail } from '../services/email.service.js';

export const getUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const { rows } = await query(
      role
        ? `SELECT id, full_name AS "fullName", email, phone, role, is_active AS "isActive", created_at AS "createdAt"
           FROM users WHERE role = $1 ORDER BY created_at DESC`
        : `SELECT id, full_name AS "fullName", email, phone, role, is_active AS "isActive", created_at AS "createdAt"
           FROM users ORDER BY created_at DESC`,
      role ? [role] : []
    );
    return sendSuccess(
      res,
      rows.map((u) => ({
        ...u,
        status: u.isActive ? 'ACTIVE' : 'SUSPENDED',
        photoUrl: u.photoUrl || getDefaultAvatar(),
      }))
    );
  } catch (err) {
    next(err);
  }
};

export const createStaffUser = async (req, res, next) => {
  try {
    const { fullName, email, phone, password, role } = req.body;
    const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) return sendError(res, 'Email already exists', 409);

    const rawPassword = password || 'Staff@1234';
    const passwordHash = await hashPassword(rawPassword);
    const { rows } = await query(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id, full_name AS "fullName", email, phone, role, is_active AS "isActive"`,
      [fullName, email, phone || null, passwordHash, role || 'STAFF']
    );
    if ((role || 'STAFF') === 'STUDENT') {
      await sendStudentPortalCredentialsEmail({
        to: rows[0].email,
        fullName: rows[0].fullName,
        password: rawPassword,
      });
    }
    return sendSuccess(
      res,
      { ...rows[0], status: rows[0].isActive ? 'ACTIVE' : 'SUSPENDED' },
      'Staff user created',
      201
    );
  } catch (err) {
    next(err);
  }
};

export const toggleUserStatus = async (req, res, next) => {
  try {
    const { rows } = await query(
      `UPDATE users SET is_active = NOT is_active, updated_at = NOW()
       WHERE id::text = $1
       RETURNING id, full_name AS "fullName", email, role, is_active AS "isActive"`,
      [req.params.id]
    );
    if (!rows[0]) return sendError(res, 'User not found', 404);
    return sendSuccess(res, {
      ...rows[0],
      status: rows[0].isActive ? 'ACTIVE' : 'SUSPENDED',
    });
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { fullName, phone, role, isActive, status, password } = req.body;
    let resolvedActive = null;
    if (status !== undefined) {
      resolvedActive = String(status).toUpperCase() !== 'SUSPENDED';
    } else if (isActive !== undefined) {
      resolvedActive = isActive === true || isActive === 'true';
    }

    const passwordHash =
      password && String(password).trim()
        ? await hashPassword(String(password).trim())
        : null;

    const { rows } = await query(
      `UPDATE users
       SET full_name = COALESCE($1, full_name),
           phone = COALESCE($2, phone),
           role = COALESCE($3, role),
           is_active = COALESCE($4, is_active),
           password_hash = COALESCE($5, password_hash),
           updated_at = NOW()
       WHERE id::text = $6
       RETURNING id, full_name AS "fullName", email, phone, role, is_active AS "isActive"`,
      [fullName ?? null, phone ?? null, role ?? null, resolvedActive, passwordHash, req.params.id]
    );
    if (!rows[0]) return sendError(res, 'User not found', 404);
    return sendSuccess(
      res,
      { ...rows[0], status: rows[0].isActive ? 'ACTIVE' : 'SUSPENDED' },
      'User updated'
    );
  } catch (err) {
    next(err);
  }
};

export const resetUserPassword = async (req, res, next) => {
  try {
    const { password, notifyEmail = true } = req.body;
    const plainPassword =
      (password && String(password).trim()) ||
      `DP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const passwordHash = await hashPassword(plainPassword);
    const { rows } = await query(
      `UPDATE users
       SET password_hash = $1, updated_at = NOW()
       WHERE id::text = $2
       RETURNING id, full_name AS "fullName", email, role`,
      [passwordHash, req.params.id]
    );

    if (!rows[0]) return sendError(res, 'User not found', 404);
    const user = rows[0];

    let emailSent = false;
    let emailError = null;
    if (notifyEmail && user.email) {
      try {
        const info = await sendEmail({
          to: user.email,
          subject: 'Your Dream Production Account Password Reset',
          text: `Hello ${user.fullName},\n\nYour password has been reset by an administrator.\nEmail: ${user.email}\nNew Password: ${plainPassword}\n\n— Dream Production`,
          html: `<p>Hello <strong>${user.fullName}</strong>,</p><p>Your Dream Production password has been reset by an administrator.</p><p><strong>Email:</strong> ${user.email}<br/><strong>New Password:</strong> <code>${plainPassword}</code></p><p>Please sign in and keep your credentials safe.</p>`,
        });
        emailSent = !info?.mocked;
      } catch (err) {
        emailError = err.message;
      }
    }

    return sendSuccess(
      res,
      {
        id: user.id,
        email: user.email,
        password: plainPassword,
        emailSent,
        emailError,
      },
      'Password reset successfully'
    );
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    await query('DELETE FROM users WHERE id::text = $1', [req.params.id]);
    return sendSuccess(res, null, 'User deleted');
  } catch (err) {
    next(err);
  }
};
