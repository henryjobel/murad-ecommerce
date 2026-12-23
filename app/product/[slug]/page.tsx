import { redirect } from 'next/navigation';
// Singular /product/<slug> links (shared/old) redirect to canonical /products/<slug>.
export default async function ProductRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/products/${slug}`);
}
