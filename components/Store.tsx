'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { articles, categories, models, products, type Product } from './data';

const money = (n: number) => `£${n.toFixed(2)}`;
const ease = [0.22, 1, 0.36, 1] as const;

function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.8, delay, ease }}>
      {children}
    </motion.div>
  );
}

function SectionTitle({ plain, accent, sub }: { plain: string; accent?: string; sub?: string }) {
  return (
    <div className="text-center px-6 overflow-hidden">
      <motion.h2 initial={{ y: '110%' }} whileInView={{ y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.9, ease }}
        className="font-serif-d uppercase tracking-[0.06em] text-[19px] md:text-[25px] leading-tight">
        {plain} {accent && <span className="font-accent normal-case text-[1.3em]">{accent}</span>}
      </motion.h2>
      {sub && <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.25 }}
        className="ui text-[8.5px] md:text-[9.5px] text-muted mt-2.5">{sub}</motion.p>}
    </div>
  );
}

function Countdown() {
  const [left, setLeft] = useState(26 * 3600 + 14 * 60 + 9);
  useEffect(() => { const t = setInterval(() => setLeft(s => Math.max(0, s - 1)), 1000); return () => clearInterval(t); }, []);
  const d = Math.floor(left / 86400), h = Math.floor(left / 3600) % 24, m = Math.floor(left / 60) % 60, s = left % 60;
  return (
    <div className="flex gap-3 ui text-[10px] mt-2">
      {[[d,'DAYS'],[h,'HRS'],[m,'MIN'],[s,'SEC']].map(([v,l]) => (
        <span key={l as string} className="text-center"><b className="block text-[13px] font-medium">{String(v).padStart(2,'0')}</b>{l}</span>
      ))}
    </div>
  );
}

function ProductCard({ p, onAdd, onQuick, index = 0 }: { p: Product; onAdd: (p: Product) => void; onQuick: (p: Product) => void; index?: number }) {
  return (
    <motion.article initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.75, delay: (index % 4) * 0.1, ease }} className="group shrink-0">
      <div className="relative bg-white aspect-[4/4.4] overflow-hidden cursor-pointer" onClick={() => onQuick(p)}>
        {p.badge && <span className="absolute top-3 left-3 z-10 ui text-[10px] text-sale">{p.badge}</span>}
        <img src={p.img} alt={p.name} className="absolute inset-0 w-full h-full object-cover object-center p-[7%] transition-all duration-700 group-hover:opacity-0 group-hover:scale-[1.04] [filter:saturate(.88)]" loading="lazy" />
        <img src={p.img2} alt="" className="absolute inset-0 w-full h-full object-cover object-center p-[7%] opacity-0 scale-[1.04] transition-all duration-700 group-hover:opacity-100 group-hover:scale-100 [filter:saturate(.88)]" loading="lazy" />
        <button onClick={(e) => { e.stopPropagation(); onQuick(p); }}
          className="absolute bottom-0 left-0 right-0 bg-white/95 ui text-[11px] py-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 hover:bg-ink hover:text-white">
          Quick View
        </button>
      </div>
      <div className="pt-3 flex items-start justify-between gap-3">
        <h3 className="font-serif-d uppercase text-[10.5px] md:text-[11px] tracking-[0.04em] truncate pt-[2px]">{p.name}</h3>
        <div className="relative h-6 min-w-[110px] text-right overflow-hidden">
          <div className="transition-transform duration-300 group-hover:-translate-y-6">
            <span className="text-[11px] font-semibold">{money(p.price)}</span>
            {p.compare && <span className="text-[10px] text-muted line-through ml-1.5">{money(p.compare)}</span>}
          </div>
          <button onClick={() => onAdd(p)} className="absolute right-0 top-6 ui text-[11px] transition-transform duration-300 group-hover:-translate-y-6 hover:opacity-60">+ Add to Cart</button>
        </div>
      </div>
      <div className="flex gap-1.5 mt-2">
        {p.swatches.map(c => <span key={c} className="w-3 h-3 rounded-full border border-line" style={{ background: c }} />)}
      </div>
      {p.countdown && <Countdown />}
    </motion.article>
  );
}

function DragRow({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  return (
    <div className={`relative ${className}`}
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setPos({ x: e.clientX - r.left, y: e.clientY - r.top }); }}
      onMouseLeave={() => setPos(null)}>
      {children}
      {pos && <span className="pointer-events-none absolute z-20 ui text-[9px] bg-ink text-white px-2.5 py-1.5 rounded-full -translate-x-1/2 -translate-y-1/2 hidden md:block"
        style={{ left: pos.x, top: pos.y }}>Drag</span>}
    </div>
  );
}

type CartItem = { p: Product; qty: number };

