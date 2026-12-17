import Link from 'next/link';
const LABELS: Record<string, string> = {
  inventory: 'Inventory', orders: 'Orders', customers: 'Customers', sellers: 'Sellers & Vendors',
  coupons: 'Coupons', banners: 'Banners', settings: 'Settings',
};
export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  const label = LABELS[module] || 'Module';
  return (
    <div>
      <h1 className="text-[26px] font-bold mb-5">{label}</h1>
      <div className="a-card p-8 sm:p-12 text-center max-w-[720px] mx-auto">
        <div className="text-[44px] mb-3">🧩</div>
        <h2 className="text-[20px] font-bold mb-2">{label} is coming in Phase 2</h2>
        <p className="text-[15px] leading-relaxed" style={{ color: 'var(--a-muted)' }}>
          Phase 1 covers Dashboard, Products, Categories and Brands with the full multi-vendor database
          (orders, sellers, wallets, commissions and more tables are already in <code>database/schema.sql</code>).
          This module will be connected to real data next — no dummy screens.
        </p>
        <div className="flex flex-wrap justify-center gap-2 mt-6">
          <Link href="/admin/products" className="a-btn">Manage Products</Link>
          <Link href="/admin" className="a-btn-ghost">Back to Dashboard</Link>
        </div>
      </div>
    </div>
  );
}
