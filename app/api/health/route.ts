import { NextResponse } from 'next/server';
import { isDbConfigured, query } from '../../../lib/db';
export const dynamic = 'force-dynamic';
export async function GET() {
  const t0 = Date.now();
  if (!isDbConfigured()) return NextResponse.json({ ok: false, db: 'not-configured' }, { status: 503 });
  try {
    await query('SELECT 1 AS ok');
    return NextResponse.json({ ok: true, dbMs: Date.now() - t0 });
  } catch (e) {
    return NextResponse.json({ ok: false, dbMs: Date.now() - t0, error: e instanceof Error ? e.message : 'db error' }, { status: 503 });
  }
}
