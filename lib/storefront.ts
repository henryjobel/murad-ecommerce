import { products as staticProducts, type Product } from '../components/data';
import { isDbConfigured, query } from './db';

/** Storefront product layer: MySQL when configured, built-in catalogue otherwise (Vercel keeps working). */

// Sidebar/shop categories. Legacy bag rows carry collection values like
// classic/timeless/premium/urban/iconic/evening (pre-lifestyle seed), which
// never match 'bags' — normalize every DB row to a known collection slug.
const KNOWN_COLLECTIONS = new Set(['jewellery', 'bags', 'cosmetics', 'dress', 'saree', 'shoes', 'perfume']);
const COLLECTION_ALIASES: Record<string, string> = {
  bag: 'bags', handbag: 'bags', handbags: 'bags',
  jewelry: 'jewellery', jewelery: 'jewellery',
  cosmetic: 'cosmetics', makeup: 'cosmetics',
  jama: 'dress', dresses: 'dress', sarees: 'saree', shoe: 'shoes', perfumes: 'perfume',
};
const STYLE_TO_COLLECTION: Record<string, string> = {
  necklace: 'jewellery', bracelet: 'jewellery', ring: 'jewellery', pendant: 'jewellery', earring: 'jewellery', earrings: 'jewellery',
  tote: 'bags', shoulder: 'bags', crossbody: 'bags', 'top-handle': 'bags', flap: 'bags', mini: 'bags', clutch: 'bags', gift: 'bags',
  makeup: 'cosmetics', lipstick: 'cosmetics', skincare: 'cosmetics',
  gown: 'dress', midi: 'dress', wrap: 'dress', trousers: 'dress', kurti: 'dress',
  jamdani: 'saree', silk: 'saree', festive: 'saree',
  heels: 'shoes', perfume: 'perfume',
};
function normalizeCollection(r: { collection?: unknown; category_slug?: unknown; style?: unknown }): string {
  // Style is authoritative: legacy seed shifted category_id by one (jewellery
  // products pointed at the Bags category), so trust style before category.
  const styleFirst = String(r.style || '').trim().toLowerCase();
  if (STYLE_TO_COLLECTION[styleFirst]) return STYLE_TO_COLLECTION[styleFirst];
  for (const raw of [r.collection, r.category_slug]) {
    const slug = String(raw || '').trim().toLowerCase();
    if (KNOWN_COLLECTIONS.has(slug)) return slug;
    if (COLLECTION_ALIASES[slug]) return COLLECTION_ALIASES[slug];
  }
  const style = String(r.style || r.category_slug || '').trim().toLowerCase();
  return STYLE_TO_COLLECTION[style] || 'bags';
}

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
    collection: normalizeCollection(r),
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
    return rows.length ? rows.map(mapRow) : staticProducts;
  } catch { return staticProducts; }
}
const slugifyName = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Legacy/shared slugs that do not match current product names.
const SLUG_ALIASES: Record<string, string> = { 'jamdani-saree-dhakai': 'pink-jamdani-style-saree' };
export async function getStorefrontProduct(slug: string): Promise<Product | undefined> {
  const all = await getStorefrontProducts();
  const target = SLUG_ALIASES[slug] || slug;
  const exact = all.find(p => slugifyName(p.name) === target);
  if (exact) return exact;
  // Fallback: best unique token overlap (>=2 shared words) so renamed DB products still open.
  const words = new Set(target.split('-').filter(w => w.length > 2));
  let best: Product | undefined; let bestScore = 1; let tied = false;
  for (const p of all) {
    const score = slugifyName(p.name).split('-').filter(w => words.has(w)).length;
    if (score > bestScore) { best = p; bestScore = score; tied = false; }
    else if (score === bestScore && score > 1) tied = true;
  }
  return tied ? undefined : best;
}
