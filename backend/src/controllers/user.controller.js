import { query } from '../config/db.js';
import { hashPassword } from '../utils/hashPassword.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { getDefaultAvatar } from '../utils/defaultAvatar.js';
import { sendStudentPortalCredentialsEmail } from '../services/email.service.js';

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
      rows.map((u) => ({ ...u, photoUrl: u.photoUrl || getDefaultAvatar() }))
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
    return sendSuccess(res, rows[0], 'Staff user created', 201);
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
    return sendSuccess(res, rows[0]);
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { fullName, phone, role } = req.body;
    const { rows } = await query(
      `UPDATE users
       SET full_name = COALESCE($1, full_name),
           phone = COALESCE($2, phone),
           role = COALESCE($3, role),
           updated_at = NOW()
       WHERE id::text = $4
       RETURNING id, full_name AS "fullName", email, phone, role, is_active AS "isActive"`,
      [fullName ?? null, phone ?? null, role ?? null, req.params.id]
    );
    if (!rows[0]) return sendError(res, 'User not found', 404);
    return sendSuccess(res, rows[0], 'User updated');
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
