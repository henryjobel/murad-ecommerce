import { NextResponse } from 'next/server';
import { isDbConfigured, query } from '../../../lib/db';
export const dynamic='force-dynamic';
export async function GET(){
 if(!isDbConfigured()) return NextResponse.json({items:[]});
 const items=await query("SELECT * FROM banners WHERE status='active' ORDER BY sort_order ASC,id DESC LIMIT 5").catch(()=>[]);
 return NextResponse.json({items});
}
