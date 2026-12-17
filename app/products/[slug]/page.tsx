import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { productBySlug, productSlug, products } from '../../../components/data';
import ProductDetail from '../../../components/ProductDetail';

export function generateStaticParams() {
  return products.map(p => ({ slug: productSlug(p) }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = productBySlug(slug);
  return p ? { title: `${p.name} — TANNORA`, description: p.desc } : { title: 'TANNORA — Luxury Handbags' };
}
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = productBySlug(slug);
  if (!product) notFound();
  return <ProductDetail product={product} />;
}
