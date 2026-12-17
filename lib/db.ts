import mysql from 'mysql2/promise';

export const isDbConfigured = () =>
  Boolean(process.env.DB_HOST && process.env.DB_NAME && process.env.DB_USER && process.env.DB_PASSWORD);

let pool: mysql.Pool | null = null;
export function getPool(): mysql.Pool {
  if (!isDbConfigured()) throw new Error('Database is not configured. Set DB_HOST, DB_NAME, DB_USER and DB_PASSWORD.');
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      waitForConnections: true,
      connectionLimit: 10,
      namedPlaceholders: true,
      decimalNumbers: true,
    });
  }
  return pool;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function query<T = any>(sql: string, params: Record<string, unknown> | unknown[] = {}): Promise<T[]> {
  const [rows] = await getPool().query(sql, params as never);
  return rows as T[];
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function execute(sql: string, params: Record<string, unknown> | unknown[] = {}): Promise<any> {
  const [result] = await getPool().execute(sql, params as never);
  return result;
}
export async function dbHealthy(): Promise<boolean> {
  if (!isDbConfigured()) return false;
  try { await query('SELECT 1 AS ok'); return true; } catch { return false; }
}
export const dbError = (e: unknown) =>
  e instanceof Error ? e.message : 'Database error';
