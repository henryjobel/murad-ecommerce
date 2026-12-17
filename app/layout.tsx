import type { Metadata } from 'next';
import './globals.css';
import { ShopProvider } from '../components/shop';
export const metadata: Metadata = {
  title: 'TANNORA — Luxury Handbags',
  description: 'Premium handbags crafted for modern women. Elegance, durability and functionality in every piece.',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><ShopProvider>{children}</ShopProvider></body></html>);
}
