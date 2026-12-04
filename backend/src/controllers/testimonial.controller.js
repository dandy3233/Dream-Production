import { query } from '../config/db.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { getDefaultAvatar } from '../utils/defaultAvatar.js';

/* ── Auto-create table if missing ───────────────────────────────────── */
let tableReady = false;
async function ensureTable() {
  if (tableReady) return;
  await query(`
    CREATE TABLE IF NOT EXISTS testimonials (
      id          SERIAL PRIMARY KEY,
      name        TEXT        NOT NULL,
      role        TEXT        NOT NULL,
      quote       TEXT        NOT NULL,
      rating      NUMERIC(2,1) DEFAULT 5,
      photo_url   TEXT,
      is_featured BOOLEAN     DEFAULT TRUE,
      created_at  TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  // Seed with fallback data if empty
  const { rows } = await query('SELECT COUNT(*) AS cnt FROM testimonials');
  if (Number(rows[0].cnt) === 0) {
    const seeds = [
      {
        name: 'Dawit Bekele',
        role: 'Cinematography Graduate',
        quote:
          'Overall an unforgettable experience. Dream Production gave me hands-on camera confidence and mentorship to direct my first commercial.',
        rating: 5,
      },
      {
        name: 'Selamawit Tadesse',
        role: 'Commercial Photographer',
        quote:
          'The studio lighting workshops completely transformed my portrait portfolio and helped me launch my own creative studio with confidence.',
        rating: 5,
      },
      {
        name: 'Yohannes Girma',
        role: 'Documentary Filmmaker',
        quote:
          'Learning directly on cinema-grade gear with working directors made every class immediately practical, collaborative, and inspiring.',
        rating: 5,
      },
    ];
    for (const s of seeds) {
      await query(
        `INSERT INTO testimonials (name, role, quote, rating, is_featured)
         VALUES ($1, $2, $3, $4, TRUE)`,
        [s.name, s.role, s.quote, s.rating]
      );
    }
  }
  tableReady = true;
}

/* ── GET all ─────────────────────────────────────────────────────────── */
export const getTestimonials = async (req, res, next) => {
  try {
    await ensureTable();
    const { rows } = await query(
      `SELECT id, name, role, quote, rating, photo_url AS "photoUrl", is_featured AS "isFeatured", created_at AS "createdAt"
       FROM testimonials
       ORDER BY created_at DESC`
    );
    return sendSuccess(
      res,
      rows.map((r) => ({ ...r, photoUrl: r.photoUrl || getDefaultAvatar() }))
    );
  } catch (err) {
    next(err);
  }
};

/* ── POST create ─────────────────────────────────────────────────────── */
export const createTestimonial = async (req, res, next) => {
  try {
    await ensureTable();
    const { name, role, quote, rating, isFeatured, gender } = req.body;
    // File upload takes priority; fall back to default avatar
    const finalPhoto = req.file
      ? `/uploads/testimonials/${req.file.filename}`
      : getDefaultAvatar(gender);
    const { rows } = await query(
      `INSERT INTO testimonials (name, role, quote, rating, photo_url, is_featured)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id, name, role, quote, rating, photo_url AS "photoUrl", is_featured AS "isFeatured", created_at AS "createdAt"`,
      [name, role, quote, Number(rating || 5), finalPhoto, isFeatured !== false]
    );
    return sendSuccess(res, rows[0], 'Testimonial added', 201);
  } catch (err) {
    next(err);
  }
};

/* ── PATCH update ────────────────────────────────────────────────────── */
export const updateTestimonial = async (req, res, next) => {
  try {
    await ensureTable();
    const { name, role, quote, rating, isFeatured } = req.body;
    // If a new file was uploaded, overwrite; otherwise keep existing photo
    const finalPhoto = req.file
      ? `/uploads/testimonials/${req.file.filename}`
      : undefined; // undefined → COALESCE keeps existing value

    const { rows } = await query(
      `UPDATE testimonials
       SET name        = COALESCE($1, name),
           role        = COALESCE($2, role),
           quote       = COALESCE($3, quote),
           rating      = COALESCE($4, rating),
           photo_url   = COALESCE($5, photo_url),
           is_featured = COALESCE($6, is_featured)
       WHERE id::text = $7
       RETURNING id, name, role, quote, rating, photo_url AS "photoUrl", is_featured AS "isFeatured", created_at AS "createdAt"`,
      [
        name       ?? null,
        role       ?? null,
        quote      ?? null,
        rating !== undefined ? Number(rating) : null,
        finalPhoto ?? null,   // null keeps DB value via COALESCE
        isFeatured ?? null,
        req.params.id,
      ]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Testimonial not found' });
    return sendSuccess(res, rows[0], 'Testimonial updated');
  } catch (err) {
    next(err);
  }
};

/* ── DELETE ──────────────────────────────────────────────────────────── */
export const deleteTestimonial = async (req, res, next) => {
  try {
    await ensureTable();
    await query('DELETE FROM testimonials WHERE id::text = $1', [req.params.id]);
    return sendSuccess(res, null, 'Testimonial deleted');
  } catch (err) {
    next(err);
  }
};
