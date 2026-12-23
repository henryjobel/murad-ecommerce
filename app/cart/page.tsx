'use client';
import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { colorName, money, productSlug, products } from '../../components/data';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING, PageShell, ProductCard, SectionTitle, cartKey, ease, itemProduct, useShop } from '../../components/shop';

export default function CartPage() {
  const { cart, count, subtotal, updateQty, removeItem, discount, discountAmount, applyDiscount } = useShop();
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const [codeMsg, setCodeMsg] = useState('');
  const shipping = cart.length === 0 || subtotal - discountAmount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
  const total = subtotal - discountAmount + shipping;
  const related = products.filter(p => !cart.some(i => i.id === p.id) && !p.soldOut).slice(0, 4);

  const apply = () => {
    if (applyDiscount(code)) setCodeMsg('AESTY10 applied — 10% off.');
    else setCodeMsg('That code is not valid. Try AESTY10.');
  };

  return (
    <PageShell>
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="px-4 md:px-8 pt-8 md:pt-10 pb-16 md:pb-20 max-w-[1300px] mx-auto w-full">
        <h1 className="h2 text-center">Your Cart {count > 0 && `(${count})`}</h1>

        {cart.length === 0 ? (
          <div className="text-center py-20">
            <svg className="mx-auto" width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4"/></svg>
            <p className="font-serif-d uppercase text-[28px] mt-8">Your cart is empty</p>
            <p className="text-[15px] text-[#666] mt-3">Beautiful things are waiting for you.</p>
            <Link href="/shop" className="inline-block bg-black text-white text-[13px] font-semibold uppercase tracking-[.12em] px-10 py-4 mt-8 hover:bg-black/80 transition">Continue Shopping</Link>
          </div>
        ) : (
          <>
            <div className="max-w-[640px] mx-auto mt-10">
              <p className="text-[13px] font-semibold uppercase text-center">
                {subtotal >= FREE_SHIPPING_THRESHOLD ? 'You have unlocked free shipping!' : `You are ${money(FREE_SHIPPING_THRESHOLD - subtotal)} away from free shipping!`}
              </p>
              <div className="h-[4px] bg-line mt-3 overflow-hidden">
                <motion.div className="h-full bg-black" animate={{ width: `${Math.min(100, subtotal / FREE_SHIPPING_THRESHOLD * 100)}%` }} transition={{ duration: 0.7, ease }} />
              </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 mt-10 md:mt-14">
              <div className="lg:col-span-8">
                <div className="hidden md:grid grid-cols-12 text-[12px] font-semibold uppercase tracking-[.1em] text-[#666] border-b border-line pb-4">
                  <span className="col-span-6">Product</span><span className="col-span-2 text-center">Price</span>
                  <span className="col-span-2 text-center">Quantity</span><span className="col-span-2 text-right">Total</span>
                </div>
                {cart.map(item => {
                  const p = itemProduct(item);
                  return (
                    <motion.div key={cartKey(item)} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-12 gap-3 md:gap-4 items-center border-b border-line py-5 md:py-6">
                      <div className="col-span-12 md:col-span-6 flex gap-4 md:gap-5">
                        <Link href={`/products/${productSlug(p)}`} className="shrink-0"><img src={p.img} alt={p.name} className="w-[84px] h-[100px] md:w-[104px] md:h-[120px] object-contain bg-white border border-line p-2" /></Link>
                        <div>
                          <Link href={`/products/${productSlug(p)}`} className="font-serif-d uppercase text-[17px] leading-snug hover:opacity-60">{p.name}</Link>
                          <p className="text-[13px] text-[#666] mt-2 flex items-center gap-2">
                            <span className="w-4 h-4 rounded-full border border-line inline-block" style={{ background: item.color }} />
                            {colorName(item.color)} / Size {item.size}
                          </p>
                          <button onClick={() => removeItem(cartKey(item))} className="text-[12px] font-semibold uppercase tracking-[.08em] link-underline mt-1 min-h-[40px]">Remove</button>
                        </div>
                      </div>
                      <p className="col-span-4 md:col-span-2 md:text-center text-[15px] font-semibold">{money(p.price)}</p>
                      <div className="col-span-4 md:col-span-2 flex md:justify-center">
                        <div className="flex items-center border border-black">
                          <button className="w-11 h-11 grid place-items-center" onClick={() => updateQty(cartKey(item), item.qty - 1)} aria-label="Decrease">−</button>
                          <span className="w-8 text-center font-semibold">{item.qty}</span>
                          <button className="w-11 h-11 grid place-items-center" onClick={() => updateQty(cartKey(item), item.qty + 1)} aria-label="Increase">+</button>
                        </div>
                      </div>
                      <p className="col-span-4 md:col-span-2 text-right text-[16px] font-bold">{money(p.price * item.qty)}</p>
                    </motion.div>
                  );
                })}
                <div className="mt-10">
                  <label className="text-[13px] font-semibold uppercase tracking-[.1em]" htmlFor="note">Order Note</label>
                  <textarea id="note" value={note} onChange={e => setNote(e.target.value)} rows={3} placeholder="Add a note for our team (optional)"
                    className="w-full border border-line px-4 py-3 mt-3 outline-none focus:border-black text-[15px] font-normal" />
                </div>
                <Link href="/shop" className="text-[13px] font-semibold uppercase tracking-[.1em] link-underline inline-block mt-8">← Continue Shopping</Link>
              </div>

              <aside className="lg:col-span-4">
                <div className="border border-line p-5 md:p-7 lg:sticky lg:top-[100px]">
                  <h2 className="font-serif-d uppercase text-[22px]">Order Summary</h2>
                  <div className="flex gap-2 mt-6">
                    <input value={code} onChange={e => setCode(e.target.value)} placeholder="Discount code"
                      className="flex-1 border border-line px-4 py-3 outline-none focus:border-black text-[14px] min-w-0 uppercase" />
                    <button onClick={apply} className="border border-black text-[12px] font-semibold uppercase tracking-[.08em] px-5 hover:bg-black hover:text-white transition">Apply</button>
                  </div>
                  {discount && <p className="text-[13px] text-[#1E7B34] font-semibold mt-3">✓ AESTY10 — 10% off applied</p>}
                  {codeMsg && !discount && <p className="text-[13px] text-sale mt-3">{codeMsg}</p>}
                  <dl className="mt-7 space-y-3 text-[15px]">
                    <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{money(subtotal)}</dd></div>
                    {discountAmount > 0 && <div className="flex justify-between text-[#1E7B34]"><dt>Discount (AESTY10)</dt><dd className="font-semibold">−{money(discountAmount)}</dd></div>}
                    <div className="flex justify-between"><dt>Shipping</dt><dd className="font-semibold">{shipping === 0 ? 'Free' : money(shipping)}</dd></div>
                    <div className="flex justify-between border-t border-line pt-4 text-[18px]"><dt className="font-semibold uppercase text-[14px] tracking-[.06em]">Total</dt><dd className="font-bold">{money(total)}</dd></div>
                  </dl>
                  <p className="text-[12px] text-[#666] mt-3">Free standard shipping on orders over ৳5,000. Prices in Bangladeshi Taka (BDT).</p>
                  <Link href="/checkout" className="flex items-center justify-center min-h-[56px] text-center bg-black text-white text-[13px] font-semibold uppercase tracking-[.12em] py-4 mt-7 hover:bg-black/80 transition">Check Out</Link>
                  <p className="text-center text-[12px] font-medium uppercase tracking-[.06em] text-[#666] mt-4">Secure Payment · 30-Day Returns</p>
                </div>
              </aside>
            </div>
          </>
        )}
      </motion.div>

      <section className="pb-14 md:pb-[96px] px-4 md:px-8 max-w-[1500px] mx-auto w-full">
        <SectionTitle title="You May Also Like" sub="Pairs beautifully with your picks" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-9 md:gap-x-5 md:gap-y-12 mt-12">
          {related.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
        </div>
      </section>
    </PageShell>
  );
}
