import { NextResponse } from 'next/server';
import { dbError, execute, isDbConfigured, query } from '../../../../../lib/db';
export const dynamic = 'force-dynamic';
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isDbConfigured()) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  const { id } = await params;
  try {
    const rows = await query('SELECT * FROM products WHERE id=:id', { id: Number(id) });
    if (!rows[0]) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    const images = await query('SELECT image_url,is_primary FROM product_images WHERE product_id=:id ORDER BY is_primary DESC,sort_order ASC', { id: Number(id) });
    const variations = await query('SELECT * FROM product_variations WHERE product_id=:id', { id: Number(id) }).catch(() => []);
    return NextResponse.json({ ...rows[0], images, variations });
  } catch (e) { return NextResponse.json({ error: dbError(e) }, { status: 500 }); }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isDbConfigured()) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  const { id } = await params;
  try {
    const body = await req.json();
    if (!body?.name?.trim()) return NextResponse.json({ error: 'Product name is required.' }, { status: 400 });
    if (!(Number(body.price) >= 0)) return NextResponse.json({ error: 'Valid price (BDT) is required.' }, { status: 400 });
    const f = {
      id: Number(id), name: String(body.name).trim(), slug: slugify(body.slug || body.name), sku: body.sku?.trim() || null,
      category_id: body.category_id ? Number(body.category_id) : null, brand_id: body.brand_id ? Number(body.brand_id) : null,
      seller_id: body.seller_id ? Number(body.seller_id) : null, collection: body.collection?.trim() || null, style: body.style?.trim() || null,
      price: Number(body.price), compare_price: body.compare_price ? Number(body.compare_price) : null,
      cost_price: body.cost_price ? Number(body.cost_price) : null, stock: Math.max(0, Math.floor(Number(body.stock || 0))),
      low_stock_threshold: Math.max(0, Math.floor(Number(body.low_stock_threshold ?? 5))),
      status: ['draft', 'active', 'archived'].includes(body.status) ? body.status : 'draft',
      featured: body.featured ? 1 : 0, bestseller: body.bestseller ? 1 : 0, is_new: body.is_new ? 1 : 0,
      description: body.description?.trim() || null,
      colors: JSON.stringify(Array.isArray(body.colors) ? body.colors : String(body.colors || '').split(',').map((s: string) => s.trim()).filter(Boolean)),
      sizes: JSON.stringify(Array.isArray(body.sizes) ? body.sizes : String(body.sizes || '').split(',').map((s: string) => s.trim()).filter(Boolean)),
    };
    await execute(`UPDATE products SET name=:name,slug=:slug,sku=:sku,category_id=:category_id,brand_id=:brand_id,seller_id=:seller_id,
      collection=:collection,style=:style,price=:price,compare_price=:compare_price,cost_price=:cost_price,stock=:stock,
      low_stock_threshold=:low_stock_threshold,status=:status,featured=:featured,bestseller=:bestseller,is_new=:is_new,
      description=:description,colors=:colors,sizes=:sizes WHERE id=:id`, f);
    const urls = [body.image_url, ...(Array.isArray(body.gallery) ? body.gallery : String(body.gallery || '').split('\n'))]
      .map((s: string) => String(s || '').trim()).filter(Boolean);
    await execute('DELETE FROM product_images WHERE product_id=:id', { id: Number(id) });
    for (let i = 0; i < urls.length; i++)
      await execute('INSERT INTO product_images (product_id,image_url,is_primary,sort_order) VALUES (:id,:url,:p,:s)', { id: Number(id), url: urls[i], p: i === 0 ? 1 : 0, s: i });
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ error: dbError(e) }, { status: 500 }); }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isDbConfigured()) return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  const { id } = await params;
  try { await execute('DELETE FROM products WHERE id=:id', { id: Number(id) }); return NextResponse.json({ ok: true }); }
  catch (e) { return NextResponse.json({ error: dbError(e) }, { status: 500 }); }
}
