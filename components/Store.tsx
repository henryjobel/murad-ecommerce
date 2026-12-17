'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { articles, categories, craftedIds, handpickedIds, models, money, productSlug, products } from './data';
import { Carousel, Footer, Header, ProductCard, Reveal, SectionTitle, ease, useShop } from './shop';

const byId = (id: string) => products.find(p => p.id === id)!;

export default function Store() {
  const reduce = useReducedMotion();
  const { add, openQuick, quick, cartOpen } = useShop();
  const [slide, setSlide] = useState(0);
  const [newsletter, setNewsletter] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [toastIdx, setToastIdx] = useState(0);
  const [toastOn, setToastOn] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [miniVideo, setMiniVideo] = useState(true);
  useEffect(() => { if (!sessionStorage.getItem('tannora-news-closed')) { const t = setTimeout(() => setNewsletter(true), 2600); return () => clearTimeout(t); } }, []);
  useEffect(() => { if (reduce) return; const t = setInterval(() => setSlide(s => (s + 1) % 2), 5500); return () => clearInterval(t); }, [reduce]);
  useEffect(() => {
    const show = setTimeout(() => setToastOn(true), 6500);
    const cycle = setInterval(() => { setToastOn(false); setTimeout(() => { setToastIdx(i => (i + 1) % 4); setToastOn(true); }, 600); }, 9000);
    const onScroll = () => { setShowTop(window.scrollY > 700); setScrolled(window.scrollY > 80); };
    window.addEventListener('scroll', onScroll);
    return () => { clearTimeout(show); clearInterval(cycle); window.removeEventListener('scroll', onScroll); };
  }, []);
  const closeNewsletter = () => { setNewsletter(false); sessionStorage.setItem('tannora-news-closed', '1'); };
  const heroSlides = [
    { left: models.heroLeft, right: models.heroRight, product: byId('p6') },
    { left: models.heroLeft2, right: models.heroRight2, product: byId('p1') },
  ];
  const lookRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: lookRef, offset: ['start end', 'end start'] });
  const parallax = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [16, -16]);
  const cities = ['Bangalore, India', 'Dhaka, Bangladesh', 'London, United Kingdom', 'New York, United States'];

  return (
    <main className="overflow-x-clip bg-white text-ink">
      <Header transparent />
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
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease }} className="hidden xl:block absolute top-[110px] left-8 z-30 text-[11px] font-semibold uppercase tracking-[.32em] leading-[2.1] text-[#333]">Where aesthetic<br />meets everyday</motion.p>
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.8, ease }} className="hidden xl:block absolute top-[110px] right-8 z-30 text-right text-[11px] font-semibold uppercase tracking-[.32em] leading-[2.1] text-[#333]">Luxury handbags<br />Dhaka, Bangladesh</motion.p>
        <motion.h1 initial={{ y: '55%', opacity: 0.4 }} animate={{ y: '16%', opacity: 1 }} transition={{ duration: 1.15, ease }}
          style={{ fontSize: 'clamp(88px,27vw,520px)', letterSpacing: '-.02em' }}
          className="absolute bottom-0 left-0 right-0 text-center z-20 font-display uppercase leading-[0.8] whitespace-nowrap select-none pointer-events-none">Aesty</motion.h1>
        <div className="absolute inset-y-0 left-3 right-3 md:left-8 md:right-8 flex items-center justify-between z-30 pointer-events-none">
          {[-1, 1].map(d => <button key={d} aria-label={d < 0 ? 'Previous slide' : 'Next slide'} onClick={() => setSlide(s => (s + d + 2) % 2)} className="pointer-events-auto w-11 h-11 bg-white grid place-items-center text-[18px] leading-none shadow hover:bg-black hover:text-white transition">{d < 0 ? '←' : '→'}</button>)}
        </div>
      </section>

      {/* HANDPICKED — 17 products */}
      <section id="shop" className="py-[72px] md:py-[96px] scroll-mt-[72px]">
        <SectionTitle title="Handpicked Essentials" sub="Customer favorites you'll reach for every day" />
        <div className="mt-8">
          <Carousel label="handpicked products">
            {handpickedIds.map((id, i) => { const p = byId(id); return <div key={id} className="w-[74vw] sm:w-[340px] lg:w-[calc((100%-60px)/4)] shrink-0"><ProductCard p={p} index={i} /></div>; })}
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
            <a href="/collections/all" className="text-[13px] font-medium uppercase tracking-[.08em] link-underline inline-block mt-8">Read More</a>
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
          {craftedIds.map((id, i) => <ProductCard key={id} p={byId(id)} index={i} />)}
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="journey" className="pb-[72px] md:pb-[96px] scroll-mt-[72px]">
        <SectionTitle title="Designed for Every Journey" sub="From workdays to weekends, explore stylish bags" />
        <div className="mt-8">
          <Carousel label="categories" arrows={false}>
            {categories.map((c, i) => (
              <motion.a key={c.name} href="/collections/all" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.08, ease }} className="group shrink-0 w-[52vw] sm:w-[260px] lg:w-[calc((100%-100px)/6)] text-center">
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
      <section ref={lookRef as any} className="pb-[72px] md:pb-[96px] overflow-hidden">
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
        <SectionTitle title="@AESTY" sub="Where aesthetic meets everyday" />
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


      <Footer />

      {/* NEWSLETTER MODAL */}
      <AnimatePresence>
        {newsletter && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] bg-black/50 grid place-items-center p-4" onClick={closeNewsletter}>
            <motion.div initial={{ opacity: 0, scale: 0.94, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 12 }} transition={{ duration: 0.5, ease }} onClick={e => e.stopPropagation()} className="relative bg-white w-full max-w-[900px] md:h-[560px] grid md:grid-cols-2 overflow-hidden">
              <button aria-label="Close newsletter" onClick={closeNewsletter} className="absolute top-3 left-3 z-10 w-10 h-10 rounded-full bg-white border border-line grid place-items-center hover:bg-black hover:text-white transition">✕</button>
              <img src={models.newsletter} alt="Aesty model" className="hidden md:block w-full h-full object-cover" />
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <p className="text-[12px] font-semibold uppercase tracking-[.28em] text-[#666] mb-4">Where aesthetic meets everyday</p>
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
    </main>
  );
}
