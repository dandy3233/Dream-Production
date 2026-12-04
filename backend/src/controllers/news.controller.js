import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export const getNewsPosts = async (req, res, next) => {
  try {
    const { category, published } = req.query;
    const conditions = [];
    const params = [];

    if (category) {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }
    if (published !== undefined) {
      params.push(published === 'true');
      conditions.push(`published = $${params.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await query(
      `SELECT id, title, slug, category, excerpt, content, cover_url AS "coverUrl",
              author_name AS "authorName", published, published_at AS "publishedAt"
       FROM news_posts ${where} ORDER BY published_at DESC`,
      params
    );
    return sendSuccess(res, rows);
  } catch (err) {
    next(err);
  }
};

export const getNewsBySlug = async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, title, slug, category, excerpt, content, cover_url AS "coverUrl",
              author_name AS "authorName", published, published_at AS "publishedAt"
       FROM news_posts WHERE id::text = $1 OR slug = $1`,
      [req.params.id]
    );
    if (!rows[0]) return sendError(res, 'News post not found', 404);
    return sendSuccess(res, rows[0]);
  } catch (err) {
    next(err);
  }
};

export const createNewsPost = async (req, res, next) => {
  try {
    const { title, slug, category, excerpt, content, coverUrl, authorName, published } = req.body;
    const uploadedCover = req.file ? `/uploads/news/${req.file.filename}` : coverUrl || null;
    const finalSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();

    const { rows } = await query(
      `INSERT INTO news_posts (title, slug, category, excerpt, content, cover_url, author_name, published)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING id, title, slug, category, excerpt, content, cover_url AS "coverUrl",
                 author_name AS "authorName", published, published_at AS "publishedAt"`,
      [
        title,
        finalSlug,
        category,
        excerpt,
        content,
        uploadedCover,
        authorName || 'Dream Production',
        published !== 'false' && published !== false,
      ]
    );
    return sendSuccess(res, rows[0], 'News post created', 201);
  } catch (err) {
    next(err);
  }
};

export const updateNewsPost = async (req, res, next) => {
  try {
    const { title, category, excerpt, content, coverUrl, authorName, published } = req.body;
    const uploadedCover = req.file ? `/uploads/news/${req.file.filename}` : null;
    const { rows } = await query(
      `UPDATE news_posts
       SET title = COALESCE($1, title),
           category = COALESCE($2, category),
           excerpt = COALESCE($3, excerpt),
           content = COALESCE($4, content),
           cover_url = COALESCE($5, cover_url),
           author_name = COALESCE($6, author_name),
           published = COALESCE($7, published),
           updated_at = NOW()
       WHERE id::text = $8
       RETURNING id, title, slug, category, excerpt, content, cover_url AS "coverUrl",
                 author_name AS "authorName", published, published_at AS "publishedAt"`,
      [
        title ?? null,
        category ?? null,
        excerpt ?? null,
        content ?? null,
        uploadedCover || coverUrl || null,
        authorName ?? null,
        published !== undefined ? (published === 'true' || published === true) : null,
        req.params.id,
      ]
    );
    if (!rows[0]) return sendError(res, 'News post not found', 404);
    return sendSuccess(res, rows[0], 'News post updated');
  } catch (err) {
    next(err);
  }
};

export const deleteNewsPost = async (req, res, next) => {
  try {
    await query('DELETE FROM news_posts WHERE id::text = $1', [req.params.id]);
    return sendSuccess(res, null, 'News post deleted');
  } catch (err) {
    next(err);
  }
};
