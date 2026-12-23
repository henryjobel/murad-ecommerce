import { NextResponse } from 'next/server';
import { getPool, isDbConfigured } from '../../../lib/db';
export const dynamic = 'force-dynamic';
const slugify=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function POST(req:Request){
 if(!isDbConfigured()) return NextResponse.json({error:'Ordering is temporarily unavailable. Please contact us.'},{status:503});
 // eslint-disable-next-line @typescript-eslint/no-explicit-any
 let body:any; try{body=await req.json()}catch{return NextResponse.json({error:'Invalid request'},{status:400})}
 const name=String(body.name||'').trim(), email=String(body.email||'').trim().toLowerCase(), phone=String(body.phone||'').trim();
 const address=String(body.address||'').trim(), district=String(body.district||body.city||'').trim(), postcode=String(body.postcode||'').trim();
 const payment=['cod','bkash','nagad'].includes(body.payment_method)?body.payment_method:'cod';
 const delivery=body.delivery_method==='express'?'express':'standard';
 const items=Array.isArray(body.items)?body.items:[];
 if(!name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||phone.replace(/\D/g,'').length<10||!address||!district||!items.length)
  return NextResponse.json({error:'Please fill name, valid email, phone, address, district and add items.'},{status:400});
 const conn=await getPool().getConnection();
 try{
  await conn.beginTransaction();
  // settings
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [srows]:any=await conn.query("SELECT setting_key,setting_value FROM settings WHERE setting_key IN ('standard_shipping','express_shipping','free_shipping_threshold')");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const S:Record<string,number>={}; srows.forEach((r:any)=>S[r.setting_key]=Number(r.setting_value));
  const std=S.standard_shipping??120, exp=S.express_shipping??240, freeAt=S.free_shipping_threshold??5000;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const lines:any[]=[]; let subtotal=0;
  for(const it of items.slice(0,50)){
   const qty=Math.max(1,Math.min(20,Math.floor(Number(it.qty||1))));
   const dbId=String(it.id||'').startsWith('db-')?Number(String(it.id).slice(3)):null;
   const slug=slugify(String(it.slug||it.name||''));
   // eslint-disable-next-line @typescript-eslint/no-explicit-any
   const [rows]:any=dbId?await conn.query("SELECT * FROM products WHERE id=? AND status='active' FOR UPDATE",[dbId])
     :await conn.query("SELECT * FROM products WHERE (slug=? OR LOWER(name)=LOWER(?)) AND status='active' LIMIT 1 FOR UPDATE",[slug,String(it.name||'')]);
   const p=rows[0];
   if(!p) throw Object.assign(new Error(`"${it.name||'Item'}" is no longer available.`),{status:409});
   if(Number(p.stock)<qty) throw Object.assign(new Error(`Only ${p.stock} left of "${p.name}".`),{status:409});
   const price=Number(p.price); subtotal+=price*qty;
   lines.push({p,qty,price,variant:String(it.variant||'').slice(0,160)});
  }
  let discount=0, couponCode:string|null=null;
  const code=String(body.coupon_code||'').trim().toUpperCase();
  if(code){
   // eslint-disable-next-line @typescript-eslint/no-explicit-any
   const [crows]:any=await conn.query("SELECT * FROM coupons WHERE code=? AND status='active' AND (starts_at IS NULL OR starts_at<=NOW()) AND (expires_at IS NULL OR expires_at>=NOW()) FOR UPDATE",[code]).catch(()=>[[]]);
   const c=crows[0];
   if(c && subtotal>=Number(c.min_order||0) && (!c.usage_limit||Number(c.used_count)<Number(c.usage_limit))){
     discount=c.type==='percent'?Math.round(subtotal*Number(c.value)/100):Math.min(subtotal,Number(c.value)); couponCode=code;
   } else if(code==='AESTY10'){ discount=Math.round(subtotal*0.1); couponCode=code; }
   else throw Object.assign(new Error('That coupon code is not valid.'),{status:400});
  }
  const shipping=delivery==='express'?exp:(subtotal-discount>=freeAt?0:std);
  const total=subtotal-discount+shipping;
  // customer upsert
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [cust]:any=await conn.query('SELECT id FROM customers WHERE email=? OR phone=? LIMIT 1',[email,phone]);
  let customerId=cust[0]?.id||null;
  if(customerId) await conn.execute('UPDATE customers SET name=?,email=?,phone=?,address=?,district=? WHERE id=?',[name,email,phone,address,district,customerId]);
  else { // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [r]:any=await conn.execute('INSERT INTO customers (name,email,phone,address,district) VALUES (?,?,?,?,?)',[name,email,phone,address,district]); customerId=r.insertId; }
  const orderNumber=`AES-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Math.floor(1000+Math.random()*9000)}`;
  const note=[body.note?String(body.note).slice(0,500):'',`Delivery: ${delivery}`].filter(Boolean).join(' | ');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [or]:any=await conn.execute(
   `INSERT INTO orders (order_number,customer_id,customer_name,customer_email,customer_phone,shipping_address,district,postcode,subtotal,discount,shipping_charge,total,payment_method,payment_status,status,note)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,'pending','pending',?)`,
   [orderNumber,customerId,name,email,phone,address,district,postcode||null,subtotal,discount,shipping,total,payment,note]);
  const orderId=or.insertId;
  // optional phase2 columns (ignore if migration not run yet)
  await conn.execute('UPDATE orders SET coupon_code=?,delivery_method=?,payment_account=?,payment_txn=? WHERE id=?',
    [couponCode,delivery,String(body.payment_account||'').slice(0,60)||null,String(body.payment_txn||'').slice(0,120)||null,orderId]).catch(()=>{});
  for(const l of lines){
   await conn.execute('INSERT INTO order_items (order_id,product_id,seller_id,product_name,variant,price,quantity,total) VALUES (?,?,?,?,?,?,?,?)',
     [orderId,l.p.id,l.p.seller_id||null,l.p.name,l.variant||null,l.price,l.qty,l.price*l.qty]);
   // eslint-disable-next-line @typescript-eslint/no-explicit-any
   const [u]:any=await conn.execute('UPDATE products SET stock=stock-? WHERE id=? AND stock>=?',[l.qty,l.p.id,l.qty]);
   if(!u.affectedRows) throw Object.assign(new Error(`Stock changed for "${l.p.name}". Please try again.`),{status:409});
   await conn.execute('INSERT INTO inventory (product_id,quantity,change_qty,note) VALUES (?,?,?,?)',[l.p.id,Number(l.p.stock)-l.qty,-l.qty,`Order ${orderNumber}`]).catch(()=>{});
  }
  await conn.execute('INSERT INTO payments (order_id,method,transaction_id,amount,status) VALUES (?,?,?,?,?)',
    [orderId,payment,String(body.payment_txn||'').slice(0,160)||null,total,'pending']).catch(()=>{});
  if(couponCode) await conn.execute('UPDATE coupons SET used_count=used_count+1 WHERE code=?',[couponCode]).catch(()=>{});
  await conn.commit();
  return NextResponse.json({ok:true,order_number:orderNumber,total,subtotal,discount,shipping,
    items:lines.map(l=>({name:l.p.name,qty:l.qty,price:l.price,variant:l.variant}))},{status:201});
 // eslint-disable-next-line @typescript-eslint/no-explicit-any
 }catch(e:any){ await conn.rollback().catch(()=>{});
   return NextResponse.json({error:e.message||'Could not place order.'},{status:e.status||500});
 } finally{ conn.release(); }
}
