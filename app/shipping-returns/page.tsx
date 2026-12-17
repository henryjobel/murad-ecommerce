import { H, InfoPage, P } from '../../components/info';

export const metadata = { title: 'Shipping & Returns — AESTY', description: 'Delivery charges, times and the Aesty 30-day return policy.' };

export default function ShippingReturnsPage() {
  return (
    <InfoPage title="Shipping & Returns">
      <H>Delivery</H>
      <P>We deliver all over Bangladesh. Orders are confirmed by phone before dispatch and ship within 1–2 business days.</P>
      <P>Standard delivery: ৳120, 2–4 business days — free on orders over ৳5,000. Express delivery: ৳240, 1–2 business days.</P>
      <H>Cash on Delivery</H>
      <P>Cash on Delivery is available nationwide. Please keep your phone reachable on delivery day and check your parcel in front of the delivery agent.</P>
      <H>Returns & Exchanges</H>
      <P>Unused items in their original packaging can be returned or exchanged within 30 days of delivery. Items showing signs of use, or without original packaging, cannot be accepted.</P>
      <P>To start a return, contact us through the contact page with your order number. Once we receive and check the item, refunds are sent to your bKash/Nagad number or bank account within 7 business days. Delivery charges are non-refundable unless the item arrived damaged or incorrect.</P>
      <H>Damaged or Wrong Item</H>
      <P>If your order arrives damaged or incorrect, tell us within 48 hours with a photo and we will replace it or refund you in full, including delivery.</P>
    </InfoPage>
  );
}
