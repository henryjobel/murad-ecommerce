import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bags — Bags that Define Sophistication',
  description: 'Premium backpacks, leather bags, wallets and belts. Fair prices with valuable designs.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
