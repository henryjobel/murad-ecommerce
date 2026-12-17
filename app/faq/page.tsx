import Link from 'next/link';
import { InfoPage } from '../../components/info';

export const metadata = { title: 'FAQs — AESTY', description: 'Delivery, Cash on Delivery, returns and care questions answered.' };

const faqs: [string, string][] = [
  ['How do I order?', 'Choose your bag, add it to cart and check out with your name, address and phone number. We call to confirm every order before dispatch.'],
  ['Is Cash on Delivery available?', 'Yes — Cash on Delivery is available all over Bangladesh. You pay in cash when your order arrives.'],
  ['How much is delivery?', 'Standard delivery is ৳120 and free on orders over ৳5,000. Express delivery is ৳240.'],
  ['How long does delivery take?', 'Standard delivery takes 2–4 business days. Express delivery takes 1–2 business days.'],
  ['Can I return or exchange?', 'Yes. Unused items in original packaging can be returned within 30 days. See our Shipping & Returns page for details.'],
  ['Do you have a discount code?', 'New customers can use AESTY10 at checkout for 10% off.'],
  ['How do I care for my leather bag?', 'Wipe with a soft dry cloth, condition every few months, store in the dust bag away from direct sunlight, and keep away from water and perfume.'],
  ['A bag I want is sold out. What can I do?', 'Browse the same collection for similar styles, or message us through the contact page and we will let you know about restocks.'],
];

export default function FaqPage() {
  return (
    <InfoPage title="FAQs">
      <div className="divide-y divide-line border-y border-line">
        {faqs.map(([q, a]) => (
          <details key={q} className="group py-6">
            <summary className="font-serif-d uppercase text-[20px] cursor-pointer list-none flex justify-between gap-4">{q}<span className="group-open:rotate-45 transition">+</span></summary>
            <p className="text-[16px] font-normal text-[#444] leading-[1.9] mt-4">{a}</p>
          </details>
        ))}
      </div>
      <p className="text-[16px] font-normal mt-10">Still have a question? <Link href="/contact" className="font-semibold underline underline-offset-4">Contact us</Link> and we will reply as soon as we can.</p>
    </InfoPage>
  );
}
