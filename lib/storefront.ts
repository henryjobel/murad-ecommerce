import { products as staticProducts, type Product } from '../components/data';
import { isDbConfigured, query } from './db';

/** Storefront product layer: MySQL when configured, built-in catalogue otherwise (Vercel keeps working). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow(r: any): Product {
  const parse = (v: unknown): string[] => {
    try { const a = typeof v === 'string' ? JSON.parse(v) : v; return Array.isArray(a) ? a.map(String) : []; } catch { return []; }
  };
  const colors = parse(r.colors);
  const price = Number(r.price), compare = r.compare_price ? Number(r.compare_price) : undefined;
  return {
    id: `db-${r.id}`, name: r.name, price, compare,
    badge: Number(r.stock) <= 0 ? 'SOLD OUT' : compare && compare > price ? `${Math.round((1 - price / compare) * 100)}% OFF` : undefined,
    img: r.image_url || '', img2: r.image2_url || r.image_url || '',
    swatches: colors.length ? colors : ['#111'],
    desc: r.description || '',
    category: r.style || r.category_slug || 'shoulder',
    collection: ['jewellery','bags','cosmetics','dress','saree','shoes','perfume'].includes(r.collection) ? r.collection : 'bags',
    isNew: Boolean(r.is_new), bestseller: Boolean(r.bestseller),
    added: Number(r.id), soldOut: Number(r.stock) <= 0,
  };
}

const SQL = `SELECT p.*, c.slug AS category_slug,
  (SELECT image_url FROM product_images WHERE product_id=p.id ORDER BY is_primary DESC, sort_order ASC LIMIT 1) AS image_url,
  (SELECT image_url FROM product_images WHERE product_id=p.id ORDER BY is_primary DESC, sort_order ASC LIMIT 1 OFFSET 1) AS image2_url
  FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.status='active' ORDER BY p.id ASC`;

export async function getStorefrontProducts(): Promise<Product[]> {
  if (!isDbConfigured()) return staticProducts;
  try {
    const rows = await query(SQL);
    if (!rows.length) return staticProducts;
    const dbProducts = rows.map(mapRow);
    const dbNames = new Set(dbProducts.map(p => p.name.toLowerCase()));
    // DB currently holds bags only; merge static lifestyle catalogue so
    // jewellery/cosmetics/dress/saree appear in shop + product pages.
    // Once seeded into DB (same names), static copies drop out automatically.
    const extras = staticProducts.filter(p => !dbNames.has(p.name.toLowerCase()));
    return [...dbProducts, ...extras];
  } catch { return staticProducts; }
}
export async function getStorefrontProduct(slug: string): Promise<Product | undefined> {
  const all = await getStorefrontProducts();
  return all.find(p => p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === slug);
}
