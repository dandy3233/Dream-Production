import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { getDefaultAvatar } from '../utils/defaultAvatar.js';

const parseSocials = (raw) => {
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const getTeamMembers = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, name, role, bio, photo_url AS "photoUrl", socials, order_index AS "orderIndex"
       FROM team_members WHERE is_active = TRUE ORDER BY order_index ASC, created_at ASC`
    );
    return sendSuccess(
      res,
      rows.map((r) => ({ ...r, photoUrl: r.photoUrl || getDefaultAvatar() }))
    );
  } catch (err) {
    next(err);
  }
};

export const createTeamMember = async (req, res, next) => {
  try {
    const { name, role, bio, photoUrl, orderIndex, socials, gender } = req.body;
    if (!name || !role) {
      return sendError(res, 'Name and role are required', 400);
    }
    const finalPhoto = req.file ? `/uploads/team/${req.file.filename}` : photoUrl || getDefaultAvatar(gender);
    const parsedSocials = parseSocials(socials) || {};

    const { rows } = await query(
      `INSERT INTO team_members (name, role, bio, photo_url, socials, order_index)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id, name, role, bio, photo_url AS "photoUrl", socials, order_index AS "orderIndex"`,
      [name.trim(), role.trim(), bio || null, finalPhoto, JSON.stringify(parsedSocials), Number(orderIndex || 0)]
    );
    return sendSuccess(res, rows[0], 'Team member added', 201);
  } catch (err) {
    next(err);
  }
};

export const updateTeamMember = async (req, res, next) => {
  try {
    const { name, role, bio, photoUrl, orderIndex, socials } = req.body;
    const finalPhoto = req.file ? `/uploads/team/${req.file.filename}` : photoUrl || null;
    const parsedSocials = parseSocials(socials);

    const { rows } = await query(
      `UPDATE team_members
       SET name = COALESCE($1, name),
           role = COALESCE($2, role),
           bio = COALESCE($3, bio),
           photo_url = COALESCE($4, photo_url),
           socials = COALESCE($5::jsonb, socials),
           order_index = COALESCE($6, order_index)
       WHERE id::text = $7
       RETURNING id, name, role, bio, photo_url AS "photoUrl", socials, order_index AS "orderIndex"`,
      [
        name ? name.trim() : null,
        role ? role.trim() : null,
        bio ?? null,
        finalPhoto,
        parsedSocials ? JSON.stringify(parsedSocials) : null,
        orderIndex !== undefined && orderIndex !== '' ? Number(orderIndex) : null,
        req.params.id,
      ]
    );
    if (!rows[0]) return sendError(res, 'Team member not found', 404);
    return sendSuccess(res, rows[0], 'Team member updated');
  } catch (err) {
    next(err);
  }
};

export const deleteTeamMember = async (req, res, next) => {
  try {
    const { rowCount } = await query('DELETE FROM team_members WHERE id::text = $1', [req.params.id]);
    if (!rowCount) return sendError(res, 'Team member not found', 404);
    return sendSuccess(res, null, 'Team member removed');
  } catch (err) {
    next(err);
  }
};
