import { NextResponse } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
export const dynamic='force-dynamic';
export async function POST(req:Request){
 try{
  const form=await req.formData(); const file=form.get('file') as File|null;
  if(!file) return NextResponse.json({error:'No file'},{status:400});
  const ok:Record<string,string>={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','image/avif':'avif'};
  if(!ok[file.type]) return NextResponse.json({error:'Only JPG, PNG, WebP, GIF or AVIF images.'},{status:400});
  if(file.size>5*1024*1024) return NextResponse.json({error:'Image must be under 5MB.'},{status:400});
  const name=`${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ok[file.type]}`;
  const dir=path.join(process.cwd(),'public','uploads');
  await mkdir(dir,{recursive:true});
  await writeFile(path.join(dir,name),Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ok:true,url:`/api/uploads/${name}`});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Upload failed'},{status:500})}
}
