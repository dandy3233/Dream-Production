import { query } from '../config/db.js';

export const generateRegistrationNo = async () => {
  const year = String(new Date().getFullYear());
  const prefix = `DP-${year}-`;
  const { rows } = await query(
    `SELECT COALESCE(
       MAX(SUBSTRING(registration_no FROM '([0-9]+)$')::int),
       0
     ) AS max_num
     FROM registrations
     WHERE registration_no ~ $1`,
    [`^DP-${year}-[0-9]+$`]
  );
  const nextNumber = String((rows[0]?.max_num || 0) + 1).padStart(4, '0');
  return `${prefix}${nextNumber}`;
};
