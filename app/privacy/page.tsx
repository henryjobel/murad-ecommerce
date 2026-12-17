import { H, InfoPage, P } from '../../components/info';

export const metadata = { title: 'Privacy Policy — AESTY' };

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy Policy">
      <H>What we collect</H>
      <P>When you order or contact us, we collect your name, phone number, email address and delivery address — only what we need to confirm, deliver and support your order.</P>
      <H>How we use it</H>
      <P>We use your information to process orders, arrange delivery, provide customer support, and — only if you subscribe — send newsletter updates. We never sell your personal information.</P>
      <H>Sharing</H>
      <P>Your name, phone and address are shared with our delivery partner solely to deliver your parcel. Payment details are never stored on this website.</P>
      <H>Your choices</H>
      <P>You can ask us to correct or delete your information at any time through the contact page. Newsletter emails include an unsubscribe option in every message.</P>
    </InfoPage>
  );
}
