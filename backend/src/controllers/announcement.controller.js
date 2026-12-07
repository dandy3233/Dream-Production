import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

let tableReadyPromise = null;

function ensureAnnouncementsTable() {
  if (!tableReadyPromise) {
    tableReadyPromise = query(`
      CREATE TABLE IF NOT EXISTS announcements (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title TEXT NOT NULL DEFAULT 'ANNOUNCEMENT',
        message TEXT NOT NULL,
        button_label TEXT NOT NULL DEFAULT 'Learn More',
        link_url TEXT DEFAULT '/announcements',
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        order_index INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `).catch((err) => {
      tableReadyPromise = null;
      throw err;
    });
  }
  return tableReadyPromise;
}

const SELECT_FIELDS = `
  id,
  title,
  message,
  button_label AS "buttonLabel",
  link_url AS "linkUrl",
  is_active AS "isActive",
  order_index AS "orderIndex",
  created_at AS "createdAt",
  updated_at AS "updatedAt"
`;

export const getAnnouncements = async (req, res, next) => {
  try {
    await ensureAnnouncementsTable();
    const onlyActive = req.query.active === 'true';
    const where = onlyActive ? 'WHERE is_active = TRUE' : '';
    const { rows } = await query(
      `SELECT ${SELECT_FIELDS} FROM announcements ${where} ORDER BY order_index ASC, created_at DESC`
    );
    return sendSuccess(res, rows);
  } catch (err) {
    next(err);
  }
};

export const createAnnouncement = async (req, res, next) => {
  try {
    await ensureAnnouncementsTable();
    const { title, message, buttonLabel, linkUrl, isActive, orderIndex } = req.body;
    if (!message || !String(message).trim()) {
      return sendError(res, 'Announcement message is required', 400);
    }

    const { rows } = await query(
      `INSERT INTO announcements (title, message, button_label, link_url, is_active, order_index)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING ${SELECT_FIELDS}`,
      [
        (title && String(title).trim()) || 'ANNOUNCEMENT',
        String(message).trim(),
        (buttonLabel && String(buttonLabel).trim()) || 'Learn More',
        (linkUrl && String(linkUrl).trim()) || '/announcements',
        isActive !== undefined ? isActive === true || isActive === 'true' : true,
        Number(orderIndex || 0),
      ]
    );
    return sendSuccess(res, rows[0], 'Announcement created', 201);
  } catch (err) {
    next(err);
  }
};

export const updateAnnouncement = async (req, res, next) => {
  try {
    await ensureAnnouncementsTable();
    const { title, message, buttonLabel, linkUrl, isActive, orderIndex } = req.body;
    const { rows } = await query(
      `UPDATE announcements
       SET title = COALESCE($1, title),
           message = COALESCE($2, message),
           button_label = COALESCE($3, button_label),
           link_url = COALESCE($4, link_url),
           is_active = COALESCE($5, is_active),
           order_index = COALESCE($6, order_index),
           updated_at = NOW()
       WHERE id::text = $7
       RETURNING ${SELECT_FIELDS}`,
      [
        title ?? null,
        message ?? null,
        buttonLabel ?? null,
        linkUrl ?? null,
        isActive !== undefined ? isActive === true || isActive === 'true' : null,
        orderIndex !== undefined ? Number(orderIndex) : null,
        req.params.id,
      ]
    );
    if (!rows[0]) return sendError(res, 'Announcement not found', 404);
    return sendSuccess(res, rows[0], 'Announcement updated');
  } catch (err) {
    next(err);
  }
};

export const deleteAnnouncement = async (req, res, next) => {
  try {
    await ensureAnnouncementsTable();
    await query('DELETE FROM announcements WHERE id::text = $1', [req.params.id]);
    return sendSuccess(res, null, 'Announcement deleted');
  } catch (err) {
    next(err);
  }
};
