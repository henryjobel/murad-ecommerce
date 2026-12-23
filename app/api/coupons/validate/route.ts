import { NextResponse } from 'next/server';
import { isDbConfigured, query } from '../../../../lib/db';
export const dynamic='force-dynamic';
export async function POST(req:Request){
 const b=await req.json().catch(()=>({})); const code=String(b.code||'').trim().toUpperCase(); const subtotal=Number(b.subtotal||0);
 if(!code) return NextResponse.json({error:'Enter a code.'},{status:400});
 if(isDbConfigured()){
  const rows=await query("SELECT * FROM coupons WHERE code=:code AND status='active' AND (starts_at IS NULL OR starts_at<=NOW()) AND (expires_at IS NULL OR expires_at>=NOW())",{code}).catch(()=>[]);
  const c=rows[0];
  if(c){
   if(subtotal<Number(c.min_order||0)) return NextResponse.json({error:`Minimum order ৳${Number(c.min_order)} for this code.`},{status:400});
   if(c.usage_limit&&Number(c.used_count)>=Number(c.usage_limit)) return NextResponse.json({error:'This code has been fully used.'},{status:400});
   const discount=c.type==='percent'?Math.round(subtotal*Number(c.value)/100):Math.min(subtotal,Number(c.value));
   return NextResponse.json({ok:true,code,discount,label:c.type==='percent'?`${Number(c.value)}% off`:`৳${Number(c.value)} off`});
  }
 }
 if(code==='AESTY10') return NextResponse.json({ok:true,code,discount:Math.round(subtotal*0.1),label:'10% off'});
 return NextResponse.json({error:'That code is not valid.'},{status:400});
}
