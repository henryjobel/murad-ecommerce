'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { products } from '../../../components/data';
import { PageShell, ProductCard, SectionTitle, ease } from '../../../components/shop';

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'name';

export default function CollectionPage() {
  const [sort, setSort] = useState<Sort>('featured');
  const [onlySale, setOnlySale] = useState(false);
  const list = useMemo(() => {
    let items = onlySale ? products.filter(p => p.compare) : [...products];
    if (sort === 'price-asc') items.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') items.sort((a, b) => b.price - a.price);
    if (sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name));
    return items;
  }, [sort, onlySale]);

  return (
    <PageShell>
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="px-5 md:px-8 pt-10 pb-20 max-w-[1500px] mx-auto w-full">
        <nav className="text-[13px] font-medium uppercase tracking-[.04em] text-[#666] flex gap-2">
          <Link href="/" className="hover:text-black">Home</Link><span>/</span><span className="text-black">All Bags</span>
        </nav>
        <div className="mt-8"><SectionTitle title="All Bags" sub="The complete Tannora collection" /></div>

        <div className="flex flex-wrap items-center justify-between gap-4 mt-12 border-y border-line py-4">
          <p className="text-[13px] font-semibold uppercase tracking-[.08em]">{list.length} Products</p>
          <div className="flex items-center gap-5">
            <label className="flex items-center gap-2 text-[13px] font-semibold uppercase cursor-pointer">
              <input type="checkbox" checked={onlySale} onChange={e => setOnlySale(e.target.checked)} className="accent-black w-4 h-4" /> On Sale
            </label>
            <label className="flex items-center gap-2 text-[13px] font-semibold uppercase">Sort
              <select value={sort} onChange={e => setSort(e.target.value as Sort)} className="border border-line px-3 py-2 outline-none focus:border-black text-[13px] font-medium uppercase bg-white">
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Alphabetical</option>
              </select>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-12 mt-12">
          {list.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
        </div>
      </motion.div>
    </PageShell>
  );
}
