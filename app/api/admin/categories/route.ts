import { NextResponse } from 'next/server';
import { dbError, execute, isDbConfigured, query } from '../../../../lib/db';
export const dynamic = 'force-dynamic';
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export async function GET() {
  if (!isDbConfigured()) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  try { return NextResponse.json({ items: await query('SELECT * FROM categories ORDER BY sort_order ASC, name ASC') }); }
  catch (e) { return NextResponse.json({ error: dbError(e) }, { status: 500 }); }
}
export async function POST(req: Request) {
  if (!isDbConfigured()) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  try {
    const b = await req.json();
    if (!b?.name?.trim()) return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
    const res = await execute('INSERT INTO categories (name,slug,description,image_url,status,sort_order) VALUES (:name,:slug,:description,:image_url,:status,:sort_order)',
      { name: b.name.trim(), slug: slugify(b.slug || b.name), description: b.description || null, image_url: b.image_url || null, status: b.status === 'inactive' ? 'inactive' : 'active', sort_order: Number(b.sort_order || 0) });
    return NextResponse.json({ ok: true, id: res.insertId }, { status: 201 });
  } catch (e) { return NextResponse.json({ error: dbError(e) }, { status: 500 }); }
}
