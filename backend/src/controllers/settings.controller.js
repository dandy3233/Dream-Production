import { query } from '../config/db.js';
import { sendSuccess } from '../utils/apiResponse.js';

const DEFAULT_SOCIALS = {
  instagram: 'https://instagram.com/dreamproduction',
  youtube: 'https://youtube.com/@dreamproduction',
  telegram: 'https://t.me/dreamproduction',
  tiktok: 'https://tiktok.com/@dreamproduction',
  facebook: 'https://facebook.com/dreamproduction',
  linkedin: 'https://linkedin.com',
};

let tableReady = false;
async function ensureTable() {
  if (tableReady) return;
  await query(`
    CREATE TABLE IF NOT EXISTS site_settings (
      key        TEXT PRIMARY KEY,
      value      JSONB NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  await query(
    `INSERT INTO site_settings (key, value)
     VALUES ('socials', $1::jsonb)
     ON CONFLICT (key) DO NOTHING`,
    [JSON.stringify(DEFAULT_SOCIALS)]
  );
  tableReady = true;
}

export const getSocialSettings = async (req, res, next) => {
  try {
    await ensureTable();
    const { rows } = await query(`SELECT value FROM site_settings WHERE key = 'socials'`);
    const socials = { ...DEFAULT_SOCIALS, ...(rows[0]?.value || {}) };
    return sendSuccess(res, socials);
  } catch (err) {
    next(err);
  }
};

export const updateSocialSettings = async (req, res, next) => {
  try {
    await ensureTable();
    const keys = ['instagram', 'youtube', 'telegram', 'tiktok', 'facebook', 'linkedin'];
    const payload = {};
    for (const k of keys) {
      payload[k] = typeof req.body[k] === 'string' ? req.body[k].trim() : '';
    }

    const { rows } = await query(
      `INSERT INTO site_settings (key, value, updated_at)
       VALUES ('socials', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
       RETURNING value`,
      [JSON.stringify(payload)]
    );
    return sendSuccess(res, rows[0].value, 'Social media settings updated');
  } catch (err) {
    next(err);
  }
};
