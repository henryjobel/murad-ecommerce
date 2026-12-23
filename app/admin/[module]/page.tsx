import { notFound } from 'next/navigation';
import ModulePage from '../../../components/admin/ModulePage';
const MODULES=['orders','customers','coupons','banners','sellers','inventory','settings','messages','subscribers'];
export default async function Page({params}:{params:Promise<{module:string}>}){
 const {module}=await params;
 if(!MODULES.includes(module)) notFound();
 return <ModulePage module={module}/>;
}
