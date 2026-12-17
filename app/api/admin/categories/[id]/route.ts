import { NextResponse } from 'next/server';
import { dbError, execute, isDbConfigured } from '../../../../../lib/db';
export const dynamic = 'force-dynamic';
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isDbConfigured()) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  const { id } = await params;
  try {
    const b = await req.json();
    if (!b?.name?.trim()) return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
    await execute('UPDATE categories SET name=:name,slug=:slug,description=:description,image_url=:image_url,status=:status,sort_order=:sort_order WHERE id=:id',
      { id: Number(id), name: b.name.trim(), slug: slugify(b.slug || b.name), description: b.description || null, image_url: b.image_url || null, status: b.status === 'inactive' ? 'inactive' : 'active', sort_order: Number(b.sort_order || 0) });
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ error: dbError(e) }, { status: 500 }); }
}
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isDbConfigured()) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  const { id } = await params;
  try { await execute('DELETE FROM categories WHERE id=:id', { id: Number(id) }); return NextResponse.json({ ok: true }); }
  catch (e) { return NextResponse.json({ error: dbError(e) }, { status: 500 }); }
}
