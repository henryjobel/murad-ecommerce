'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { adminFetch } from '../../lib/adminFetch';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any=any;
const money=(n:Any)=>`৳${Math.round(Number(n||0)).toLocaleString('en-US')}`;
const STATUSES=['pending','confirmed','processing','ready_to_ship','shipped','delivered','cancelled','returned'];

const CONFIG:Record<string,{title:string;fields:[string,string,string?][];cols:[string,string][]}> = {
 customers:{title:'Customers',fields:[['name','Name'],['email','Email'],['phone','Phone'],['address','Address'],['district','District'],['status','Status','active,blocked']],
  cols:[['name','Name'],['email','Email'],['phone','Phone'],['district','District'],['status','Status']]},
 coupons:{title:'Coupons',fields:[['code','Code'],['type','Type','percent,fixed'],['value','Value (% or ৳)','number'],['min_order','Min order ৳','number'],['usage_limit','Usage limit','number'],['expires_at','Expires','datetime-local'],['status','Status','active,inactive']],
  cols:[['code','Code'],['type','Type'],['value','Value'],['min_order','Min order'],['used_count','Used'],['status','Status']]},
 banners:{title:'Banners',fields:[['title','Title'],['subtitle','Subtitle'],['image_url','Image URL'],['link_url','Link URL'],['position','Position'],['sort_order','Sort order','number'],['status','Status','active,inactive']],
  cols:[['title','Title'],['position','Position'],['status','Status'],['sort_order','Sort']]},
 sellers:{title:'Sellers & Vendors',fields:[['store_name','Store name'],['owner_name','Owner'],['email','Email'],['phone','Phone'],['address','Address'],['commission_rate','Commission %','number'],['status','Status','pending,approved,rejected,suspended']],
  cols:[['store_name','Store'],['owner_name','Owner'],['email','Email'],['phone','Phone'],['commission_rate','Commission %'],['status','Status']]},
 messages:{title:'Contact Messages',fields:[['status','Status','new,read,replied']],
  cols:[['name','Name'],['email','Email'],['topic','Topic'],['message','Message'],['status','Status'],['created_at','Date']]},
 subscribers:{title:'Newsletter Subscribers',fields:[['email','Email'],['status','Status','subscribed,unsubscribed']],
  cols:[['email','Email'],['status','Status'],['created_at','Date']]},
};

