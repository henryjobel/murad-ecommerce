'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminFetch } from '../../lib/adminFetch';

const money = (n: number) => `৳${Math.round(n).toLocaleString('en-US')}`;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function Dashboard() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    adminFetch('/api/admin/dashboard').then(({ ok, data: d }) => {
      if (!ok) setError(d.error || 'Could not load dashboard.');
      setData(d && Object.keys(d).length ? d : { configured: false });
    });
  }, []);

  if (!data) return <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{[...Array(8)].map((_, i) => <div key={i} className="a-card h-[110px] animate-pulse" />)}</div>;

  if (!data.configured || error) return (
    <div>
      <h1 className="text-[26px] font-bold mb-1">Dashboard</h1>
      <p className="mb-6" style={{ color: 'var(--a-muted)' }}>Connect your cPanel MySQL database to see real store data. No fake numbers here.</p>
      <div className="a-card p-6 sm:p-8 max-w-[820px]">
        <h2 className="text-[19px] font-bold mb-4">🛠 Database setup (one time)</h2>
        {error && <div className="mb-4 rounded-[10px] bg-red-50 border border-red-200 text-red-700 text-[14px] px-4 py-3">{error}</div>}
        <ol className="list-decimal ml-5 space-y-3 text-[15px] leading-relaxed">
          <li>cPanel → <b>MySQL Databases</b> → create a database + user, add user to database with <b>All Privileges</b>.</li>
          <li>cPanel → <b>phpMyAdmin</b> → select the database → <b>Import</b> → upload <code>database/schema.sql</code>, then <code>database/seed.sql</code> (20 AESTY products).</li>
          <li>Set environment variables on the server: <code>DB_HOST</code>, <code>DB_PORT=3306</code>, <code>DB_NAME</code>, <code>DB_USER</code>, <code>DB_PASSWORD</code>.</li>
          <li>Also set <code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD_HASH</code> and <code>ADMIN_SESSION_SECRET</code> (see <code>.env.example</code>).</li>
          <li>Restart the Node app, then refresh this page.</li>
        </ol>
        <p className="mt-5 text-[14px]" style={{ color: 'var(--a-muted)' }}>Until then, the storefront keeps running on the built-in catalogue, and Products admin will show this same setup notice.</p>
      </div>
    </div>
  );

  const s = data.stats;
  const cards: [string, string, string][] = [
    ['Total Revenue', money(s.revenue), '💰'], ['Total Orders', String(s.orders), '🧾'],
    ['Total Products', String(s.products), '👜'], ['Total Customers', String(s.customers), '👥'],
    ['Total Sellers', String(s.sellers), '🏪'], ['Pending Orders', String(s.pendingOrders), '⏳'],
    ['Pending Seller Approvals', String(s.pendingSellers), '📝'], ['Total Commission', money(s.commission), '％'],
    ['Pending Payouts', money(s.pendingPayouts), '🏦'],
  ];
  const days = data.salesByDay || [];
  const max = Math.max(1, ...days.map((d: { total: number }) => Number(d.total)));
  return (
    <div>
      <div className="rounded-[22px] p-6 sm:p-8 mb-6 text-white flex flex-wrap items-end justify-between gap-4" style={{ background: 'linear-gradient(120deg,#0b7a6e,#065f56 55%,#043f3a)', boxShadow: '0 24px 44px -22px rgba(6,95,86,.75)' }}>
        <div><p className="text-[11px] font-bold uppercase tracking-[.24em] text-teal-100/80 mb-2">AESTY Lifestyle Store</p>
        <h1 className="text-[30px] sm:text-[36px] font-bold leading-tight">Dashboard</h1>
        <p className="text-teal-50/85 mt-1">Sales, orders and products — live from your store.</p></div>
        <div className="flex gap-2"><Link href="/admin/orders" className="a-btn-ghost !border-white/30 !bg-white/10 !text-white">View Orders</Link>
        <Link href="/admin/products?new=1" className="a-btn !bg-white !text-teal-900" style={{ background: '#fff' }}>+ Add Product</Link></div>
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
        {cards.map(([label, value, icon]) => (
          <div key={label} className="a-card a-stat p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-[12px] grid place-items-center text-[20px]" style={{ background: 'linear-gradient(135deg,rgba(14,154,138,.18),rgba(6,95,86,.10))' }}>{icon}</div>
            <div><div className="text-[12px] uppercase tracking-[.08em] font-bold" style={{ color: 'var(--a-muted)' }}>{label}</div>
            <div className="text-[24px] font-bold leading-tight">{value}</div></div>
          </div>
        ))}
      </div>
      <div className="grid xl:grid-cols-3 gap-4">
        <div className="a-card p-5 xl:col-span-2">
          <h2 className="font-bold text-[17px] mb-4">Sales — last 14 days</h2>
          {days.length === 0 ? <p style={{ color: 'var(--a-muted)' }}>No orders yet. Sales will appear here automatically.</p> : (
            <div className="flex items-end gap-2 h-[180px]">
              {days.map((d: { day: string; total: number }) => (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-2 min-w-0">
                  <div className="w-full rounded-t-[6px]" style={{ height: `${Math.max(4, (Number(d.total) / max) * 140)}px`, background: 'var(--a-teal)' }} title={`${d.day}: ${money(Number(d.total))}`} />
                  <span className="text-[10px]" style={{ color: 'var(--a-muted)' }}>{String(d.day).slice(5)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="a-card p-5">
          <h2 className="font-bold text-[17px] mb-4">Top Selling Products</h2>
          {(data.topProducts || []).length === 0 ? <p style={{ color: 'var(--a-muted)' }}>No sales yet.</p> :
            data.topProducts.map((p: { name: string; sold: number; revenue: number }) => (
              <div key={p.name} className="flex justify-between gap-3 py-2 border-b last:border-0" style={{ borderColor: 'var(--a-line)' }}>
                <span className="text-[14px] font-semibold">{p.name}</span><span className="text-[14px]">{p.sold} sold · {money(Number(p.revenue))}</span>
              </div>
            ))}
        </div>
      </div>
      <div className="a-card p-5 mt-4 overflow-x-auto">
        <h2 className="font-bold text-[17px] mb-2">Recent Orders</h2>
        {(data.recentOrders || []).length === 0 ? <p style={{ color: 'var(--a-muted)' }}>No orders yet.</p> : (
          <table><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>{data.recentOrders.map((o: { id: number; order_number: string; customer_name: string; total: number; status: string; created_at: string }) => (
            <tr key={o.id}><td className="font-semibold">{o.order_number}</td><td>{o.customer_name}</td><td>{money(Number(o.total))}</td>
            <td><span className="px-2.5 py-1 rounded-full text-[12px] font-bold" style={{ background: 'rgba(13,122,111,.12)', color: 'var(--a-teal)' }}>{o.status}</span></td>
            <td>{new Date(o.created_at).toLocaleDateString()}</td></tr>
          ))}</tbody></table>
        )}
      </div>
    </div>
  );
}
