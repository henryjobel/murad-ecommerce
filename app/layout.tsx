import type { Metadata } from 'next';
import './globals.css';
import { ShopProvider } from '../components/shop';
export const metadata: Metadata = {
  title: 'AESTY — Where aesthetic meets everyday',
  description: 'AESTY — Where aesthetic meets everyday. Women lifestyle shop in Bangladesh — jewellery, bags, cosmetics, dress and saree, priced in BDT (৳).',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><ShopProvider>{children}</ShopProvider></body></html>);
}
