import Link from 'next/link';
import { models } from '../../components/data';
import { H, InfoPage, P } from '../../components/info';

export const metadata = { title: 'About — AESTY', description: 'Aesty: where aesthetic meets everyday. Jewellery, bags, cosmetics, dress and saree for modern women in Bangladesh.' };

export default function AboutPage() {
  return (
    <InfoPage title="About Aesty">
      <img src={models.editorialTall} alt="Aesty editorial" className="w-full aspect-[16/9] object-cover object-top mb-12" />
      <H>Where aesthetic meets everyday</H>
      <P>Aesty was born from a simple belief: luxury should not wait for a special occasion. The bag you carry to work, to coffee, to dinner with friends — that bag deserves the same craft, the same leather, the same quiet confidence as anything kept in a dust bag.</P>
      <P>We design in Dhaka for modern women across Bangladesh. Every silhouette is tested against real life first: does it hold a phone, a wallet, a notebook and the small essentials of a day? Does it sit comfortably on the shoulder? Does it still look right with tailoring, with denim, with a sari?</P>
      <H>Crafted, not mass-made</H>
      <P>We work with premium full-grain leather and suede, polished hardware, soft lined interiors and hand-finished edges. Full-grain leather softens and deepens with wear, so an Aesty bag does not just last — it becomes more yours over time.</P>
      <H>Honest pricing in taka</H>
      <P>No imported markups, no mystery pricing. Every Aesty bag is priced in Bangladeshi taka, delivered nationwide with Cash on Delivery, free standard delivery over ৳5,000, and 30-day returns on unused items.</P>
      <div className="text-center mt-14">
        <Link href="/shop" className="inline-block bg-black text-white text-[13px] font-semibold uppercase tracking-[.12em] px-12 py-4 hover:bg-black/80 transition">Shop All</Link>
      </div>
    </InfoPage>
  );
}
