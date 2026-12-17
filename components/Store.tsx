'use client';

import { useMemo, useState } from 'react';
import { articles, categories, images, products, type Product } from './data';

type CartItem = { product: Product; qty: number };

const money = (n: number) => `$${n.toFixed(2)}`;
const stars = (r: number) => '★'.repeat(r) + '☆'.repeat(5 - r);

export default function Store() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tab, setTab] = useState('Backpacks');
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [toast, setToast] = useState('');

  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.qty * i.product.price, 0);

  const add = (p: Product) => {
    setCart((prev) => {
      const found = prev.find((i) => i.product.id === p.id);
      return found
        ? prev.map((i) => (i.product.id === p.id ? { ...i, qty: i.qty + 1 } : i))
        : [...prev, { product: p, qty: 1 }];
    });
    setToast(`${p.name} added to cart`);
    setCartOpen(true);
    window.setTimeout(() => setToast(''), 2500);
  };

  const setQty = (id: string, qty: number) =>
    setCart((prev) => prev.map((i) => (i.product.id === id ? { ...i, qty } : i)).filter((i) => i.qty > 0));

  const designs = useMemo(() => {
    const list = products.filter((p) => p.category === tab);
    return (list.length >= 3 ? list : [...list, ...products.filter((p) => p.category !== tab)]).slice(0, 3);
  }, [tab]);

  const search = products.find((p) => p.id === 'search')!;
  const garth = products.find((p) => p.id === 'garth-duffle')!;

  const Card = ({ p }: { p: Product }) => (
    <article className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a1424] text-white shadow-xl transition hover:-translate-y-1 hover:border-orange-500/50">
      {p.badge && <span className="absolute left-3 top-3 z-10 rounded bg-brand px-2 py-0.5 text-[11px] font-bold">{p.badge}</span>}
      <div className="h-64 overflow-hidden bg-white/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.image} alt={p.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
      </div>
      <div className="p-5">
        <p className="text-[11px] uppercase tracking-widest text-white/50">{p.brand}</p>
        <h3 className="mt-1 font-display text-lg font-bold">{p.name}</h3>
        <p className="mt-1 text-orange-400" aria-label={`${p.rating} star rating`}>{stars(p.rating)}</p>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/60">{p.desc}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="flex gap-1.5">{p.colors.map((c) => <span key={c} className="h-4 w-4 rounded-full border border-white/40" style={{ background: c }} />)}</span>
          <span className="font-bold">{money(p.price)} {p.compareAt && <s className="ml-1 text-sm font-normal text-white/40">{money(p.compareAt)}</s>}</span>
        </div>
        <button onClick={() => add(p)} className="mt-4 rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white transition hover:bg-orange-500">Add To Cart</button>
      </div>
    </article>
  );

  return (
    <main className="min-h-screen bg-ink font-sans text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 lg:px-8">
          <a href="#" className="font-display text-2xl font-extrabold">Bags</a>
          <nav className="hidden items-center gap-7 text-sm text-white/80 lg:flex">
            {['All Products', 'All Collections', 'Pages', 'Blog'].map((x) => (
              <a key={x} href="#products" className="hover:text-brand">{x} <span className="text-[10px]">▾</span></a>
            ))}
          </nav>
          <div className="flex items-center gap-2 text-sm">
            <button aria-label="Search" className="hidden rounded-full p-2 hover:bg-white/10 sm:block">⌕</button>
            <button aria-label="Account" className="hidden rounded-full p-2 hover:bg-white/10 sm:block">◯</button>
            <span className="hidden rounded-full border border-white/20 px-3 py-1.5 md:block">English</span>
            <span className="hidden rounded-full border border-white/20 px-3 py-1.5 md:block">USD</span>
            <button onClick={() => setCartOpen(true)} className="relative rounded-full bg-white/5 px-3 py-1.5 text-left hover:bg-white/10">
              <span className="block text-[10px] text-white/60">My Cart</span>
              <span className="font-bold">{money(total)}</span>
              {count > 0 && <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-brand text-[11px] font-bold">{count}</span>}
            </button>
            <button onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu" className="rounded-full p-2 text-xl hover:bg-white/10 lg:hidden">☰</button>
          </div>
        </div>
        {menuOpen && (
          <nav className="border-t border-white/10 px-4 py-3 lg:hidden">
            {['All Products', 'All Collections', 'Pages', 'Blog'].map((x) => (
              <a key={x} href="#products" onClick={() => setMenuOpen(false)} className="block py-2 text-white/85">{x}</a>
            ))}
          </nav>
        )}
      </header>

      {/* Hero */}
      <section className="grid lg:grid-cols-[1.7fr_1fr]">
        <div className="relative min-h-[520px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images.heroDuffle} alt="Premium leather bag" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
          <ul className="absolute left-4 top-1/3 hidden space-y-3 text-xs text-white/80 md:block">
            {['Backpacks', 'Bags', 'Wallets', 'Suitcases'].map((x, i) => (
              <li key={x} className={i === 0 ? 'text-brand' : ''}>● {x}</li>
            ))}
          </ul>
          <div className="relative flex h-full max-w-xl flex-col justify-center px-6 py-20 md:pl-32">
            <h1 className="font-display text-4xl font-extrabold leading-tight md:text-5xl">Bags that Define<br />Sophistication</h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">Discover a collection of bags that effortlessly exude elegance and refinement, making a statement wherever you go.</p>
            <a href="#products" className="mt-6 w-fit rounded-full bg-brand px-6 py-2.5 text-sm font-semibold hover:bg-orange-500">Show Products</a>
          </div>
          <div className="absolute bottom-5 left-1/2 flex gap-1.5">{[0,1,2,3,4].map((i) => <span key={i} className={`h-1.5 w-1.5 rounded-full ${i===0?'bg-brand':'bg-white/50'}`} />)}</div>
        </div>
        <div className="flex flex-col justify-center bg-ink px-6 py-12 lg:px-12">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={search.image} alt={search.name} className="mx-auto h-64 w-full max-w-sm rounded-2xl object-cover" />
          <p className="mt-6 text-[11px] uppercase tracking-widest text-white/50">{search.brand}</p>
          <h2 className="font-display text-2xl font-bold">{search.name}</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/60">{search.desc} Stylish, secure and ready for every hour of your day.</p>
          <p className="mt-4 font-bold">{money(search.price)} <s className="text-sm font-normal text-white/40">{money(search.compareAt!)}</s></p>
          <button onClick={() => add(search)} className="mt-4 w-fit rounded-full bg-brand px-6 py-2.5 text-sm font-semibold hover:bg-orange-500">Add To Cart</button>
        </div>
      </section>

      {/* Featured white row */}
      <section className="bg-white text-slate-900">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-6 py-14 md:grid-cols-[1fr_1.2fr_auto]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={garth.image} alt={garth.name} className="mx-auto h-56 w-full max-w-sm rounded-2xl object-cover" />
          <div>
            <p className="text-[11px] uppercase tracking-widest text-slate-500">{garth.brand}</p>
            <h2 className="font-display text-3xl font-extrabold">{garth.name}</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">{garth.desc} Carry mobile, cards, tablet and daily essentials in a safe, arranged manner.</p>
          </div>
          <div>
            <p className="font-bold">{money(garth.price)} <s className="text-sm font-normal text-slate-400">{money(garth.compareAt!)}</s></p>
            <button onClick={() => add(garth)} className="mt-3 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-orange-500">Add To Cart</button>
          </div>
        </div>
      </section>

      {/* Fair prices split */}
      <section className="grid bg-ink lg:grid-cols-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images.fairBackpack} alt="Leather backpack" className="h-80 w-full object-cover lg:h-full" />
        <div className="flex flex-col justify-center px-6 py-16 lg:px-16">
          <p className="text-[11px] uppercase tracking-widest text-white/50">Bags</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold md:text-4xl">Fair prices with<br />valuable designs</h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">Quality materials, honest pricing and designs made to be remembered — so your bag says something about you before you do.</p>
          <a href="#products" className="mt-6 w-fit rounded-full bg-brand px-6 py-2.5 text-sm font-semibold hover:bg-orange-500">Show Products</a>
        </div>
      </section>

      {/* Designs grid */}
      <section id="products" className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <h2 className="font-display text-3xl font-extrabold md:text-4xl">Designs that fits in everything</h2>
        <p className="mt-3 max-w-xl text-sm text-white/60">Strong, practical designs for work, travel and everyday life — pick your category.</p>
        <div className="mt-6 flex flex-wrap gap-5 text-sm">
          {['Backpacks', 'Wallet', 'Bags', 'Belts'].map((x) => (
            <button key={x} onClick={() => setTab(x)} className={tab === x ? 'font-bold text-brand' : 'text-white/60 hover:text-white'}>● {x}</button>
          ))}
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">{designs.map((p) => <Card key={p.id} p={p} />)}</div>
      </section>

      {/* Gentleman white section */}
      <section className="bg-white py-16 text-slate-900">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] uppercase tracking-widest text-slate-500">Bags</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold md:text-4xl">A purse which shows<br />gentleman&rsquo;s gesture</h2>
            <p className="mt-3 text-sm text-slate-600">A good bag makes a brand — and a person — more memorable.</p>
            <a href="#products" className="mt-5 inline-block rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-orange-500">Show Products</a>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {products.filter((p) => ['belt', 'slim', 'garth-duffle'].includes(p.id)).map((p) => <Card key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="relative overflow-hidden py-16">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images.categoriesBg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-ink/70" />
        <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
          <h2 className="font-display text-3xl font-extrabold md:text-4xl">Categories</h2>
          <p className="mt-3 max-w-md text-sm text-white/65">Find the right carry for every day, every trip and every style.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {categories.map((c) => (
              <a key={c.name} href="#products" onClick={() => setTab(c.name === 'Wallet' ? 'Wallet' : c.name)} className="group relative h-64 overflow-hidden rounded-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image} alt={c.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
                <div className="absolute bottom-5 left-5">
                  <p className="text-[11px] uppercase tracking-widest text-white/70">Categories</p>
                  <h3 className="font-display text-2xl font-bold">{c.name}</h3>
                  <span className="mt-3 inline-block rounded-full bg-brand px-4 py-1.5 text-xs font-semibold">{c.items} - Items</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Classic style */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 lg:grid-cols-[1fr_1.4fr] lg:px-8">
        <div>
          <p className="text-[11px] uppercase tracking-widest text-white/50">Bags</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold md:text-4xl">Classic Style for<br />Modern brights</h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">Timeless leather goods, made simple, short on fuss and easy to carry every day.</p>
          <a href="#products" className="mt-6 inline-block rounded-full bg-brand px-6 py-2.5 text-sm font-semibold hover:bg-orange-500">Show Products</a>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {products.filter((p) => ['slimster', 'idcase'].includes(p.id)).map((p) => <Card key={p.id} p={p} />)}
        </div>
      </section>

      {/* Testimonial */}
      <section className="grid bg-ink lg:grid-cols-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images.testimonialWallet} alt="Leather wallet" className="h-80 w-full object-cover lg:h-full" />
        <div className="flex flex-col justify-center px-6 py-16 lg:px-16">
          <span className="font-display text-5xl font-extrabold text-brand">&ldquo;</span>
          <p className="text-[11px] uppercase tracking-widest text-white/50">Testimonials</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold">Fashionably Functional</h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">Beautiful leather, smart pockets and quality you can feel. My bag goes everywhere with me now.</p>
          <p className="mt-5 text-sm"><b>Sophia</b>, Client <span className="ml-2 text-orange-400">★★★★★</span> <span className="text-white/50">4.5 / 5.0</span></p>
        </div>
      </section>

      {/* Articles */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-extrabold md:text-4xl">Articles</h2>
            <p className="mt-2 max-w-md text-sm text-white/60">Stories on leather, craft and carrying well.</p>
          </div>
          <a href="#articles" className="rounded-full bg-brand px-5 py-2 text-sm font-semibold hover:bg-orange-500">More Articles</a>
        </div>
        <div id="articles" className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {articles.map((a) => (
            <article key={a.title} className="overflow-hidden rounded-2xl border border-white/10 bg-panel">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.image} alt={a.title} className="h-44 w-full object-cover" />
              <div className="p-5">
                <p className="text-[11px] uppercase tracking-widest text-white/50">Bags</p>
                <h3 className="mt-1 font-display font-bold">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{a.desc}</p>
                <button className="mt-4 w-full rounded-full bg-brand py-2 text-sm font-semibold hover:bg-orange-500">Read More</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr] lg:px-8">
          <div>
            <h3 className="font-display text-2xl font-extrabold">Subscribe newsletter<br /><span className="text-brand">and get 20% off</span></h3>
            <p className="mt-3 max-w-sm text-sm text-white/60">Join for new arrivals, offers and bag-care tips.</p>
            {subscribed ? (
              <p className="mt-5 rounded-full bg-emerald-500/15 px-5 py-3 text-sm text-emerald-300">Thanks for subscribing! Check your inbox for 20% off.</p>
            ) : (
              <form className="mt-5 flex max-w-md gap-2" onSubmit={(e) => { e.preventDefault(); if (email.includes('@')) setSubscribed(true); }}>
                <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="Enter email address..." className="min-w-0 flex-1 rounded-full border border-white/20 bg-transparent px-5 py-2.5 text-sm outline-none placeholder:text-white/40 focus:border-brand" />
                <button className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold hover:bg-orange-500">Subscribe</button>
              </form>
            )}
          </div>
          {[
            ['Shop:', ['Search', 'All collections', 'All products', 'My Cart']],
            ['Account:', ['About Us', 'Contact with us', "Faq's", 'Privacy Policy', 'Shipping & Delivery', 'Terms & Conditions']],
            ['Link', ['Facebook', 'Instagram', 'YouTube', 'X']],
          ].map(([title, links]) => (
            <div key={title as string}>
              <h4 className="font-bold">{title}</h4>
              <ul className="mt-4 space-y-2.5 text-sm text-white/60">
                {(links as string[]).map((l) => <li key={l}><a href="#" className="hover:text-brand">{l}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/10 py-5 text-center text-xs text-white/45">© 2026, Bags Store. All rights reserved. &nbsp; Visa · Mastercard · PayPal</div>
      </footer>

      {/* Cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50">
          <button aria-label="Close cart" onClick={() => setCartOpen(false)} className="absolute inset-0 bg-black/70" />
          <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-[#0a1424] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">My Cart ({count})</h2>
              <button onClick={() => setCartOpen(false)} aria-label="Close" className="rounded-full p-2 text-xl hover:bg-white/10">×</button>
            </div>
            <div className="mt-6 flex-1 space-y-4 overflow-y-auto">
              {cart.length === 0 && <p className="text-white/60">Your cart is empty.</p>}
              {cart.map(({ product: p, qty }) => (
                <div key={p.id} className="flex gap-4 rounded-xl border border-white/10 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt={p.name} className="h-20 w-20 rounded-lg object-cover" />
                  <div className="flex-1">
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-sm text-white/55">{money(p.price)}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <button onClick={() => setQty(p.id, qty - 1)} className="h-7 w-7 rounded-full border border-white/25">−</button>
                      <span>{qty}</span>
                      <button onClick={() => setQty(p.id, qty + 1)} className="h-7 w-7 rounded-full border border-white/25">+</button>
                      <button onClick={() => setQty(p.id, 0)} className="ml-auto text-sm text-red-300">Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 pt-5">
              <p className="flex justify-between text-lg font-bold"><span>Total</span><span>{money(total)}</span></p>
              <button disabled={cart.length === 0} className="mt-4 w-full rounded-full bg-brand py-3 font-semibold hover:bg-orange-500 disabled:opacity-40">Checkout</button>
            </div>
          </aside>
        </div>
      )}

      {toast && <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold shadow-xl">{toast}</div>}
    </main>
  );
}
