import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductDetail from '../../../components/ProductDetail';
import { getStorefrontProduct, getStorefrontProducts } from '../../../lib/storefront';
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getStorefrontProduct(slug);
  return p ? { title: `${p.name} — AESTY`, description: p.desc } : { title: 'AESTY — Where aesthetic meets everyday' };
}
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, all] = await Promise.all([getStorefrontProduct(slug), getStorefrontProducts()]);
  if (!product) notFound();
  return <ProductDetail product={product} allProducts={all} />;
}
