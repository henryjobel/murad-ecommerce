import { NextResponse } from 'next/server';
import { execute, isDbConfigured } from '../../../lib/db';
export const dynamic='force-dynamic';
export async function POST(req:Request){
 if(!isDbConfigured()) return NextResponse.json({error:'Newsletter is temporarily unavailable.'},{status:503});
 const b=await req.json().catch(()=>({})); const email=String(b.email||'').trim().toLowerCase();
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({error:'Enter a valid email.'},{status:400});
 await execute(`CREATE TABLE IF NOT EXISTS newsletter_subscribers (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,email VARCHAR(190) NOT NULL UNIQUE,status ENUM('subscribed','unsubscribed') NOT NULL DEFAULT 'subscribed',created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`).catch(()=>{});
 await execute("INSERT INTO newsletter_subscribers (email,status) VALUES (:email,'subscribed') ON DUPLICATE KEY UPDATE status='subscribed'",{email});
 return NextResponse.json({ok:true},{status:201});
}
