import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

let schemaReadyPromise = null;

function ensureNewsColumns() {
  if (!schemaReadyPromise) {
    schemaReadyPromise = query(`
      ALTER TABLE news_posts
        ADD COLUMN IF NOT EXISTS description_one TEXT,
        ADD COLUMN IF NOT EXISTS description_two TEXT,
        ADD COLUMN IF NOT EXISTS description_three TEXT,
        ADD COLUMN IF NOT EXISTS description_four TEXT,
        ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb,
        ADD COLUMN IF NOT EXISTS tags JSONB NOT NULL DEFAULT '[]'::jsonb
    `).catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

const NEWS_SELECT = `
  id,
  title,
  slug,
  category,
  excerpt,
  content,
  description_one AS "descriptionOne",
  description_two AS "descriptionTwo",
  description_three AS "discriptionThree",
  description_four AS "discriptionFour",
  images,
  tags,
  cover_url AS "coverUrl",
  author_name AS "authorName",
  published,
  published_at AS "publishedAt"
`;

function parseTags(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((t) => String(t).trim()).filter(Boolean);
        }
      } catch {
        // Fallback to comma-split below
      }
    }
    return trimmed.split(',').map((t) => t.trim()).filter(Boolean);
  }
  return [];
}

function parseJsonArray(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function buildContent({ content, descriptionOne, descriptionTwo, descriptionThree, descriptionFour }) {
  if (content && String(content).trim()) return String(content).trim();
  return [descriptionOne, descriptionTwo, descriptionThree, descriptionFour]
    .map((p) => (p ? String(p).trim() : ''))
    .filter(Boolean)
    .join('\n\n');
}

export const getNewsPosts = async (req, res, next) => {
  try {
    await ensureNewsColumns();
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
      `SELECT ${NEWS_SELECT} FROM news_posts ${where} ORDER BY published_at DESC`,
      params
    );
    return sendSuccess(res, rows);
  } catch (err) {
    next(err);
  }
};