export default function ModulePage({module}:{module:string}){
 const [items,setItems]=useState<Any[]>([]); const [history,setHistory]=useState<Any[]>([]);
 const [q,setQ]=useState(''); const [status,setStatus]=useState('');
 const [error,setError]=useState(''); const [toast,setToast]=useState(''); const [loading,setLoading]=useState(true);
 const [form,setForm]=useState<Any>(null); const [detail,setDetail]=useState<Any>(null);
 const [settings,setSettings]=useState<Record<string,string>>({});
 const show=(m:string)=>{setToast(m);setTimeout(()=>setToast(''),3500);};
 const seq=useRef(0);
 const load=useCallback(async()=>{
   const my=++seq.current; setLoading(true);
   const url=module==='orders'?`/api/admin/orders?q=${encodeURIComponent(q)}&status=${status}`
     :`/api/admin/modules?module=${module}&q=${encodeURIComponent(q)}&status=${status}`;
   const {ok,data:d}=await adminFetch(url);
   if(my!==seq.current) return;
   setLoading(false);
   if(!ok){setError(d.error||'Could not load.');setItems([]);return;}
   setError(''); setItems(Array.isArray(d.items)?d.items:[]); setHistory(Array.isArray(d.history)?d.history:[]);
   if(module==='settings'){const s:Record<string,string>={};(d.items||[]).forEach((r:Any)=>s[r.setting_key]=r.setting_value||'');setSettings(s);}
 },[module,q,status]);
 useEffect(()=>{const t=setTimeout(load,q?400:0);return ()=>clearTimeout(t);},[load,q]);

 const saveForm=async(e:React.FormEvent)=>{e.preventDefault();
   const r=await fetch('/api/admin/modules',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({module,...form})});
   const d=await r.json().catch(()=>({}));
   if(!r.ok){show(d.error||'Save failed');return;} setForm(null);show('Saved.');load();};
 const remove=async(id:number)=>{if(!confirm('Delete permanently?'))return;
   const r=await fetch(`/api/admin/modules?module=${module}&id=${id}`,{method:'DELETE'});
   show(r.ok?'Deleted.':'Delete failed');load();};
 const upload=async(file:File,target:string)=>{
   const fd=new FormData();fd.append('file',file);
   const r=await fetch('/api/admin/upload',{method:'POST',body:fd});const d=await r.json().catch(()=>({}));
   if(!r.ok){show(d.error||'Upload failed');return;}
   setForm((f:Any)=>({...f,[target]:d.url}));show('Image uploaded.');};
 const openOrder=async(id:number)=>{const r=await fetch(`/api/admin/orders/${id}`);const d=await r.json().catch(()=>({}));
   if(r.ok)setDetail(d);else show(d.error||'Could not load order');};
 const patchOrder=async(patch:Any)=>{const r=await fetch(`/api/admin/orders/${detail.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(patch)});
   const d=await r.json().catch(()=>({})); if(!r.ok){show(d.error||'Update failed');return;}
   show('Order updated.');openOrder(detail.id);load();};
 const saveSettings=async()=>{const r=await fetch('/api/admin/modules',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({module:'settings',settings})});
   show(r.ok?'Settings saved.':'Save failed');};

 const cfg=CONFIG[module];
 const title=module==='orders'?'Orders':module==='inventory'?'Inventory':module==='settings'?'Settings':cfg?.title||module;

 return <div>
  <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
   <div><h1 className="text-[26px] font-bold">{title}</h1>
   <p style={{color:'var(--a-muted)'}}>{module==='settings'?'Store, shipping and payment settings (real DB)':`${items.length} records · real database data`}</p></div>
   {cfg&&module!=='messages'&&<button className="a-btn" onClick={()=>setForm({})}>+ Add</button>}
  </div>
  {error&&<div className="a-card p-6 mb-4"><h2 className="font-bold mb-2">Could not load</h2><p className="mb-3">{error}</p><button className="a-btn" onClick={load}>Retry</button></div>}

  {module==='settings'?(
   <div className="a-card p-5 sm:p-6 max-w-[760px]">
    <div className="grid sm:grid-cols-2 gap-4">
     {[['site_name','Site name'],['tagline','Tagline'],['contact_email','Contact email'],['contact_phone','Contact phone'],
       ['whatsapp_number','WhatsApp number'],['bkash_number','bKash number (shown at checkout)'],['nagad_number','Nagad number (shown at checkout)'],
       ['standard_shipping','Standard shipping ৳'],['express_shipping','Express shipping ৳'],['free_shipping_threshold','Free shipping over ৳'],
       ['store_address','Store address'],['order_note','Order note']].map(([k,label])=>(
      <div key={k}><label className="a-label">{label}</label>
      <input className="a-input" value={settings[k]||''} onChange={e=>setSettings(s=>({...s,[k]:e.target.value}))}/></div>))}
    </div>
    <button className="a-btn mt-6" onClick={saveSettings}>Save Settings</button>
   </div>
  ):(<>
  <div className="a-card p-4 mb-4 flex flex-wrap gap-3">
   <input className="a-input flex-1 min-w-[200px]" placeholder="Search…" value={q} onChange={e=>setQ(e.target.value)}/>
   {module==='orders'&&<select className="a-input !w-auto" value={status} onChange={e=>setStatus(e.target.value)}>
     <option value="">All status</option>{STATUSES.map(s=><option key={s} value={s}>{s}</option>)}</select>}
   {cfg&&<select className="a-input !w-auto" value={status} onChange={e=>setStatus(e.target.value)}>
     <option value="">All status</option>{[...new Set(items.map(i=>i.status).filter(Boolean))].map(s=><option key={s} value={s}>{s}</option>)}</select>}
  </div>

  <div className="a-card overflow-x-auto">
   {loading?<p className="p-6" style={{color:'var(--a-muted)'}}>Loading…</p>
   :items.length===0?<p className="p-8 text-center" style={{color:'var(--a-muted)'}}>No records yet.</p>
   :module==='orders'?(
    <table><thead><tr><th>Order</th><th>Customer</th><th>Phone</th><th>Payment</th><th>Total</th><th>Status</th><th>Date</th><th></th></tr></thead>
    <tbody>{items.map(o=><tr key={o.id}>
      <td className="font-semibold">{o.order_number}</td><td>{o.customer_name}</td><td>{o.customer_phone}</td>
      <td className="uppercase">{o.payment_method} · {o.payment_status}</td><td className="font-semibold">{money(o.total)}</td>
      <td><span className="px-2.5 py-1 rounded-full text-[12px] font-bold" style={{background:'rgba(13,122,111,.12)',color:'var(--a-teal)'}}>{o.status}</span></td>
      <td>{new Date(o.created_at).toLocaleDateString()}</td>
      <td><button className="a-btn-ghost !py-1.5" onClick={()=>openOrder(o.id)}>View</button></td></tr>)}</tbody></table>
   ):module==='inventory'?(
    <table><thead><tr><th>Product</th><th>Category</th><th>Stock</th><th>Alert at</th><th>Adjust stock</th></tr></thead>
    <tbody>{items.map(p=><tr key={p.id}>
      <td className="font-semibold">{p.name}{p.sku?` (${p.sku})`:''}</td><td>{p.category_name||'—'}</td>
      <td><span className="font-bold" style={{color:Number(p.stock)<=0?'#c0392b':Number(p.stock)<=Number(p.low_stock_threshold)?'#d97706':'inherit'}}>{p.stock}</span></td>
      <td>{p.low_stock_threshold}</td>
      <td><span className="flex gap-2"><input type="number" min="0" className="a-input !w-24" defaultValue={p.stock} id={`stock-${p.id}`}/>
      <button className="a-btn-ghost !py-1.5" onClick={async()=>{
        const v=(document.getElementById(`stock-${p.id}`) as HTMLInputElement).value;
        const r=await fetch('/api/admin/modules',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({module:'inventory',product_id:p.id,stock:v})});
        show(r.ok?'Stock updated.':'Update failed');load();}}>Save</button></span></td></tr>)}</tbody></table>
   ):cfg?(
    <table><thead><tr>{cfg.cols.map(([k,label])=><th key={k}>{label}</th>)}<th></th></tr></thead>
    <tbody>{items.map(it=><tr key={it.id}>
      {cfg.cols.map(([k])=><td key={k} className="max-w-[320px]">{k==='image_url'&&it[k]?<img src={it[k]} alt="" className="w-14 h-14 object-cover rounded"/>:
        k==='created_at'&&it[k]?new Date(it[k]).toLocaleDateString():String(it[k]??'—')}</td>)}
      <td><span className="flex gap-2"><button className="a-btn-ghost !py-1.5" onClick={()=>setForm({...it})}>Edit</button>
      <button className="a-btn-ghost !py-1.5 !text-red-600" onClick={()=>remove(it.id)}>Delete</button></span></td></tr>)}</tbody></table>
   ):null}
  </div>
  {module==='inventory'&&history.length>0&&<div className="a-card p-5 mt-4 overflow-x-auto">
    <h2 className="font-bold mb-3">Recent stock changes</h2>
    <table><thead><tr><th>Product</th><th>Change</th><th>Stock after</th><th>Note</th><th>Date</th></tr></thead>
    <tbody>{history.map(h=><tr key={h.id}><td>{h.product_name}</td><td>{Number(h.change_qty)>0?'+':''}{h.change_qty}</td><td>{h.quantity}</td><td>{h.note||'—'}</td><td>{new Date(h.created_at).toLocaleString()}</td></tr>)}</tbody></table></div>}
  </>)}

  {form&&cfg&&<div className="fixed inset-0 z-[60] bg-black/50 grid place-items-center p-3 overflow-y-auto" onClick={()=>setForm(null)}>
   <form className="a-card p-6 w-full max-w-[620px] my-8" onClick={e=>e.stopPropagation()} onSubmit={saveForm}>
    <h2 className="font-bold text-[19px] mb-4">{form.id?'Edit':'Add'} — {cfg.title}</h2>
    <div className="grid sm:grid-cols-2 gap-4">
     {cfg.fields.map(([k,label,type])=>(
      <div key={k} className={k==='address'||k==='image_url'?'sm:col-span-2':''}>
       <label className="a-label">{label}</label>
       {type&&type.includes(',')?<select className="a-input" value={form[k]||type.split(',')[0]} onChange={e=>setForm({...form,[k]:e.target.value})}>
         {type.split(',').map(o=><option key={o} value={o}>{o}</option>)}</select>
       :<input className="a-input" type={type||'text'} value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/>}
       {k==='image_url'&&<span className="flex items-center gap-3 mt-2">
         <label className="a-btn-ghost cursor-pointer">⬆ Upload image<input type="file" accept="image/*" className="hidden"
           onChange={e=>e.target.files?.[0]&&upload(e.target.files[0],'image_url')}/></label>
         {form.image_url&&<img src={form.image_url} alt="" className="w-14 h-14 object-cover rounded"/>}</span>}
      </div>))}
    </div>
    <div className="flex justify-end gap-2 mt-6">
     <button type="button" className="a-btn-ghost" onClick={()=>setForm(null)}>Cancel</button>
     <button className="a-btn">Save</button></div>
   </form></div>}

  {detail&&<div className="fixed inset-0 z-[60] bg-black/50 grid place-items-center p-3 overflow-y-auto" onClick={()=>setDetail(null)}>
   <div className="a-card p-6 w-full max-w-[720px] my-8" onClick={e=>e.stopPropagation()}>
    <div className="flex justify-between items-start gap-3"><div>
      <h2 className="font-bold text-[20px]">{detail.order_number}</h2>
      <p style={{color:'var(--a-muted)'}}>{new Date(detail.created_at).toLocaleString()}</p></div>
      <button className="a-btn-ghost !px-3" onClick={()=>setDetail(null)}>✕</button></div>
    <div className="grid sm:grid-cols-2 gap-4 mt-5 text-[14px]">
      <div><b>Customer</b><br/>{detail.customer_name}<br/>{detail.customer_phone}<br/>{detail.customer_email||''}</div>
      <div><b>Delivery address</b><br/>{detail.shipping_address}<br/>{detail.district} {detail.postcode||''}</div>
      <div><b>Payment</b><br/><span className="uppercase">{detail.payment_method}</span> · {detail.payment_status}
        {detail.payment_txn&&<><br/>Txn: {detail.payment_txn}</>}{detail.payment_account&&<><br/>From: {detail.payment_account}</>}</div>
      <div><b>Totals</b><br/>Subtotal {money(detail.subtotal)} · Discount −{money(detail.discount)}<br/>Shipping {money(detail.shipping_charge)} · <b>Total {money(detail.total)}</b>
        {detail.coupon_code&&<><br/>Coupon: {detail.coupon_code}</>}</div>
    </div>
    <table className="mt-5"><thead><tr><th>Item</th><th>Variant</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
     <tbody>{(detail.items||[]).map((i:Any)=><tr key={i.id}><td className="font-semibold">{i.product_name}</td><td>{i.variant||'—'}</td><td>{i.quantity}</td><td>{money(i.price)}</td><td>{money(i.total)}</td></tr>)}</tbody></table>
    {detail.note&&<p className="mt-4 text-[14px]"><b>Note:</b> {detail.note}</p>}
    <div className="grid sm:grid-cols-2 gap-4 mt-6">
      <div><label className="a-label">Order status</label>
        <select className="a-input" value={detail.status} onChange={e=>patchOrder({status:e.target.value})}>
        {STATUSES.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
      <div><label className="a-label">Payment status</label>
        <select className="a-input" value={detail.payment_status} onChange={e=>patchOrder({payment_status:e.target.value})}>
        {['pending','paid','failed','refunded'].map(s=><option key={s} value={s}>{s}</option>)}</select></div>
      <div><label className="a-label">Courier</label>
        <input className="a-input" defaultValue={detail.courier||''} placeholder="Pathao / Steadfast…"
          onBlur={e=>e.target.value!==(detail.courier||'')&&patchOrder({courier:e.target.value})}/></div>
      <div><label className="a-label">Tracking code</label>
        <input className="a-input" defaultValue={detail.tracking_code||''}
          onBlur={e=>e.target.value!==(detail.tracking_code||'')&&patchOrder({tracking_code:e.target.value})}/></div>
    </div>
    <p className="text-[13px] mt-4" style={{color:'var(--a-muted)'}}>Cancelling or returning restocks the items automatically.</p>
   </div></div>}

  {toast&&<div className="fixed bottom-5 right-5 z-[70] text-white font-semibold text-[14px] px-5 py-3 rounded-[12px] shadow-xl" style={{background:'var(--a-teal)'}}>{toast}</div>}
 </div>;
}
