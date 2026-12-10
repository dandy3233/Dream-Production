import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { query } from '../config/db.js';
import { sendError } from '../utils/apiResponse.js';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 'Authentication token required', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, env.jwtSecret);

    const { rows } = await query(
      `SELECT id, full_name AS "fullName", email, phone, role, is_active AS "isActive"
       FROM users WHERE id = $1`,
      [decoded.id]
    );

    const user = rows[0];
    if (!user) {
      return sendError(res, 'User not found', 401);
    }
    if (!user.isActive) {
      return sendError(
        res,
        'Your account has been suspended. Please contact administration.',
        403
      );
    }

    req.user = user;
    next();
  } catch {
    return sendError(res, 'Invalid or expired token', 401);
  }
};
