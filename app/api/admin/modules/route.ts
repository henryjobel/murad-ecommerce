import { NextResponse } from 'next/server';
import { dbError, execute, isDbConfigured, query } from '../../../../lib/db';
export const dynamic='force-dynamic';
// Whitelisted generic CRUD for admin modules (real DB tables).
const MODULES:Record<string,{table:string;fields:string[];search:string[];order:string}> = {
 customers:{table:'customers',fields:['name','email','phone','address','district','status'],search:['name','email','phone'],order:'id DESC'},
 coupons:{table:'coupons',fields:['code','type','value','min_order','usage_limit','expires_at','status'],search:['code'],order:'id DESC'},
 banners:{table:'banners',fields:['title','subtitle','image_url','link_url','position','status','sort_order'],search:['title'],order:'sort_order ASC,id DESC'},
 sellers:{table:'sellers',fields:['store_name','slug','owner_name','email','phone','address','commission_rate','status'],search:['store_name','email','phone'],order:'id DESC'},
 messages:{table:'contact_messages',fields:['status'],search:['name','email','topic','message'],order:'id DESC'},
 subscribers:{table:'newsletter_subscribers',fields:['email','status'],search:['email'],order:'id DESC'},
};
const slugify=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
async function ensureTables(){
 await execute(`CREATE TABLE IF NOT EXISTS contact_messages (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,name VARCHAR(120) NOT NULL,email VARCHAR(190) NOT NULL,phone VARCHAR(30) NULL,topic VARCHAR(80) NOT NULL DEFAULT 'Other',message TEXT NOT NULL,status ENUM('new','read','replied') NOT NULL DEFAULT 'new',created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`).catch(()=>{});
 await execute(`CREATE TABLE IF NOT EXISTS newsletter_subscribers (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,email VARCHAR(190) NOT NULL UNIQUE,status ENUM('subscribed','unsubscribed') NOT NULL DEFAULT 'subscribed',created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`).catch(()=>{});
}
export async function GET(req:Request){
 if(!isDbConfigured()) return NextResponse.json({error:'Database not configured'},{status:503});
 const u=new URL(req.url), mod=u.searchParams.get('module')||'';
 try{
  await ensureTables();
  if(mod==='inventory'){
    const q=(u.searchParams.get('q')||'').trim();
    const items=await query(`SELECT p.id,p.name,p.sku,p.stock,p.low_stock_threshold,p.status,p.price,c.name AS category_name,
      (SELECT image_url FROM product_images WHERE product_id=p.id ORDER BY is_primary DESC LIMIT 1) AS image_url
      FROM products p LEFT JOIN categories c ON c.id=p.category_id
      ${q?'WHERE p.name LIKE :q OR p.sku LIKE :q':''} ORDER BY p.stock ASC LIMIT 300`,q?{q:`%${q}%`}:{});
    const history=await query('SELECT i.*,p.name AS product_name FROM inventory i JOIN products p ON p.id=i.product_id ORDER BY i.id DESC LIMIT 30').catch(()=>[]);
    return NextResponse.json({items,history});
  }
  if(mod==='settings'){
    const rows=await query('SELECT setting_key,setting_value FROM settings ORDER BY setting_key').catch(()=>[]);
    return NextResponse.json({items:rows});
  }
  const cfg=MODULES[mod]; if(!cfg) return NextResponse.json({error:'Unknown module'},{status:400});
  const q=(u.searchParams.get('q')||'').trim(), status=u.searchParams.get('status')||'';
  const where:string[]=[],params:Record<string,unknown>={};
  if(q&&cfg.search.length){where.push(`(${cfg.search.map(f=>`${f} LIKE :q`).join(' OR ')})`);params.q=`%${q}%`;}
  if(status){where.push('status=:status');params.status=status;}
  const items=await query(`SELECT * FROM ${cfg.table} ${where.length?'WHERE '+where.join(' AND '):''} ORDER BY ${cfg.order} LIMIT 300`,params);
  return NextResponse.json({items});
 }catch(e){return NextResponse.json({error:dbError(e)},{status:500})}
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function POST(req:Request){
 if(!isDbConfigured()) return NextResponse.json({error:'Database not configured'},{status:503});
 const body=await req.json().catch(()=>({})); const mod=body.module;
 try{
  await ensureTables();
  if(mod==='inventory'){
    const id=Number(body.product_id), stock=Math.max(0,Math.floor(Number(body.stock)));
    if(!id||Number.isNaN(stock)) return NextResponse.json({error:'Product and stock required'},{status:400});
    const rows=await query<{stock:number}>('SELECT stock FROM products WHERE id=:id',{id});
    if(!rows[0]) return NextResponse.json({error:'Product not found'},{status:404});
    await execute('UPDATE products SET stock=:stock WHERE id=:id',{stock,id});
    await execute('INSERT INTO inventory (product_id,quantity,change_qty,note) VALUES (:id,:stock,:chg,:note)',
      {id,stock,chg:stock-Number(rows[0].stock),note:body.note||'Manual adjustment'}).catch(()=>{});
    return NextResponse.json({ok:true});
  }
  if(mod==='settings'){
    const entries=Object.entries(body.settings||{});
    for(const [k,v] of entries) await execute(
      'INSERT INTO settings (setting_key,setting_value) VALUES (:k,:v) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)',
      {k:String(k).slice(0,120),v:String(v??'')});
    return NextResponse.json({ok:true});
  }
  const cfg=MODULES[mod]; if(!cfg) return NextResponse.json({error:'Unknown module'},{status:400});
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data:any={};
  for(const f of cfg.fields) if(body[f]!==undefined&&body[f]!=='') data[f]=body[f];
  if(mod==='sellers'&&data.store_name&&!data.slug) data.slug=slugify(data.store_name);
  if(mod==='coupons'&&data.code) data.code=String(data.code).trim().toUpperCase();
  if(body.id){
    const sets=Object.keys(data).map(f=>`${f}=:${f}`).join(',');
    if(sets) await execute(`UPDATE ${cfg.table} SET ${sets} WHERE id=:id`,{...data,id:Number(body.id)});
    return NextResponse.json({ok:true,id:body.id});
  }
  const cols=Object.keys(data);
  if(!cols.length) return NextResponse.json({error:'Nothing to save'},{status:400});
  const res=await execute(`INSERT INTO ${cfg.table} (${cols.join(',')}) VALUES (${cols.map(c=>':'+c).join(',')})`,data);
  if(mod==='sellers') await execute('INSERT IGNORE INTO wallets (seller_id) VALUES (:id)',{id:res.insertId}).catch(()=>{});
  return NextResponse.json({ok:true,id:res.insertId},{status:201});
 }catch(e){return NextResponse.json({error:dbError(e)},{status:500})}
}
export async function DELETE(req:Request){
 const u=new URL(req.url), cfg=MODULES[u.searchParams.get('module')||''];
 if(!cfg) return NextResponse.json({error:'Unknown module'},{status:400});
 await execute(`DELETE FROM ${cfg.table} WHERE id=:id`,{id:Number(u.searchParams.get('id'))});
 return NextResponse.json({ok:true});
}
