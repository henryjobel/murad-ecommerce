'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { collectionCount, collections, colorName, models, money, productSlug, products, styleCount, styles, type Product } from './data';

export const ease = [0.22, 1, 0.36, 1] as const;
export const FREE_SHIPPING_THRESHOLD = 5000;
export const STANDARD_SHIPPING = 120;
export const EXPRESS_SHIPPING = 240;

export type CartItem = { id: string; qty: number; color: string; size: string; name?: string; price?: number; img?: string; slug?: string };
export const cartKey = (i: CartItem) => `${i.id}|${i.color}|${i.size}`;
export const itemProduct = (i: CartItem): Product => products.find(p => p.id === i.id) || {
  id: i.id, name: i.name || 'AESTY Bag', price: i.price || 0, img: i.img || '', img2: i.img || '',
  swatches: [i.color], desc: '', category: 'shoulder', collection: 'classic', added: 0,
};

type ShopCtx = {
  cart: CartItem[]; count: number; subtotal: number;
  cartOpen: boolean; setCartOpen: (v: boolean) => void;
  quick: Product | null; openQuick: (p: Product) => void; closeQuick: () => void;
  add: (p: Product, qty?: number, color?: string, size?: string, openDrawer?: boolean) => void;
  updateQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  discount: string; setDiscount: (v: string) => void;
  discountAmount: number; applyDiscount: (code: string) => boolean;
  badgePop: number;
};
const Ctx = createContext<ShopCtx | null>(null);
export function useShop() { const c = useContext(Ctx); if (!c) throw new Error('useShop outside provider'); return c; }

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [quick, setQuick] = useState<Product | null>(null);
  const [discount, setDiscount] = useState('');
  const [badgePop, setBadgePop] = useState(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('tannora-cart');
      const parsed = raw ? JSON.parse(raw) : []; if (Array.isArray(parsed)) setCart(parsed.filter((i: CartItem) => products.some(p => p.id === i.id) || (i.name && typeof i.price === 'number')));
      const savedCode = localStorage.getItem('tannora-discount') || '';
      setDiscount(savedCode === 'TANNORA10' ? 'AESTY10' : savedCode);
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) try { localStorage.setItem('tannora-cart', JSON.stringify(cart)); } catch {} }, [cart, loaded]);
  useEffect(() => { if (loaded) try { localStorage.setItem('tannora-discount', discount); } catch {} }, [discount, loaded]);

  const count = cart.reduce((a, i) => a + i.qty, 0);
  const subtotal = cart.reduce((a, i) => a + i.qty * itemProduct(i).price, 0);
  const discountAmount = discount === 'AESTY10' ? subtotal * 0.1 : 0;

  const add = useCallback((p: Product, qty = 1, color?: string, size = 'M', openDrawer = true) => {
    const item: CartItem = { id: p.id, qty, color: color || p.swatches[0], size, name: p.name, price: p.price, img: p.img, slug: productSlug(p) };
    setCart(c => {
      const f = c.find(i => cartKey(i) === cartKey(item));
      return f ? c.map(i => cartKey(i) === cartKey(item) ? { ...i, qty: i.qty + qty } : i) : [...c, item];
    });
    setBadgePop(b => b + 1);
    setQuick(null);
    if (openDrawer) setCartOpen(true);
  }, []);
  const updateQty = useCallback((key: string, qty: number) => {
    setCart(c => qty <= 0 ? c.filter(i => cartKey(i) !== key) : c.map(i => cartKey(i) === key ? { ...i, qty } : i));
  }, []);
  const removeItem = useCallback((key: string) => setCart(c => c.filter(i => cartKey(i) !== key)), []);
  const clearCart = useCallback(() => { setCart([]); setDiscount(''); }, []);
  const applyDiscount = useCallback((code: string) => {
    if (code.trim().toUpperCase() === 'AESTY10') { setDiscount('AESTY10'); return true; }
    return false;
  }, []);
  const openQuick = useCallback((p: Product) => setQuick(p), []);
  const closeQuick = useCallback(() => setQuick(null), []);

  return (
    <Ctx.Provider value={{ cart, count, subtotal, cartOpen, setCartOpen, quick, openQuick, closeQuick, add, updateQty, removeItem, clearCart, discount, setDiscount, discountAmount, applyDiscount, badgePop }}>
      {children}
      <QuickView />
      <CartDrawer />
    </Ctx.Provider>
  );
}

