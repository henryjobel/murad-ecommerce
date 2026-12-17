export type Product = {
  id: string;
  brand: string;
  name: string;
  desc: string;
  price: number;
  compareAt?: number;
  rating: number;
  image: string;
  category: 'Backpacks' | 'Wallet' | 'Bags' | 'Belts';
  badge?: string;
  colors: string[];
};

const img = (id: string, w = 900) =>
  `https://images.unsplash.com/${id}?w=${w}&q=80&auto=format&fit=crop`;

export const images = {
  heroDuffle: img('photo-1553062407-98eeb64c6a62', 1400),
  heroBackpack: img('photo-1491637639811-60e2756cc1c7'),
  duffle: img('photo-1547949003-9792a18a2601'),
  fairBackpack: img('photo-1622560480605-d83c853bc5c3', 1200),
  categoriesBg: img('photo-1473188588951-666fce8e7c68', 1600),
  testimonialWallet: img('photo-1627123424574-724758594e93', 1200),
};

export const products: Product[] = [
  { id: 'william', brand: 'GoHustle', name: 'William Backpack', desc: 'Everyday carry with padded laptop sleeve, secure pockets and a clean city look.', price: 20, compareAt: 25, rating: 5, image: img('photo-1553062407-98eeb64c6a62'), category: 'Backpacks', badge: 'New', colors: ['#111', '#2563eb'] },
  { id: 'warren', brand: 'Miss Fong', name: 'Warren Backpack', desc: 'Sleek black backpack with smart storage for work, travel and daily essentials.', price: 20, rating: 5, image: img('photo-1590874103328-eac38a683ce7'), category: 'Backpacks', colors: ['#111'] },
  { id: 'search', brand: 'Mominside', name: 'Search Backpack', desc: 'Soft, light and fashionable — perfect for daily use, office and short trips.', price: 18, compareAt: 20, rating: 5, image: img('photo-1491637639811-60e2756cc1c7'), category: 'Backpacks', badge: 'New', colors: ['#e9d5ff', '#111'] },
  { id: 'belt', brand: 'Urban Forest', name: 'Collins Leather Belt', desc: 'Genuine leather belt with a timeless buckle, made to finish any outfit.', price: 18, rating: 4, image: img('photo-1624222247344-550fb60583dc'), category: 'Belts', colors: ['#111', '#7c2d12'] },
  { id: 'slim', brand: 'Mominside', name: 'Garth Slim Backpack', desc: 'Minimal slim profile with room for laptop, cards, cosmetics and more.', price: 20, rating: 5, image: img('photo-1548036328-c9fa89d128fa'), category: 'Bags', colors: ['#111'] },
  { id: 'garth-duffle', brand: 'Clownfish', name: 'Garth Commuter Duffle', desc: 'Rich leather commuter bag that carries everything in a safe, organised way.', price: 18, compareAt: 22, rating: 5, image: img('photo-1547949003-9792a18a2601'), category: 'Bags', colors: ['#7c2d12', '#111'] },
  { id: 'slimster', brand: 'Hide & Skin', name: 'Garth Slimster', desc: 'Premium slim wallet in genuine leather with card slots and cash pocket.', price: 20, compareAt: 50, rating: 5, image: img('photo-1627123424574-724758594e93'), category: 'Wallet', colors: ['#78350f', '#111'] },
  { id: 'idcase', brand: 'Hide & Skin', name: 'Garth Id Card Case', desc: 'Compact RFID card case with clean stitching and a classic finish.', price: 20, compareAt: 50, rating: 5, image: img('photo-1620109176813-e91290f6c795'), category: 'Wallet', colors: ['#111', '#78350f'] },
];

export const categories = [
  { name: 'Wallet', items: 6, image: img('photo-1627123424574-724758594e93', 800) },
  { name: 'Bags', items: 6, image: img('photo-1584917865442-de89df76afd3', 800) },
  { name: 'Backpacks', items: 6, image: img('photo-1553062407-98eeb64c6a62', 800) },
];

export const articles = [
  { title: 'The Bag Connection', desc: 'Leather is strong, flexible and durable — made to last for years.', image: img('photo-1539533018447-63fcce2678e3', 700) },
  { title: 'The Happy Handbags', desc: 'Where style meets happiness and everyday functionality.', image: img('photo-1584917865442-de89df76afd3', 700) },
  { title: 'The Bag Clinic', desc: 'A wide range of bags that blend style, function and craftsmanship.', image: img('photo-1566150905458-1bf1fc113f0d', 700) },
  { title: 'Treasure Luxury Handbags', desc: 'Handcrafted bags that epitomise elegance and sophistication.', image: img('photo-1591561954557-26941169b49e', 700) },
];
