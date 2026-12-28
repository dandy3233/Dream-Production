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

const DEFAULT_LEGAL = {
  contactPhone: '+251 942 228 812',
  contactEmail: 'kayesadawit@gmail.com',
  contactLocation: 'Metu, Oromia, Ethiopia',
  privacyTitle: 'Privacy Policy',
  privacyUpdatedAt: String(new Date().getFullYear()),
  privacySections: [
    {
      heading: '1. Information We Collect',
      body: 'Dream Production & Academy ("we", "our", "us") collects information you voluntarily provide when you register for a course, submit a contact inquiry, or use our Student Portal—such as your full name, email address, phone number, and enrollment details.',
    },
    {
      heading: '2. How We Use Your Information',
      body: 'We use your information to process academy registrations, verify tuition payments, issue graduation certificates, respond to inquiries, and improve our educational and media production services. We do not sell your personal information to third parties.',
    },
    {
      heading: '3. Cookies & Google AdSense Advertising',
      body: 'Our website may use cookies to enhance user experience and analyze site traffic. Third-party vendors, including Google, may use cookies (such as the DoubleClick cookie) to serve ads based on a user\'s prior visits to our website or other websites. Users may opt out of personalized advertising by visiting Google Ads Settings (https://www.google.com/settings/ads).',
    },
    {
      heading: '4. Data Security & Retention',
      body: 'We apply industry-standard security measures to protect student records, payment receipts, and account credentials against unauthorized access.',
    },
  ],
  termsTitle: 'Terms of Service',
  termsUpdatedAt: String(new Date().getFullYear()),
  termsSections: [
    {
      heading: '1. Acceptance of Terms',
      body: 'By accessing or using the Dream Production & Academy website and Student Portal, you agree to comply with these Terms of Service and all applicable local laws.',
    },
    {
      heading: '2. Academy Enrollment & Payments',
      body: 'Course registrations are subject to administrative review and tuition verification. Partial or full payment receipts submitted through the Student Portal must be accurate and verifiable before final approval or certificate issuance.',
    },
    {
      heading: '3. Intellectual Property',
      body: 'All articles, videos, photographs, brand logos, and educational materials published on this site belong to Dream Production & Academy unless otherwise stated, and may not be reproduced without permission.',
    },
  ],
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
  await query(
    `INSERT INTO site_settings (key, value)
     VALUES ('legal', $1::jsonb)
     ON CONFLICT (key) DO NOTHING`,
    [JSON.stringify(DEFAULT_LEGAL)]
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

export const getLegalSettings = async (req, res, next) => {
  try {
    await ensureTable();
    const { rows } = await query(`SELECT value FROM site_settings WHERE key = 'legal'`);
    const legal = { ...DEFAULT_LEGAL, ...(rows[0]?.value || {}) };
    return sendSuccess(res, legal);
  } catch (err) {
    next(err);
  }
};

function sanitizeSections(list, fallback) {
  if (!Array.isArray(list)) return fallback;
  return list
    .map((s) => ({
      heading: String(s?.heading || '').trim(),
      body: String(s?.body || '').trim(),
    }))
    .filter((s) => s.heading || s.body);
}

export const updateLegalSettings = async (req, res, next) => {
  try {
    await ensureTable();
    const body = req.body || {};
    const payload = {
      contactPhone: String(body.contactPhone ?? DEFAULT_LEGAL.contactPhone).trim(),
      contactEmail: String(body.contactEmail ?? DEFAULT_LEGAL.contactEmail).trim(),
      contactLocation: String(body.contactLocation ?? DEFAULT_LEGAL.contactLocation).trim(),
      privacyTitle: String(body.privacyTitle ?? DEFAULT_LEGAL.privacyTitle).trim() || 'Privacy Policy',
      privacyUpdatedAt: String(body.privacyUpdatedAt ?? DEFAULT_LEGAL.privacyUpdatedAt).trim(),
      privacySections: sanitizeSections(body.privacySections, DEFAULT_LEGAL.privacySections),
      termsTitle: String(body.termsTitle ?? DEFAULT_LEGAL.termsTitle).trim() || 'Terms of Service',
      termsUpdatedAt: String(body.termsUpdatedAt ?? DEFAULT_LEGAL.termsUpdatedAt).trim(),
      termsSections: sanitizeSections(body.termsSections, DEFAULT_LEGAL.termsSections),
    };

    const { rows } = await query(
      `INSERT INTO site_settings (key, value, updated_at)
       VALUES ('legal', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
       RETURNING value`,
      [JSON.stringify(payload)]
    );
    return sendSuccess(res, rows[0].value, 'Legal pages updated');
  } catch (err) {
    next(err);
  }
};