export const getNewsBySlug = async (req, res, next) => {
  try {
    await ensureNewsColumns();
    const { rows } = await query(
      `SELECT ${NEWS_SELECT} FROM news_posts WHERE id::text = $1 OR slug = $1`,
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
    await ensureNewsColumns();
    const {
      title,
      slug,
      category,
      excerpt,
      content,
      descriptionOne,
      descriptionTwo,
      discriptionThree,
      descriptionThree,
      discriptionFour,
      descriptionFour,
      tags,
      coverUrl,
      authorName,
      published,
      status,
      publishedAt,
      happenedOn,
    } = req.body;

    const coverFile = req.files?.cover?.[0] || req.file;
    const uploadedCover = coverFile ? `/uploads/news/${coverFile.filename}` : coverUrl || null;
    const uploadedImages = (req.files?.images || []).map((f) => `/uploads/news/${f.filename}`);

    const d1 = descriptionOne ?? excerpt ?? '';
    const d2 = descriptionTwo ?? '';
    const d3 = discriptionThree ?? descriptionThree ?? '';
    const d4 = discriptionFour ?? descriptionFour ?? '';
    const finalContent = buildContent({
      content,
      descriptionOne: d1,
      descriptionTwo: d2,
      descriptionThree: d3,
      descriptionFour: d4,
    });
    const finalExcerpt = (excerpt && String(excerpt).trim()) || String(d1).trim() || finalContent.slice(0, 180);
    const finalSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();
    const finalTags = parseTags(tags);
    const isPublished =
      status !== undefined
        ? status === 'published'
        : published !== 'false' && published !== false;
    const finalPublishedAt = publishedAt || happenedOn || null;

    const { rows } = await query(
      `INSERT INTO news_posts (
         title, slug, category, excerpt, content,
         description_one, description_two, description_three, description_four,
         images, tags, cover_url, author_name, published, published_at
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12,$13,$14,COALESCE($15::timestamptz, NOW()))
       RETURNING ${NEWS_SELECT}`,
      [
        title,
        finalSlug,
        category,
        finalExcerpt,
        finalContent,
        d1 || null,
        d2 || null,
        d3 || null,
        d4 || null,
        JSON.stringify(uploadedImages),
        JSON.stringify(finalTags),
        uploadedCover,
        authorName || 'Dream Production',
        isPublished,
        finalPublishedAt,
      ]
    );
    return sendSuccess(res, rows[0], 'News post created', 201);
  } catch (err) {
    next(err);
  }
};

export const updateNewsPost = async (req, res, next) => {
  try {
    await ensureNewsColumns();
    const {
      title,
      category,
      excerpt,
      content,
      descriptionOne,
      descriptionTwo,
      discriptionThree,
      descriptionThree,
      discriptionFour,
      descriptionFour,
      tags,
      existingImages,
      coverUrl,
      coverCleared,
      authorName,
      published,
      status,
      publishedAt,
      happenedOn,
    } = req.body;

    const coverFile = req.files?.cover?.[0] || req.file;
    const uploadedCover = coverFile ? `/uploads/news/${coverFile.filename}` : null;
    const newImages = (req.files?.images || []).map((f) => `/uploads/news/${f.filename}`);

    let mergedImages = null;
    if (existingImages !== undefined || newImages.length > 0) {
      mergedImages = JSON.stringify([...parseJsonArray(existingImages), ...newImages]);
    }

    const d1 = descriptionOne !== undefined ? descriptionOne : null;
    const d2 = descriptionTwo !== undefined ? descriptionTwo : null;
    const d3 = (discriptionThree ?? descriptionThree) !== undefined ? (discriptionThree ?? descriptionThree) : null;
    const d4 = (discriptionFour ?? descriptionFour) !== undefined ? (discriptionFour ?? descriptionFour) : null;

    const hasDescUpdate = d1 !== null || d2 !== null || d3 !== null || d4 !== null;
    const computedContent = hasDescUpdate
      ? buildContent({
          content,
          descriptionOne: d1 ?? '',
          descriptionTwo: d2 ?? '',
          descriptionThree: d3 ?? '',
          descriptionFour: d4 ?? '',
        })
      : content ?? null;

    const computedExcerpt =
      excerpt !== undefined
        ? excerpt
        : d1 !== null
        ? d1
        : null;

    const parsedTags = tags !== undefined ? JSON.stringify(parseTags(tags)) : null;

    let isPublished = null;
    if (status !== undefined) {
      isPublished = status === 'published';
    } else if (published !== undefined) {
      isPublished = published === 'true' || published === true;
    }

    const finalPublishedAt = publishedAt || happenedOn || null;
    const shouldClearCover = coverCleared === 'true' || coverCleared === true;

    const { rows } = await query(
      `UPDATE news_posts
       SET title = COALESCE($1, title),
           category = COALESCE($2, category),
           excerpt = COALESCE($3, excerpt),
           content = COALESCE($4, content),
           description_one = COALESCE($5, description_one),
           description_two = COALESCE($6, description_two),
           description_three = COALESCE($7, description_three),
           description_four = COALESCE($8, description_four),
           images = COALESCE($9::jsonb, images),
           tags = COALESCE($10::jsonb, tags),
           cover_url = CASE WHEN $11::boolean THEN NULL ELSE COALESCE($12, cover_url) END,
           author_name = COALESCE($13, author_name),
           published = COALESCE($14, published),
           published_at = COALESCE($15::timestamptz, published_at),
           updated_at = NOW()
       WHERE id::text = $16
       RETURNING ${NEWS_SELECT}`,
      [
        title ?? null,
        category ?? null,
        computedExcerpt,
        computedContent,
        d1,
        d2,
        d3,
        d4,
        mergedImages,
        parsedTags,
        shouldClearCover,
        uploadedCover || coverUrl || null,
        authorName ?? null,
        isPublished,
        finalPublishedAt,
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
