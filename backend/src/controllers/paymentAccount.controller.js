import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

let tableReady = false;
async function ensureTable() {
  if (tableReady) return;
  await query(`
    CREATE TABLE IF NOT EXISTS payment_accounts (
      id             SERIAL PRIMARY KEY,
      bank_name      TEXT        NOT NULL,
      account_name   TEXT        NOT NULL,
      account_number TEXT        NOT NULL,
      instructions   TEXT,
      is_active      BOOLEAN     DEFAULT TRUE,
      created_at     TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  const { rows } = await query('SELECT COUNT(*) AS cnt FROM payment_accounts');
  if (Number(rows[0].cnt) === 0) {
    const seeds = [
      {
        bankName: 'Commercial Bank of Ethiopia (CBE)',
        accountName: 'Dream Production Studio',
        accountNumber: '1000123456789',
        instructions: 'Include your full name in the transfer reason and upload the receipt screenshot.',
      },
      {
        bankName: 'Telebirr',
        accountName: 'Dream Production Academy',
        accountNumber: '0911000000',
        instructions: 'Send payment via Telebirr and upload your confirmation screenshot.',
      },
    ];
    for (const s of seeds) {
      await query(
        `INSERT INTO payment_accounts (bank_name, account_name, account_number, instructions, is_active)
         VALUES ($1, $2, $3, $4, TRUE)`,
        [s.bankName, s.accountName, s.accountNumber, s.instructions]
      );
    }
  }
  tableReady = true;
}

const SELECT_FIELDS = `
  id,
  bank_name AS "bankName",
  account_name AS "accountName",
  account_number AS "accountNumber",
  instructions,
  is_active AS "isActive",
  created_at AS "createdAt"
`;

export const getActivePaymentAccounts = async (req, res, next) => {
  try {
    await ensureTable();
    const { rows } = await query(
      `SELECT ${SELECT_FIELDS} FROM payment_accounts WHERE is_active = TRUE ORDER BY id ASC`
    );
    return sendSuccess(res, rows);
  } catch (err) {
    next(err);
  }
};

export const getAllPaymentAccounts = async (req, res, next) => {
  try {
    await ensureTable();
    const { rows } = await query(`SELECT ${SELECT_FIELDS} FROM payment_accounts ORDER BY id ASC`);
    return sendSuccess(res, rows);
  } catch (err) {
    next(err);
  }
};

export const createPaymentAccount = async (req, res, next) => {
  try {
    await ensureTable();
    const { bankName, accountName, accountNumber, instructions, isActive } = req.body;
    if (!bankName?.trim() || !accountName?.trim() || !accountNumber?.trim()) {
      return sendError(res, 'Bank name, account name, and account number are required', 400);
    }
    const { rows } = await query(
      `INSERT INTO payment_accounts (bank_name, account_name, account_number, instructions, is_active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${SELECT_FIELDS}`,
      [bankName.trim(), accountName.trim(), accountNumber.trim(), instructions?.trim() || null, isActive !== false]
    );
    return sendSuccess(res, rows[0], 'Payment account added', 201);
  } catch (err) {
    next(err);
  }
};

export const updatePaymentAccount = async (req, res, next) => {
  try {
    await ensureTable();
    const { bankName, accountName, accountNumber, instructions, isActive } = req.body;
    const { rows } = await query(
      `UPDATE payment_accounts
       SET bank_name      = COALESCE($1, bank_name),
           account_name   = COALESCE($2, account_name),
           account_number = COALESCE($3, account_number),
           instructions   = COALESCE($4, instructions),
           is_active      = COALESCE($5, is_active)
       WHERE id::text = $6
       RETURNING ${SELECT_FIELDS}`,
      [
        bankName ?? null,
        accountName ?? null,
        accountNumber ?? null,
        instructions !== undefined ? instructions : null,
        isActive !== undefined ? Boolean(isActive) : null,
        req.params.id,
      ]
    );
    if (!rows[0]) return sendError(res, 'Payment account not found', 404);
    return sendSuccess(res, rows[0], 'Payment account updated');
  } catch (err) {
    next(err);
  }
};

export const togglePaymentAccount = async (req, res, next) => {
  try {
    await ensureTable();
    const { rows } = await query(
      `UPDATE payment_accounts
       SET is_active = NOT is_active
       WHERE id::text = $1
       RETURNING ${SELECT_FIELDS}`,
      [req.params.id]
    );
    if (!rows[0]) return sendError(res, 'Payment account not found', 404);
    return sendSuccess(
      res,
      rows[0],
      rows[0].isActive ? 'Payment account activated' : 'Payment account suspended'
    );
  } catch (err) {
    next(err);
  }
};

export const deletePaymentAccount = async (req, res, next) => {
  try {
    await ensureTable();
    await query('DELETE FROM payment_accounts WHERE id::text = $1', [req.params.id]);
    return sendSuccess(res, null, 'Payment account deleted');
  } catch (err) {
    next(err);
  }
};
