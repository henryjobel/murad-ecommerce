'use client';
import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { collectionBySlug, collections, colorName, money, styles, type Product } from './data';
import { PageShell, ProductCard, ease } from './shop';

type Sort = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'name';
const PRICE_RANGES: [string, number, number][] = [
  ['all', 0, Infinity], ['under-1000', 0, 1000], ['1000-2000', 1000, 2000], ['2000-3500', 2000, 3500], ['over-3500', 3500, Infinity],
];
const rangeLabel = (k: string) => k === 'all' ? 'All Prices' : k === 'under-1000' ? 'Under ৳1,000' : k === 'over-3500' ? 'Over ৳3,500' : `৳${Number(k.split('-')[0]).toLocaleString()} – ৳${Number(k.split('-')[1]).toLocaleString()}`;


function ShopInner({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const [collection, setCollection] = useState(params.get('collection') || params.get('category') || 'all');
  const [style, setStyle] = useState(params.get('style') || 'all');
  const [sort, setSort] = useState<Sort>((params.get('sort') as Sort) || 'featured');
  const [saleOnly, setSaleOnly] = useState(params.get('sale') === '1');
  const [bestsellerOnly, setBestsellerOnly] = useState(params.get('filter') === 'bestseller');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceRange, setPriceRange] = useState('all');
  const [color, setColor] = useState('');
  const [query, setQuery] = useState(params.get('q') || '');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visible, setVisible] = useState(12);

  const activeCollection = collection !== 'all' ? collectionBySlug(collection) : undefined;
  const heading = activeCollection ? activeCollection.name
    : style !== 'all' ? (styles.find(s => s.slug === style)?.name || 'Shop All')
    : saleOnly ? 'Sale' : bestsellerOnly ? 'Best Sellers' : sort === 'newest' ? 'New Arrivals' : 'Shop All';

  const list = useMemo(() => {
    const [, lo, hi] = PRICE_RANGES.find(r => r[0] === priceRange) || PRICE_RANGES[0];
    const q = query.trim().toLowerCase();
    let items = products.filter(p =>
      (collection === 'all' || p.collection === collection) &&
      (style === 'all' || p.category === style) &&
      (!saleOnly || p.compare) &&
      (!bestsellerOnly || p.bestseller) &&
      (!inStockOnly || !p.soldOut) &&
      p.price >= lo && p.price <= hi &&
      (!color || p.swatches.includes(color)) &&
      (!q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)));
    items = [...items];
    if (sort === 'price-asc') items.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') items.sort((a, b) => b.price - a.price);
    if (sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'newest') items.sort((a, b) => b.added - a.added);
    return items;
  }, [collection, style, saleOnly, bestsellerOnly, inStockOnly, priceRange, color, query, sort]);

  const hasFilters = collection !== 'all' || style !== 'all' || saleOnly || bestsellerOnly || inStockOnly || priceRange !== 'all' || color || query;
  const clear = () => { setCollection('all'); setStyle('all'); setSaleOnly(false); setBestsellerOnly(false); setInStockOnly(false); setPriceRange('all'); setColor(''); setQuery(''); setVisible(12); };
  const resetVisible = () => setVisible(12);

  const filterPanel = (
    <div className="space-y-9">
      <div>
        <h3 className="text-[13px] font-semibold uppercase tracking-[.12em] mb-4">Category</h3>
        <button onClick={() => { setCollection('all'); resetVisible(); }} className={`flex items-center min-h-[44px] md:min-h-0 md:py-1.5 text-[15px] ${collection === 'all' ? 'font-bold underline underline-offset-4' : 'hover:opacity-60'}`}>All Products ({products.length})</button>
        {collections.map(c => (
          <button key={c.slug} onClick={() => { setCollection(c.slug); resetVisible(); }} className={`flex items-center min-h-[44px] md:min-h-0 md:py-1.5 text-[15px] text-left ${collection === c.slug ? 'font-bold underline underline-offset-4' : 'hover:opacity-60'}`}>{c.name} ({products.filter(p => p.collection === c.slug).length})</button>
        ))}
      </div>
      <div>
        <h3 className="text-[13px] font-semibold uppercase tracking-[.12em] mb-4">Type</h3>
        <button onClick={() => { setStyle('all'); resetVisible(); }} className={`flex items-center min-h-[44px] md:min-h-0 md:py-1.5 text-[15px] ${style === 'all' ? 'font-bold underline underline-offset-4' : 'hover:opacity-60'}`}>All Types</button>
        {styles.filter(s => products.filter(p => p.category === s.slug && (collection === 'all' || p.collection === collection)).length > 0).map(s => (
          <button key={s.slug} onClick={() => { setStyle(s.slug); resetVisible(); }} className={`flex items-center min-h-[44px] md:min-h-0 md:py-1.5 text-[15px] ${style === s.slug ? 'font-bold underline underline-offset-4' : 'hover:opacity-60'}`}>{s.name} ({products.filter(p => p.category === s.slug && (collection === 'all' || p.collection === collection)).length})</button>
        ))}
      </div>
      <div>
        <h3 className="text-[13px] font-semibold uppercase tracking-[.12em] mb-4">Price</h3>
        {PRICE_RANGES.map(([k]) => (
          <label key={k} className="flex items-center gap-3 min-h-[44px] md:min-h-0 md:py-1.5 text-[15px] cursor-pointer">
            <input type="radio" name="price" checked={priceRange === k} onChange={() => { setPriceRange(k); resetVisible(); }} className="accent-black w-4 h-4" />{rangeLabel(k)}
          </label>
        ))}
      </div>
      <div>
        <h3 className="text-[13px] font-semibold uppercase tracking-[.12em] mb-4">Color{color ? ` — ${colorName(color)}` : ''}</h3>
        <div className="flex flex-wrap gap-2">
          {[...new Set(products.flatMap(p => p.swatches))].map(c => (
            <button key={c} aria-label={colorName(c)} title={colorName(c)} onClick={() => { setColor(color === c ? '' : c); resetVisible(); }}
              className={`w-8 h-8 rounded-full border border-line transition ${color === c ? 'ring-2 ring-black ring-offset-2' : 'hover:ring-1 hover:ring-black hover:ring-offset-2'}`} style={{ background: c }} />
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <h3 className="text-[13px] font-semibold uppercase tracking-[.12em]">Availability</h3>
        <label className="flex items-center gap-3 text-[15px] cursor-pointer"><input type="checkbox" checked={inStockOnly} onChange={e => { setInStockOnly(e.target.checked); resetVisible(); }} className="accent-black w-4 h-4" /> In Stock Only</label>
        <label className="flex items-center gap-3 text-[15px] cursor-pointer"><input type="checkbox" checked={saleOnly} onChange={e => { setSaleOnly(e.target.checked); resetVisible(); }} className="accent-black w-4 h-4" /> On Sale</label>
        <label className="flex items-center gap-3 text-[15px] cursor-pointer"><input type="checkbox" checked={bestsellerOnly} onChange={e => { setBestsellerOnly(e.target.checked); resetVisible(); }} className="accent-black w-4 h-4" /> Best Sellers</label>
      </div>
      {hasFilters && <button onClick={clear} className="border border-black text-[12px] font-semibold uppercase tracking-[.1em] px-6 py-3 hover:bg-black hover:text-white transition">Clear All Filters</button>}
    </div>
  );

  return (
    <div>
      {/* Header band */}
      <section className="bg-[#EFEBE4] px-4 md:px-8 py-12 md:py-20 text-center">
        <nav className="text-[12px] font-semibold uppercase tracking-[.14em] text-[#666] flex justify-center gap-2">
          <Link href="/" className="hover:text-black">Home</Link><span>/</span><span className="text-black">Shop</span>
        </nav>
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="h2 mt-5">{heading}</motion.h1>
        <p className="text-[13px] font-semibold uppercase tracking-[.28em] text-[#666] mt-4">Where aesthetic meets everyday</p>
        {activeCollection && <p className="text-[16px] font-normal text-[#444] mt-4 max-w-xl mx-auto">{activeCollection.desc}</p>}
      </section>

      <div className="px-4 md:px-8 py-8 md:py-12 max-w-[1500px] mx-auto w-full grid lg:grid-cols-[240px_1fr] gap-8 lg:gap-12">
        <aside className="hidden lg:block"><div className="sticky top-24">{filterPanel}</div></aside>

        <div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4 md:mx-0 md:px-0">
            <button onClick={() => { setCollection('all'); setStyle('all'); resetVisible(); }} className={`shrink-0 border px-4 min-h-[44px] text-[12px] font-semibold uppercase tracking-[.08em] transition ${collection === 'all' ? 'bg-black text-white border-black' : 'border-line hover:border-black'}`}>All</button>
            {collections.map(c => (
              <button key={c.slug} onClick={() => { setCollection(c.slug); setStyle('all'); resetVisible(); }} className={`shrink-0 border px-4 min-h-[44px] text-[12px] font-semibold uppercase tracking-[.08em] transition ${collection === c.slug ? 'bg-black text-white border-black' : 'border-line hover:border-black'}`}>{c.name}</button>
            ))}
          </div>
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-3 md:gap-4 border-y border-line py-4">
            <p className="text-[13px] font-semibold uppercase tracking-[.08em]">{list.length} {list.length === 1 ? 'Product' : 'Products'}</p>
            <div className="order-3 w-full sm:order-none sm:w-auto sm:flex-1 sm:min-w-[180px] sm:max-w-sm sm:ml-auto relative">
              <input value={query} onChange={e => { setQuery(e.target.value); resetVisible(); }} placeholder="Search saree, jewellery, lipstick..."
                className="w-full border border-line px-4 py-3 pr-11 outline-none focus:border-black text-[16px] md:text-[14px] font-normal bg-white min-h-[48px]" />
              {query && <button aria-label="Clear search" onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2">✕</button>}
            </div>
            <button onClick={() => setFiltersOpen(!filtersOpen)} className="lg:hidden ml-auto sm:ml-0 border border-black text-[12px] font-semibold uppercase tracking-[.1em] px-5 min-h-[48px]">Filters {filtersOpen ? '−' : '+'}</button>
            <label className="order-4 w-full sm:order-none sm:w-auto flex items-center gap-2 text-[13px] font-semibold uppercase">Sort
              <select value={sort} onChange={e => setSort(e.target.value as Sort)} className="flex-1 sm:flex-none border border-line px-3 min-h-[48px] outline-none focus:border-black text-[16px] md:text-[13px] font-medium uppercase bg-white">
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Alphabetical</option>
              </select>
            </label>
          </div>
          {filtersOpen && <div className="lg:hidden border-b border-line py-8">{filterPanel}</div>}

          {list.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-serif-d uppercase text-[28px]">No products match your filters</p>
              <p className="text-[15px] text-[#666] mt-3">Try a different category, type or price range.</p>
              <button onClick={clear} className="bg-black text-white text-[13px] font-semibold uppercase tracking-[.12em] px-10 py-4 mt-8 hover:bg-black/80 transition">Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-x-3 gap-y-9 md:gap-x-5 md:gap-y-12 mt-8 md:mt-12">
                {list.slice(0, visible).map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
              </div>
              {visible < list.length && (
                <div className="text-center mt-16">
                  <p className="text-[13px] font-semibold uppercase tracking-[.1em] text-[#666] mb-5">Showing {Math.min(visible, list.length)} of {list.length}</p>
                  <button onClick={() => setVisible(v => v + 12)} className="border border-black text-[13px] font-semibold uppercase tracking-[.12em] px-12 py-4 hover:bg-black hover:text-white transition">Load More</button>
                </div>
              )}
            </>
          )}
          <p className="text-center text-[13px] font-medium uppercase tracking-[.08em] text-[#666] mt-16">Free delivery over {money(5000)} · Cash on Delivery nationwide · 30-day returns</p>
        </div>
      </div>
    </div>
  );
}

export default function ShopClient({ products }: { products: Product[] }) {
  return <PageShell><Suspense fallback={<div className="py-32 text-center font-serif-d uppercase text-[24px]">Loading products…</div>}><ShopInner products={products} /></Suspense></PageShell>;
}
