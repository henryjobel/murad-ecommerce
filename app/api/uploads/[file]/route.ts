import { readFile } from 'fs/promises';
import path from 'path';
export const dynamic='force-dynamic';
const TYPES:Record<string,string>={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',avif:'image/avif'};
export async function GET(_:Request,{params}:{params:Promise<{file:string}>}){
 const {file}=await params;
 if(!/^[a-zA-Z0-9._-]+$/.test(file)) return new Response('Not found',{status:404});
 try{
  const buf=await readFile(path.join(process.cwd(),'public','uploads',file));
  return new Response(buf,{headers:{'Content-Type':TYPES[file.split('.').pop()||'']||'application/octet-stream','Cache-Control':'public, max-age=31536000, immutable'}});
 }catch{return new Response('Not found',{status:404})}
}