export default function Store() {
  const reduce = useReducedMotion();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [quick, setQuick] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [slide, setSlide] = useState(0);
  const [mega, setMega] = useState(false);
  const [search, setSearch] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [toastIdx, setToastIdx] = useState(0);
  const [toastOn, setToastOn] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [badgePop, setBadgePop] = useState(0);
  const [instaShift, setInstaShift] = useState(0);
  const [openAcc, setOpenAcc] = useState(0);

  const count = cart.reduce((a, i) => a + i.qty, 0);
  const total = cart.reduce((a, i) => a + i.qty * i.p.price, 0);
  const threshold = 900;

  useEffect(() => {
    if (!sessionStorage.getItem('tannora-news-closed')) {
      const t = setTimeout(() => setNewsletter(true), 2600);
      return () => clearTimeout(t);
    }
  }, []);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setSlide(s => (s + 1) % 2), 5500);
    return () => clearInterval(t);
  }, [reduce]);
  useEffect(() => {
    const show = setTimeout(() => setToastOn(true), 6500);
    const cycle = setInterval(() => { setToastOn(false); setTimeout(() => { setToastIdx(i => (i + 1) % 4); setToastOn(true); }, 600); }, 9000);
    const onScroll = () => setShowTop(window.scrollY > 700);
    window.addEventListener('scroll', onScroll);
    return () => { clearTimeout(show); clearInterval(cycle); window.removeEventListener('scroll', onScroll); };
  }, []);

  const add = (p: Product, q = 1) => {
    setCart(c => { const f = c.find(i => i.p.id === p.id); return f ? c.map(i => i.p.id === p.id ? { ...i, qty: i.qty + q } : i) : [...c, { p, qty: q }]; });
    setBadgePop(b => b + 1); setCartOpen(true); setQuick(null);
  };
  const closeNewsletter = () => { setNewsletter(false); sessionStorage.setItem('tannora-news-closed', '1'); };

  const heroSlides = [
    { left: models.heroLeft, right: models.heroRight, product: products[0] },
    { left: models.heroLeft2, right: models.heroRight2, product: products[2] },
  ];
  const lookRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: lookRef, offset: ['start end', 'end start'] });
  const parallax = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [30, -30]);

  return (
    <main className="overflow-x-clip bg-white text-ink">
      {/* HEADER */}
      <header className="absolute top-0 left-0 right-0 z-40" onMouseLeave={() => setMega(false)}>
        <div className="flex items-center justify-between px-4 md:px-7 h-[54px]">
          <nav className="hidden lg:flex gap-7 ui text-[9.5px] flex-1">
            <a className="link-underline" href="#">Home</a>
            <a className="link-underline" href="#shop" onMouseEnter={() => setMega(true)}>Shop</a>
            <a className="link-underline" href="#crafted">Product Style</a>
            <a className="link-underline" href="#journey">Pages</a>
            <a className="link-underline" href="#blog">Blog</a>
          </nav>
          <button className="lg:hidden ui text-[11px]" onClick={() => setMobileMenu(!mobileMenu)}>Menu</button>
          <a href="#" className="font-display text-[27px] leading-none absolute left-1/2 -translate-x-1/2">T</a>
          <div className="flex items-center gap-4 md:gap-6 ui text-[9.5px] flex-1 justify-end">
            <span className="hidden md:inline">English</span>
            <button className="link-underline" onClick={() => setSearch(!search)}>Search</button>
            <button aria-label="Account" className="hidden sm:block">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/></svg>
            </button>
            <button aria-label="Cart" className="relative" onClick={() => setCartOpen(true)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4"/></svg>
              <AnimatePresence>{count > 0 && (
                <motion.span key={badgePop} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                  className="absolute -top-2 -right-2 bg-ink text-white text-[9px] w-4 h-4 rounded-full grid place-items-center">{count}</motion.span>
              )}</AnimatePresence>
            </button>
          </div>
        </div>
        <AnimatePresence>
          {mega && (
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35, ease }}
              className="hidden lg:block absolute top-full left-0 right-0 bg-white border-t border-line shadow-[0_30px_60px_rgba(0,0,0,0.08)]">
              <div className="grid grid-cols-6 gap-10 px-10 py-10">
                {[['Shop by Style',['Totes','Shoulder Bags','Crossbody','Clutches','Mini Bags']],['Collections',['Timeless Designer','Iconic Luxury','Premium Leather','Classic Elegance']],['Discover',['New Arrivals','Best Sellers','Sale','Gift Guide']]].map(([h, links]) => (
                  <div key={h as string}>
                    <h4 className="font-serif-d uppercase text-[14px] mb-4">{h}</h4>
                    {(links as string[]).map(l => <a key={l} href="#shop" className="block ui text-[11px] text-muted py-1.5 hover:text-ink">{l}</a>)}
                  </div>
                ))}
                {models.mega.map((src, i) => (
                  <a key={i} href="#shop" className="group">
                    <div className="overflow-hidden aspect-[4/5] bg-backdrop"><img src={src} alt="" className="w-full h-full object-cover group-hover:scale-105 transition duration-700" /></div>
                    <p className="ui text-[10px] mt-3">{['The Edit','New Season','Icons'][i]}</p>
                  </a>
                ))}
              </div>
              <div className="border-t border-line overflow-hidden py-3">
                <div className="flex whitespace-nowrap animate-marquee ui text-[11px]">
                  {[0,1].map(k => <span key={k} className="flex">{Array.from({length:6}).map((_,i)=><span key={i} className="mx-10">Free Shipping ✦ Easy Returns ✦ Secure Payment ✦</span>)}</span>)}
                </div>
              </div>
            </motion.div>
          )}
          {search && (
            <motion.div initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ duration: 0.45, ease }}
              className="absolute top-0 left-0 right-0 bg-white border-b border-line px-6 md:px-10 pt-24 pb-10 z-50">
              <button className="absolute top-6 right-8 ui text-[11px]" onClick={() => setSearch(false)}>Close ✕</button>
              <input autoFocus placeholder="SEARCH" className="w-full font-serif-d uppercase text-[13vw] md:text-[90px] leading-none outline-none placeholder:text-ink/90 bg-transparent" />
              <p className="ui text-[11px] text-muted mt-4">Popular: Tote — Mini Bag — Leather — Sale</p>
            </motion.div>
          )}
          {mobileMenu && (
            <motion.nav initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="lg:hidden bg-white border-t border-line px-6 py-6 flex flex-col gap-4 ui text-[12px]">
              {['Home','Shop','Product Style','Pages','Blog'].map(l => <a key={l} href="#shop" onClick={() => setMobileMenu(false)}>{l}</a>)}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* HERO */}
      <section className="relative h-[100svh] min-h-[620px] overflow-hidden bg-[#efedea]">
        <div className="absolute inset-y-0 left-0 w-1/2 bg-[#f4f2ef]" />
        <div className="absolute inset-y-0 right-0 w-1/2 bg-[#e8e4de]" />
        <AnimatePresence mode="sync">
          <motion.div key={slide} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1, ease }} className="absolute inset-0">
            <motion.img src={heroSlides[slide].left} alt="Model with handbag" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.15, ease }}
              className="absolute left-0 md:left-[5%] bottom-0 h-[94%] w-[52%] md:w-[31%] object-cover object-top [filter:saturate(.82)_sepia(.12)]" />
            <motion.img src={heroSlides[slide].right} alt="Model with handbag" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3, ease }}
              className="absolute right-0 md:right-[5%] bottom-0 h-[94%] w-[52%] md:w-[31%] object-cover object-top [filter:saturate(.82)_sepia(.12)]" />
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.45, ease }}
              className="absolute left-1/2 -translate-x-1/2 top-[9%] w-[190px] md:w-[300px] bg-white cursor-pointer z-30"
              onClick={() => setQuick(heroSlides[slide].product)}>
              <div className="bg-white aspect-[4/4.3] overflow-hidden"><img src={heroSlides[slide].product.img} alt={heroSlides[slide].product.name} className="w-full h-full object-cover p-[9%] hover:scale-105 transition duration-700" /></div>
              <div className="flex justify-between items-end px-4 pb-4">
                <div>
                  <p className="font-serif-d uppercase text-[9.5px] leading-snug">{heroSlides[slide].product.name}</p>
                  <div className="flex gap-1 mt-2">{heroSlides[slide].product.swatches.map(c => <span key={c} className="w-2.5 h-2.5 rounded-full border border-line" style={{ background: c }} />)}</div>
                </div>
                <span className="text-[11px] font-semibold">{money(heroSlides[slide].product.price)}</span>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
        <motion.h1 initial={{ y: '65%', opacity: 0.4 }} animate={{ y: '24%', opacity: 1 }} transition={{ duration: 1.15, ease }}
          className="absolute bottom-0 left-1/2 -translate-x-1/2 z-20 font-display uppercase leading-[0.8] tracking-[0.01em] text-[18.6vw] whitespace-nowrap select-none pointer-events-none">
          Tannora
        </motion.h1>
        <div className="absolute inset-y-0 left-3 right-3 flex items-center justify-between z-40 pointer-events-none">
          {[-1, 1].map(d => (
            <button key={d} aria-label={d < 0 ? 'Previous slide' : 'Next slide'} onClick={() => setSlide(s => (s + d + 2) % 2)}
              className="pointer-events-auto w-8 h-8 bg-white/90 text-[13px] grid place-items-center hover:bg-ink hover:text-white transition">{d < 0 ? '←' : '→'}</button>
          ))}
        </div>
        <div className="hidden">
          {[0,1].map(i => <button key={i} aria-label={`Slide ${i+1}`} onClick={() => setSlide(i)} className={`h-[2px] transition-all ${slide===i?'w-10 bg-ink':'w-5 bg-ink/30'}`} />)}
        </div>
      </section>

      {/* HANDPICKED */}
      <section id="shop" className="pt-14 md:pt-20 pb-20 md:pb-28">
        <SectionTitle plain="Handpicked" accent="essentials" sub="Customer favorites you'll reach for every day" />
        <DragRow><motion.div drag="x" dragConstraints={{ left: -900, right: 0 }} dragElastic={0.06} className="mt-10 flex gap-4 overflow-x-auto no-scrollbar pl-5 md:pl-[3vw] pr-5 cursor-grab active:cursor-grabbing">
          {products.slice(0, 7).map((p, i) => (
            <div key={p.id} className="w-[68vw] sm:w-[300px] lg:w-[21.5vw]"><ProductCard p={p} index={i} onAdd={add} onQuick={(x) => { setQuick(x); setQty(1); }} /></div>
          ))}
        </motion.div></DragRow>
      </section>

      {/* EDITORIAL */}
      <section className="px-5 md:px-[3vw] pb-20 md:pb-28">
        <div className="grid md:grid-cols-12 gap-6 items-start">
          <Reveal className="md:col-span-3 overflow-hidden">
            <motion.img src={models.editorial1} alt="Editorial model" initial={{ scale: 1.12 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease }} className="w-full aspect-[3/4] object-cover" />
          </Reveal>
          <Reveal delay={0.12} className="md:col-span-3 md:mt-24 overflow-hidden">
            <motion.img src={models.editorial2} alt="Editorial model" initial={{ scale: 1.12 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease }} className="w-full aspect-[3/4] object-cover" />
          </Reveal>
          <Reveal delay={0.2} className="md:col-span-6 md:pl-16">
            <p className="ui text-[9.5px] leading-[1.95] max-w-[430px] md:ml-auto md:text-right">
              Explore a curated collection of premium handbags crafted with exceptional attention to detail,
              designed for modern lifestyles. Each piece combines elegance, durability and functionality.
            </p>
          </Reveal>
        </div>
        <div className="grid md:grid-cols-12 gap-6 items-end mt-16 md:-mt-10">
          <Reveal className="md:col-span-6">
            <h2 className="font-serif-d uppercase text-[24px] md:text-[34px] leading-[1.28] max-w-[620px]">
              Experience the perfect blend of style, functionality, and timeless elegance <span className="font-accent normal-case">luxury bags</span>
            </h2>
            <a href="#crafted" className="ui text-[11px] link-underline inline-block mt-8">Read More</a>
          </Reveal>
          <Reveal delay={0.15} className="md:col-span-6 overflow-hidden">
            <motion.img src={models.editorialTall} alt="Model seated with bag" initial={{ scale: 1.12 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease }} className="w-full aspect-[4/3.1] object-cover object-top" />
          </Reveal>
        </div>
      </section>

      {/* STORY / VIDEO-STYLE */}
      <section className="relative h-[92vh] min-h-[560px] overflow-hidden">
        <video src={models.storyVideo} poster={models.story} autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/25" />
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-white text-center px-6">
          <button aria-label="Play story" className="relative w-[76px] h-[76px] rounded-full bg-white text-ink grid place-items-center hover:scale-105 transition">
            <span className="absolute inset-0 rounded-full border border-white pulse-ring" />
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>
          </button>
          <Reveal className="mt-10">
            <p className="ui text-[10px] tracking-[0.25em]">Behind every beautiful bag</p>
            <h2 className="font-serif-d uppercase text-[20px] md:text-[30px] leading-[1.3] mt-4 max-w-2xl">
              From thoughtful design to premium craftsmanship, discover the <span className="font-accent normal-case">story</span>
            </h2>
            <a href="#blog" className="ui text-[11px] link-underline inline-block mt-6">Explore More</a>
          </Reveal>
        </div>
      </section>

      {/* CRAFTED GRID */}
      <section id="crafted" className="py-20 md:py-28 px-5 md:px-[3vw]">
        <SectionTitle plain="Crafted for modern" accent="women" sub="Make every outfit stand out with elegant handbags" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-12 mt-12">
          {products.slice(4, 16).map((p, i) => <ProductCard key={p.id} p={p} index={i} onAdd={add} onQuick={(x) => { setQuick(x); setQty(1); }} />)}
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="journey" className="pb-20 md:pb-28">
        <SectionTitle plain="Designed for every" accent="journey" sub="From workdays to weekends, explore stylish bags" />
        <motion.div drag="x" dragConstraints={{ left: -500, right: 0 }} className="mt-10 flex gap-2 overflow-x-auto no-scrollbar px-5 md:px-[3vw] cursor-grab active:cursor-grabbing">
          {categories.map((c, i) => (
            <motion.a key={c.name} href="#crafted" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.08, ease }} className="group shrink-0 w-[46vw] sm:w-[220px] lg:w-[15.2vw] text-center">
              <div className="bg-white aspect-square overflow-hidden p-[10%]"><img src={c.img} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-700 [filter:saturate(.85)]" loading="lazy" /></div>
              <h3 className="font-serif-d uppercase text-[11px] mt-4">{c.name}</h3>
              <p className="font-accent text-muted text-[15px]">{c.items} items</p>
            </motion.a>
          ))}
        </motion.div>
        <div className="flex justify-center gap-2 mt-10">{categories.map((_, i) => <span key={i} className={`w-1.5 h-1.5 rounded-full ${i===0?'bg-ink':'bg-ink/25'}`} />)}</div>
      </section>

      {/* LOOKBOOK */}
      <section ref={lookRef} className="px-5 md:px-[3vw] pb-20 md:pb-28 overflow-hidden">
        <Reveal className="text-center">
          <h2 className="font-serif-d uppercase text-[24px] md:text-[40px] leading-[1.35]">
            Carry confidence{' '}
            <img src={products[0].img} alt="" className="inline-block h-[0.9em] w-[1.5em] object-cover align-[-0.12em]" />{' '}
            for the modern woman
            <br />the modern woman{' '}
            <img src={products[2].img} alt="" className="inline-block h-[0.9em] w-[1.5em] object-cover align-[-0.12em]" />{' '}
            iconic <span className="font-accent normal-case">handbags</span>
          </h2>
        </Reveal>
        <motion.div style={{ y: parallax }} className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
          {models.lookbook.map((src, i) => (
            <Reveal key={i} delay={i * 0.1} className={i % 2 ? 'lg:mt-16' : ''}>
              <div className="relative overflow-hidden group">
                <img src={src} alt="Lookbook" className="w-full aspect-[3/4] object-cover group-hover:scale-105 transition duration-[1200ms]" loading="lazy" />
                <button aria-label="Shop the look" onClick={() => { setQuick(products[i]); setQty(1); }} className="absolute top-[38%] left-[55%] w-4 h-4">
                  <span className="absolute inset-0 rounded-full bg-white pulse-ring" />
                  <span className="absolute inset-[5px] rounded-full bg-ink" />
                </button>
              </div>
            </Reveal>
          ))}
        </motion.div>
      </section>

      {/* SHOPPABLE */}
      <section className="pb-20 md:pb-28">
        <SectionTitle plain="Crafted for every" accent="journey" sub="Watch our featured bag from every angle" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 px-5 md:px-[3vw] mt-10">
          {models.shoppable.map((src, i) => {
            const p = products[i + 1];
            return (
              <Reveal key={i} delay={i * 0.1}>
                <div className="relative overflow-hidden group">
                  <img src={src} alt="Featured bag worn" className="w-full aspect-[3/4.5] object-cover object-top group-hover:scale-105 transition duration-[1200ms] [filter:saturate(.85)_sepia(.08)]" loading="lazy" />
                  <div className="absolute bottom-4 left-4 right-4 bg-white flex items-center gap-3 p-2.5">
                    <img src={p.img} alt="" className="w-10 h-10 object-cover bg-backdrop" />
                    <div className="flex-1 min-w-0">
                      <p className="font-serif-d uppercase text-[10px] truncate">{p.name}</p>
                      <p className="text-[12px]">{money(p.price)}</p>
                    </div>
                    <button onClick={() => add(p)} className="ui text-[10px] opacity-0 group-hover:opacity-100 transition hover:underline">+ Add</button>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* BLOG */}
      <section id="blog" className="pb-24 md:pb-32">
        <SectionTitle plain="The art of" accent="handbags" sub="Discover style inspiration, fashion tips" />
        <motion.div drag="x" dragConstraints={{ left: -600, right: 0 }} className="mt-10 flex gap-4 overflow-x-auto no-scrollbar pl-5 md:pl-[3vw] pr-5 cursor-grab active:cursor-grabbing">
          {articles.map((a, i) => (
            <motion.article key={a.title} initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ duration: 0.75, delay: i * 0.1, ease }} className="group shrink-0 w-[78vw] sm:w-[380px] lg:w-[30vw]">
              <div className="overflow-hidden"><img src={a.img} alt={a.title} className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition duration-[1100ms]" loading="lazy" /></div>
              <h3 className="font-serif-d uppercase text-[12.5px] leading-snug mt-5">{a.title}</h3>
              <p className="text-muted text-[14px] leading-relaxed mt-3">{a.text}</p>
              <a href="#blog" className="ui text-[10px] link-underline inline-block mt-4">Read More</a>
            </motion.article>
          ))}
        </motion.div>
      </section>

      {/* INSTAGRAM ARC */}
      <section className="pb-24 md:pb-32 overflow-hidden">
        <SectionTitle plain="@Tannora" sub="Follow our everyday luxury" />
        <div className="relative mt-14">
          <motion.div animate={{ x: instaShift }} transition={{ duration: 0.7, ease }} className="flex items-end justify-center gap-4 px-6">
            {models.insta.map((src, i) => {
              const dist = Math.abs(i - 3);
              return (
                <div key={i} className="shrink-0 overflow-hidden hidden sm:block first:block" style={{ width: `${240 - dist * 28}px`, transform: `translateY(${dist * 22}px)` }}>
                  <img src={src} alt="Instagram look" className="w-full object-cover hover:scale-105 transition duration-700" style={{ height: `${340 - dist * 42}px` }} loading="lazy" />
                </div>
              );
            })}
          </motion.div>
          <div className="flex justify-center gap-3 mt-16">
            {[-1, 1].map(d => (
              <button key={d} aria-label={d < 0 ? 'Previous' : 'Next'} onClick={() => setInstaShift(s => Math.max(-360, Math.min(360, s + d * -180)))}
                className="w-11 h-11 border border-ink grid place-items-center hover:bg-ink hover:text-white transition">{d < 0 ? '←' : '→'}</button>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0A0A0A] text-white overflow-hidden">
        <div className="grid md:grid-cols-12 gap-12 px-5 md:px-[3vw] pt-16 pb-10">
          <div className="md:col-span-5">
            <h3 className="font-serif-d uppercase text-[20px] leading-snug">Sign up to receive our promotions and news</h3>
            <p className="ui text-[10px] text-white/60 mt-4">Sign up to our newsletter</p>
            {subscribed ? <p className="mt-8 font-accent text-[22px]">Thank you — welcome to Tannora.</p> : (
              <form className="mt-8 flex items-center border-b border-white/40 pb-3" onSubmit={(e) => { e.preventDefault(); setSubscribed(true); }}>
                <input required type="email" placeholder="YOUR EMAIL ADDRESS" className="flex-1 bg-transparent outline-none ui text-[11px] placeholder:text-white/50" />
                <button aria-label="Subscribe" className="text-xl hover:translate-x-1 transition">→</button>
              </form>
            )}
          </div>
          {[['The Company',['About Us','Contact Us','FAQs','Privacy Policy','Refund Policy','Terms of Service']],
            ['General',['Order Status','Gift Cards','Profile','Settings','Non-Toxic']]].map(([h, links]) => (
            <div key={h as string} className="md:col-span-2">
              <h4 className="font-serif-d uppercase text-[14px] mb-5">{h}</h4>
              {(links as string[]).map(l => <a key={l} href="#" className="block ui text-[10px] text-white/60 py-1.5 hover:text-white">{l}</a>)}
            </div>
          ))}
          <div className="md:col-span-3">
            <h4 className="font-serif-d uppercase text-[14px] mb-5">Contact Us</h4>
            <p className="ui text-[10px] leading-[2] text-white/60">23 Main Street 2, Apt 18 New York<br/>United States<br/>+1 555-123-4567<br/>hello@example.com</p>
            <button className="mt-5 bg-white text-ink ui text-[10px] px-6 py-2.5 rounded-full hover:bg-beige transition">Find Us</button>
          </div>
        </div>
        <motion.h2 initial={{ y: '50%', opacity: 0.5 }} whileInView={{ y: '22%', opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease }}
          className="font-display uppercase text-center leading-[0.8] text-[18.6vw] whitespace-nowrap select-none">Tannora</motion.h2>
        <div className="border-t border-white/15 px-6 md:px-[6vw] py-5 flex flex-wrap gap-4 items-center justify-between ui text-[10px] text-white/60">
          <span>© 2026 Tannora. All rights reserved.</span>
          <span>United Kingdom / GBP £ &nbsp;·&nbsp; English</span>
          <span>Visa · Mastercard · Amex · PayPal</span>
        </div>
      </footer>

      {/* NEWSLETTER MODAL */}
      <AnimatePresence>
        {newsletter && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] bg-black/50 grid place-items-center p-4" onClick={closeNewsletter}>
            <motion.div initial={{ opacity: 0, scale: 0.94, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.5, ease }} onClick={e => e.stopPropagation()}
              className="relative bg-white w-full max-w-[760px] grid md:grid-cols-2 overflow-hidden">
              <button aria-label="Close newsletter" onClick={closeNewsletter}
                className="absolute top-4 left-4 z-10 w-9 h-9 rounded-full bg-white grid place-items-center hover:bg-ink hover:text-white transition">✕</button>
              <img src={models.newsletter} alt="Tannora model" className="hidden md:block w-full h-full object-cover aspect-[3/4]" />
              <div className="p-10 md:p-12 flex flex-col justify-center text-center">
                <p className="font-serif-d text-[30px]">T</p>
                <h3 className="font-serif-d uppercase text-[24px] leading-snug mt-4">Join the world of <span className="font-accent normal-case">Tannora</span></h3>
                <p className="text-muted text-[14px] mt-4 leading-relaxed">Be first to shop new collections and receive 10% off your first order.</p>
                {subscribed ? <p className="font-accent text-[22px] mt-8">Thank you for joining.</p> : (
                  <form onSubmit={e => { e.preventDefault(); setSubscribed(true); setTimeout(closeNewsletter, 1400); }} className="mt-8">
                    <input required type="email" placeholder="Your email address" className="w-full border border-line px-4 py-3.5 outline-none text-[14px] focus:border-ink" />
                    <button className="w-full bg-ink text-white ui text-[11px] py-4 mt-3 rounded-full hover:bg-black/80 transition">Subscribe</button>
                  </form>
                )}
                <button onClick={closeNewsletter} className="ui text-[10px] text-muted mt-6 link-underline self-center">No thanks</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SOCIAL PROOF TOAST */}
      <AnimatePresence>
        {toastOn && !cartOpen && !quick && (
          <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.55, ease }}
            className="fixed bottom-5 left-5 z-[60] bg-white shadow-[0_18px_45px_rgba(0,0,0,0.16)] flex items-center gap-3 p-3 pr-5 max-w-[320px]">
            <img src={products[toastIdx].img} alt="" className="w-12 h-14 object-cover bg-backdrop" />
            <div>
              <p className="ui text-[9px] text-muted">Someone purchased</p>
              <p className="font-serif-d uppercase text-[11px] mt-0.5">{products[toastIdx].name}</p>
              <p className="text-[11px] text-muted">in Dhaka, Bangladesh · just now</p>
            </div>
            <button aria-label="Dismiss" onClick={() => setToastOn(false)} className="absolute top-1.5 right-2 text-muted text-xs">✕</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BACK TO TOP */}
      <AnimatePresence>
        {showTop && (
          <motion.button initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"
            className="fixed bottom-5 right-5 z-[60] w-11 h-11 rounded-full bg-ink text-white grid place-items-center hover:scale-105 transition">↑</motion.button>
        )}
      </AnimatePresence>

      {/* QUICK VIEW */}
      <AnimatePresence>
        {quick && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-black/50 grid place-items-center p-4" onClick={() => setQuick(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.45, ease }} onClick={e => e.stopPropagation()}
              className="bg-white w-full max-w-[920px] max-h-[92vh] overflow-y-auto grid md:grid-cols-2 relative">
              <button aria-label="Close quick view" onClick={() => setQuick(null)} className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white grid place-items-center hover:bg-ink hover:text-white transition">✕</button>
              <div className="bg-backdrop">
                <img src={quick.img} alt={quick.name} className="w-full aspect-square object-cover" />
                <div className="grid grid-cols-2">
                  <img src={quick.img2} alt="" className="w-full aspect-square object-cover" />
                  <img src={quick.img} alt="" className="w-full aspect-square object-cover" />
                </div>
              </div>
              <div className="p-8 md:p-10">
                {quick.badge && <p className="ui text-[10px] text-sale">{quick.badge}</p>}
                <h3 className="font-serif-d uppercase text-[26px] leading-tight mt-2">{quick.name}</h3>
                <p className="mt-4"><span className="text-[18px] font-medium">{money(quick.price)}</span>
                  {quick.compare && <span className="text-muted line-through ml-3">{money(quick.compare)}</span>}</p>
                <p className="text-muted text-[14px] leading-relaxed mt-5">{quick.desc}</p>
                <p className="ui text-[10px] mt-7 mb-3">Colour</p>
                <div className="flex gap-2">{quick.swatches.map(c => <button key={c} aria-label="Colour" className="w-7 h-7 rounded-full border border-line ring-1 ring-transparent hover:ring-ink transition" style={{ background: c }} />)}</div>
                <p className="ui text-[10px] mt-7 mb-3">Size</p>
                <div className="flex gap-2">{['Small','Medium','Large'].map((s, i) => (
                  <button key={s} className={`ui text-[10px] px-4 py-2.5 border transition ${i===1?'bg-ink text-white border-ink':'border-line hover:border-ink'}`}>{s}</button>
                ))}</div>
                <div className="flex gap-3 mt-8">
                  <div className="flex items-center border border-line">
                    <button className="px-4 py-3" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                    <span className="w-8 text-center">{qty}</span>
                    <button className="px-4 py-3" onClick={() => setQty(qty + 1)}>+</button>
                  </div>
                  <button onClick={() => add(quick, qty)} className="flex-1 bg-ink text-white ui text-[11px] rounded-full hover:bg-black/80 transition">Add to Cart — {money(quick.price * qty)}</button>
                </div>
                <div className="mt-9 divide-y divide-line border-y border-line">
                  {[['Details','Premium leather, suede lining, interior zip pocket and detachable strap.'],
                    ['Shipping & Returns','Free shipping over £900. Easy 30-day returns, no questions asked.'],
                    ['Care','Keep away from direct sunlight and store in the dust bag provided.']].map(([h, body], i) => (
                    <div key={h}>
                      <button className="w-full flex justify-between py-4 ui text-[11px]" onClick={() => setOpenAcc(openAcc === i ? -1 : i)}>
                        {h}<span>{openAcc === i ? '−' : '+'}</span>
                      </button>
                      <AnimatePresence initial={false}>{openAcc === i && (
                        <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden text-muted text-[13px] leading-relaxed pb-4">{body}</motion.p>
                      )}</AnimatePresence>
                    </div>
                  ))}
                </div>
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
            <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.42, ease }}
              className="fixed top-0 right-0 bottom-0 z-[90] w-full max-w-[420px] bg-white flex flex-col shadow-2xl">
              <div className="flex items-center justify-between px-7 h-[76px] border-b border-line">
                <h3 className="font-serif-d uppercase text-[20px]">Your Cart <span className="font-accent normal-case text-muted">({count})</span></h3>
                <button aria-label="Close cart" onClick={() => setCartOpen(false)} className="w-9 h-9 rounded-full border border-line grid place-items-center hover:bg-ink hover:text-white transition">✕</button>
              </div>
              <div className="px-7 py-5 border-b border-line">
                <p className="ui text-[10px]">{total >= threshold ? 'You have unlocked free shipping' : `Add ${money(threshold - total)} more for free shipping`}</p>
                <div className="h-[3px] bg-line mt-3 overflow-hidden">
                  <motion.div className="h-full bg-ink" animate={{ width: `${Math.min(100, total / threshold * 100)}%` }} transition={{ duration: 0.7, ease }} />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto px-7 py-6">
                {cart.length === 0 ? (
                  <div className="text-center pt-16">
                    <p className="font-accent text-[26px]">Your cart is empty</p>
                    <button onClick={() => setCartOpen(false)} className="ui text-[11px] link-underline mt-5">Continue Shopping</button>
                  </div>
                ) : cart.map(({ p, qty: q }) => (
                  <div key={p.id} className="flex gap-4 mb-6">
                    <img src={p.img} alt={p.name} className="w-[76px] h-[92px] object-cover bg-backdrop" />
                    <div className="flex-1">
                      <div className="flex justify-between gap-3">
                        <h4 className="font-serif-d uppercase text-[12px] leading-snug">{p.name}</h4>
                        <button aria-label="Remove" className="text-muted hover:text-ink" onClick={() => setCart(c => c.filter(i => i.p.id !== p.id))}>✕</button>
                      </div>
                      <p className="text-[13px] mt-1">{money(p.price)}</p>
                      <div className="flex items-center border border-line w-fit mt-3">
                        <button className="px-3 py-1.5" onClick={() => setCart(c => c.map(i => i.p.id === p.id ? { ...i, qty: Math.max(1, i.qty - 1) } : i))}>−</button>
                        <span className="w-7 text-center text-[13px]">{q}</span>
                        <button className="px-3 py-1.5" onClick={() => setCart(c => c.map(i => i.p.id === p.id ? { ...i, qty: i.qty + 1 } : i))}>+</button>
                      </div>
                    </div>
                  </div>
                ))}
                <h4 className="font-serif-d uppercase text-[14px] mt-10 mb-4">You may also like</h4>
                <div className="flex gap-4 overflow-x-auto no-scrollbar">
                  {products.slice(6, 10).map(p => (
                    <div key={p.id} className="shrink-0 w-[110px]">
                      <img src={p.img} alt={p.name} className="w-full aspect-square object-cover bg-backdrop" />
                      <p className="font-serif-d uppercase text-[9px] truncate mt-2">{p.name}</p>
                      <button onClick={() => add(p)} className="ui text-[9px] link-underline mt-1">+ Add — {money(p.price)}</button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t border-line px-7 py-6">
                <div className="flex justify-between mb-5"><span className="ui text-[11px]">Subtotal</span><span className="font-medium">{money(total)}</span></div>
                <div className="grid grid-cols-2 gap-3">
                  <button className="border border-ink ui text-[11px] py-4 rounded-full hover:bg-ink hover:text-white transition">View Cart</button>
                  <button className="bg-ink text-white ui text-[11px] py-4 rounded-full hover:bg-black/80 transition">Check Out</button>
                </div>
                <p className="ui text-[9px] text-muted text-center mt-4">Secure payment · Easy returns</p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}
