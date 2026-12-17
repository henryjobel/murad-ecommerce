import Link from 'next/link';
import { notFound } from 'next/navigation';
import { articleBySlug, articles } from '../../../components/data';
import { PageShell } from '../../../components/shop';

export function generateStaticParams() {
  return articles.map(a => ({ slug: a.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = articleBySlug((await params).slug);
  return { title: a ? `${a.title} — AESTY` : 'Journal — AESTY', description: a?.text };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = articleBySlug((await params).slug);
  if (!a) notFound();
  const more = articles.filter(x => x.slug !== a.slug).slice(0, 3);
  return (
    <PageShell>
      <article className="px-4 md:px-8 pt-14 pb-20 max-w-[820px] mx-auto w-full">
        <nav className="text-[12px] font-semibold uppercase tracking-[.14em] text-[#666] flex gap-2">
          <Link href="/" className="hover:text-black">Home</Link><span>/</span>
          <Link href="/blog" className="hover:text-black">Journal</Link>
        </nav>
        <h1 className="font-serif-d uppercase text-[34px] md:text-[46px] leading-tight mt-7">{a.title}</h1>
        <p className="text-[13px] font-semibold uppercase tracking-[.28em] text-[#666] mt-5">Aesty Journal · Where aesthetic meets everyday</p>
        <img src={a.img} alt={a.title} className="w-full aspect-[16/10] object-cover object-top mt-10" />
        <div className="mt-12">
          {a.body.map((para, i) => (
            <p key={i} className={`font-normal leading-[1.95] mb-7 ${i === 0 ? 'text-[19px] text-[#222]' : 'text-[17px] text-[#333]'}`}>{para}</p>
          ))}
        </div>
        <div className="text-center mt-14">
          <Link href="/shop" className="inline-block bg-black text-white text-[13px] font-semibold uppercase tracking-[.12em] px-12 py-4 hover:bg-black/80 transition">Shop the Collection</Link>
        </div>
      </article>
      <section className="px-4 md:px-8 pb-24 max-w-[1300px] mx-auto w-full">
        <h2 className="h2 text-center">More from the Journal</h2>
        <div className="grid sm:grid-cols-3 gap-x-3 gap-y-9 md:gap-x-5 md:gap-y-12 mt-12">
          {more.map(m => (
            <article key={m.slug} className="group">
              <Link href={`/blog/${m.slug}`} className="block overflow-hidden">
                <img src={m.img} alt={m.title} loading="lazy" className="w-full aspect-[4/3] object-cover object-top group-hover:scale-105 transition duration-[1100ms]" />
              </Link>
              <h3 className="font-serif-d uppercase text-[20px] leading-snug mt-5"><Link href={`/blog/${m.slug}`} className="hover:opacity-60">{m.title}</Link></h3>
              <Link href={`/blog/${m.slug}`} className="text-[13px] font-semibold uppercase tracking-[.08em] link-underline inline-block mt-3">Read More</Link>
            </article>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
