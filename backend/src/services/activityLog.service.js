import { query } from '../config/db.js';
import { logger } from '../utils/logger.js';

let tableReadyPromise = null;

export function ensureActivityLogsTable() {
  if (!tableReadyPromise) {
    tableReadyPromise = query(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        user_name TEXT NOT NULL,
        user_email TEXT,
        user_role TEXT,
        action TEXT NOT NULL,
        module TEXT NOT NULL,
        method TEXT NOT NULL,
        path TEXT NOT NULL,
        description TEXT,
        status_code INTEGER NOT NULL DEFAULT 200,
        ip_address TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `).catch((err) => {
      tableReadyPromise = null;
      throw err;
    });
  }
  return tableReadyPromise;
}

export async function recordActivity({
  userId = null,
  userName = 'System',
  userEmail = null,
  userRole = null,
  action,
  module,
  method,
  path,
  description = '',
  statusCode = 200,
  ipAddress = null,
}) {
  try {
    await ensureActivityLogsTable();
    await query(
      `INSERT INTO activity_logs (
         user_id, user_name, user_email, user_role,
         action, module, method, path, description, status_code, ip_address
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        userId,
        userName,
        userEmail,
        userRole,
        action,
        module,
        method,
        path,
        description,
        statusCode,
        ipAddress,
      ]
    );
  } catch (err) {
    logger.error(`Activity log error: ${err.message}`);
  }
}

export async function fetchActivityLogs({ module, action, limit = 200 }) {
  await ensureActivityLogsTable();
  const conditions = [];
  const params = [];

  if (module && module !== 'ALL') {
    params.push(module);
    conditions.push(`module = $${params.length}`);
  }
  if (action && action !== 'ALL') {
    params.push(action);
    conditions.push(`action = $${params.length}`);
  }

  const safeLimit = Math.min(Math.max(Number(limit) || 200, 1), 500);
  params.push(safeLimit);

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await query(
    `SELECT id,
            user_id AS "userId",
            user_name AS "userName",
            user_email AS "userEmail",
            user_role AS "userRole",
            action,
            module,
            method,
            path,
            description,
            status_code AS "statusCode",
            ip_address AS "ipAddress",
            created_at AS "createdAt"
     FROM activity_logs
     ${where}
     ORDER BY created_at DESC
     LIMIT $${params.length}`,
    params
  );
  return rows;
}
