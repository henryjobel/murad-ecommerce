import { NextResponse } from 'next/server';
import { execute, isDbConfigured } from '../../../lib/db';
export const dynamic='force-dynamic';
export async function POST(req:Request){
 if(!isDbConfigured()) return NextResponse.json({error:'Messaging is temporarily unavailable.'},{status:503});
 const b=await req.json().catch(()=>({}));
 const name=String(b.name||'').trim(),email=String(b.email||'').trim(),message=String(b.message||'').trim();
 if(!name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||!message) return NextResponse.json({error:'Name, valid email and message required.'},{status:400});
 await execute(`CREATE TABLE IF NOT EXISTS contact_messages (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,name VARCHAR(120) NOT NULL,email VARCHAR(190) NOT NULL,phone VARCHAR(30) NULL,topic VARCHAR(80) NOT NULL DEFAULT 'Other',message TEXT NOT NULL,status ENUM('new','read','replied') NOT NULL DEFAULT 'new',created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`).catch(()=>{});
 await execute('INSERT INTO contact_messages (name,email,phone,topic,message) VALUES (:name,:email,:phone,:topic,:message)',
  {name,email,phone:String(b.phone||'').trim()||null,topic:String(b.topic||'Other').slice(0,80),message:message.slice(0,5000)});
 return NextResponse.json({ok:true},{status:201});
}
