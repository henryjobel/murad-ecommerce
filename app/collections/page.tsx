import Link from 'next/link';
import { collectionCount, collections } from '../../components/data';
import { PageShell } from '../../components/shop';

export const metadata = { title: 'Collections — AESTY', description: 'Explore Aesty handbag collections. Where aesthetic meets everyday.' };

export default function CollectionsPage() {
  return (
    <PageShell>
      <section className="bg-[#EFEBE4] px-4 md:px-8 py-12 md:py-20 text-center">
        <nav className="text-[12px] font-semibold uppercase tracking-[.14em] text-[#666] flex justify-center gap-2">
          <Link href="/" className="hover:text-black">Home</Link><span>/</span><span className="text-black">Collections</span>
        </nav>
        <h1 className="h2 mt-5">Collections</h1>
        <p className="text-[13px] font-semibold uppercase tracking-[.28em] text-[#666] mt-4">Where aesthetic meets everyday</p>
      </section>
      <div className="px-4 md:px-8 py-12 md:py-16 max-w-[1500px] mx-auto w-full grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {collections.map(c => (
          <Link key={c.slug} href={`/shop?collection=${c.slug}`} className="group relative overflow-hidden block">
            <img src={c.img} alt={c.name} className="w-full aspect-[4/5] object-cover group-hover:scale-105 transition duration-[1100ms]" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent text-white px-6 pt-20 pb-6">
              <span className="font-serif-d uppercase text-[26px] block leading-tight">{c.name}</span>
              <span className="text-[14px] font-normal block mt-2 text-white/85">{c.desc}</span>
              <span className="text-[12px] font-semibold uppercase tracking-[.14em] block mt-4">{collectionCount(c.slug)} Bags — Shop Now →</span>
            </span>
          </Link>
        ))}
      </div>
    </PageShell>
  );
}
