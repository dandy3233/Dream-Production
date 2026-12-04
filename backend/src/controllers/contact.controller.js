import { query } from '../config/db.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const submitContactMessage = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    const { rows } = await query(
      `INSERT INTO contact_messages (name, email, phone, subject, message)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id, name, email, phone, subject, message, is_read AS "isRead", created_at AS "createdAt"`,
      [name, email, phone || null, subject, message]
    );
    return sendSuccess(res, rows[0], 'Message sent successfully', 201);
  } catch (err) {
    next(err);
  }
};

export const getContactMessages = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, name, email, phone, subject, message, is_read AS "isRead", created_at AS "createdAt"
       FROM contact_messages ORDER BY created_at DESC`
    );
    return sendSuccess(res, rows);
  } catch (err) {
    next(err);
  }
};

export const markMessageRead = async (req, res, next) => {
  try {
    const { rows } = await query(
      `UPDATE contact_messages SET is_read = TRUE WHERE id::text = $1
       RETURNING id, name, email, phone, subject, message, is_read AS "isRead", created_at AS "createdAt"`,
      [req.params.id]
    );
    return sendSuccess(res, rows[0]);
  } catch (err) {
    next(err);
  }
};

export const deleteContactMessage = async (req, res, next) => {
  try {
    await query('DELETE FROM contact_messages WHERE id::text = $1', [req.params.id]);
    return sendSuccess(res, null, 'Message deleted');
  } catch (err) {
    next(err);
  }
};
