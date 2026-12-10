import crypto from 'crypto';
import { query } from '../config/db.js';
import { generateToken } from '../utils/generateToken.js';
import { hashPassword, comparePassword } from '../utils/hashPassword.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { sendEmail } from '../services/email.service.js';
import { recordActivity } from '../services/activityLog.service.js';
import { env } from '../config/env.js';

export const register = async (req, res, next) => {
  try {
    const { fullName, email, phone, password } = req.body;
    const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) return sendError(res, 'Email already registered', 409);

    const passwordHash = await hashPassword(password);
    const { rows } = await query(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'STUDENT')
       RETURNING id, full_name AS "fullName", email, phone, role`,
      [fullName, email, phone || null, passwordHash]
    );

    const user = rows[0];
    const token = generateToken({ id: user.id, role: user.role });
    if (['ADMIN', 'STAFF'].includes(user.role)) {
      recordActivity({
        userId: user.id,
        userName: user.fullName || user.email,
        userEmail: user.email,
        userRole: user.role,
        action: 'LOGIN',
        module: 'Auth',
        method: 'POST',
        path: '/api/auth/login',
        description: `${user.role} signed in`,
        statusCode: 200,
        ipAddress:
          req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
          req.ip ||
          req.socket?.remoteAddress ||
          null,
      });
    }
    return sendSuccess(res, { user, token }, 'Account created successfully', 201);
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { rows } = await query(
      `SELECT id, full_name AS "fullName", email, phone, password_hash AS "passwordHash", role, is_active AS "isActive"
       FROM users WHERE LOWER(email) = LOWER($1)`,
      [email.trim()]
    );
    const user = rows[0];
    if (!user) return sendError(res, 'Invalid email or password', 401);

    const match = await comparePassword(password, user.passwordHash);
    if (!match) return sendError(res, 'Invalid email or password', 401);

    if (!user.isActive) {
      return sendError(
        res,
        'Your account has been suspended. Please contact administration.',
        403
      );
    }

    const token = generateToken({ id: user.id, role: user.role });
    if (['ADMIN', 'STAFF'].includes(user.role)) {
      recordActivity({
        userId: user.id,
        userName: user.fullName || user.email,
        userEmail: user.email,
        userRole: user.role,
        action: 'LOGIN',
        module: 'Auth',
        method: 'POST',
        path: '/api/auth/login',
        description: `${user.role} signed in`,
        statusCode: 200,
        ipAddress:
          req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
          req.ip ||
          req.socket?.remoteAddress ||
          null,
      });
    }
    return sendSuccess(
      res,
      {
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
        token,
      },
      'Login successful'
    );
  } catch (err) {
    next(err);
  }
};

export const me = async (req, res) => {
  return sendSuccess(res, { user: req.user });
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const { rows } = await query('SELECT id, full_name AS "fullName", email FROM users WHERE LOWER(email) = LOWER($1)', [
      String(email || '').trim(),
    ]);
    if (rows[0]) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetTokenExp = new Date(Date.now() + 3600 * 1000);
      await query(
        'UPDATE users SET reset_token = $1, reset_token_exp = $2, updated_at = NOW() WHERE id = $3',
        [resetToken, resetTokenExp, rows[0].id]
      );
      const resetUrl = `${env.frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;
      await sendEmail({
        to: rows[0].email,
        subject: 'Dream Production Password Reset',
        text: `Hello ${rows[0].fullName || 'Student'},\n\nClick the link below to reset your password (expires in 1 hour):\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
        html: `
          <div style="font-family: Arial, sans-serif; background:#f4f6f9; padding:24px; color:#0b213f;">
            <div style="max-width:520px; margin:0 auto; background:#ffffff; border-radius:14px; overflow:hidden; border:1px solid #e2e8f0;">
              <div style="background:#0b213f; padding:20px 26px; border-bottom:4px solid #d4af37;">
                <div style="font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#d4af37; font-weight:bold;">
                  Dream Production Institution
                </div>
                <h1 style="margin:6px 0 0; font-size:18px; color:#ffffff;">Reset Your Password</h1>
              </div>
              <div style="padding:24px 26px; font-size:14px; line-height:1.6; color:#334155;">
                <p style="margin-top:0;">Hello <strong style="color:#0b213f;">${rows[0].fullName || 'Student'}</strong>,</p>
                <p>Click the button below to create a new password. This link expires in <strong>1 hour</strong>.</p>
                <div style="text-align:center; margin:22px 0;">
                  <a href="${resetUrl}" style="display:inline-block; background:#0b213f; color:#ffffff; text-decoration:none; font-weight:bold; padding:12px 24px; border-radius:8px;">
                    Reset Password
                  </a>
                </div>
                <p style="font-size:12px; color:#64748b; word-break:break-all;">
                  Or open this link: <a href="${resetUrl}" style="color:#0077cc;">${resetUrl}</a>
                </p>
                <p style="font-size:12px; color:#94a3b8; margin-bottom:0;">
                  If you did not request a password reset, you can ignore this email.
                </p>
              </div>
            </div>
          </div>
        `,
      });
    }
    return sendSuccess(res, null, 'If an account exists, a reset link has been sent.');
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    const { rows } = await query(
      'SELECT id FROM users WHERE reset_token = $1 AND reset_token_exp > NOW()',
      [token]
    );
    if (!rows[0]) return sendError(res, 'Invalid or expired reset token', 400);

    const passwordHash = await hashPassword(password);
    await query(
      `UPDATE users
       SET password_hash = $1, reset_token = NULL, reset_token_exp = NULL, updated_at = NOW()
       WHERE id = $2`,
      [passwordHash, rows[0].id]
    );
    return sendSuccess(res, null, 'Password updated successfully');
  } catch (err) {
    next(err);
  }
};
