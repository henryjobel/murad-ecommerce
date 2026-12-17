'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { articles, categories, craftedIds, handpickedIds, models, products, type Product } from './data';

const money = (n: number) => `£${n.toFixed(2)}`;
const ease = [0.22, 1, 0.36, 1] as const;
const byId = (id: string) => products.find(p => p.id === id)!;

function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return <motion.div className={className} initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.85, delay, ease }}>{children}</motion.div>;
}
function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (<div className="text-center px-5 overflow-hidden">
    <motion.h2 initial={{ y: '110%' }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease }} className="h2">{title}</motion.h2>
    {sub && <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="sub mt-3">{sub}</motion.p>}
  </div>);
}
function Countdown() {
  const [left, setLeft] = useState(526 * 86400 + 8 * 3600 + 16 * 60 + 54);
  useEffect(() => { const t = setInterval(() => setLeft(s => s - 1), 1000); return () => clearInterval(t); }, []);
  const d = Math.floor(left / 86400), h = Math.floor(left / 3600) % 24, m = Math.floor(left / 60) % 60, s = left % 60;
  const cell = (v: number, l: string, red = false) => (
    <span className={`text-center ${red ? 'text-sale' : ''}`}><b className="block text-[15px] font-bold leading-none">{v}</b><span className="text-[10px] font-semibold tracking-wider">{l}</span></span>);
  return <div className="flex justify-center gap-4 pt-4" aria-label="Sale countdown">{cell(d, 'DAYS')}{cell(h, 'HRS')}{cell(m, 'MIN')}{cell(s, 'SEC', true)}</div>;
}

/* Drag-to-scroll carousel with arrow support */
function Carousel({ children, className = '', arrows = true, label }: { children: React.ReactNode; className?: string; arrows?: boolean; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; sl: number; moved: boolean } | null>(null);
  const scrollBy = (dir: number) => { const el = ref.current; if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' }); };
  return (
    <div className="relative">
      {arrows && (
        <div className="flex justify-end gap-2 px-5 md:px-8 mb-5">
          <button aria-label={`Previous ${label}`} onClick={() => scrollBy(-1)} className="w-11 h-11 border border-black grid place-items-center hover:bg-black hover:text-white transition">←</button>
          <button aria-label={`Next ${label}`} onClick={() => scrollBy(1)} className="w-11 h-11 border border-black grid place-items-center hover:bg-black hover:text-white transition">→</button>
        </div>
      )}
      <div ref={ref}
        className={`flex gap-5 overflow-x-auto no-scrollbar px-5 md:px-8 cursor-grab active:cursor-grabbing select-none ${className}`}
        onPointerDown={e => { drag.current = { x: e.clientX, sl: ref.current!.scrollLeft, moved: false }; }}
        onPointerMove={e => { if (!drag.current || !ref.current) return; const dx = e.clientX - drag.current.x; if (Math.abs(dx) > 6) drag.current.moved = true; ref.current.scrollLeft = drag.current.sl - dx; }}
        onPointerUp={() => { setTimeout(() => { drag.current = null; }, 0); }}
        onPointerLeave={() => { drag.current = null; }}
        onClickCapture={e => { if (drag.current?.moved) { e.preventDefault(); e.stopPropagation(); } }}>
        {children}
      </div>
    </div>
  );
}

function ProductCard({ p, onAdd, onQuick, index = 0 }: { p: Product; onAdd: (p: Product) => void; onQuick: (p: Product) => void; index?: number }) {
  return (
    <motion.article initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: 0.75, delay: (index % 4) * 0.09, ease }} className="group shrink-0 w-full">
      <div className="relative bg-white aspect-square overflow-hidden cursor-pointer" onClick={() => onQuick(p)}>
        {p.badge && <span className="absolute top-0 left-0 z-10 bg-black text-white text-[12px] font-semibold px-2.5 py-1">{p.badge}</span>}
        <img src={p.img} alt={p.name} loading="lazy" draggable={false} className={`absolute inset-0 w-full h-full object-contain bg-white p-9 md:p-10 transition-all duration-300 group-hover:opacity-0 group-hover:scale-[1.03] ${p.soldOut ? 'opacity-60 grayscale-[.3]' : ''}`} />
        <img src={p.img2} alt="" loading="lazy" draggable={false} className="absolute inset-0 w-full h-full object-contain bg-white p-9 md:p-10 opacity-0 scale-[1.03] transition-all duration-300 group-hover:opacity-100 group-hover:scale-100" />
        {/* Restored previous quick-view bar (Henry's preferred style) */}
        <button onClick={e => { e.stopPropagation(); onQuick(p); }}
          className="absolute left-0 right-0 bottom-0 z-20 bg-black text-white text-[13px] font-semibold uppercase tracking-[.14em] py-3.5 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          Quick View
        </button>
      </div>
      {p.countdown && <Countdown />}
      <div className="pt-3 flex items-start justify-between gap-3">
        <h3 className="font-serif-d uppercase text-[15px] leading-snug truncate">{p.name}</h3>
        {p.soldOut ? (
          <button onClick={() => onQuick(p)} className="text-[13px] font-semibold uppercase whitespace-nowrap border border-black px-3 py-1.5 hover:bg-black hover:text-white transition shrink-0">Notify Me</button>
        ) : (
          <div className="relative h-6 min-w-[150px] text-right overflow-hidden shrink-0">
            <div className="transition-transform duration-300 group-hover:-translate-y-6">
              <span className="text-[15px] font-bold">{money(p.price)}</span>
              {p.compare && <span className="text-[14px] text-[#888] line-through ml-2">{money(p.compare)}</span>}
            </div>
            <button onClick={() => onAdd(p)} className="absolute right-0 top-6 text-[14px] font-semibold uppercase whitespace-nowrap transition-transform duration-300 group-hover:-translate-y-6 hover:opacity-60">+ Add to Cart</button>
          </div>
        )}
      </div>
      <div className="flex gap-1.5 mt-2">{p.swatches.map(c => <span key={c} className="w-4 h-4 rounded-full border border-line" style={{ background: c }} />)}</div>
    </motion.article>
  );
}
type CartItem = { p: Product; qty: number };

