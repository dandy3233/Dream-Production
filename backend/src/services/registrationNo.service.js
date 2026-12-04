import { query } from '../config/db.js';

export const generateRegistrationNo = async () => {
  const year = new Date().getFullYear();
  const prefix = `DP-${year}-`;
  const { rows } = await query(
    `SELECT COUNT(*)::int AS total FROM registrations WHERE registration_no LIKE $1`,
    [`${prefix}%`]
  );
  const nextNumber = String((rows[0]?.total || 0) + 1).padStart(4, '0');
  return `${prefix}${nextNumber}`;
};
