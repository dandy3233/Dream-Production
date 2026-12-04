import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

const DEFAULT_STATS = [
  { label: 'Students Trained', target: 850, suffix: '+', icon: 'graduation', orderIndex: 1 },
  { label: 'Projects Delivered', target: 240, suffix: '+', icon: 'film', orderIndex: 2 },
  { label: 'Years of Excellence', target: 10, suffix: '+', icon: 'sparkles', orderIndex: 3 },
  { label: 'Industry Awards', target: 18, suffix: '', icon: 'award', orderIndex: 4 },
];

let tableReady = false;
async function ensureStatsTable() {
  if (tableReady) return;
  await query(`
    CREATE TABLE IF NOT EXISTS stats (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      label TEXT NOT NULL,
      target INTEGER NOT NULL DEFAULT 0,
      suffix TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL DEFAULT 'users',
      order_index INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  const { rows } = await query('SELECT COUNT(*)::int AS cnt FROM stats');
  if (rows[0].cnt === 0) {
    for (const s of DEFAULT_STATS) {
      await query(
        'INSERT INTO stats (label, target, suffix, icon, order_index) VALUES ($1,$2,$3,$4,$5)',
        [s.label, s.target, s.suffix, s.icon, s.orderIndex]
      );
    }
  }
  tableReady = true;
}

export const getStats = async (req, res, next) => {
  try {
    await ensureStatsTable();
    const { rows } = await query(
      `SELECT id, label, target, suffix, icon, order_index AS "orderIndex"
       FROM stats WHERE is_active = TRUE ORDER BY order_index ASC, created_at ASC`
    );
    return sendSuccess(res, rows);
  } catch (err) {
    next(err);
  }
};

export const createStat = async (req, res, next) => {
  try {
    await ensureStatsTable();
    const { label, target, suffix, icon, orderIndex } = req.body;
    if (!label || target === undefined || target === '') {
      return sendError(res, 'Label and target number are required', 400);
    }
    const { rows } = await query(
      `INSERT INTO stats (label, target, suffix, icon, order_index)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id, label, target, suffix, icon, order_index AS "orderIndex"`,
      [label.trim(), Number(target), suffix ?? '', icon || 'users', Number(orderIndex || 0)]
    );
    return sendSuccess(res, rows[0], 'Stat added', 201);
  } catch (err) {
    next(err);
  }
};

export const updateStat = async (req, res, next) => {
  try {
    await ensureStatsTable();
    const { label, target, suffix, icon, orderIndex } = req.body;
    const { rows } = await query(
      `UPDATE stats
       SET label = COALESCE($1, label),
           target = COALESCE($2, target),
           suffix = COALESCE($3, suffix),
           icon = COALESCE($4, icon),
           order_index = COALESCE($5, order_index)
       WHERE id::text = $6
       RETURNING id, label, target, suffix, icon, order_index AS "orderIndex"`,
      [
        label ? label.trim() : null,
        target !== undefined && target !== '' ? Number(target) : null,
        suffix !== undefined ? suffix : null,
        icon || null,
        orderIndex !== undefined && orderIndex !== '' ? Number(orderIndex) : null,
        req.params.id,
      ]
    );
    if (!rows[0]) return sendError(res, 'Stat not found', 404);
    return sendSuccess(res, rows[0], 'Stat updated');
  } catch (err) {
    next(err);
  }
};

export const deleteStat = async (req, res, next) => {
  try {
    await ensureStatsTable();
    const { rowCount } = await query('DELETE FROM stats WHERE id::text = $1', [req.params.id]);
    if (!rowCount) return sendError(res, 'Stat not found', 404);
    return sendSuccess(res, null, 'Stat deleted');
  } catch (err) {
    next(err);
  }
};
