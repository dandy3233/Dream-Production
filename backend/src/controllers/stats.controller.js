import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

const DEFAULT_STATS = [
  { label: 'Students Trained', prefix: '', target: 850, suffix: '+', icon: 'graduation', placement: 'COUNTER', orderIndex: 1 },
  { label: 'Projects Delivered', prefix: '', target: 240, suffix: '+', icon: 'film', placement: 'COUNTER', orderIndex: 2 },
  { label: 'Years of Excellence', prefix: '', target: 10, suffix: '+', icon: 'sparkles', placement: 'COUNTER', orderIndex: 3 },
  { label: 'Industry Awards', prefix: '', target: 18, suffix: '', icon: 'award', placement: 'COUNTER', orderIndex: 4 },
];

const DEFAULT_HERO_STATS = [
  { label: 'Films & Commercials', prefix: 'Up to', target: 120, suffix: '+', icon: 'film', placement: 'HERO', orderIndex: 1 },
  { label: 'Academy Graduates', prefix: 'Over', target: 500, suffix: '+', icon: 'graduation', placement: 'HERO', orderIndex: 2 },
];

const SELECT_FIELDS = `
  id,
  label,
  prefix,
  target,
  suffix,
  icon,
  placement,
  order_index AS "orderIndex"
`;

let tableReadyPromise = null;
function ensureStatsTable() {
  if (!tableReadyPromise) {
    tableReadyPromise = (async () => {
      await query(`
        CREATE TABLE IF NOT EXISTS stats (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          label TEXT NOT NULL,
          prefix TEXT NOT NULL DEFAULT '',
          target INTEGER NOT NULL DEFAULT 0,
          suffix TEXT NOT NULL DEFAULT '',
          icon TEXT NOT NULL DEFAULT 'users',
          placement TEXT NOT NULL DEFAULT 'COUNTER',
          order_index INTEGER NOT NULL DEFAULT 0,
          is_active BOOLEAN NOT NULL DEFAULT TRUE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);

      await query(`
        ALTER TABLE stats
          ADD COLUMN IF NOT EXISTS prefix TEXT NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS placement TEXT NOT NULL DEFAULT 'COUNTER'
      `);

      const { rows: counterCount } = await query(
        "SELECT COUNT(*)::int AS cnt FROM stats WHERE placement = 'COUNTER'"
      );
      if (counterCount[0].cnt === 0) {
        for (const s of DEFAULT_STATS) {
          await query(
            'INSERT INTO stats (label, prefix, target, suffix, icon, placement, order_index) VALUES ($1,$2,$3,$4,$5,$6,$7)',
            [s.label, s.prefix, s.target, s.suffix, s.icon, s.placement, s.orderIndex]
          );
        }
      }

      const { rows: heroCount } = await query(
        "SELECT COUNT(*)::int AS cnt FROM stats WHERE placement = 'HERO'"
      );
      if (heroCount[0].cnt === 0) {
        for (const s of DEFAULT_HERO_STATS) {
          await query(
            'INSERT INTO stats (label, prefix, target, suffix, icon, placement, order_index) VALUES ($1,$2,$3,$4,$5,$6,$7)',
            [s.label, s.prefix, s.target, s.suffix, s.icon, s.placement, s.orderIndex]
          );
        }
      }
    })().catch((err) => {
      tableReadyPromise = null;
      throw err;
    });
  }
  return tableReadyPromise;
}

export const getStats = async (req, res, next) => {
  try {
    await ensureStatsTable();
    const { placement } = req.query;
    const conditions = ['is_active = TRUE'];
    const params = [];

    if (placement) {
      params.push(String(placement).toUpperCase());
      conditions.push(`placement = $${params.length}`);
    }

    const { rows } = await query(
      `SELECT ${SELECT_FIELDS}
       FROM stats
       WHERE ${conditions.join(' AND ')}
       ORDER BY placement ASC, order_index ASC, created_at ASC`,
      params
    );
    return sendSuccess(res, rows);
  } catch (err) {
    next(err);
  }
};

export const createStat = async (req, res, next) => {
  try {
    await ensureStatsTable();
    const { label, prefix, target, suffix, icon, placement, orderIndex } = req.body;
    if (!label || target === undefined || target === '') {
      return sendError(res, 'Label and target number are required', 400);
    }
    const normalizedPlacement = String(placement || 'COUNTER').toUpperCase() === 'HERO' ? 'HERO' : 'COUNTER';

    const { rows } = await query(
      `INSERT INTO stats (label, prefix, target, suffix, icon, placement, order_index)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING ${SELECT_FIELDS}`,
      [
        label.trim(),
        (prefix || '').trim(),
        Number(target),
        suffix ?? '',
        icon || 'users',
        normalizedPlacement,
        Number(orderIndex || 0),
      ]
    );
    return sendSuccess(res, rows[0], 'Stat added', 201);
  } catch (err) {
    next(err);
  }
};

export const updateStat = async (req, res, next) => {
  try {
    await ensureStatsTable();
    const { label, prefix, target, suffix, icon, placement, orderIndex } = req.body;
    const normalizedPlacement =
      placement !== undefined
        ? String(placement).toUpperCase() === 'HERO'
          ? 'HERO'
          : 'COUNTER'
        : null;

    const { rows } = await query(
      `UPDATE stats
       SET label = COALESCE($1, label),
           prefix = COALESCE($2, prefix),
           target = COALESCE($3, target),
           suffix = COALESCE($4, suffix),
           icon = COALESCE($5, icon),
           placement = COALESCE($6, placement),
           order_index = COALESCE($7, order_index)
       WHERE id::text = $8
       RETURNING ${SELECT_FIELDS}`,
      [
        label ? label.trim() : null,
        prefix !== undefined ? String(prefix).trim() : null,
        target !== undefined && target !== '' ? Number(target) : null,
        suffix !== undefined ? suffix : null,
        icon || null,
        normalizedPlacement,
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
