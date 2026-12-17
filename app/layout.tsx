import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'TANNORA — Luxury Handbags',
  description: 'Premium handbags crafted for modern women. Elegance, durability and functionality in every piece.',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
