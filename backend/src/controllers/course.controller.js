import { query } from '../config/db.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getCourses = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, title, slug, category, description, duration, fee, shifts, is_active AS "isActive"
       FROM courses WHERE is_active = TRUE ORDER BY created_at ASC`
    );
    return sendSuccess(res, rows);
  } catch (err) {
    next(err);
  }
};

export const createCourse = async (req, res, next) => {
  try {
    const { title, slug, category, description, duration, fee, shifts } = req.body;
    const finalSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const { rows } = await query(
      `INSERT INTO courses (title, slug, category, description, duration, fee, shifts)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id, title, slug, category, description, duration, fee, shifts, is_active AS "isActive"`,
      [
        title,
        finalSlug,
        category,
        description,
        duration,
        Number(fee),
        Array.isArray(shifts) ? shifts : ['Morning', 'Afternoon'],
      ]
    );
    return sendSuccess(res, rows[0], 'Course created', 201);
  } catch (err) {
    next(err);
  }
};

export const updateCourse = async (req, res, next) => {
  try {
    const { title, description, duration, fee, shifts, isActive } = req.body;
    const { rows } = await query(
      `UPDATE courses
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           duration = COALESCE($3, duration),
           fee = COALESCE($4, fee),
           shifts = COALESCE($5, shifts),
           is_active = COALESCE($6, is_active),
           updated_at = NOW()
       WHERE id::text = $7
       RETURNING id, title, slug, category, description, duration, fee, shifts, is_active AS "isActive"`,
      [
        title ?? null,
        description ?? null,
        duration ?? null,
        fee !== undefined ? Number(fee) : null,
        shifts ?? null,
        isActive !== undefined ? Boolean(isActive) : null,
        req.params.id,
      ]
    );
    return sendSuccess(res, rows[0], 'Course updated');
  } catch (err) {
    next(err);
  }
};

export const deleteCourse = async (req, res, next) => {
  try {
    await query('DELETE FROM courses WHERE id::text = $1', [req.params.id]);
    return sendSuccess(res, null, 'Course deleted');
  } catch (err) {
    next(err);
  }
};