export function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return <motion.div className={className} initial={{ y: 24 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.85, delay, ease }}>{children}</motion.div>;
}
export function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (<div className="text-center px-4 overflow-hidden">
    <motion.h2 initial={{ y: '35%' }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease }} className="h2">{title}</motion.h2>
    {sub && <motion.p initial={{ y: 10 }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="sub mt-3">{sub}</motion.p>}
  </div>);
}
export function Carousel({ children, className = '', arrows = true, label }: { children: React.ReactNode; className?: string; arrows?: boolean; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; sl: number; moved: boolean } | null>(null);
  const scrollBy = (dir: number) => { const el = ref.current; if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' }); };
  return (
    <div className="relative">
      {arrows && (
        <div className="flex justify-end gap-2 px-4 md:px-8 mb-4 md:mb-5">
          <button aria-label={`Previous ${label}`} onClick={() => scrollBy(-1)} className="w-11 h-11 border border-black grid place-items-center hover:bg-black hover:text-white transition">←</button>
          <button aria-label={`Next ${label}`} onClick={() => scrollBy(1)} className="w-11 h-11 border border-black grid place-items-center hover:bg-black hover:text-white transition">→</button>
        </div>
      )}
      <div ref={ref}
        className={`flex gap-3 md:gap-5 overflow-x-auto no-scrollbar px-4 md:px-8 cursor-grab snap-x snap-mandatory md:snap-none [touch-action:pan-x_pan-y] active:cursor-grabbing select-none ${className}`}
        onPointerDown={e => { drag.current = { x: e.clientX, sl: ref.current!.scrollLeft, moved: false }; }}
        onPointerMove={e => { if (!drag.current || !ref.current) return; const dx = e.clientX - drag.current.x; if (Math.abs(dx) > 14) drag.current.moved = true; ref.current.scrollLeft = drag.current.sl - dx; }}
        onPointerUp={() => { setTimeout(() => { drag.current = null; }, 0); }}
        onPointerLeave={() => { drag.current = null; }}
        onClickCapture={e => { if (drag.current?.moved) { e.preventDefault(); e.stopPropagation(); } }}>
        {children}
      </div>
    </div>
  );
}

export function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const { add, openQuick } = useShop();
  const href = `/products/${productSlug(p)}`;
  return (
    <motion.article initial={{ y: 24 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: 0.75, delay: (index % 4) * 0.09, ease }} className="group shrink-0 w-full">
      <div className="relative bg-white aspect-square overflow-hidden">
        {p.badge && <span className="absolute top-0 left-0 z-10 bg-black text-white text-[12px] font-semibold px-2.5 py-1">{p.badge}</span>}
        <Link href={href} aria-label={p.name} className="absolute inset-0">
          <img src={p.img} alt={p.name} loading="lazy" draggable={false} className={`absolute inset-0 w-full h-full object-contain bg-white p-5 sm:p-9 md:p-10 transition-all duration-300 md:group-hover:opacity-0 group-hover:scale-[1.03] ${p.soldOut ? 'opacity-60 grayscale-[.3]' : ''}`} />
          <img src={p.img2} alt="" loading="lazy" draggable={false} className="absolute inset-0 w-full h-full object-contain bg-white p-5 sm:p-9 md:p-10 opacity-0 scale-[1.03] transition-all duration-300 md:group-hover:opacity-100 group-hover:scale-100" />
        </Link>
        {/* Henry's preferred quick-view bar */}
        <button onClick={() => openQuick(p)}
          className="absolute left-0 right-0 bottom-0 z-20 bg-black/95 text-white text-[12px] md:text-[13px] font-semibold uppercase tracking-[.14em] py-3 md:py-3.5 min-h-[44px] translate-y-0 lg:translate-y-full lg:group-hover:translate-y-0 transition-transform duration-300">
          Quick View
        </button>
      </div>
      <div className="pt-3 flex flex-col gap-1 md:flex-row md:items-start md:justify-between md:gap-3">
        <h3 className="font-serif-d uppercase text-[13px] md:text-[15px] leading-snug md:truncate"><Link href={href} className="hover:opacity-60">{p.name}</Link></h3>
        {p.soldOut ? (
          <span className="text-[13px] font-semibold uppercase whitespace-nowrap text-sale shrink-0 py-1.5">Sold Out</span>
        ) : (
          <div className="relative md:h-6 md:min-w-[150px] md:text-right md:overflow-hidden shrink-0">
            <div className="transition-transform duration-300 lg:group-hover:-translate-y-6">
              <span className="text-[15px] font-bold">{money(p.price)}</span>
              {p.compare && <span className="text-[14px] text-[#888] line-through ml-2">{money(p.compare)}</span>}
            </div>
            <button type="button" onClick={() => add(p)} className="mt-1 min-h-[40px] text-left md:text-right text-[13px] md:text-[14px] font-semibold uppercase whitespace-nowrap md:absolute md:right-0 md:top-6 md:mt-0 md:min-h-0 transition-transform duration-300 lg:group-hover:-translate-y-6 hover:opacity-60">+ Add to Cart</button>
          </div>
        )}
      </div>
      <div className="flex gap-1.5 mt-2">{p.swatches.map(c => <span key={c} className="w-4 h-4 rounded-full border border-line" style={{ background: c }} />)}</div>
    </motion.article>
  );
}

