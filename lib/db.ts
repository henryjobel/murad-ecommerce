import mysql from 'mysql2/promise';

export const isDbConfigured = () =>
  Boolean(process.env.DB_HOST && process.env.DB_NAME && process.env.DB_USER && process.env.DB_PASSWORD);

// ONE pool per Node process, stored on globalThis. Next.js bundles lib/db.ts
// into several route chunks; a module-level `let pool` can therefore create
// several pools in one Passenger process, each holding connections until
// cPanel MariaDB's per-user connection limit is hit and new queries queue
// for ~120s (admin pages stuck on Loading, then client crash).
const g = globalThis as unknown as { __aestyPool?: mysql.Pool };

export function getPool(): mysql.Pool {
  if (!isDbConfigured()) throw new Error('Database is not configured. Set DB_HOST, DB_NAME, DB_USER and DB_PASSWORD.');
  if (!g.__aestyPool) {
    // 'localhost' can resolve to IPv6 ::1 first while cPanel MariaDB listens
    // on IPv4/socket only, adding long connect stalls. Force IPv4 loopback.
    const rawHost = (process.env.DB_HOST || '').trim();
    const host = rawHost === 'localhost' ? '127.0.0.1' : rawHost;
    g.__aestyPool = mysql.createPool({
      host,
      port: Number(process.env.DB_PORT || 3306),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      waitForConnections: true,
      connectionLimit: 4,
      maxIdle: 2,
      idleTimeout: 30000,
      queueLimit: 20,
      connectTimeout: 4000,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000,
      namedPlaceholders: true,
      decimalNumbers: true,
    });
  }
  return g.__aestyPool;
}

// Hard wall-clock cap: mysql2's `timeout` only covers the query once a
// connection is acquired; waiting in the pool queue has NO timeout, which is
// exactly how requests hung ~120s. Race every query so API routes always
// answer (with an error the admin UI can show + Retry) within ~6s.
const QUERY_CAP_MS = 6000;
function capped<T>(p: Promise<T>, label: string): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Database ${label} timed out. Please retry.`)), QUERY_CAP_MS)),
  ]);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function query<T = any>(sql: string, params: Record<string, unknown> | unknown[] = {}): Promise<T[]> {
  const [rows] = await capped(getPool().query({ sql, timeout: 5000 }, params as never), 'query');
  return rows as T[];
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function execute(sql: string, params: Record<string, unknown> | unknown[] = {}): Promise<any> {
  const [result] = await capped(getPool().execute({ sql, timeout: 5000 }, params as never), 'execute');
  return result;
}
export async function dbHealthy(): Promise<boolean> {
  if (!isDbConfigured()) return false;
  try { await query('SELECT 1 AS ok'); return true; } catch { return false; }
}
export const dbError = (e: unknown) =>
  e instanceof Error ? e.message : 'Database error';
