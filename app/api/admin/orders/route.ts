import { NextResponse } from 'next/server';
import { dbError, isDbConfigured, query } from '../../../../lib/db';
export const dynamic='force-dynamic';
export async function GET(req:Request){
 if(!isDbConfigured()) return NextResponse.json({error:'Database not configured'},{status:503});
 const u=new URL(req.url), q=(u.searchParams.get('q')||'').trim(), status=u.searchParams.get('status')||'';
 const where:string[]=[],params:Record<string,unknown>={};
 if(q){where.push('(order_number LIKE :q OR customer_name LIKE :q OR customer_phone LIKE :q OR customer_email LIKE :q)');params.q=`%${q}%`;}
 if(status){where.push('status=:status');params.status=status;}
 try{
  const [items,counts]=await Promise.all([
   query(`SELECT * FROM orders ${where.length?'WHERE '+where.join(' AND '):''} ORDER BY id DESC LIMIT 200`,params),
   query("SELECT status,COUNT(*) AS c FROM orders GROUP BY status").catch(()=>[])]);
  return NextResponse.json({items,counts});
 }catch(e){return NextResponse.json({error:dbError(e)},{status:500})}
}
