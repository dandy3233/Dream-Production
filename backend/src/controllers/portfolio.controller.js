import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export const getPortfolioItems = async (req, res, next) => {
  try {
    const { category, featured } = req.query;
    const conditions = [];
    const params = [];

    if (category && category !== 'ALL') {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }
    if (featured === 'true') {
      conditions.push(`featured = TRUE`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await query(
      `SELECT id, title, slug, category, media_type AS "mediaType", media_url AS "mediaUrl",
              thumbnail_url AS "thumbnailUrl", client, description, featured, created_at AS "createdAt"
       FROM portfolio_items ${where} ORDER BY created_at DESC`,
      params
    );
    return sendSuccess(res, rows);
  } catch (err) {
    next(err);
  }
};

export const getPortfolioBySlug = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, title, slug, category, media_type AS "mediaType", media_url AS "mediaUrl",
              thumbnail_url AS "thumbnailUrl", client, description, featured, created_at AS "createdAt"
       FROM portfolio_items WHERE id::text = $1 OR slug = $1`,
      [req.params.id]
    );
    if (!rows[0]) return sendError(res, 'Portfolio item not found', 404);
    return sendSuccess(res, rows[0]);
  } catch (err) {
    next(err);
  }
};

export const createPortfolioItem = async (req, res, next) => {
  try {
    const { title, slug, category, mediaType, mediaUrl, thumbnailUrl, client, description, featured } =
      req.body;
    const uploadedUrl = req.file ? `/uploads/portfolio/${req.file.filename}` : mediaUrl || '';
    const finalSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();

    const { rows } = await query(
      `INSERT INTO portfolio_items (title, slug, category, media_type, media_url, thumbnail_url, client, description, featured)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING id, title, slug, category, media_type AS "mediaType", media_url AS "mediaUrl",
                 thumbnail_url AS "thumbnailUrl", client, description, featured, created_at AS "createdAt"`,
      [
        title,
        finalSlug,
        category,
        mediaType || 'IMAGE',
        uploadedUrl,
        thumbnailUrl || uploadedUrl || null,
        client || null,
        description || null,
        featured === 'true' || featured === true,
      ]
    );
    return sendSuccess(res, rows[0], 'Portfolio item created', 201);
  } catch (err) {
    next(err);
  }
};

export const updatePortfolioItem = async (req, res, next) => {
  try {
    const { title, category, mediaType, mediaUrl, thumbnailUrl, client, description, featured } = req.body;
    const uploadedUrl = req.file ? `/uploads/portfolio/${req.file.filename}` : null;
    const { rows } = await query(
      `UPDATE portfolio_items
       SET title = COALESCE($1, title),
           category = COALESCE($2, category),
           media_type = COALESCE($3, media_type),
           media_url = COALESCE($4, media_url),
           thumbnail_url = COALESCE($5, thumbnail_url),
           client = COALESCE($6, client),
           description = COALESCE($7, description),
           featured = COALESCE($8, featured),
           updated_at = NOW()
       WHERE id::text = $9
       RETURNING id, title, slug, category, media_type AS "mediaType", media_url AS "mediaUrl",
                 thumbnail_url AS "thumbnailUrl", client, description, featured, created_at AS "createdAt"`,
      [
        title ?? null,
        category ?? null,
        mediaType ?? null,
        uploadedUrl || mediaUrl || null,
        uploadedUrl || thumbnailUrl || null,
        client ?? null,
        description ?? null,
        featured !== undefined ? (featured === 'true' || featured === true) : null,
        req.params.id,
      ]
    );
    if (!rows[0]) return sendError(res, 'Portfolio item not found', 404);
    return sendSuccess(res, rows[0], 'Portfolio item updated');
  } catch (err) {
    next(err);
  }
};

export const deletePortfolioItem = async (req, res, next) => {
  try {
    await query('DELETE FROM portfolio_items WHERE id::text = $1', [req.params.id]);
    return sendSuccess(res, null, 'Portfolio item deleted');
  } catch (err) {
    next(err);
  }
};