export function Header({ transparent = false }: { transparent?: boolean }) {
  const { count, setCartOpen, openQuick, badgePop } = useShop();
  const [mega, setMega] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { setMega(false); setSearch(false); setMobileMenu(false); }, [pathname]);
  const q = query.trim().toLowerCase();
  const results = q ? products.filter(p => p.name.toLowerCase().includes(q) || p.collection.includes(q) || p.category.includes(q) || p.desc.toLowerCase().includes(q)).slice(0, 6) : [];
  const solid = !transparent || scrolled || mega || search;
  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 border-b border-[#E6E6E6] ${solid ? 'bg-white' : 'bg-transparent'}`} onMouseLeave={() => setMega(false)}>
      <div className="relative flex items-center justify-between px-3 md:px-8 h-[64px] md:h-[72px]">
        <nav className="hidden lg:flex gap-6 xl:gap-9 text-[13px] font-medium tracking-[.02em] uppercase flex-1 text-[#111]">
          <Link className="link-underline" href="/">Home</Link>
          <Link className="link-underline" href="/shop" onMouseEnter={() => { setMega(true); setSearch(false); }}>Shop <span className="text-[10px]">⌄</span></Link>
          <Link className="link-underline" href="/collections">Collections</Link>
          <Link className="link-underline" href="/about">About</Link>
          <Link className="link-underline" href="/blog">Blog</Link>
          <Link className="link-underline" href="/contact">Contact</Link>
        </nav>
        <button aria-label="Menu" className="lg:hidden w-11 h-11 grid place-items-center -ml-1" onClick={() => setMobileMenu(!mobileMenu)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
        <Link href="/" aria-label="Aesty home" className="font-display uppercase whitespace-nowrap text-[24px] md:text-[32px] tracking-[.08em] leading-[1] absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 overflow-visible">Aesty</Link>
        <div className="flex items-center gap-1 md:gap-7 text-[13px] font-medium tracking-[.02em] uppercase flex-1 justify-end text-[#111]">
          <span className="hidden md:inline text-[#666]">BDT ৳</span>
          <button aria-label="Search" className="link-underline uppercase w-11 h-11 md:w-auto grid place-items-center" onClick={() => { setSearch(!search); setMega(false); }}><span className="hidden md:inline">Search</span><svg className="md:hidden" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>
          <button aria-label="Cart" className="relative w-11 h-11 grid place-items-center" onClick={() => setCartOpen(true)}>
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4"/></svg>
            <AnimatePresence>{count > 0 && <motion.span key={badgePop} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }} className="absolute top-0 right-0 bg-black text-white text-[10px] font-bold w-[18px] h-[18px] rounded-full grid place-items-center">{count}</motion.span>}</AnimatePresence>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {mega && !search && (
          <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35, ease }} className="hidden lg:block absolute top-full left-0 right-0 bg-white border-t border-[#E6E6E6] shadow-[0_30px_60px_rgba(0,0,0,0.08)] z-50">
            <div className="grid grid-cols-6 gap-0 px-8 py-10">
              <div className="pr-8"><h4 className="font-serif-d uppercase text-[18px] mb-4">Shop by Category</h4>
                <Link href="/shop" className="block text-[13px] font-medium uppercase tracking-[.02em] py-1.5 hover:opacity-60">All Products ({products.length})</Link>
                {collections.map(c => <Link key={c.slug} href={`/shop?category=${c.slug}`} className="block text-[13px] font-medium uppercase tracking-[.02em] py-1.5 hover:opacity-60">{c.name} ({collectionCount(c.slug)})</Link>)}</div>
              <div className="border-l border-[#E6E6E6] pl-8"><h4 className="font-serif-d uppercase text-[18px] mb-4">Popular Types</h4>
                {styles.filter(st => styleCount(st.slug) > 0).slice(0, 8).map(st => <Link key={st.slug} href={`/shop?style=${st.slug}`} className="block text-[13px] font-medium uppercase tracking-[.02em] py-1.5 hover:opacity-60">{st.name} ({styleCount(st.slug)})</Link>)}</div>
              <div className="border-l border-[#E6E6E6] pl-8"><h4 className="font-serif-d uppercase text-[18px] mb-4">Discover</h4>
                <Link href="/shop?sort=newest" className="block text-[13px] font-medium uppercase tracking-[.02em] py-1.5 hover:opacity-60">New Arrivals</Link>
                <Link href="/shop?filter=bestseller" className="block text-[13px] font-medium uppercase tracking-[.02em] py-1.5 hover:opacity-60">Best Sellers</Link>
                <Link href="/shop?sale=1" className="block text-[13px] font-medium uppercase tracking-[.02em] py-1.5 hover:opacity-60">Sale</Link>
                <Link href="/shop?style=gift" className="block text-[13px] font-medium uppercase tracking-[.02em] py-1.5 hover:opacity-60">Gift Cards</Link>
                <Link href="/blog" className="block text-[13px] font-medium uppercase tracking-[.02em] py-1.5 hover:opacity-60">Journal</Link></div>
              {([['/shop?sort=newest', 'New Arrivals'], ['/shop?filter=bestseller', 'Best Sellers'], ['/shop?sale=1', 'Sale']] as [string, string][]).map(([href, label], i) => (
                <Link key={label} href={href} className="group relative overflow-hidden aspect-[4/5] ml-5">
                  <img src={models.mega[i]} alt={label} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent text-white font-serif-d uppercase text-[20px] px-4 pt-10 pb-3">{label}</span>
                </Link>
              ))}
            </div>
            <div className="border-t border-[#E6E6E6] overflow-hidden py-3"><div className="flex whitespace-nowrap animate-marquee text-[13px] font-medium uppercase tracking-[.08em]">
              {[0, 1].map(k => <span key={k} className="flex">{Array.from({ length: 6 }).map((_, i) => <span key={i} className="mx-10">✦ Free Shipping Over ৳5,000&nbsp;&nbsp;✦ Easy Returns&nbsp;&nbsp;✦ Secure Payment</span>)}</span>)}
            </div></div>
          </motion.div>
        )}
        {search && !mega && (
          <motion.div initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ duration: 0.45, ease }} className="absolute top-0 left-0 right-0 bg-white border-b border-[#E6E6E6] px-4 md:px-8 py-6 md:py-8 z-[60] shadow-[0_30px_60px_rgba(0,0,0,0.08)] max-h-[92svh] overflow-y-auto">
            <div className="flex items-center gap-3 md:gap-6">
              <span className="hidden sm:inline text-[13px] font-medium uppercase shrink-0">Search</span>
              <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search for..." className="flex-1 text-[18px] font-medium outline-none placeholder:text-muted border-b border-line pb-2 bg-transparent min-w-0" />
              <button aria-label="Close search" className="text-[20px] w-11 h-11 grid place-items-center shrink-0" onClick={() => { setSearch(false); setQuery(''); }}>✕</button>
            </div>
            <p className="text-[13px] font-medium uppercase mt-7 text-[#555]">Popular Searches</p>
            <div className="flex flex-wrap gap-x-8 gap-y-2 mt-3">
              {['Saree', 'Jewellery', 'Lipstick', 'Dress', 'Bag', 'Perfume'].map(t => <button key={t} onClick={() => setQuery(t)} className="text-[15px] font-medium link-underline">{t}</button>)}
            </div>
            {query.trim() && (
              <div className="mt-7 divide-y divide-line border-t border-line">
                {results.length === 0 && <p className="py-5 text-[15px] text-[#555]">No products found for “{query}”.</p>}
                {results.map(p => (
                  <Link key={p.id} href={`/products/${productSlug(p)}`} onClick={() => { setSearch(false); setQuery(''); }} className="w-full flex items-center gap-4 py-3 text-left hover:bg-backdrop px-2 transition">
                    <img src={p.img} alt="" className="w-14 h-14 object-contain bg-white border border-line p-1" />
                    <span className="flex-1 font-serif-d uppercase text-[15px]">{p.name}</span>
                    <span className="text-[15px] font-bold">{money(p.price)}</span>
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        )}
        {mobileMenu && (
          <motion.nav initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="lg:hidden bg-white border-t border-line px-4 py-4 flex flex-col text-[16px] font-medium uppercase max-h-[calc(100svh-64px)] overflow-y-auto">
            {[['Home','/'],['Shop All','/shop'],['Categories','/collections'],['About','/about'],['Blog','/blog'],['Contact','/contact']].map(([l,href]) => <Link key={href} href={href} onClick={() => setMobileMenu(false)} className="flex items-center justify-between min-h-[52px] border-b border-line">{l}<span>→</span></Link>)}
            <p className="text-[12px] font-semibold tracking-[.14em] text-[#666] mt-5 mb-1">Shop by Category</p>
            {collections.map(c => <Link key={c.slug} href={`/shop?category=${c.slug}`} onClick={() => setMobileMenu(false)} className="flex items-center justify-between min-h-[48px] border-b border-line text-[15px] normal-case font-normal">{c.name}<span className="text-[#666]">({collectionCount(c.slug)})</span></Link>)}
            <Link href="/cart" onClick={() => setMobileMenu(false)} className="flex items-center justify-between min-h-[52px] mt-2">Cart ({count})<span>→</span></Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export function Footer() {
  const [subscribed, setSubscribed] = useState(false);
  return (
    <footer className="bg-[#0A0A0A] text-white overflow-hidden">
      <div className="grid md:grid-cols-12 gap-9 md:gap-10 px-4 md:px-8 pt-12 md:pt-16 pb-10 md:pb-12">
        <div className="md:col-span-5">
          <h3 className="font-serif-d uppercase text-[24px] leading-snug">Sign up to receive our promotions and news</h3>
          <p className="text-[12px] font-semibold uppercase tracking-[.28em] mt-4 text-white/70">Where aesthetic meets everyday</p>
          <p className="text-[13px] font-medium uppercase tracking-[.08em] mt-3 text-white/80">Sign up to our newsletter</p>
          {subscribed ? <p className="mt-8 text-[18px] font-semibold uppercase">Thank you — welcome to Aesty.</p> : (
            <form className="mt-8 flex items-center border-b border-white/50 pb-3" onSubmit={async e => { e.preventDefault(); const email=(e.currentTarget.querySelector('input[type=email]') as HTMLInputElement)?.value||''; const r=await fetch('/api/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})}); if(r.ok) setSubscribed(true); }}>
              <input required type="email" placeholder="YOUR EMAIL ADDRESS" className="flex-1 bg-transparent outline-none text-[13px] font-medium uppercase tracking-[.08em] placeholder:text-white/60 min-w-0 py-3" />
              <button aria-label="Subscribe" className="text-[22px] w-11 h-11 grid place-items-center hover:translate-x-1 transition shrink-0">→</button>
            </form>)}
        </div>
        {([['The Company', [['About Us', '/about'], ['Contact Us', '/contact'], ['FAQs', '/faq'], ['Privacy Policy', '/privacy'], ['Refund Policy', '/shipping-returns'], ['Terms of Service', '/terms']]], ['Shop', [['All Products', '/shop'], ['Jewellery', '/shop?category=jewellery'], ['Bags', '/shop?category=bags'], ['Cosmetics', '/shop?category=cosmetics'], ['Dress & Jama', '/shop?category=dress'], ['Saree', '/shop?category=saree']]]] as [string, [string, string][]][]).map(([h, links]) => (
          <div key={h} className="md:col-span-2">
            <h4 className="font-serif-d uppercase text-[24px] mb-5">{h}</h4>
            {links.map(([l, href]) => <Link key={l} href={href} className="flex items-center min-h-[44px] md:min-h-0 text-[15px] font-normal uppercase md:leading-[2.2] text-white hover:opacity-60">{l}</Link>)}
          </div>
        ))}
        <div className="md:col-span-3">
          <h4 className="font-serif-d uppercase text-[24px] mb-5">Contact Us</h4>
          <p className="text-[15px] font-normal uppercase leading-[2.2]">Dhaka<br />Bangladesh<br />Cash on Delivery<br />Nationwide</p>
          <Link href="/contact" className="inline-block mt-5 bg-white text-black text-[13px] font-semibold uppercase tracking-[.08em] px-7 py-3 hover:bg-beige transition">Contact Us</Link>
        </div>
      </div>
      <p className="text-center text-[11px] md:text-[13px] font-semibold uppercase tracking-[.22em] md:tracking-[.35em] leading-relaxed text-white/60 px-4">Where aesthetic meets everyday</p>
      <motion.h2 initial={{ y: '45%', opacity: 0.5 }} whileInView={{ y: '16%', opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease }}
        style={{ fontSize: 'clamp(88px,27vw,520px)', letterSpacing: '-.02em' }}
        className="font-display uppercase text-center leading-[0.8] whitespace-nowrap select-none">Aesty</motion.h2>
      <div className="border-t border-white/15 px-4 md:px-8 pt-5 pb-8 flex flex-wrap gap-4 items-center justify-between text-[13px] font-medium uppercase">
        <span>© 2026 AESTY — Where aesthetic meets everyday. All rights reserved.</span>
        <span className="flex items-center gap-3"><span>Bangladesh</span><span className="text-white/40">|</span><span>Prices in BDT ৳</span></span>
        <span className="flex flex-wrap gap-2">{['bKash', 'Nagad', 'COD', 'VISA', 'Mastercard', 'AMEX'].map(pay => <span key={pay} className="bg-white text-black text-[10px] font-bold px-2 py-1">{pay}</span>)}</span>
      </div>
    </footer>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="overflow-x-clip bg-white text-ink min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 pt-[64px] md:pt-[72px]">{children}</div>
      <Footer />
    </main>
  );
}

/* Quick view — Henry's preferred previous style, kept as-is */
function QuickView() {
  const { quick, closeQuick, add } = useShop();
  const [qty, setQty] = useState(1);
  const [qColor, setQColor] = useState(0);
  const [qSize, setQSize] = useState('M');
  useEffect(() => { if (quick) { setQty(1); setQColor(0); setQSize('M'); } }, [quick]);
  return (
    <AnimatePresence>
      {quick && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-black/50 grid place-items-center p-3 md:p-5" onClick={closeQuick}>
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, y: 12 }} transition={{ duration: 0.45, ease }} onClick={e => e.stopPropagation()} className="bg-white w-[94vw] max-w-[1000px] md:w-full md:h-[620px] max-h-[92svh] overflow-y-auto grid md:grid-cols-2 relative">
            <button aria-label="Close quick view" onClick={closeQuick} className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white border border-line grid place-items-center hover:bg-black hover:text-white transition">✕</button>
            <Link href={`/products/${productSlug(quick)}`} onClick={closeQuick} className="bg-white h-[240px] sm:h-[320px] md:h-auto md:min-h-[320px] block"><img src={quick.img} alt={quick.name} className="w-full h-full object-contain bg-white p-5 md:p-10" /></Link>
            <div className="p-5 sm:p-7 md:p-10 flex flex-col justify-center">
              <h3 className="font-serif-d uppercase text-[24px] md:text-[32px] leading-tight pr-10">{quick.name}</h3>
              <p className="mt-3 text-[13px] font-semibold uppercase tracking-[.12em] text-[#666]">Aesty Lifestyle · Dhaka, Bangladesh</p>
              <p className="mt-4"><span className="text-[20px] font-bold">{money(quick.price)}</span>{quick.compare && <span className="text-[#888] line-through ml-3 text-[17px]">{money(quick.compare)}</span>}</p>
              <p className="text-[15px] font-normal text-[#444] leading-relaxed mt-4">{quick.desc}</p>
              <p className="text-[13px] font-semibold uppercase tracking-[.1em] mt-7 mb-3">Color — {colorName(quick.swatches[qColor])}</p>
              <div className="flex gap-2">{quick.swatches.map((c, i) => <button key={c} aria-label={colorName(c)} onClick={() => setQColor(i)} className={`w-8 h-8 rounded-full border border-line transition ${qColor === i ? 'ring-2 ring-black ring-offset-2' : 'hover:ring-1 hover:ring-black hover:ring-offset-2'}`} style={{ background: c }} />)}</div>
              <p className="text-[13px] font-semibold uppercase tracking-[.1em] mt-6 mb-3">Size</p>
              <div className="flex gap-2">{['S', 'M', 'L'].map(s => <button key={s} onClick={() => setQSize(s)} className={`px-4 py-2.5 rounded-full border text-[13px] font-semibold transition ${qSize === s ? 'bg-black text-white border-black' : 'border-line hover:border-black'}`}>{s}</button>)}</div>
              <div className="flex gap-2 md:gap-3 mt-8">
                <div className="flex items-center border border-black rounded-full shrink-0">
                  <button className="px-4 py-3.5" onClick={() => setQty(Math.max(1, qty - 1))}>−</button><span className="w-8 text-center font-semibold">{qty}</span><button className="px-4 py-3.5" onClick={() => setQty(qty + 1)}>+</button>
                </div>
                {quick.soldOut
                  ? <Link href="/shop" onClick={closeQuick} className="flex-1 bg-black text-white text-[13px] font-semibold uppercase tracking-[.1em] rounded-full hover:bg-black/80 transition grid place-items-center">Sold Out — Shop Similar</Link>
                  : <button type="button" onClick={() => add(quick, qty, quick.swatches[qColor], qSize)} className="flex-1 bg-black text-white text-[13px] font-semibold uppercase tracking-[.1em] rounded-full hover:bg-black/80 transition">Add to Cart</button>}
              </div>
              <Link href={`/products/${productSlug(quick)}`} onClick={closeQuick} className="text-[13px] font-semibold uppercase tracking-[.08em] link-underline self-start mt-6">View Full Details</Link>
              <p className="text-[13px] text-[#666] mt-4">Free shipping over ৳5,000 · 30-day returns</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CartDrawer() {
  const { cart, count, subtotal, cartOpen, setCartOpen, add, updateQty, removeItem } = useShop();
  const router = useRouter();
  const [upsellShift, setUpsellShift] = useState(0);
  const [cartAcc, setCartAcc] = useState(-1);
  const threshold = FREE_SHIPPING_THRESHOLD;
  const go = (href: string) => { setCartOpen(false); router.push(href); };
  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[85] bg-black/45" onClick={() => setCartOpen(false)} />
          <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.42, ease }} className="fixed top-0 right-0 bottom-0 z-[90] w-[92vw] max-w-[460px] bg-white flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-4 md:px-6 h-[68px] md:h-[76px] border-b border-line shrink-0">
              <h3 className="font-serif-d uppercase text-[28px]">Your Cart ({count})</h3>
              <button aria-label="Close cart" onClick={() => setCartOpen(false)} className="w-10 h-10 rounded-full border border-line grid place-items-center hover:bg-black hover:text-white transition">✕</button>
            </div>
            <div className="px-4 md:px-6 py-4 md:py-5 border-b border-line shrink-0">
              <p className="text-[13px] font-semibold uppercase">{subtotal >= threshold ? 'You have unlocked free shipping!' : `You are ${money(threshold - subtotal)} away from free shipping!`}</p>
              <div className="h-[4px] bg-line mt-3 overflow-hidden"><motion.div className="h-full bg-black" animate={{ width: `${Math.min(100, subtotal / threshold * 100)}%` }} transition={{ duration: 0.7, ease }} /></div>
            </div>
            <div className="flex-1 overflow-y-auto px-4 md:px-6 py-5 md:py-6">
              {cart.length === 0 ? (
                <div className="text-center pt-14"><p className="font-serif-d uppercase text-[24px]">Your cart is empty</p>
                  <button onClick={() => go('/shop')} className="text-[13px] font-semibold uppercase link-underline mt-5">Continue Shopping</button></div>
              ) : cart.map(item => {
                const p = itemProduct(item);
                return (
                  <div key={cartKey(item)} className="flex gap-4 mb-6">
                    <Link href={`/products/${productSlug(p)}`} onClick={() => setCartOpen(false)}><img src={p.img} alt={p.name} className="w-[72px] h-[88px] md:w-[84px] md:h-[100px] object-contain bg-white border border-line p-1" /></Link>
                    <div className="flex-1">
                      <div className="flex justify-between gap-3"><h4 className="font-serif-d uppercase text-[15px] leading-snug">{p.name}</h4>
                        <button aria-label="Remove" onClick={() => removeItem(cartKey(item))}>✕</button></div>
                      <p className="text-[13px] text-[#666] mt-1">{colorName(item.color)} / Size {item.size}</p>
                      <p className="text-[15px] font-bold mt-1">{money(p.price)}</p>
                      <div className="flex items-center border border-black w-fit mt-3">
                        <button className="px-3 py-1.5" onClick={() => updateQty(cartKey(item), item.qty - 1)}>−</button>
                        <span className="w-7 text-center text-[14px] font-semibold">{item.qty}</span>
                        <button className="px-3 py-1.5" onClick={() => updateQty(cartKey(item), item.qty + 1)}>+</button>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div className="flex items-center justify-between mt-10 mb-4">
                <h4 className="font-serif-d uppercase text-[18px]">You may also like these</h4>
                <span className="flex gap-2">
                  <button aria-label="Previous suggestions" onClick={() => setUpsellShift(s => Math.min(0, s + 180))} className="w-9 h-9 border border-black grid place-items-center hover:bg-black hover:text-white">←</button>
                  <button aria-label="Next suggestions" onClick={() => setUpsellShift(s => Math.max(-360, s - 180))} className="w-9 h-9 border border-black grid place-items-center hover:bg-black hover:text-white">→</button>
                </span>
              </div>
              <div className="overflow-hidden"><motion.div animate={{ x: upsellShift }} transition={{ duration: 0.5, ease }} className="flex gap-4">
                {products.slice(6, 12).map(p => (
                  <div key={p.id} className="shrink-0 w-[140px]">
                    <img src={p.img} alt={p.name} className="w-full aspect-square object-contain bg-white border border-line p-2" />
                    <p className="font-serif-d uppercase text-[12px] truncate mt-2">{p.name}</p>
                    <p className="text-[14px] font-bold mt-1">{money(p.price)}</p>
                    <button type="button" onClick={() => add(p)} className="w-full border border-black text-[12px] font-semibold uppercase tracking-[.08em] py-2 mt-2 hover:bg-black hover:text-white transition">Add to Cart</button>
                  </div>))}
              </motion.div></div>
              <div className="mt-8 divide-y divide-line border-y border-line">
                {([['Add Order Note', 'Add a note on the cart page.'], ['Discount Code', 'Use AESTY10 on the cart page for 10% off.']] as [string, string][]).map(([h, body], i) => (
                  <div key={h}>
                    <button className="w-full flex justify-between py-4 text-[13px] font-semibold uppercase" onClick={() => setCartAcc(cartAcc === i ? -1 : i)}>{h}<span>{cartAcc === i ? '−' : '+'}</span></button>
                    <AnimatePresence initial={false}>{cartAcc === i && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden text-[14px] pb-4">{body}</motion.p>}</AnimatePresence>
                  </div>))}
              </div>
            </div>
            <div className="border-t border-line px-4 md:px-6 py-5 md:py-6 shrink-0">
              <div className="flex justify-between mb-5"><span className="text-[13px] font-semibold uppercase">Subtotal</span><span className="text-[18px] font-bold">{money(subtotal)}</span></div>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => go('/cart')} className="border border-black text-[13px] font-semibold uppercase tracking-[.08em] py-4 hover:bg-black hover:text-white transition">View Cart</button>
                <button onClick={() => go('/checkout')} className="bg-black text-white text-[13px] font-semibold uppercase tracking-[.08em] py-4 hover:bg-black/80 transition">Check Out</button>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
