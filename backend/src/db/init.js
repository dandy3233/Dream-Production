import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function initDb() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  await pool.query(sql);
  console.log('PostgreSQL schema initialized successfully.');
}

initDb()
  .catch((err) => {
    console.error('Database initialization failed:', err.message);
    process.exit(1);
  })
  .finally(() => pool.end());