export default function Store() {
  const reduce = useReducedMotion();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [quick, setQuick] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [qColor, setQColor] = useState(0);
  const [qSize, setQSize] = useState('M');
  const [slide, setSlide] = useState(0);
  const [mega, setMega] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [toastIdx, setToastIdx] = useState(0);
  const [toastOn, setToastOn] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [badgePop, setBadgePop] = useState(0);
  const [upsellShift, setUpsellShift] = useState(0);
  const [cartAcc, setCartAcc] = useState(-1);
  const [scrolled, setScrolled] = useState(false);
  const [miniVideo, setMiniVideo] = useState(true);
  const count = cart.reduce((a, i) => a + i.qty, 0);
  const total = cart.reduce((a, i) => a + i.qty * i.p.price, 0);
  const threshold = 900;
  useEffect(() => { if (!sessionStorage.getItem('tannora-news-closed')) { const t = setTimeout(() => setNewsletter(true), 2600); return () => clearTimeout(t); } }, []);
  useEffect(() => { if (reduce) return; const t = setInterval(() => setSlide(s => (s + 1) % 2), 5500); return () => clearInterval(t); }, [reduce]);
  useEffect(() => {
    const show = setTimeout(() => setToastOn(true), 6500);
    const cycle = setInterval(() => { setToastOn(false); setTimeout(() => { setToastIdx(i => (i + 1) % 4); setToastOn(true); }, 600); }, 9000);
    const onScroll = () => { setShowTop(window.scrollY > 700); setScrolled(window.scrollY > 80); };
    window.addEventListener('scroll', onScroll);
    return () => { clearTimeout(show); clearInterval(cycle); window.removeEventListener('scroll', onScroll); };
  }, []);
  const add = (p: Product, q = 1) => {
    setCart(c => { const f = c.find(i => i.p.id === p.id); return f ? c.map(i => i.p.id === p.id ? { ...i, qty: i.qty + q } : i) : [...c, { p, qty: q }]; });
    setBadgePop(b => b + 1); setCartOpen(true); setQuick(null);
  };
  const openQuick = (p: Product) => { setQuick(p); setQty(1); setQColor(0); setQSize('M'); };
  const closeNewsletter = () => { setNewsletter(false); sessionStorage.setItem('tannora-news-closed', '1'); };
  const heroSlides = [
    { left: models.heroLeft, right: models.heroRight, product: byId('p6') },
    { left: models.heroLeft2, right: models.heroRight2, product: byId('p1') },
  ];
  const lookRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: lookRef, offset: ['start end', 'end start'] });
  const parallax = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [16, -16]);
  const cities = ['Bangalore, India', 'Dhaka, Bangladesh', 'London, United Kingdom', 'New York, United States'];
  const results = query.trim() ? products.filter(p => p.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6) : [];

  return (
    <main className="overflow-x-clip bg-white text-ink">
      {/* HEADER — 72px, transparent over hero, white after scroll */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 border-b border-[#E6E6E6] ${scrolled || mega || search ? 'bg-white' : 'bg-transparent'}`} onMouseLeave={() => setMega(false)}>
        <div className="relative flex items-center justify-between px-5 md:px-8 h-[72px]">
          <nav className="hidden lg:flex gap-9 text-[13px] font-medium tracking-[.02em] uppercase flex-1 text-[#111]">
            <a className="link-underline" href="#">Home <span className="text-[10px]">⌄</span></a>
            <a className="link-underline" href="#shop" onMouseEnter={() => { setMega(true); setSearch(false); }}>Shop <span className="text-[10px]">⌄</span></a>
            <a className="link-underline" href="#crafted">Product Style <span className="text-[10px]">⌄</span></a>
            <a className="link-underline" href="#journey">Pages <span className="text-[10px]">⌄</span></a>
            <a className="link-underline" href="#blog">Blog</a>
          </nav>
          <button className="lg:hidden text-[13px] font-medium uppercase" onClick={() => setMobileMenu(!mobileMenu)}>Menu</button>
          <a href="#" aria-label="Tannora home" className="font-display text-[44px] leading-[1] absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 overflow-visible">T</a>
          <div className="flex items-center gap-5 md:gap-7 text-[13px] font-medium tracking-[.02em] uppercase flex-1 justify-end text-[#111]">
            <span className="hidden md:inline">English <span className="text-[10px]">⌄</span></span>
            <button className="link-underline uppercase" onClick={() => { setSearch(!search); setMega(false); }}>Search</button>
            <button aria-label="Account" className="hidden sm:block"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/></svg></button>
            <button aria-label="Cart" className="relative" onClick={() => setCartOpen(true)}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4"/></svg>
              <AnimatePresence>{count > 0 && <motion.span key={badgePop} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }} className="absolute -top-2 -right-2 bg-black text-white text-[10px] font-bold w-[18px] h-[18px] rounded-full grid place-items-center">{count}</motion.span>}</AnimatePresence>
            </button>
          </div>
        </div>
        <AnimatePresence>
          {mega && !search && (
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35, ease }} className="hidden lg:block absolute top-full left-0 right-0 bg-white border-t border-[#E6E6E6] shadow-[0_30px_60px_rgba(0,0,0,0.08)] z-50">
              <div className="grid grid-cols-6 gap-0 px-8 py-10">
                {[['Shop by Style', ['Totes', 'Shoulder Bags', 'Crossbody', 'Clutches', 'Mini Bags']], ['Collections', ['Timeless Designer', 'Iconic Luxury', 'Premium Leather', 'Classic Elegance']], ['Discover', ['New Arrivals', 'Best Sellers', 'Sale', 'Gift Guide']]].map(([h, links], ci) => (
                  <div key={h as string} className={ci > 0 ? 'border-l border-[#E6E6E6] pl-8' : 'pr-8'}><h4 className="font-serif-d uppercase text-[18px] mb-4">{h}</h4>
                    {(links as string[]).map(l => <a key={l} href="#shop" className="block text-[13px] font-medium uppercase tracking-[.02em] py-1.5 hover:opacity-60">{l}</a>)}</div>
                ))}
                {models.mega.map((src, i) => (
                  <a key={i} href="#shop" className="group relative overflow-hidden aspect-[4/5] ml-5">
                    <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700" />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent text-white font-serif-d uppercase text-[20px] px-4 pt-10 pb-3">{['The Edit', 'New Season', 'Icons'][i]}</span>
                  </a>
                ))}
              </div>
              <div className="border-t border-[#E6E6E6] overflow-hidden py-3"><div className="flex whitespace-nowrap animate-marquee text-[13px] font-medium uppercase tracking-[.08em]">
                {[0, 1].map(k => <span key={k} className="flex">{Array.from({ length: 6 }).map((_, i) => <span key={i} className="mx-10">✦ Free Shipping&nbsp;&nbsp;✦ Easy Returns&nbsp;&nbsp;✦ Secure Payment</span>)}</span>)}
              </div></div>
            </motion.div>
          )}
          {search && !mega && (
            <motion.div initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ duration: 0.45, ease }} className="absolute top-0 left-0 right-0 bg-white border-b border-[#E6E6E6] px-5 md:px-8 py-8 z-[60] shadow-[0_30px_60px_rgba(0,0,0,0.08)]">
              <div className="flex items-center gap-6">
                <span className="text-[13px] font-medium uppercase shrink-0">Search</span>
                <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search for..." className="flex-1 text-[18px] font-medium outline-none placeholder:text-muted border-b border-line pb-2 bg-transparent min-w-0" />
                <button aria-label="Close search" className="text-[20px]" onClick={() => { setSearch(false); setQuery(''); }}>✕</button>
              </div>
              <p className="text-[13px] font-medium uppercase mt-7 text-[#555]">Popular Searches</p>
              <div className="flex flex-wrap gap-x-8 gap-y-2 mt-3">
                {['Tote', 'Shoulder', 'Crossbody', 'Clutch', 'Mini'].map(t => <button key={t} onClick={() => setQuery(t)} className="text-[15px] font-medium link-underline">{t}</button>)}
              </div>
              {query.trim() && (
                <div className="mt-7 divide-y divide-line border-t border-line">
                  {results.length === 0 && <p className="py-5 text-[15px] text-[#555]">No products found for “{query}”.</p>}
                  {results.map(p => (
                    <button key={p.id} onClick={() => { setSearch(false); setQuery(''); openQuick(p); }} className="w-full flex items-center gap-4 py-3 text-left hover:bg-backdrop px-2 transition">
                      <img src={p.img} alt="" className="w-14 h-14 object-contain bg-white border border-line p-1" />
                      <span className="flex-1 font-serif-d uppercase text-[15px]">{p.name}</span>
                      <span className="text-[15px] font-bold">{money(p.price)}</span>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
          {mobileMenu && (
            <motion.nav initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="lg:hidden bg-white border-t border-line px-5 py-6 flex flex-col gap-4 text-[15px] font-medium uppercase">
              {['Home', 'Shop', 'Product Style', 'Pages', 'Blog'].map(l => <a key={l} href="#shop" onClick={() => setMobileMenu(false)}>{l}</a>)}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* HERO */}
      <section className="relative h-[100svh] min-h-[680px] lg:min-h-[760px] overflow-hidden bg-[#efedea]">
        <AnimatePresence mode="sync">
          <motion.div key={slide} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1, ease }} className="absolute inset-0">
            <motion.img src={heroSlides[slide].left} alt="Model with handbag" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.15, ease }} className="absolute left-0 top-0 h-full w-1/2 object-cover object-top [filter:saturate(.82)_sepia(.12)_brightness(1.03)]" />
            <motion.img src={heroSlides[slide].right} alt="Model with handbag" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3, ease }} className="absolute right-0 top-0 h-full w-1/2 object-cover object-top [filter:saturate(.82)_sepia(.12)_brightness(1.03)]" />
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[280px] bg-gradient-to-r from-transparent via-[#efedea]/55 to-transparent pointer-events-none" />
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.45, ease }}
              className="absolute left-1/2 -translate-x-1/2 top-[96px] lg:top-[110px] w-[min(340px,88vw)] h-[440px] lg:w-[464px] lg:h-[540px] bg-white cursor-pointer z-30 flex flex-col p-6 shadow-[0_24px_60px_rgba(0,0,0,0.10)]"
              onClick={() => openQuick(heroSlides[slide].product)}>
              <div className="bg-white flex-1 min-h-0 overflow-hidden"><img src={heroSlides[slide].product.img} alt={heroSlides[slide].product.name} className="w-full h-full object-contain bg-white hover:scale-105 transition duration-700" /></div>
              <div className="flex justify-between items-end pt-4 gap-2">
                <div><p className="font-serif-d uppercase text-[15px] leading-snug">{heroSlides[slide].product.name}</p>
                  <div className="flex gap-1.5 mt-2">{heroSlides[slide].product.swatches.map(c => <span key={c} className="w-4 h-4 rounded-full border border-line" style={{ background: c }} />)}</div></div>
                <span className="text-[17px] font-bold">{money(heroSlides[slide].product.price)}</span>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
        <motion.h1 initial={{ y: '55%', opacity: 0.4 }} animate={{ y: '16%', opacity: 1 }} transition={{ duration: 1.15, ease }}
          style={{ fontSize: 'clamp(72px,19vw,365px)', letterSpacing: '-.02em' }}
          className="absolute bottom-0 left-0 right-0 text-center z-20 font-display uppercase leading-[0.8] whitespace-nowrap select-none pointer-events-none">Tannora</motion.h1>
        <div className="absolute inset-y-0 left-3 right-3 md:left-8 md:right-8 flex items-center justify-between z-30 pointer-events-none">
          {[-1, 1].map(d => <button key={d} aria-label={d < 0 ? 'Previous slide' : 'Next slide'} onClick={() => setSlide(s => (s + d + 2) % 2)} className="pointer-events-auto w-11 h-11 bg-white grid place-items-center text-[18px] leading-none shadow hover:bg-black hover:text-white transition">{d < 0 ? '←' : '→'}</button>)}
        </div>
      </section>

      {/* HANDPICKED — 17 products */}
      <section id="shop" className="py-[72px] md:py-[96px] scroll-mt-[72px]">
        <SectionTitle title="Handpicked Essentials" sub="Customer favorites you'll reach for every day" />
        <div className="mt-8">
          <Carousel label="handpicked products">
            {handpickedIds.map((id, i) => { const p = byId(id); return <div key={id} className="w-[74vw] sm:w-[340px] lg:w-[calc((100%-60px)/4)] shrink-0"><ProductCard p={p} index={i} onAdd={add} onQuick={openQuick} /></div>; })}
          </Carousel>
        </div>
      </section>

      {/* EDITORIAL */}
      <section className="pb-[72px] md:pb-[96px] px-5 md:px-8">
        <div className="grid md:grid-cols-12 gap-5 items-start">
          <Reveal className="md:col-span-3 overflow-hidden"><motion.img src={models.editorial1} alt="Editorial model" initial={{ scale: 1.12 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease }} className="w-full aspect-[3/4] object-cover object-top" /></Reveal>
          <Reveal delay={0.12} className="md:col-span-3 overflow-hidden"><motion.img src={models.editorial2} alt="Editorial model" initial={{ scale: 1.12 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease }} className="w-full aspect-[3/4] object-cover object-top" /></Reveal>
          <Reveal delay={0.2} className="md:col-span-6">
            <p className="text-[15px] font-medium uppercase leading-[1.9] max-w-[520px] md:ml-auto md:text-right text-[#333]">Explore a curated collection of premium handbags crafted with exceptional attention to detail, designed for modern lifestyles. Each piece combines elegance, durability and functionality.</p>
          </Reveal>
        </div>
        <div className="grid md:grid-cols-12 gap-5 items-end mt-14">
          <Reveal className="md:col-span-6">
            <h2 className="h2 max-w-[720px]">Experience the perfect blend of style, functionality, and timeless elegance luxury bags</h2>
            <a href="#crafted" className="text-[13px] font-medium uppercase tracking-[.08em] link-underline inline-block mt-8">Read More</a>
          </Reveal>
          <Reveal delay={0.15} className="md:col-span-6 overflow-hidden"><motion.img src={models.editorialTall} alt="Model with bag" initial={{ scale: 1.12 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease }} className="w-full aspect-[4/3] object-cover object-top" /></Reveal>
        </div>
      </section>

      {/* VIDEO STORY */}
      <section className="relative h-[100svh] min-h-[560px] overflow-hidden scroll-mt-[72px]">
        <video src={models.storyVideo} poster={models.story} autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/25" />
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-white text-center px-5 pt-[72px]">
          <button aria-label="Play story" className="relative w-[72px] h-[72px] rounded-full border-2 border-white grid place-items-center hover:scale-105 transition shrink-0">
            <span className="absolute inset-0 rounded-full border border-white pulse-ring" />
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>
          </button>
          <Reveal className="mt-10">
            <p className="text-[13px] font-medium uppercase tracking-[.1em]">Behind every beautiful bag</p>
            <h2 className="h2 mt-4 max-w-3xl">From thoughtful design to premium craftsmanship, discover the story</h2>
            <a href="#blog" className="text-[13px] font-medium uppercase tracking-[.08em] link-underline inline-block mt-6">Explore More</a>
          </Reveal>
        </div>
      </section>

      {/* CRAFTED — 14 products */}
      <section id="crafted" className="py-[72px] md:py-[96px] px-5 md:px-8 scroll-mt-[72px]">
        <SectionTitle title="Crafted for Modern Women" sub="Make every outfit stand out with elegant handbags" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-12 mt-12">
          {craftedIds.map((id, i) => <ProductCard key={id} p={byId(id)} index={i} onAdd={add} onQuick={openQuick} />)}
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="journey" className="pb-[72px] md:pb-[96px] scroll-mt-[72px]">
        <SectionTitle title="Designed for Every Journey" sub="From workdays to weekends, explore stylish bags" />
        <div className="mt-8">
          <Carousel label="categories" arrows={false}>
            {categories.map((c, i) => (
              <motion.a key={c.name} href="#crafted" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.08, ease }} className="group shrink-0 w-[52vw] sm:w-[260px] lg:w-[calc((100%-100px)/6)] text-center">
                <div className="bg-white aspect-square overflow-hidden p-8"><img src={c.img} alt={c.name} loading="lazy" draggable={false} className="w-full h-full object-contain bg-white group-hover:scale-105 transition duration-700" /></div>
                <h3 className="font-serif-d uppercase text-[18px] mt-4 leading-tight">{c.name}</h3>
                <p className="text-[13px] text-[#666] mt-1">{c.items} items</p>
              </motion.a>
            ))}
          </Carousel>
        </div>
        <div className="flex justify-center gap-2 mt-10">{categories.map((_, i) => <span key={i} className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-black' : 'bg-black/25'}`} />)}</div>
      </section>

      {/* LOOKBOOK */}
      <section ref={lookRef} className="pb-[72px] md:pb-[96px] overflow-hidden">
        <Reveal className="text-center px-5">
          <h2 className="h2">Carry Confidence <img src={byId('p1').img} alt="" className="inline-block h-[0.85em] w-[1.4em] object-cover align-[-0.1em]" /> for the Modern Woman<br />The Modern Woman <img src={byId('p3').img} alt="" className="inline-block h-[0.85em] w-[1.4em] object-cover align-[-0.1em]" /> Iconic Handbags</h2>
        </Reveal>
        <motion.div style={{ y: parallax }} className="grid grid-cols-2 lg:grid-cols-4 gap-5 mt-12 px-5 md:px-8">
          {models.lookbook.map((src, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <div className="relative overflow-hidden group">
                <img src={src} alt="Lookbook" loading="lazy" className="w-full aspect-[3/4] object-cover object-top group-hover:scale-105 transition duration-[1200ms]" />
                <button aria-label="Shop the look" onClick={() => openQuick(products[i])} className="absolute top-[42%] left-[55%] w-7 h-7">
                  <span className="absolute inset-0 rounded-full border-2 border-white pulse-ring" />
                  <span className="absolute inset-[9px] rounded-full bg-white" />
                </button>
              </div>
            </Reveal>
          ))}
        </motion.div>
      </section>

      {/* SHOPPABLE — 5 cards */}
      <section className="pb-[72px] md:pb-[96px]">
        <SectionTitle title="Crafted for Every Journey" sub="Watch our featured bag from every angle" />
        <div className="mt-8">
          <Carousel label="featured bags" arrows={false}>
            {models.shoppable.map((src, i) => {
              const p = [byId('p14'), byId('p2'), byId('p1'), byId('p3'), byId('p12')][i];
              return (
                <div key={i} className="relative overflow-hidden group shrink-0 w-[70vw] sm:w-[320px] lg:w-[calc((100%-80px)/5)]">
                  <img src={src} alt="Featured bag worn" loading="lazy" draggable={false} className="w-full aspect-[3/4] object-cover object-top group-hover:scale-105 transition duration-[1200ms]" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <button onClick={() => add(p)} className="w-full bg-black text-white text-[13px] font-semibold uppercase tracking-[.12em] py-3 mb-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition duration-300">Add to Cart</button>
                    <div className="bg-white flex items-center gap-3 p-2">
                      <img src={p.img} alt="" className="w-14 h-14 object-contain bg-white" />
                      <div className="flex-1 min-w-0"><p className="font-serif-d uppercase text-[14px] truncate">{p.name}</p><p className="text-[14px] font-bold">{money(p.price)}</p></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </Carousel>
        </div>
      </section>

      {/* BLOG — 12 articles */}
      <section id="blog" className="pb-[72px] md:pb-[96px] scroll-mt-[72px]">
        <SectionTitle title="The Art of Handbags" sub="Discover style inspiration, fashion tips" />
        <div className="mt-8">
          <Carousel label="articles">
            {articles.map((a, i) => (
              <motion.article key={a.title} initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.75, delay: (i % 3) * 0.1, ease }} className="group shrink-0 w-[80vw] sm:w-[400px] lg:w-[calc((100%-40px)/3)]">
                <div className="overflow-hidden"><img src={a.img} alt={a.title} loading="lazy" draggable={false} className="w-full aspect-[4/3] object-cover object-top group-hover:scale-105 transition duration-[1100ms]" /></div>
                <h3 className="font-serif-d uppercase text-[20px] leading-snug mt-5">{a.title}</h3>
                <p className="text-[14px] font-normal text-[#666] leading-relaxed mt-3">{a.text}</p>
                <a href="#blog" className="text-[13px] font-medium uppercase tracking-[.08em] link-underline inline-block mt-4">Read More</a>
              </motion.article>
            ))}
          </Carousel>
        </div>
      </section>

      {/* INSTAGRAM */}
      <section className="pb-[72px] md:pb-[96px] overflow-hidden relative">
        <SectionTitle title="@Tannora" sub="Follow our everyday luxury" />
        <span className="absolute right-5 md:right-8 top-2 text-[12px] font-semibold uppercase tracking-[.2em] text-[#555] hidden sm:block">Drag →</span>
        <div className="mt-10">
          <Carousel label="instagram" arrows={false} className="items-end pb-8">
            {models.insta.map((src, i) => {
              const dist = Math.abs(i - 3);
              return <div key={i} className="shrink-0 overflow-hidden w-[62vw] sm:w-[300px] lg:w-[calc((100%-100px)/5.2)]" style={{ transform: `translateY(${dist * 10}px)` }}>
                <img src={src} alt="Instagram look" loading="lazy" draggable={false} className="w-full object-cover hover:scale-105 transition duration-700" style={{ height: `${400 - dist * 22}px` }} /></div>;
            })}
          </Carousel>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0A0A0A] text-white overflow-hidden">
        <div className="grid md:grid-cols-12 gap-10 px-5 md:px-8 pt-16 pb-12">
          <div className="md:col-span-5">
            <h3 className="font-serif-d uppercase text-[24px] leading-snug">Sign up to receive our promotions and news</h3>
            <p className="text-[13px] font-medium uppercase tracking-[.08em] mt-4 text-white/80">Sign up to our newsletter</p>
            {subscribed ? <p className="mt-8 text-[18px] font-semibold uppercase">Thank you — welcome to Tannora.</p> : (
              <form className="mt-8 flex items-center border-b border-white/50 pb-3" onSubmit={e => { e.preventDefault(); setSubscribed(true); }}>
                <input required type="email" placeholder="YOUR EMAIL ADDRESS" className="flex-1 bg-transparent outline-none text-[13px] font-medium uppercase tracking-[.08em] placeholder:text-white/60 min-w-0" />
                <button aria-label="Subscribe" className="text-[22px] hover:translate-x-1 transition">→</button>
              </form>)}
          </div>
          {[['The Company', ['About Us', 'Contact Us', 'FAQs', 'Privacy Policy', 'Refund Policy', 'Terms of Service']], ['General', ['Order Status', 'Gift Cards', 'Profile', 'Settings', 'Non-Toxic']]].map(([h, links]) => (
            <div key={h as string} className="md:col-span-2">
              <h4 className="font-serif-d uppercase text-[24px] mb-5">{h}</h4>
              {(links as string[]).map(l => <a key={l} href="#" className="block text-[15px] font-normal uppercase leading-[2.2] text-white hover:opacity-60">{l}</a>)}
            </div>
          ))}
          <div className="md:col-span-3">
            <h4 className="font-serif-d uppercase text-[24px] mb-5">Contact Us</h4>
            <p className="text-[15px] font-normal uppercase leading-[2.2]">23 Main Street 2, Apt 18 New York<br />United States<br />+1 555-123-4567<br />hello@example.com</p>
            <button className="mt-5 bg-white text-black text-[13px] font-semibold uppercase tracking-[.08em] px-7 py-3 hover:bg-beige transition">Find Us</button>
          </div>
        </div>
        <motion.h2 initial={{ y: '45%', opacity: 0.5 }} whileInView={{ y: '16%', opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease }}
          style={{ fontSize: 'clamp(72px,19vw,365px)', letterSpacing: '-.02em' }}
          className="font-display uppercase text-center leading-[0.8] whitespace-nowrap select-none">Tannora</motion.h2>
        <div className="border-t border-white/15 px-5 md:px-8 pt-5 pb-8 flex flex-wrap gap-4 items-center justify-between text-[13px] font-medium uppercase">
          <span>© 2026 Tannora. All rights reserved.</span>
          <span className="flex items-center gap-3"><span>United Kingdom</span><span className="text-white/40">|</span><span>GBP £ ⌄</span><span className="text-white/40">|</span><span>English ⌄</span></span>
          <span className="flex flex-wrap gap-2">{['VISA', 'Mastercard', 'AMEX', 'PayPal', 'Diners', 'Discover'].map(pay => <span key={pay} className="bg-white text-black text-[10px] font-bold px-2 py-1">{pay}</span>)}</span>
        </div>
      </footer>

      {/* NEWSLETTER MODAL */}
      <AnimatePresence>
        {newsletter && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] bg-black/50 grid place-items-center p-4" onClick={closeNewsletter}>
            <motion.div initial={{ opacity: 0, scale: 0.94, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 12 }} transition={{ duration: 0.5, ease }} onClick={e => e.stopPropagation()} className="relative bg-white w-full max-w-[900px] md:h-[560px] grid md:grid-cols-2 overflow-hidden">
              <button aria-label="Close newsletter" onClick={closeNewsletter} className="absolute top-3 left-3 z-10 w-10 h-10 rounded-full bg-white border border-line grid place-items-center hover:bg-black hover:text-white transition">✕</button>
              <img src={models.newsletter} alt="Tannora model" className="hidden md:block w-full h-full object-cover" />
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <h3 className="font-serif-d uppercase text-[36px] leading-tight">Sign Up and Save</h3>
                <p className="text-[15px] font-normal mt-4 leading-relaxed">Sign up today and enjoy 20% off your first purchase.</p>
                {subscribed ? <p className="text-[18px] font-semibold uppercase mt-8">Thank you for joining.</p> : (
                  <form onSubmit={e => { e.preventDefault(); setSubscribed(true); setTimeout(closeNewsletter, 1400); }} className="mt-8">
                    <input required type="email" placeholder="Your email address" className="w-full border-b-2 border-black px-1 py-3.5 outline-none text-[16px] bg-transparent" />
                    <button className="w-full bg-black text-white text-[13px] font-semibold uppercase tracking-[.1em] py-4 mt-5 hover:bg-black/80 transition">Subscribe</button>
                  </form>)}
                <button onClick={closeNewsletter} className="text-[13px] font-medium uppercase mt-6 link-underline self-start">No thanks</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOAST */}
      <AnimatePresence>
        {toastOn && !cartOpen && !quick && (
          <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.55, ease }} className="fixed bottom-5 left-5 z-[60] bg-white shadow-[0_18px_45px_rgba(0,0,0,0.18)] flex items-center gap-4 p-3 w-[340px] max-w-[calc(100vw-40px)] h-[110px]">
            <img src={products[toastIdx].img} alt="" className="w-[70px] h-[84px] object-contain bg-white" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase text-muted">Product Notification</p>
              <p className="font-serif-d uppercase text-[14px] mt-1 truncate">{products[toastIdx].name}</p>
              <p className="text-[12px] font-medium uppercase mt-1">In {cities[toastIdx]}</p>
              <p className="text-[11px] font-medium uppercase text-muted">Just now</p>
            </div>
            <button aria-label="Dismiss" onClick={() => setToastOn(false)} className="absolute top-2 right-3">✕</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MINI VIDEO + BACK TO TOP */}
      <AnimatePresence>
        {scrolled && miniVideo && (
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} className="fixed bottom-20 right-5 z-[55] w-[150px] hidden md:block shadow-2xl">
            <video src={models.storyVideo} poster={models.story} autoPlay muted loop playsInline className="w-full aspect-[3/4] object-cover" />
            <button aria-label="Close video" onClick={() => setMiniVideo(false)} className="absolute top-1 right-1 w-6 h-6 bg-white grid place-items-center text-[12px]">✕</button>
          </motion.div>
        )}
        {showTop && (
          <motion.button initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top" className="fixed bottom-5 right-5 z-[60] w-11 h-11 rounded-full bg-white border border-line grid place-items-center hover:bg-black hover:text-white transition">↑</motion.button>
        )}
      </AnimatePresence>

      {/* QUICK VIEW — restored previous style Henry liked */}
      <AnimatePresence>
        {quick && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-black/50 grid place-items-center p-3 md:p-5" onClick={() => setQuick(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, y: 12 }} transition={{ duration: 0.45, ease }} onClick={e => e.stopPropagation()} className="bg-white w-full max-w-[1000px] md:h-[620px] max-h-[94vh] overflow-y-auto grid md:grid-cols-2 relative">
              <button aria-label="Close quick view" onClick={() => setQuick(null)} className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white border border-line grid place-items-center hover:bg-black hover:text-white transition">✕</button>
              <div className="bg-white min-h-[320px]"><img src={quick.img} alt={quick.name} className="w-full h-full object-contain bg-white p-8 md:p-10" /></div>
              <div className="p-7 md:p-10 flex flex-col justify-center">
                <h3 className="font-serif-d uppercase text-[28px] md:text-[32px] leading-tight">{quick.name}</h3>
                <p className="mt-3 text-[15px]"><span className="text-[#C9A227] tracking-[.2em]">★★★★★</span> <span className="font-semibold">4.9</span> <span className="text-[#666]">(128 reviews)</span></p>
                <p className="mt-4"><span className="text-[20px] font-bold">{money(quick.price)}</span>{quick.compare && <span className="text-[#888] line-through ml-3 text-[17px]">{money(quick.compare)}</span>}</p>
                <p className="text-[15px] font-normal text-[#444] leading-relaxed mt-4">{quick.desc}</p>
                <p className="text-[13px] font-semibold uppercase tracking-[.1em] mt-7 mb-3">Color</p>
                <div className="flex gap-2">{quick.swatches.map((c, i) => <button key={c} aria-label="Color" onClick={() => setQColor(i)} className={`w-8 h-8 rounded-full border border-line transition ${qColor === i ? 'ring-2 ring-black ring-offset-2' : 'hover:ring-1 hover:ring-black hover:ring-offset-2'}`} style={{ background: c }} />)}</div>
                <p className="text-[13px] font-semibold uppercase tracking-[.1em] mt-6 mb-3">Size</p>
                <div className="flex gap-2">{['S', 'M', 'L'].map(s => <button key={s} onClick={() => setQSize(s)} className={`px-5 py-2.5 rounded-full border text-[13px] font-semibold transition ${qSize === s ? 'bg-black text-white border-black' : 'border-line hover:border-black'}`}>{s}</button>)}</div>
                <div className="flex gap-3 mt-8">
                  <div className="flex items-center border border-black rounded-full">
                    <button className="px-4 py-3.5" onClick={() => setQty(Math.max(1, qty - 1))}>−</button><span className="w-8 text-center font-semibold">{qty}</span><button className="px-4 py-3.5" onClick={() => setQty(qty + 1)}>+</button>
                  </div>
                  {quick.soldOut
                    ? <button className="flex-1 bg-black text-white text-[13px] font-semibold uppercase tracking-[.1em] rounded-full hover:bg-black/80 transition">Notify Me</button>
                    : <button onClick={() => add(quick, qty)} className="flex-1 bg-black text-white text-[13px] font-semibold uppercase tracking-[.1em] rounded-full hover:bg-black/80 transition">Add to Cart</button>}
                </div>
                <p className="text-[13px] text-[#666] mt-5">Free shipping over £900 · 30-day returns</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CART DRAWER */}
      <AnimatePresence>
        {cartOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[85] bg-black/45" onClick={() => setCartOpen(false)} />
            <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.42, ease }} className="fixed top-0 right-0 bottom-0 z-[90] w-full max-w-[460px] bg-white flex flex-col shadow-2xl">
              <div className="flex items-center justify-between px-6 h-[76px] border-b border-line shrink-0">
                <h3 className="font-serif-d uppercase text-[28px]">Your Cart ({count})</h3>
                <button aria-label="Close cart" onClick={() => setCartOpen(false)} className="w-10 h-10 rounded-full border border-line grid place-items-center hover:bg-black hover:text-white transition">✕</button>
              </div>
              <div className="px-6 py-5 border-b border-line shrink-0">
                <p className="text-[13px] font-semibold uppercase">{total >= threshold ? 'You have unlocked free shipping!' : `You are ${money(threshold - total)} away from free shipping!`}</p>
                <div className="h-[4px] bg-line mt-3 overflow-hidden"><motion.div className="h-full bg-black" animate={{ width: `${Math.min(100, total / threshold * 100)}%` }} transition={{ duration: 0.7, ease }} /></div>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-6">
                {cart.length === 0 ? (
                  <div className="text-center pt-14"><p className="font-serif-d uppercase text-[24px]">Your cart is empty</p>
                    <button onClick={() => setCartOpen(false)} className="text-[13px] font-semibold uppercase link-underline mt-5">Continue Shopping</button></div>
                ) : cart.map(({ p, qty: q }) => (
                  <div key={p.id} className="flex gap-4 mb-6">
                    <img src={p.img} alt={p.name} className="w-[84px] h-[100px] object-contain bg-white border border-line p-1" />
                    <div className="flex-1">
                      <div className="flex justify-between gap-3"><h4 className="font-serif-d uppercase text-[15px] leading-snug">{p.name}</h4>
                        <button aria-label="Remove" onClick={() => setCart(c => c.filter(i => i.p.id !== p.id))}>✕</button></div>
                      <p className="text-[15px] font-bold mt-1">{money(p.price)}</p>
                      <div className="flex items-center border border-black w-fit mt-3">
                        <button className="px-3 py-1.5" onClick={() => setCart(c => c.map(i => i.p.id === p.id ? { ...i, qty: Math.max(1, i.qty - 1) } : i))}>−</button>
                        <span className="w-7 text-center text-[14px] font-semibold">{q}</span>
                        <button className="px-3 py-1.5" onClick={() => setCart(c => c.map(i => i.p.id === p.id ? { ...i, qty: i.qty + 1 } : i))}>+</button>
                      </div>
                    </div>
                  </div>
                ))}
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
                      <button onClick={() => add(p)} className="w-full border border-black text-[12px] font-semibold uppercase tracking-[.08em] py-2 mt-2 hover:bg-black hover:text-white transition">Add to Cart</button>
                    </div>))}
                </motion.div></div>
                <div className="mt-8 divide-y divide-line border-y border-line">
                  {[['Add Order Note', 'Add a note for our team at checkout.'], ['Discount Code', 'Enter your code at checkout to apply savings.']].map(([h, body], i) => (
                    <div key={h}>
                      <button className="w-full flex justify-between py-4 text-[13px] font-semibold uppercase" onClick={() => setCartAcc(cartAcc === i ? -1 : i)}>{h}<span>{cartAcc === i ? '−' : '+'}</span></button>
                      <AnimatePresence initial={false}>{cartAcc === i && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden text-[14px] pb-4">{body}</motion.p>}</AnimatePresence>
                    </div>))}
                </div>
              </div>
              <div className="border-t border-line px-6 py-6 shrink-0">
                <div className="flex justify-between mb-5"><span className="text-[13px] font-semibold uppercase">Subtotal</span><span className="text-[18px] font-bold">{money(total)}</span></div>
                <div className="grid grid-cols-2 gap-3">
                  <button className="border border-black text-[13px] font-semibold uppercase tracking-[.08em] py-4 hover:bg-black hover:text-white transition">View Cart</button>
                  <button className="bg-black text-white text-[13px] font-semibold uppercase tracking-[.08em] py-4 hover:bg-black/80 transition">Check Out</button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}
