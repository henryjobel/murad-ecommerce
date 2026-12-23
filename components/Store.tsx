'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { articles, categories, craftedIds, handpickedIds, models, money, productSlug, products } from './data';
import { Carousel, Footer, Header, ProductCard, Reveal, SectionTitle, ease, useShop } from './shop';

const byId = (id: string) => products.find(p => p.id === id)!;

export default function Store() {
  const reduce = useReducedMotion();
  const { add, openQuick } = useShop();
  const [slide, setSlide] = useState(0);
  const [newsletter, setNewsletter] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [miniVideo, setMiniVideo] = useState(true);
  const [storyPlaying, setStoryPlaying] = useState(true);
  const storyRef = useRef<HTMLVideoElement>(null);
  useEffect(() => { if (!sessionStorage.getItem('tannora-news-closed')) { const t = setTimeout(() => setNewsletter(true), 2600); return () => clearTimeout(t); } }, []);
  useEffect(() => { if (reduce) return; const t = setInterval(() => setSlide(s => (s + 1) % 2), 5500); return () => clearInterval(t); }, [reduce]);
  useEffect(() => {
    const onScroll = () => { setShowTop(window.scrollY > 700); setScrolled(window.scrollY > 80); };
    window.addEventListener('scroll', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); };
  }, []);
  const closeNewsletter = () => { setNewsletter(false); sessionStorage.setItem('tannora-news-closed', '1'); };
  const heroSlides = [
    { left: models.heroLeft, right: models.heroRight, product: byId('s1') },
    { left: models.heroLeft2, right: models.heroRight2, product: byId('j1') },
  ];
  const lookRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: lookRef, offset: ['start end', 'end start'] });
  const parallax = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [16, -16]);

  return (
    <main className="overflow-x-clip bg-white text-ink">
      <Header transparent />
      {/* HERO */}
      <section className="relative h-[100svh] min-h-[620px] lg:min-h-[760px] overflow-hidden bg-[#efedea]">
        <AnimatePresence mode="sync">
          <motion.div key={slide} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1, ease }} className="absolute inset-0">
            <motion.img src={heroSlides[slide].left} alt="Aesty lifestyle fashion" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.15, ease }} className="absolute left-0 top-0 h-full w-1/2 object-cover object-top [filter:saturate(.82)_sepia(.12)_brightness(1.03)]" />
            <motion.img src={heroSlides[slide].right} alt="Aesty lifestyle fashion" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3, ease }} className="absolute right-0 top-0 h-full w-1/2 object-cover object-top [filter:saturate(.82)_sepia(.12)_brightness(1.03)]" />
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[280px] bg-gradient-to-r from-transparent via-[#efedea]/55 to-transparent pointer-events-none" />
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.45, ease }}
              className="absolute left-1/2 -translate-x-1/2 top-[84px] sm:top-[96px] lg:top-[110px] w-[min(320px,78vw)] h-[400px] sm:h-[440px] lg:w-[464px] lg:h-[540px] bg-white cursor-pointer z-30 flex flex-col p-4 md:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.10)]"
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
        <p className="xl:hidden absolute top-[72px] inset-x-0 z-20 text-center text-[10px] font-semibold uppercase tracking-[.28em] text-[#333]">Where aesthetic meets everyday</p>
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease }} className="hidden xl:block absolute top-[110px] left-8 z-30 text-[11px] font-semibold uppercase tracking-[.32em] leading-[2.1] text-[#333]">Where aesthetic<br />meets everyday</motion.p>
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.8, ease }} className="hidden xl:block absolute top-[110px] right-8 z-30 text-right text-[11px] font-semibold uppercase tracking-[.32em] leading-[2.1] text-[#333]">Lifestyle shop for women<br />Dhaka, Bangladesh</motion.p>
        <motion.h1 initial={{ y: '55%', opacity: 0.4 }} animate={{ y: '16%', opacity: 1 }} transition={{ duration: 1.15, ease }}
          style={{ fontSize: 'clamp(88px,27vw,520px)', letterSpacing: '-.02em' }}
          className="absolute bottom-0 left-0 right-0 text-center z-20 font-display uppercase leading-[0.8] whitespace-nowrap select-none pointer-events-none">Aesty</motion.h1>
        <div className="absolute inset-x-3 bottom-24 md:inset-y-0 md:bottom-auto md:left-8 md:right-8 flex items-center justify-between z-30 pointer-events-none">
          {[-1, 1].map(d => <button key={d} aria-label={d < 0 ? 'Previous slide' : 'Next slide'} onClick={() => setSlide(s => (s + d + 2) % 2)} className="pointer-events-auto w-11 h-11 bg-white/95 grid place-items-center text-[18px] leading-none shadow hover:bg-black hover:text-white transition">{d < 0 ? '←' : '→'}</button>)}
        </div>
      </section>

      {/* CATEGORY TILES — premium editorial mosaic */}
      <section className="py-12 md:py-20 px-4 md:px-8 bg-[#FAF7F2]">
        <SectionTitle title="Shop by Category" sub="Jewellery, bag, cosmetic, jama, saree — meyeder sob kichu ek jaygay" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5 mt-9 md:mt-14 max-w-[1500px] mx-auto">
          {categories.map((c, i) => (
            <Reveal key={c.slug} delay={i * 0.06} className={i === 4 ? 'col-span-2 lg:col-span-2' : i >= 5 ? 'lg:col-span-1' : ''}>
              <Link href={`/shop?category=${c.slug}`} className="group relative block overflow-hidden bg-[#EFEBE4]">
                <img src={c.img} alt={c.name} loading="lazy" className={`w-full object-cover object-top group-hover:scale-105 transition duration-[1100ms] ${i === 4 ? 'aspect-[2/1] lg:aspect-auto lg:h-[520px]' : 'aspect-[3/4] lg:h-[520px] lg:aspect-auto'}`} />
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <span className="absolute top-4 left-4 bg-white/95 text-black text-[11px] font-bold uppercase tracking-[.14em] px-3 py-1.5">{c.items} items</span>
                <span className="absolute inset-x-0 bottom-0 text-white p-5 md:p-7">
                  <span className="font-serif-d uppercase text-[24px] md:text-[34px] leading-none block">{c.name}</span>
                  <span className="hidden md:block text-[14px] font-normal text-white/85 mt-2 max-w-[320px]">{c.desc}</span>
                  <span className="inline-flex items-center gap-2 mt-4 bg-white text-black text-[12px] font-bold uppercase tracking-[.12em] px-5 py-3 group-hover:bg-black group-hover:text-white transition">Shop Now <span aria-hidden>→</span></span>
                </span>
              </Link>
            </Reveal>
          ))}
          <Reveal delay={0.42}>
            <Link href="/shop" className="group relative block overflow-hidden bg-black text-white h-full min-h-[240px]">
              <span className="absolute inset-0 grid place-items-center text-center p-6">
                <span>
                  <span className="font-serif-d uppercase text-[26px] md:text-[34px] leading-tight block">Shop<br />Everything</span>
                  <span className="text-[13px] uppercase tracking-[.14em] text-white/70 block mt-3">{products.length} products · BDT ৳</span>
                  <span className="inline-flex mt-5 border border-white text-[12px] font-bold uppercase tracking-[.12em] px-5 py-3 group-hover:bg-white group-hover:text-black transition">View All →</span>
                </span>
              </span>
            </Link>
          </Reveal>
        </div>
        <p className="text-center text-[12px] font-medium uppercase tracking-[.1em] text-[#888] mt-8">Jewellery · Bags · Cosmetics · Dress · Saree — Cash on Delivery nationwide</p>
      </section>

      {/* HANDPICKED — mixed categories */}
      <section id="shop" className="py-14 md:py-[96px] scroll-mt-[72px]">
        <SectionTitle title="Handpicked Essentials" sub="Saree, jewellery, bag, cosmetic and dress — customer favorites" />
        <div className="mt-8">
          <Carousel label="handpicked products">
            {handpickedIds.map((id, i) => { const p = byId(id); return <div key={id} className="w-[72vw] max-w-[320px] sm:w-[340px] lg:max-w-none lg:w-[calc((100%-60px)/4)] shrink-0 snap-start"><ProductCard p={p} index={i} /></div>; })}
          </Carousel>
        </div>
      </section>

      {/* EDITORIAL */}
      <section className="pb-14 md:pb-[96px] px-4 md:px-8">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-3 md:gap-5 items-start">
          <Reveal className="md:col-span-3 overflow-hidden"><motion.img src={models.editorial1} alt="Editorial model" initial={{ scale: 1.12 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease }} className="w-full aspect-[3/4] object-cover object-top" /></Reveal>
          <Reveal delay={0.12} className="md:col-span-3 overflow-hidden"><motion.img src={models.editorial2} alt="Editorial model" initial={{ scale: 1.12 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease }} className="w-full aspect-[3/4] object-cover object-top" /></Reveal>
          <Reveal delay={0.2} className="col-span-2 md:col-span-6">
            <p className="text-[13px] md:text-[15px] font-medium uppercase leading-[1.9] max-w-[520px] md:ml-auto md:text-right text-[#333]">Explore Aesty lifestyle — jewellery, bags, cosmetics, dress and saree, curated for modern women in Bangladesh. One shop for her complete look, from everyday to festive.</p>
          </Reveal>
        </div>
        <div className="grid md:grid-cols-12 gap-5 items-end mt-10 md:mt-14">
          <Reveal className="md:col-span-6">
            <h2 className="h2 max-w-[720px]">One shop for her complete look — saree, jewellery, bag, makeup and dress</h2>
            <Link href="/about" className="text-[13px] font-medium uppercase tracking-[.08em] link-underline inline-block mt-8">Our Story</Link>
          </Reveal>
          <Reveal delay={0.15} className="md:col-span-6 overflow-hidden"><motion.img src={models.editorialTall} alt="Model with bag" initial={{ scale: 1.12 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease }} className="w-full aspect-[4/3] object-cover object-top" /></Reveal>
        </div>
      </section>

      {/* VIDEO STORY */}
      <section className="relative h-[86svh] md:h-[100svh] min-h-[520px] md:min-h-[560px] overflow-hidden scroll-mt-[64px] md:scroll-mt-[72px]">
        <video ref={storyRef} src={models.storyVideo} poster={models.story} autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/25" />
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-white text-center px-4">
          <button aria-label={storyPlaying ? 'Pause story video' : 'Play story video'}
            onClick={() => { const v = storyRef.current; if (!v) return; if (v.paused) { v.play(); setStoryPlaying(true); } else { v.pause(); setStoryPlaying(false); } }}
            className="relative w-[72px] h-[72px] rounded-full border-2 border-white grid place-items-center hover:scale-105 transition shrink-0">
            <span className="absolute inset-0 rounded-full border border-white pulse-ring" />
            {storyPlaying
              ? <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>
              : <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>}
          </button>
          <Reveal className="mt-10">
            <p className="text-[13px] font-medium uppercase tracking-[.1em]">Behind every beautiful look</p>
            <h2 className="h2 mt-4 max-w-3xl">From thoughtful design to premium craftsmanship, discover the story</h2>
            <Link href="/blog" className="text-[13px] font-medium uppercase tracking-[.08em] link-underline inline-block mt-6">Explore More</Link>
          </Reveal>
        </div>
      </section>

      {/* CRAFTED — 14 products */}
      <section id="crafted" className="py-14 md:py-[96px] px-4 md:px-8 scroll-mt-[72px]">
        <SectionTitle title="New Arrivals" sub="Fresh jewellery, cosmetics, saree, dress and bags" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-9 md:gap-x-5 md:gap-y-12 mt-9 md:mt-12">
          {craftedIds.map((id, i) => <ProductCard key={id} p={byId(id)} index={i} />)}
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="journey" className="pb-14 md:pb-[96px] scroll-mt-[72px]">
        <SectionTitle title="Designed for Every Occasion" sub="Eid, Puja, wedding, office or everyday — shop by category" />
        <div className="mt-8">
          <Carousel label="categories" arrows={false}>
            {categories.map((c, i) => (
              <motion.a key={c.name} href={`/shop?category=${c.slug}`} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.08, ease }} className="group shrink-0 w-[46vw] max-w-[220px] sm:w-[260px] lg:max-w-none lg:w-[calc((100%-100px)/6)] text-center snap-start">
                <div className="bg-white aspect-square overflow-hidden p-5 md:p-8"><img src={c.img} alt={c.name} loading="lazy" draggable={false} className="w-full h-full object-contain bg-white group-hover:scale-105 transition duration-700" /></div>
                <h3 className="font-serif-d uppercase text-[18px] mt-4 leading-tight">{c.name}</h3>
                <p className="text-[13px] text-[#666] mt-1">{c.items} items</p>
              </motion.a>
            ))}
          </Carousel>
        </div>
        <div className="flex justify-center gap-2 mt-10">{categories.map((_, i) => <span key={i} className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-black' : 'bg-black/25'}`} />)}</div>
      </section>

      {/* LOOKBOOK */}
      <section ref={lookRef as any} className="pb-14 md:pb-[96px] overflow-hidden">
        <Reveal className="text-center px-4">
          <h2 className="h2">Complete Look <img src={byId('p1').img} alt="" className="inline-block h-[0.85em] w-[1.4em] object-cover align-[-0.1em]" /> for the Modern Woman<br />The Modern Woman <img src={byId('p3').img} alt="" className="inline-block h-[0.85em] w-[1.4em] object-cover align-[-0.1em]" /> Lifestyle Favourites</h2>
        </Reveal>
        <motion.div style={{ y: parallax }} className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5 mt-9 md:mt-12 px-4 md:px-8">
          {models.lookbook.map((src, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <div className="relative overflow-hidden group">
                <img src={src} alt="Lookbook" loading="lazy" className="w-full aspect-[3/4] object-cover object-top group-hover:scale-105 transition duration-[1200ms]" />
                <button aria-label="Shop the look" onClick={() => openQuick(products[i])} className="absolute top-[42%] left-[55%] w-11 h-11 -m-2 grid place-items-center"><span className="relative block w-7 h-7">
                  <span className="absolute inset-0 rounded-full border-2 border-white pulse-ring" />
                  <span className="absolute inset-[9px] rounded-full bg-white" />
                  </span>
                </button>
              </div>
            </Reveal>
          ))}
        </motion.div>
      </section>

      {/* SHOPPABLE — 5 cards */}
      <section className="pb-14 md:pb-[96px]">
        <SectionTitle title="Shop the Look" sub="Complete your outfit from head to toe" />
        <div className="mt-8">
          <Carousel label="featured products" arrows={false}>
            {models.shoppable.map((src, i) => {
              const p = [byId('s3'), byId('j2'), byId('c1'), byId('d2'), byId('p8')][i];
              return (
                <div key={i} className="relative overflow-hidden group shrink-0 w-[72vw] max-w-[320px] sm:w-[320px] lg:max-w-none lg:w-[calc((100%-80px)/5)] snap-start">
                  <img src={src} alt="Featured lifestyle look" loading="lazy" draggable={false} className="w-full aspect-[3/4] object-cover object-top group-hover:scale-105 transition duration-[1200ms]" />
                  <div className="absolute bottom-3 left-3 right-3 md:bottom-4 md:left-4 md:right-4">
                    <button onClick={() => add(p)} className="w-full bg-black text-white text-[13px] font-semibold uppercase tracking-[.12em] py-3 min-h-[44px] mb-2 opacity-100 lg:opacity-0 lg:translate-y-2 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 transition duration-300">Add to Cart</button>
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
      <section id="blog" className="pb-14 md:pb-[96px] scroll-mt-[72px]">
        <SectionTitle title="The Aesty Lifestyle Journal" sub="Saree styling, makeup tips and fashion inspiration" />
        <div className="mt-8">
          <Carousel label="articles">
            {articles.map((a, i) => (
              <motion.article key={a.title} initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.75, delay: (i % 3) * 0.1, ease }} className="group shrink-0 w-[82vw] max-w-[400px] sm:w-[400px] lg:max-w-none lg:w-[calc((100%-40px)/3)] snap-start">
                <Link href={`/blog/${a.slug}`} className="block overflow-hidden"><img src={a.img} alt={a.title} loading="lazy" draggable={false} className="w-full aspect-[4/3] object-cover object-top group-hover:scale-105 transition duration-[1100ms]" /></Link>
                <h3 className="font-serif-d uppercase text-[18px] md:text-[20px] leading-snug mt-4 md:mt-5"><Link href={`/blog/${a.slug}`} className="hover:opacity-60">{a.title}</Link></h3>
                <p className="text-[14px] font-normal text-[#666] leading-relaxed mt-3">{a.text}</p>
                <Link href={`/blog/${a.slug}`} className="text-[13px] font-medium uppercase tracking-[.08em] link-underline inline-block mt-4">Read More</Link>
              </motion.article>
            ))}
          </Carousel>
        </div>
      </section>

      {/* INSTAGRAM */}
      <section className="pb-14 md:pb-[96px] overflow-hidden relative">
        <SectionTitle title="@AESTY" sub="Where aesthetic meets everyday" />
        <span className="absolute right-5 md:right-8 top-2 text-[12px] font-semibold uppercase tracking-[.2em] text-[#555] hidden sm:block">Drag →</span>
        <div className="mt-10">
          <Carousel label="instagram" arrows={false} className="items-end pb-8">
            {models.insta.map((src, i) => {
              const dist = Math.abs(i - 3);
              return <div key={i} className="shrink-0 overflow-hidden w-[58vw] max-w-[280px] sm:w-[300px] lg:max-w-none lg:w-[calc((100%-100px)/5.2)] snap-start" style={{ transform: `translateY(${dist * 10}px)` }}>
                <img src={src} alt="Instagram look" loading="lazy" draggable={false} className="w-full object-cover hover:scale-105 transition duration-700" style={{ height: `min(${400 - dist * 22}px, 72vw)` }} /></div>;
            })}
          </Carousel>
        </div>
      </section>


      <Footer />

      {/* NEWSLETTER MODAL */}
      <AnimatePresence>
        {newsletter && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] bg-black/50 grid place-items-center p-3 md:p-4" onClick={closeNewsletter}>
            <motion.div initial={{ opacity: 0, scale: 0.94, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 12 }} transition={{ duration: 0.5, ease }} onClick={e => e.stopPropagation()} className="relative bg-white w-[92vw] max-w-[900px] md:w-full md:h-[560px] max-h-[92svh] overflow-y-auto grid md:grid-cols-2">
              <button aria-label="Close newsletter" onClick={closeNewsletter} className="absolute top-3 left-3 z-10 w-10 h-10 rounded-full bg-white border border-line grid place-items-center hover:bg-black hover:text-white transition">✕</button>
              <img src={models.newsletter} alt="Aesty model" className="w-full h-[180px] object-cover object-top md:h-full" />
              <div className="p-6 sm:p-8 md:p-12 flex flex-col justify-center">
                <p className="text-[12px] font-semibold uppercase tracking-[.28em] text-[#666] mb-4">Where aesthetic meets everyday</p>
                <h3 className="font-serif-d uppercase text-[30px] md:text-[36px] leading-tight">Sign Up and Save</h3>
                <p className="text-[15px] font-normal mt-4 leading-relaxed">Join the Aesty list and use code AESTY10 for 10% off your order.</p>
                {subscribed ? <p className="text-[18px] font-semibold uppercase mt-8">Thank you — use AESTY10 for 10% off.</p> : (
                  <form onSubmit={async e => { e.preventDefault(); const email=(e.currentTarget.querySelector('input[type=email]') as HTMLInputElement)?.value||''; const r=await fetch('/api/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})}); if(r.ok){setSubscribed(true);setTimeout(closeNewsletter,1400);} }} className="mt-8">
                    <input required type="email" placeholder="Your email address" className="w-full border-b-2 border-black px-1 py-3.5 outline-none text-[16px] bg-transparent" />
                    <button className="w-full bg-black text-white text-[13px] font-semibold uppercase tracking-[.1em] py-4 mt-5 hover:bg-black/80 transition">Subscribe</button>
                  </form>)}
                <button onClick={closeNewsletter} className="text-[13px] font-medium uppercase mt-6 link-underline self-start">No thanks</button>
              </div>
            </motion.div>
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
          <motion.button initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top" className="fixed bottom-5 right-4 md:right-5 z-[60] w-11 h-11 rounded-full bg-white border border-line grid place-items-center hover:bg-black hover:text-white transition">↑</motion.button>
        )}
      </AnimatePresence>
    </main>
  );
}
