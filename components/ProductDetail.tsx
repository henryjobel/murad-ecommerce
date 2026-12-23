'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { collectionBySlug, colorName, money, productSlug, products as staticProducts, styles, type Product } from './data';
import { PageShell, ProductCard, Reveal, SectionTitle, ease, useShop } from './shop';

export default function ProductDetail({ product, allProducts }: { product: Product; allProducts?: Product[] }) {
  const products = allProducts?.length ? allProducts : staticProducts;
  const { add } = useShop();
  const router = useRouter();
  const gallery = useMemo(() => {
    const others = products.filter(p => p.id !== product.id).slice(0, 2).map(p => p.img);
    return [product.img, product.img2, ...others];
  }, [product, products]);
  const [active, setActive] = useState(0);
  const [color, setColor] = useState(0);
  const [size, setSize] = useState('M');
  const [qty, setQty] = useState(1);
  const [acc, setAcc] = useState(0);
  const [copied, setCopied] = useState(false);
  const related = [...products.filter(p => p.id !== product.id && !p.soldOut && p.collection === product.collection), ...products.filter(p => p.id !== product.id && !p.soldOut && p.collection !== product.collection)].slice(0, 4);
  const save = product.compare ? product.compare - product.price : 0;
  const savePct = product.compare ? Math.round(save / product.compare * 100) : 0;

  const buyNow = () => { add(product, qty, product.swatches[color], size, false); router.push('/checkout'); };
  const share = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };

  return (
    <PageShell>
      <motion.div initial={{ y: 16 }} animate={{ y: 0 }} transition={{ duration: 0.7, ease }} className="px-4 md:px-8 pt-6 md:pt-8 pb-24 lg:pb-20 max-w-[1500px] mx-auto w-full">
        <nav className="text-[13px] font-medium uppercase tracking-[.04em] text-[#666] flex flex-wrap gap-2">
          <Link href="/" className="hover:text-black">Home</Link><span>/</span>
          <Link href="/shop" className="hover:text-black">Shop</Link><span>/</span>
          <Link href={`/shop?category=${product.collection}`} className="hover:text-black">{collectionBySlug(product.collection)?.name}</Link><span>/</span>
          <span className="text-black">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 mt-6 md:mt-8">
          {/* Gallery */}
          <div>
            <div className="relative bg-white border border-line aspect-square overflow-hidden group">
              {product.badge && <span className="absolute top-0 left-0 z-10 bg-black text-white text-[12px] font-semibold px-2.5 py-1">{product.badge}</span>}
              <AnimatePresence mode="wait">
                <motion.img key={active} src={gallery[active]} alt={product.name}
                  initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease }}
                  className="absolute inset-0 w-full h-full object-contain bg-white p-6 sm:p-10 md:p-14 group-hover:scale-[1.04] transition-transform duration-700" />
              </AnimatePresence>
              <div className="absolute inset-y-0 left-3 right-3 flex items-center justify-between pointer-events-none">
                <button aria-label="Previous image" onClick={() => setActive((active - 1 + gallery.length) % gallery.length)} className="pointer-events-auto w-11 h-11 bg-white border border-line grid place-items-center hover:bg-black hover:text-white transition">←</button>
                <button aria-label="Next image" onClick={() => setActive((active + 1) % gallery.length)} className="pointer-events-auto w-11 h-11 bg-white border border-line grid place-items-center hover:bg-black hover:text-white transition">→</button>
              </div>
            </div>
            <div className="flex gap-3 mt-4 overflow-x-auto no-scrollbar pb-1">
              {gallery.map((src, i) => (
                <button key={i} onClick={() => setActive(i)} aria-label={`Image ${i + 1}`}
                  className={`w-[72px] h-[72px] md:w-[84px] md:h-[84px] shrink-0 border bg-white p-2 transition ${active === i ? 'border-black' : 'border-line hover:border-black/50'}`}>
                  <img src={src} alt="" className="w-full h-full object-contain bg-white" />
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[.14em] text-[#666]">Aesty</p>
            <h1 className="font-serif-d uppercase text-[28px] sm:text-[34px] md:text-[42px] leading-tight mt-2">{product.name}</h1>
            <p className="mt-3 text-[13px] font-semibold uppercase tracking-[.12em] text-[#666]">{styles.find(st => st.slug === product.category)?.name} · Aesty Lifestyle</p>
            <p className="mt-5 flex items-center gap-3 flex-wrap">
              <span className="text-[26px] font-bold">{money(product.price)}</span>
              {product.compare && <span className="text-[#888] line-through text-[20px]">{money(product.compare)}</span>}
              {save > 0 && <span className="bg-black text-white text-[12px] font-semibold uppercase px-2.5 py-1">Save {money(save)} ({savePct}%)</span>}
            </p>
            <p className="mt-4 text-[14px] font-semibold uppercase tracking-[.06em]">
              {product.soldOut
                ? <span className="text-sale">● Sold out</span>
                : <span className="text-[#1E7B34]">● In stock, ready to ship</span>}
            </p>
            <p className="text-[16px] font-normal text-[#444] leading-relaxed mt-5 max-w-[560px]">{product.desc} Crafted from premium leather with polished hardware, a soft lined interior and the quiet confidence Aesty is known for.</p>

            <p className="text-[13px] font-semibold uppercase tracking-[.1em] mt-8 mb-3">Color — {colorName(product.swatches[color])}</p>
            <div className="flex gap-2">{product.swatches.map((c, i) => (
              <button key={c} aria-label={colorName(c)} onClick={() => setColor(i)}
                className={`w-11 h-11 md:w-9 md:h-9 rounded-full border border-line transition ${color === i ? 'ring-2 ring-black ring-offset-2' : 'hover:ring-1 hover:ring-black hover:ring-offset-2'}`} style={{ background: c }} />
            ))}</div>

            <p className="text-[13px] font-semibold uppercase tracking-[.1em] mt-7 mb-3">Size</p>
            <div className="flex gap-2">{['S', 'M', 'L'].map(s => (
              <button key={s} onClick={() => setSize(s)} className={`px-6 min-h-[48px] border text-[13px] font-semibold transition ${size === s ? 'bg-black text-white border-black' : 'border-line hover:border-black'}`}>{s}</button>
            ))}</div>

            <div className="flex gap-3 mt-9">
              <div className="flex items-center border border-black">
                <button className="px-4 py-4" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
                <span className="w-8 text-center font-semibold">{qty}</span>
                <button className="px-4 py-4" onClick={() => setQty(qty + 1)} aria-label="Increase quantity">+</button>
              </div>
              {product.soldOut
                ? <Link href={`/shop?category=${product.collection}`} className="flex-1 bg-black text-white text-[13px] font-semibold uppercase tracking-[.12em] hover:bg-black/80 transition grid place-items-center">Sold Out — Shop Similar</Link>
                : <button type="button" onClick={() => add(product, qty, product.swatches[color], size)} className="flex-1 bg-black text-white text-[13px] font-semibold uppercase tracking-[.12em] hover:bg-black/80 transition">Add to Cart — {money(product.price * qty)}</button>}
            </div>
            {!product.soldOut && (
              <button type="button" onClick={buyNow} className="w-full border border-black text-[13px] font-semibold uppercase tracking-[.12em] py-4 mt-3 hover:bg-black hover:text-white transition">Buy It Now</button>
            )}

            <div className="grid grid-cols-3 gap-2 md:gap-3 mt-9 text-center">
              {[['✦', 'Free Shipping', 'Over ৳5,000'], ['⬢', 'Cash on Delivery', 'All over Bangladesh'], ['↩', 'Easy Returns', '30 days']].map(([icon, h, s]) => (
                <div key={h} className="border border-line py-4 px-2">
                  <p className="text-[18px]">{icon}</p>
                  <p className="text-[10px] md:text-[12px] font-semibold uppercase tracking-[.04em] md:tracking-[.06em] mt-1 leading-snug">{h}</p>
                  <p className="text-[12px] text-[#666]">{s}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-7 text-[13px] font-medium uppercase">
              <button onClick={share} className="link-underline">{copied ? 'Link Copied ✓' : 'Share'}</button>
              <span className="text-[#666] normal-case tracking-normal">SKU: AES-{product.id.toUpperCase()} · Category: {collectionBySlug(product.collection)?.name}</span>
            </div>

            <div className="mt-9 divide-y divide-line border-y border-line">
              {[
                ['Description', `${product.desc} Premium full-grain leather, suede-lined interior with zip pocket, magnetic closure and detachable shoulder strap. Designed in our atelier for everyday luxury.`],
                ['Shipping & Returns', 'Orders ship within 1–2 business days. Standard delivery ৳120 (free over ৳5,000), Express ৳240. Cash on Delivery available across Bangladesh. 30-day returns on unused items with original packaging.'],
                ['Care', 'Wipe with a soft dry cloth. Condition leather every few months, store in the dust bag away from direct sunlight, and keep away from water and perfume.'],
              ].map(([h, body], i) => (
                <div key={h}>
                  <button className="w-full flex justify-between py-5 text-[14px] font-semibold uppercase tracking-[.06em]" onClick={() => setAcc(acc === i ? -1 : i)}>{h}<span>{acc === i ? '−' : '+'}</span></button>
                  <AnimatePresence initial={false}>
                    {acc === i && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease }} className="overflow-hidden text-[15px] font-normal text-[#444] leading-relaxed pb-5">{body}</motion.p>}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {!product.soldOut && (
        <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur border-t border-line px-4 py-3 flex items-center gap-3" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
          <div className="min-w-0"><p className="font-serif-d uppercase text-[13px] truncate">{product.name}</p><p className="text-[16px] font-bold">{money(product.price)}</p></div>
          <button type="button" onClick={() => add(product, qty, product.swatches[color], size)} className="flex-1 bg-black text-white text-[13px] font-semibold uppercase tracking-[.1em] min-h-[52px]">Add to Cart</button>
        </div>
      )}
      <section className="pb-14 md:pb-[96px] px-4 md:px-8 max-w-[1500px] mx-auto w-full">
        <SectionTitle title="You May Also Like" sub="Complete the look" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-9 md:gap-x-5 md:gap-y-12 mt-12">
          {related.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
        </div>
        <Reveal className="text-center mt-14">
          <Link href="/shop" className="text-[13px] font-semibold uppercase tracking-[.1em] link-underline">View All Products</Link>
        </Reveal>
      </section>
    </PageShell>
  );
}
