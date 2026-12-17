import Link from 'next/link';
import { PageShell } from './shop';

export function InfoPage({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <PageShell>
      <section className="bg-[#EFEBE4] px-4 md:px-8 py-12 md:py-20 text-center">
        <nav className="text-[12px] font-semibold uppercase tracking-[.14em] text-[#666] flex justify-center gap-2">
          <Link href="/" className="hover:text-black">Home</Link><span>/</span><span className="text-black">{title}</span>
        </nav>
        <h1 className="h2 mt-5">{title}</h1>
        <p className="text-[13px] font-semibold uppercase tracking-[.28em] text-[#666] mt-4">{sub || 'Where aesthetic meets everyday'}</p>
      </section>
      <div className="px-4 md:px-8 py-12 md:py-16 max-w-[820px] mx-auto w-full">{children}</div>
    </PageShell>
  );
}

export function H({ children }: { children: React.ReactNode }) {
  return <h2 className="font-serif-d uppercase text-[26px] leading-snug mt-12 mb-4 first:mt-0">{children}</h2>;
}
export function P({ children }: { children: React.ReactNode }) {
  return <p className="text-[16px] font-normal text-[#333] leading-[1.9] mb-5">{children}</p>;
}
