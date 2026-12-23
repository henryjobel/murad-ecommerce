'use client';
import { useState } from 'react';
import Link from 'next/link';
import { InfoPage } from '../../components/info';

const inputCls = 'w-full border border-line px-4 py-3.5 outline-none focus:border-black text-[15px] font-normal bg-white';
const labelCls = 'block text-[12px] font-semibold uppercase tracking-[.1em] mb-2';

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', topic: 'Order question', message: '' });
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  return (
    <InfoPage title="Contact Us">
      <div className="grid md:grid-cols-3 gap-4 mb-12 text-center">
        {[['Based in', 'Dhaka, Bangladesh'], ['Delivery', 'Nationwide · COD available'], ['Returns', '30 days, unused items']].map(([h, s]) => (
          <div key={h} className="border border-line py-6 px-3">
            <p className="text-[12px] font-semibold uppercase tracking-[.12em] text-[#666]">{h}</p>
            <p className="font-serif-d uppercase text-[18px] mt-2">{s}</p>
          </div>
        ))}
      </div>

      {sent ? (
        <div className="text-center py-14 border border-line px-6">
          <div className="w-[68px] h-[68px] rounded-full bg-black text-white grid place-items-center mx-auto text-[26px]">✓</div>
          <h2 className="font-serif-d uppercase text-[28px] mt-7">Message Sent</h2>
          <p className="text-[16px] font-normal text-[#444] mt-3 leading-relaxed">Thank you, {form.name.split(' ')[0] || 'friend'}. We have received your message about “{form.topic}” and will reply to {form.email} as soon as we can.</p>
          <Link href="/shop" className="inline-block bg-black text-white text-[13px] font-semibold uppercase tracking-[.12em] px-10 py-4 mt-8 hover:bg-black/80 transition">Continue Shopping</Link>
        </div>
      ) : (
        <form onSubmit={async e => { e.preventDefault(); setSending(true); setError('');
            const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
            const d = await r.json().catch(() => ({})); setSending(false);
            if (!r.ok) { setError(d.error || 'Could not send. Please try again.'); return; }
            setSent(true); window.scrollTo({ top: 0 }); }} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-5">
            <div><label className={labelCls}>Your Name</label><input required value={form.name} onChange={e => set('name', e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Email</label><input required type="email" value={form.email} onChange={e => set('email', e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Phone (Optional)</label><input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="01XXXXXXXXX" className={inputCls} /></div>
            <div><label className={labelCls}>Topic</label>
              <select value={form.topic} onChange={e => set('topic', e.target.value)} className={inputCls}>
                {['Order question', 'Delivery', 'Return or exchange', 'Product question', 'Wholesale', 'Other'].map(t => <option key={t}>{t}</option>)}
              </select></div>
          </div>
          <div><label className={labelCls}>Message</label>
            <textarea required rows={6} value={form.message} onChange={e => set('message', e.target.value)} placeholder="How can we help?" className={`${inputCls} resize-y`} /></div>
          {error && <p className="text-sale text-[14px] font-semibold border border-red-200 bg-red-50 px-4 py-3">{error}</p>}
          <button disabled={sending} className="w-full bg-black text-white text-[13px] font-semibold uppercase tracking-[.14em] py-5 hover:bg-black/80 transition disabled:opacity-60">{sending ? 'Sending…' : 'Send Message'}</button>
          <p className="text-[13px] text-[#666] text-center">For order questions, please include your order number (AES-XXXXXX).</p>
        </form>
      )}
    </InfoPage>
  );
}
