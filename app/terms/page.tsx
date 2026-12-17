import { H, InfoPage, P } from '../../components/info';

export const metadata = { title: 'Terms of Service — AESTY' };

export default function TermsPage() {
  return (
    <InfoPage title="Terms of Service">
      <H>Orders</H>
      <P>Placing an order is an offer to buy. We confirm every order by phone before dispatch; an order is accepted once confirmed. If an item is unavailable, we will contact you with alternatives or cancel without charge.</P>
      <H>Prices</H>
      <P>All prices are in Bangladeshi taka (BDT ৳) and include applicable taxes. Delivery charges are shown at checkout before you place your order.</P>
      <H>Product images</H>
      <P>We photograph our bags as accurately as possible. Leather is a natural material, so slight variations in grain and tone are normal and part of its character. Screen settings may affect how colours appear.</P>
      <H>Returns</H>
      <P>Returns and exchanges follow our Shipping & Returns policy: unused items in original packaging within 30 days.</P>
    </InfoPage>
  );
}
