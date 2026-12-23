import { NextResponse } from 'next/server';
import { dbError, execute, isDbConfigured, query } from '../../../../lib/db';

export const dynamic = 'force-dynamic';
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const notConfigured = () => NextResponse.json({ error: 'Database not configured. Set DB_HOST, DB_NAME, DB_USER, DB_PASSWORD and import database/schema.sql + database/seed.sql in phpMyAdmin.' }, { status: 503 });

const SELECT = `SELECT p.*, c.name AS category_name, c.slug AS category_slug, b.name AS brand_name, s.store_name AS seller_name,
  (SELECT image_url FROM product_images WHERE product_id=p.id ORDER BY is_primary DESC, sort_order ASC LIMIT 1) AS image_url
  FROM products p LEFT JOIN categories c ON c.id=p.category_id LEFT JOIN brands b ON b.id=p.brand_id LEFT JOIN sellers s ON s.id=p.seller_id`;

export async function GET(req: Request) {
  if (!isDbConfigured()) return notConfigured();
  const u = new URL(req.url);
  try {
    if (u.searchParams.get('format') === 'csv') {
      const rows = await query(`${SELECT} ORDER BY p.id DESC`);
      const cols = ['id','name','slug','sku','category_slug','collection','price','compare_price','cost_price','stock','status','featured','bestseller','is_new','image_url','description'];
      const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const csv = [cols.join(','), ...rows.map((r: any) => cols.map(c => esc(r[c])).join(','))].join('\n');
      return new Response(csv, { headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="aesty-products.csv"' } });
    }
    const page = Math.max(1, Number(u.searchParams.get('page') || 1));
    const perPage = Math.min(100, Math.max(5, Number(u.searchParams.get('perPage') || 20)));
    const q = (u.searchParams.get('q') || '').trim();
    const category = u.searchParams.get('category') || '';
    const status = u.searchParams.get('status') || '';
    const stock = u.searchParams.get('stock') || '';
    const sortMap: Record<string, string> = { newest: 'p.id DESC', oldest: 'p.id ASC', 'price-asc': 'p.price ASC', 'price-desc': 'p.price DESC', name: 'p.name ASC', stock: 'p.stock ASC' };
    const sort = sortMap[u.searchParams.get('sort') || 'newest'] || sortMap.newest;
    const where: string[] = [], params: Record<string, unknown> = {};
    if (q) { where.push('(p.name LIKE :q OR p.sku LIKE :q OR p.slug LIKE :q)'); params.q = `%${q}%`; }
    if (category) { where.push('p.category_id = :category'); params.category = Number(category); }
    if (status) { where.push('p.status = :status'); params.status = status; }
    if (stock === 'low') where.push('p.stock > 0 AND p.stock <= p.low_stock_threshold');
    if (stock === 'out') where.push('p.stock <= 0');
    if (stock === 'in') where.push('p.stock > 0');
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const [totalRows, items, alerts] = await Promise.all([
      query<{ total: number }>(`SELECT COUNT(*) AS total FROM products p ${whereSql}`, params),
      query(`${SELECT} ${whereSql} ORDER BY ${sort} LIMIT :limit OFFSET :offset`,
        { ...params, limit: perPage, offset: (page - 1) * perPage }),
      query<{ low: number; out: number }>(
        "SELECT SUM(stock>0 AND stock<=low_stock_threshold) AS `low`, SUM(stock<=0) AS `out` FROM products WHERE status='active'").catch(() => []),
    ]);
    const total = Number(totalRows[0]?.total || 0);
    return NextResponse.json({ items, total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)), alerts: alerts[0] || { low: 0, out: 0 } });
  } catch (e) { return NextResponse.json({ error: dbError(e) }, { status: 500 }); }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function validate(body: any) {
  if (!body?.name?.trim()) return 'Product name is required.';
  if (!(Number(body.price) >= 0)) return 'Valid price (BDT) is required.';
  if (body.compare_price && Number(body.compare_price) < Number(body.price)) return 'Compare price should be higher than price.';
  if (Number(body.stock || 0) < 0) return 'Stock cannot be negative.';
  return null;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function saveImages(productId: number, body: any) {
  await execute('DELETE FROM product_images WHERE product_id=:id', { id: productId });
  const urls = [body.image_url, ...(Array.isArray(body.gallery) ? body.gallery : String(body.gallery || '').split('\n'))]
    .map((s: string) => String(s || '').trim()).filter(Boolean);
  for (let i = 0; i < urls.length; i++)
    await execute('INSERT INTO product_images (product_id,image_url,is_primary,sort_order) VALUES (:id,:url,:primary,:sort)',
      { id: productId, url: urls[i], primary: i === 0 ? 1 : 0, sort: i });
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function fields(body: any) {
  return {
    name: String(body.name).trim(), slug: slugify(body.slug || body.name), sku: body.sku?.trim() || null,
    category_id: body.category_id ? Number(body.category_id) : null,
    brand_id: body.brand_id ? Number(body.brand_id) : null,
    seller_id: body.seller_id ? Number(body.seller_id) : null,
    collection: body.collection?.trim() || null, style: body.style?.trim() || null,
    price: Number(body.price), compare_price: body.compare_price ? Number(body.compare_price) : null,
    cost_price: body.cost_price ? Number(body.cost_price) : null,
    stock: Math.max(0, Math.floor(Number(body.stock || 0))),
    low_stock_threshold: Math.max(0, Math.floor(Number(body.low_stock_threshold ?? 5))),
    status: ['draft', 'active', 'archived'].includes(body.status) ? body.status : 'draft',
    featured: body.featured ? 1 : 0, bestseller: body.bestseller ? 1 : 0, is_new: body.is_new ? 1 : 0,
    description: body.description?.trim() || null,
    colors: JSON.stringify(Array.isArray(body.colors) ? body.colors : String(body.colors || '').split(',').map((s: string) => s.trim()).filter(Boolean)),
    sizes: JSON.stringify(Array.isArray(body.sizes) ? body.sizes : String(body.sizes || '').split(',').map((s: string) => s.trim()).filter(Boolean)),
  };
}

export async function POST(req: Request) {
  if (!isDbConfigured()) return notConfigured();
  try {
    const body = await req.json();
    // Bulk actions
    if (body.action === 'bulk' && Array.isArray(body.ids) && body.ids.length) {
      const ids = body.ids.map(Number).filter(Boolean);
      if (!ids.length) return NextResponse.json({ error: 'No products selected.' }, { status: 400 });
      if (body.bulkAction === 'delete') await execute(`DELETE FROM products WHERE id IN (${ids.join(',')})`);
      else if (['draft', 'active', 'archived'].includes(body.bulkAction))
        await execute(`UPDATE products SET status=:status WHERE id IN (${ids.join(',')})`, { status: body.bulkAction });
      else return NextResponse.json({ error: 'Unknown bulk action.' }, { status: 400 });
      return NextResponse.json({ ok: true, count: ids.length });
    }
    // CSV import: { action:'import', csv:'name,price,...' }
    if (body.action === 'import' && typeof body.csv === 'string') {
      const lines = body.csv.trim().split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) return NextResponse.json({ error: 'CSV needs a header row and at least one product.' }, { status: 400 });
      const split = (line: string) => line.match(/("([^"]|"")*"|[^,]*)(,|$)/g)?.map(c => c.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"')) || [];
      const header = split(lines[0]).map(h => h.trim().toLowerCase());
      let created = 0, skipped = 0;
      for (const line of lines.slice(1)) {
        const cells = split(line);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const row: any = {}; header.forEach((h, i) => row[h] = cells[i]);
        if (!row.name || !(Number(row.price) >= 0)) { skipped++; continue; }
        const f = fields({ ...row, status: row.status || 'draft' });
        const res = await execute(
          `INSERT INTO products (name,slug,sku,category_id,brand_id,seller_id,collection,style,price,compare_price,cost_price,stock,low_stock_threshold,status,featured,bestseller,is_new,description,colors,sizes)
           VALUES (:name,:slug,:sku,:category_id,:brand_id,:seller_id,:collection,:style,:price,:compare_price,:cost_price,:stock,:low_stock_threshold,:status,:featured,:bestseller,:is_new,:description,:colors,:sizes)
           ON DUPLICATE KEY UPDATE price=VALUES(price), stock=VALUES(stock), status=VALUES(status)`, f);
        if (row.image_url) await saveImages(Number(res.insertId), row);
        created++;
      }
      return NextResponse.json({ ok: true, created, skipped });
    }
    const err = validate(body);
    if (err) return NextResponse.json({ error: err }, { status: 400 });
    const f = fields(body);
    const res = await execute(
      `INSERT INTO products (name,slug,sku,category_id,brand_id,seller_id,collection,style,price,compare_price,cost_price,stock,low_stock_threshold,status,featured,bestseller,is_new,description,colors,sizes)
       VALUES (:name,:slug,:sku,:category_id,:brand_id,:seller_id,:collection,:style,:price,:compare_price,:cost_price,:stock,:low_stock_threshold,:status,:featured,:bestseller,:is_new,:description,:colors,:sizes)`, f);
    await saveImages(Number(res.insertId), body);
    await execute('INSERT INTO inventory (product_id,quantity,note) VALUES (:id,:qty,:note)', { id: res.insertId, qty: f.stock, note: 'Initial stock' }).catch(() => {});
    return NextResponse.json({ ok: true, id: res.insertId }, { status: 201 });
  } catch (e) { return NextResponse.json({ error: dbError(e) }, { status: 500 }); }
}
