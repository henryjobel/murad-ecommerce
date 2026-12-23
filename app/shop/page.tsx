import ShopClient from '../../components/ShopClient';
import { getStorefrontProducts } from '../../lib/storefront';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Shop All — AESTY Lifestyle', description: 'Shop AESTY jewellery, bags, cosmetics, dress and saree in Bangladesh. Prices in BDT, Cash on Delivery nationwide.' };
export default async function ShopPage() {
  const products = await getStorefrontProducts();
  return <ShopClient products={products} />;
}
