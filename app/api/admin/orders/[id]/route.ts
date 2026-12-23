import { NextResponse } from 'next/server';
import { dbError, execute, getPool, isDbConfigured, query } from '../../../../../lib/db';
export const dynamic='force-dynamic';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
 if(!isDbConfigured()) return NextResponse.json({error:'Database not configured'},{status:503});
 const {id}=await params;
 try{
  const rows=await query('SELECT * FROM orders WHERE id=:id',{id:Number(id)});
  if(!rows[0]) return NextResponse.json({error:'Order not found'},{status:404});
  const items=await query('SELECT * FROM order_items WHERE order_id=:id',{id:Number(id)});
  const payments=await query('SELECT * FROM payments WHERE order_id=:id ORDER BY id DESC',{id:Number(id)}).catch(()=>[]);
  return NextResponse.json({...rows[0],items,payments});
 }catch(e){return NextResponse.json({error:dbError(e)},{status:500})}
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function PATCH(req:Request,{params}:{params:Promise<{id:string}>}){
 if(!isDbConfigured()) return NextResponse.json({error:'Database not configured'},{status:503});
 const {id}=await params; const body=await req.json().catch(()=>({}));
 const statuses=['pending','confirmed','processing','ready_to_ship','shipped','delivered','cancelled','returned'];
 const conn=await getPool().getConnection();
 try{
  await conn.beginTransaction();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [rows]:any=await conn.query('SELECT * FROM orders WHERE id=? FOR UPDATE',[Number(id)]);
  const order=rows[0]; if(!order){await conn.rollback();return NextResponse.json({error:'Order not found'},{status:404});}
  const status=statuses.includes(body.status)?body.status:order.status;
  const payStatus=['pending','paid','failed','refunded'].includes(body.payment_status)?body.payment_status:order.payment_status;
  // restock when cancelling/returning an order that had stock deducted, restore deduction if un-cancelling
  const wasDead=['cancelled','returned'].includes(order.status), isDead=['cancelled','returned'].includes(status);
  if(wasDead!==isDead){
   // eslint-disable-next-line @typescript-eslint/no-explicit-any
   const [items]:any=await conn.query('SELECT * FROM order_items WHERE order_id=? AND product_id IS NOT NULL',[Number(id)]);
   for(const it of items){
     if(isDead){ await conn.execute('UPDATE products SET stock=stock+? WHERE id=?',[it.quantity,it.product_id]);
       await conn.execute('INSERT INTO inventory (product_id,quantity,change_qty,note) VALUES (?,(SELECT stock FROM products WHERE id=?),?,?)',[it.product_id,it.product_id,it.quantity,`Restock ${order.order_number} ${status}`]).catch(()=>{}); }
     else { // eslint-disable-next-line @typescript-eslint/no-explicit-any
       const [u]:any=await conn.execute('UPDATE products SET stock=stock-? WHERE id=? AND stock>=?',[it.quantity,it.product_id,it.quantity]);
       if(!u.affectedRows) throw new Error(`Not enough stock to reactivate order (${it.product_name}).`); }
   }
  }
  await conn.execute('UPDATE orders SET status=?,payment_status=?,courier=?,tracking_code=?,note=? WHERE id=?',
    [status,payStatus,body.courier??order.courier,body.tracking_code??order.tracking_code,body.note??order.note,Number(id)]);
  if(body.payment_status) await conn.execute("UPDATE payments SET status=? WHERE order_id=? ORDER BY id DESC LIMIT 1",
    [payStatus==='paid'?'completed':payStatus,Number(id)]).catch(()=>{});
  await conn.commit();
  return NextResponse.json({ok:true,status,payment_status:payStatus});
 // eslint-disable-next-line @typescript-eslint/no-explicit-any
 }catch(e:any){await conn.rollback().catch(()=>{});return NextResponse.json({error:e.message||dbError(e)},{status:400});}
 finally{conn.release();}
}
export async function DELETE(_:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 await execute('DELETE FROM orders WHERE id=:id',{id:Number(id)});
 return NextResponse.json({ok:true});
}
