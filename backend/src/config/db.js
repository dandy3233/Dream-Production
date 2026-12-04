import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

function createPoolConfig(connectionString) {
  if (!connectionString) return {};
  const normalized = connectionString
    .replace(/^postgres(ql)?:\/\//, 'http://')
    .replace('@/', '@localhost/');
  const parsed = new URL(normalized);
  const socketHost = parsed.searchParams.get('host');

  if (socketHost) {
    return {
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, ''),
      host: socketHost,
      port: parsed.port ? Number(parsed.port) : 5432,
    };
  }

  return { connectionString };
}

const pool = new Pool(createPoolConfig(env.databaseUrl));

export const query = (text, params) => pool.query(text, params);
export default pool;
