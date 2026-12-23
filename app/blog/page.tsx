import Link from 'next/link';
import { articles } from '../../components/data';
import { PageShell } from '../../components/shop';

export const metadata = { title: 'Journal — AESTY', description: 'Style inspiration, leather care and stories from Aesty. Where aesthetic meets everyday.' };

export default function BlogPage() {
  return (
    <PageShell>
      <section className="bg-[#EFEBE4] px-4 md:px-8 py-12 md:py-20 text-center">
        <nav className="text-[12px] font-semibold uppercase tracking-[.14em] text-[#666] flex justify-center gap-2">
          <Link href="/" className="hover:text-black">Home</Link><span>/</span><span className="text-black">Journal</span>
        </nav>
        <h1 className="h2 mt-5">The Aesty Lifestyle Journal</h1>
        <p className="text-[13px] font-semibold uppercase tracking-[.28em] text-[#666] mt-4">Where aesthetic meets everyday</p>
      </section>
      <div className="px-4 md:px-8 py-12 md:py-16 max-w-[1500px] mx-auto w-full grid sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-14">
        {articles.map(a => (
          <article key={a.slug} className="group">
            <Link href={`/blog/${a.slug}`} className="block overflow-hidden">
              <img src={a.img} alt={a.title} loading="lazy" className="w-full aspect-[4/3] object-cover object-top group-hover:scale-105 transition duration-[1100ms]" />
            </Link>
            <h2 className="font-serif-d uppercase text-[22px] leading-snug mt-5"><Link href={`/blog/${a.slug}`} className="hover:opacity-60">{a.title}</Link></h2>
            <p className="text-[15px] font-normal text-[#666] leading-relaxed mt-3">{a.text}</p>
            <Link href={`/blog/${a.slug}`} className="text-[13px] font-semibold uppercase tracking-[.08em] link-underline inline-block mt-4">Read More</Link>
          </article>
        ))}
      </div>
    </PageShell>
  );
}
