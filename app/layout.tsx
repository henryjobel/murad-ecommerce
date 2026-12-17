import type { Metadata } from 'next';
import './globals.css';
import { ShopProvider } from '../components/shop';
export const metadata: Metadata = {
  title: 'AESTY — Where aesthetic meets everyday',
  description: 'AESTY — Where aesthetic meets everyday. Luxury handbags in Bangladesh, priced in BDT (৳), crafted for modern women with elegance, durability and functionality in every piece.',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><ShopProvider>{children}</ShopProvider></body></html>);
}
