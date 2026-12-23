'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { colorName, money, productSlug } from '../../components/data';
import { EXPRESS_SHIPPING, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING, cartKey, ease, itemProduct, useShop } from '../../components/shop';

type Order = { number: string; total: number; email: string; items: { name: string; qty: number; price: number; variant: string }[] };

const inputCls = 'w-full border border-line px-4 py-3.5 outline-none focus:border-black text-[16px] md:text-[15px] font-normal bg-white min-h-[52px]';
const labelCls = 'block text-[12px] font-semibold uppercase tracking-[.1em] mb-2';

export default function CheckoutPage() {
  const { cart, count, subtotal, discount, discountAmount, applyDiscount, clearCart } = useShop();
  const [delivery, setDelivery] = useState<'standard' | 'express'>('standard');
  const [payment, setPayment] = useState<'card' | 'cod'>('cod');
  const [code, setCode] = useState('');
  const [codeMsg, setCodeMsg] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [order, setOrder] = useState<Order | null>(null);
  const [placing, setPlacing] = useState(false);
  const [form, setForm] = useState({ email: '', first: '', last: '', address: '', city: '', postcode: '', country: 'Bangladesh', phone: '', card: '', expiry: '', cvc: '', cardName: '' });

  const freeStandard = subtotal - discountAmount >= FREE_SHIPPING_THRESHOLD;
  const shipping = delivery === 'express' ? EXPRESS_SHIPPING : freeStandard ? 0 : STANDARD_SHIPPING;
  const total = subtotal - discountAmount + shipping;
  const set = (k: string, v: string) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })); };

  const formatCard = (v: string) => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
  const formatExpiry = (v: string) => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address.';
    (['first', 'last', 'address', 'city', 'phone'] as const).forEach(k => { if (!form[k].trim()) e[k] = 'Required.'; });
    if (payment === 'card') {
      if (form.card.replace(/\s/g, '').length < 16) e.card = 'Enter the 16-digit card number.';
      if (!/^\d{2}\/\d{2}$/.test(form.expiry)) e.expiry = 'MM/YY';
      if (form.cvc.length < 3) e.cvc = '3 digits';
      if (!form.cardName.trim()) e.cardName = 'Required.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const placeOrder = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setPlacing(true);
    setTimeout(() => {
      setOrder({
        number: `AES-${Math.floor(100000 + Math.random() * 900000)}`,
        total, email: form.email,
        items: cart.map(i => { const p = itemProduct(i); return { name: p.name, qty: i.qty, price: p.price, variant: `${colorName(i.color)} / Size ${i.size}` }; }),
      });
      clearCart();
      setPlacing(false);
      window.scrollTo({ top: 0 });
    }, 900);
  };

  const summary = useMemo(() => cart.map(i => ({ item: i, p: itemProduct(i) })), [cart]);

  return (
    <main className="overflow-x-clip bg-white text-ink min-h-screen">
      {/* Simplified checkout header */}
      <header className="border-b border-[#E6E6E6]">
        <div className="max-w-[1300px] mx-auto px-4 md:px-8 h-[64px] md:h-[72px] flex items-center justify-between gap-3">
          <Link href="/" className="leading-none"><span className="font-display uppercase text-[26px] md:text-[32px] tracking-[.08em] block">Aesty</span><span className="hidden sm:block text-[9px] font-semibold uppercase tracking-[.24em] text-[#666] mt-1">Where aesthetic meets everyday</span></Link>
          <Link href="/cart" aria-label="Cart" className="relative w-11 h-11 grid place-items-center shrink-0">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4"/></svg>
            {count > 0 && <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] font-bold w-[18px] h-[18px] rounded-full grid place-items-center">{count}</span>}
          </Link>
        </div>
      </header>

      {order ? (
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="max-w-[760px] mx-auto px-4 py-20 text-center">
          <div className="w-[76px] h-[76px] rounded-full bg-black text-white grid place-items-center mx-auto text-[30px]">✓</div>
          <h1 className="h2 mt-9">Thank You</h1>
          <p className="text-[16px] font-normal text-[#444] mt-4 leading-relaxed">
            Your order <b className="text-black">{order.number}</b> is confirmed. We will call to confirm your order. Your email: <b className="text-black">{order.email}</b>.
          </p>
          <div className="border border-line text-left mt-10 p-7">
            <h2 className="font-serif-d uppercase text-[20px] mb-5">Order Summary</h2>
            {order.items.map((i, idx) => (
              <div key={idx} className="flex justify-between gap-4 py-3 border-b border-line last:border-0 text-[15px]">
                <span>{i.name} <span className="text-[#666]">× {i.qty}</span><br /><span className="text-[13px] text-[#666]">{i.variant}</span></span>
                <span className="font-semibold">{money(i.price * i.qty)}</span>
              </div>
            ))}
            <div className="flex justify-between pt-5 text-[17px]"><span className="font-semibold uppercase text-[13px] tracking-[.08em]">Total</span><span className="font-bold">{money(order.total)}</span></div>
          </div>
          <Link href="/shop" className="inline-block bg-black text-white text-[13px] font-semibold uppercase tracking-[.12em] px-10 py-4 mt-10 hover:bg-black/80 transition">Continue Shopping</Link>
        </motion.div>
      ) : cart.length === 0 ? (
        <div className="max-w-[640px] mx-auto px-4 py-24 text-center">
          <h1 className="h2">Checkout</h1>
          <p className="font-serif-d uppercase text-[24px] mt-10">Your cart is empty</p>
          <p className="text-[15px] text-[#666] mt-3">Add a bag first, then come back to checkout.</p>
          <Link href="/shop" className="inline-block bg-black text-white text-[13px] font-semibold uppercase tracking-[.12em] px-10 py-4 mt-8 hover:bg-black/80 transition">Continue Shopping</Link>
        </div>
      ) : (
        <motion.form onSubmit={placeOrder} noValidate initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}
          className="max-w-[1300px] mx-auto px-4 md:px-8 py-8 md:py-12 grid lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-7 order-2 lg:order-1">
            <h1 className="h2">Checkout</h1>

            <h2 className="font-serif-d uppercase text-[20px] md:text-[22px] mt-9 md:mt-12 mb-5">Contact</h2>
            <label className={labelCls} htmlFor="email">Email</label>
            <input id="email" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="Your email address" className={inputCls} />
            {errors.email && <p className="text-sale text-[13px] mt-2">{errors.email}</p>}

            <h2 className="font-serif-d uppercase text-[20px] md:text-[22px] mt-9 md:mt-12 mb-5">Shipping Address</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className={labelCls}>First Name</label><input value={form.first} onChange={e => set('first', e.target.value)} className={inputCls} />{errors.first && <p className="text-sale text-[13px] mt-2">{errors.first}</p>}</div>
              <div><label className={labelCls}>Last Name</label><input value={form.last} onChange={e => set('last', e.target.value)} className={inputCls} />{errors.last && <p className="text-sale text-[13px] mt-2">{errors.last}</p>}</div>
              <div className="sm:col-span-2"><label className={labelCls}>Address</label><input value={form.address} onChange={e => set('address', e.target.value)} placeholder="Street address" className={inputCls} />{errors.address && <p className="text-sale text-[13px] mt-2">{errors.address}</p>}</div>
              <div><label className={labelCls}>District / City</label><input value={form.city} onChange={e => set('city', e.target.value)} placeholder="e.g. Dhaka" className={inputCls} />{errors.city && <p className="text-sale text-[13px] mt-2">{errors.city}</p>}</div>
              <div><label className={labelCls}>Postcode (Optional)</label><input value={form.postcode} onChange={e => set('postcode', e.target.value)} placeholder="e.g. 1207" className={inputCls} /></div>
              <div><label className={labelCls}>Country</label>
                <select value={form.country} onChange={e => set('country', e.target.value)} className={inputCls}>
                  {['Bangladesh'].map(c => <option key={c}>{c}</option>)}
                </select></div>
              <div><label className={labelCls}>Phone</label><input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="01XXXXXXXXX" className={inputCls} />{errors.phone && <p className="text-sale text-[13px] mt-2">{errors.phone}</p>}</div>
            </div>

            <h2 className="font-serif-d uppercase text-[20px] md:text-[22px] mt-9 md:mt-12 mb-5">Delivery Method</h2>
            <div className="space-y-3">
              {([
                ['standard', 'Standard Delivery', '2–4 business days · Free over ৳5,000', freeStandard ? 'Free' : money(STANDARD_SHIPPING)],
                ['express', 'Express Delivery', '1–2 business days', money(EXPRESS_SHIPPING)],
              ] as const).map(([v, h, s, price]) => (
                <label key={v} className={`flex items-center gap-4 border px-4 py-4 cursor-pointer transition ${delivery === v ? 'border-black' : 'border-line hover:border-black/50'}`}>
                  <input type="radio" name="delivery" checked={delivery === v} onChange={() => setDelivery(v)} className="accent-black w-4 h-4" />
                  <span className="flex-1"><span className="block text-[15px] font-semibold uppercase tracking-[.04em]">{h}</span><span className="text-[13px] text-[#666]">{s}</span></span>
                  <span className="font-bold">{price}</span>
                </label>
              ))}
            </div>

            <h2 className="font-serif-d uppercase text-[20px] md:text-[22px] mt-9 md:mt-12 mb-2">Payment</h2>
            <p className="text-[13px] text-[#666] mb-5">Cash on Delivery is available nationwide. Card payment will be confirmed by our team after you place the order.</p>
            <div className="space-y-3">
              <label className={`flex items-center gap-4 border-2 px-4 py-5 cursor-pointer transition ${payment === 'cod' ? 'border-black' : 'border-line hover:border-black/50'}`}>
                <input type="radio" name="payment" checked={payment === 'cod'} onChange={() => setPayment('cod')} className="accent-black w-4 h-4" />
                <span className="flex-1"><span className="block text-[15px] font-semibold uppercase tracking-[.04em]">Cash on Delivery</span><span className="text-[13px] text-[#666]">Pay in cash when your order arrives — available all over Bangladesh</span></span><span className="bg-black text-white text-[10px] font-bold uppercase tracking-[.08em] px-2 py-1">Recommended</span>
              </label>
              <label className={`block border px-4 py-4 cursor-pointer transition ${payment === 'card' ? 'border-black' : 'border-line hover:border-black/50'}`}>
                <span className="flex items-center gap-4">
                  <input type="radio" name="payment" checked={payment === 'card'} onChange={() => setPayment('card')} className="accent-black w-4 h-4" />
                  <span className="flex-1 text-[15px] font-semibold uppercase tracking-[.04em]">Credit / Debit Card</span>
                  <span className="hidden sm:flex gap-1.5">{['bKash', 'Nagad', 'VISA', 'MC'].map(p => <span key={p} className="border border-line text-[9px] font-bold px-1.5 py-0.5">{p}</span>)}</span>
                </span>
                {payment === 'card' && (
                  <span className="grid sm:grid-cols-2 gap-4 mt-5" onClick={e => e.preventDefault()}>
                    <span className="sm:col-span-2 block"><label className={labelCls}>Card Number</label>
                      <input inputMode="numeric" value={form.card} onChange={e => set('card', formatCard(e.target.value))} placeholder="4242 4242 4242 4242" className={inputCls} />
                      {errors.card && <span className="text-sale text-[13px] mt-2 block">{errors.card}</span>}</span>
                    <span className="block"><label className={labelCls}>Expiry</label>
                      <input inputMode="numeric" value={form.expiry} onChange={e => set('expiry', formatExpiry(e.target.value))} placeholder="MM/YY" className={inputCls} />
                      {errors.expiry && <span className="text-sale text-[13px] mt-2 block">{errors.expiry}</span>}</span>
                    <span className="block"><label className={labelCls}>CVC</label>
                      <input inputMode="numeric" value={form.cvc} onChange={e => set('cvc', e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="123" className={inputCls} />
                      {errors.cvc && <span className="text-sale text-[13px] mt-2 block">{errors.cvc}</span>}</span>
                    <span className="sm:col-span-2 block"><label className={labelCls}>Name on Card</label>
                      <input value={form.cardName} onChange={e => set('cardName', e.target.value)} className={inputCls} />
                      {errors.cardName && <span className="text-sale text-[13px] mt-2 block">{errors.cardName}</span>}</span>
                  </span>
                )}
              </label>
            </div>

            <button disabled={placing} className="w-full bg-black text-white text-[14px] font-semibold uppercase tracking-[.14em] min-h-[60px] py-5 mt-10 hover:bg-black/80 transition disabled:opacity-60">
              {placing ? 'Placing Order…' : `Place Order — ${money(total)}`}
            </button>
            <Link href="/cart" className="text-[13px] font-semibold uppercase tracking-[.1em] link-underline inline-block mt-6">← Return to Cart</Link>
          </div>

          <aside className="lg:col-span-5 order-1 lg:order-2">
            <div className="bg-backdrop border border-line p-5 md:p-7 lg:sticky lg:top-8">
              <h2 className="font-serif-d uppercase text-[22px]">Order Summary ({count})</h2>
              <div className="mt-6 space-y-5">
                {summary.map(({ item, p }) => (
                  <div key={cartKey(item)} className="flex items-center gap-4">
                    <span className="relative shrink-0">
                      <img src={p.img} alt={p.name} className="w-[68px] h-[78px] object-contain bg-white border border-line p-1.5" />
                      <span className="absolute -top-2 -right-2 bg-black text-white text-[11px] font-bold w-5 h-5 rounded-full grid place-items-center">{item.qty}</span>
                    </span>
                    <span className="flex-1 min-w-0">
                      <Link href={`/products/${productSlug(p)}`} className="font-serif-d uppercase text-[14px] leading-snug block truncate hover:opacity-60">{p.name}</Link>
                      <span className="text-[13px] text-[#666]">{colorName(item.color)} / Size {item.size}</span>
                    </span>
                    <span className="font-semibold">{money(p.price * item.qty)}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 mt-7">
                <input value={code} onChange={e => setCode(e.target.value)} placeholder="Discount code" className="flex-1 border border-line px-4 py-3 outline-none focus:border-black text-[14px] min-w-0 uppercase bg-white" />
                <button type="button" onClick={() => setCodeMsg(applyDiscount(code) ? 'AESTY10 applied — 10% off.' : 'That code is not valid. Try AESTY10.')}
                  className="border border-black text-[12px] font-semibold uppercase tracking-[.08em] px-5 bg-white hover:bg-black hover:text-white transition">Apply</button>
              </div>
              {discount && <p className="text-[13px] text-[#1E7B34] font-semibold mt-3">✓ AESTY10 — 10% off applied</p>}
              {codeMsg && !discount && <p className="text-[13px] text-sale mt-3">{codeMsg}</p>}
              <dl className="mt-7 space-y-3 text-[15px] border-t border-line pt-6">
                <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{money(subtotal)}</dd></div>
                {discountAmount > 0 && <div className="flex justify-between text-[#1E7B34]"><dt>Discount (AESTY10)</dt><dd className="font-semibold">−{money(discountAmount)}</dd></div>}
                <div className="flex justify-between"><dt>Shipping ({delivery})</dt><dd className="font-semibold">{shipping === 0 ? 'Free' : money(shipping)}</dd></div>
                <div className="flex justify-between border-t border-line pt-4"><dt className="font-semibold uppercase text-[14px] tracking-[.06em]">Total (BDT)</dt><dd className="text-[20px] font-bold">{money(total)}</dd></div>
              </dl>
              <p className="text-center text-[12px] font-medium uppercase tracking-[.06em] text-[#666] mt-6">✦ Secure Checkout · 30-Day Returns ✦</p>
            </div>
          </aside>
        </motion.form>
      )}
    </main>
  );
}
