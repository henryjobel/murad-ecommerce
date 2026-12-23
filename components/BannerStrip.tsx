'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function BannerStrip(){
 // eslint-disable-next-line @typescript-eslint/no-explicit-any
 const [banners,setBanners]=useState<any[]>([]);
 useEffect(()=>{fetch('/api/banners').then(r=>r.json()).then(d=>setBanners(d.items||[])).catch(()=>{});},[]);
 if(!banners.length) return null;
 const b=banners[0];
 const inner=<div className="relative overflow-hidden">
   <img src={b.image_url} alt={b.title||'AESTY offer'} className="w-full h-[220px] md:h-[340px] object-cover"/>
   {(b.title||b.subtitle)&&<div className="absolute inset-0 bg-black/35 flex flex-col items-center justify-center text-center text-white px-4">
     {b.title&&<h2 className="font-serif-d uppercase text-[28px] md:text-[44px] leading-tight">{b.title}</h2>}
     {b.subtitle&&<p className="mt-2 text-[15px] md:text-[17px]">{b.subtitle}</p>}
   </div>}
 </div>;
 return <section className="max-w-[1400px] mx-auto px-4 md:px-8 mt-10">{b.link_url?<Link href={b.link_url}>{inner}</Link>:inner}</section>;
}
