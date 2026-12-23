'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const NAV: [string, string, string][] = [
  ['Dashboard', '/admin', '▦'], ['Products', '/admin/products', '👜'], ['Categories', '/admin/categories', '▤'],
  ['Brands', '/admin/brands', '◆'], ['Inventory', '/admin/inventory', '▥'], ['Orders', '/admin/orders', '🧾'],
  ['Customers', '/admin/customers', '👥'], ['Sellers', '/admin/sellers', '🏪'], ['Coupons', '/admin/coupons', '🎟'],
  ['Banners', '/admin/banners', '🖼'], ['Messages', '/admin/messages', '✉'], ['Newsletter', '/admin/subscribers', '📧'], ['Settings', '/admin/settings', '⚙'],
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  useEffect(() => { setDark(localStorage.getItem('aesty-admin-theme') === 'dark'); }, []);
  const toggleTheme = () => { const v = !dark; setDark(v); localStorage.setItem('aesty-admin-theme', v ? 'dark' : 'light'); };
  const logout = async () => { await fetch('/api/admin/logout', { method: 'POST' }); router.push('/admin/login'); router.refresh(); };
  if (pathname === '/admin/login') return <div className={`admin ${dark ? 'dark' : ''}`}>{children}</div>;

  const sidebar = (
    <div className="flex flex-col h-full">
      <Link href="/admin" className="px-5 py-5 border-b" style={{ borderColor: 'var(--a-line)' }}>
        <div className="font-display text-[26px] tracking-[.08em]">AESTY</div>
        <div className="text-[11px] uppercase tracking-[.14em]" style={{ color: 'var(--a-muted)' }}>Super Admin</div>
      </Link>
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {NAV.map(([label, href, icon]) => {
          const active = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
          return (
            <Link key={href} href={href} onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-[14px] font-semibold transition"
              style={active ? { background: 'var(--a-teal)', color: '#fff' } : { color: 'var(--a-text)' }}>
              <span className="w-5 text-center">{icon}</span>{label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t space-y-1" style={{ borderColor: 'var(--a-line)' }}>
        <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-[14px] font-semibold">↗ View Store</Link>
        <button onClick={logout} className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-[14px] font-semibold text-red-600">⏻ Logout</button>
      </div>
    </div>
  );

  return (
    <div className={`admin ${dark ? 'dark' : ''}`}>
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-[248px] z-40" style={{ background: 'var(--a-card)', borderRight: '1px solid var(--a-line)' }}>{sidebar}</aside>
      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[260px]" style={{ background: 'var(--a-card)' }}>{sidebar}</aside>
        </div>
      )}
      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex items-center gap-3 px-4 sm:px-6 h-[64px] border-b backdrop-blur"
          style={{ background: 'color-mix(in srgb, var(--a-card) 92%, transparent)', borderColor: 'var(--a-line)' }}>
          <button className="lg:hidden a-btn-ghost !px-3" onClick={() => setOpen(true)} aria-label="Open menu">☰</button>
          <form className="flex-1 max-w-md" onSubmit={e => { e.preventDefault(); router.push(`/admin/products?q=${encodeURIComponent(search)}`); }}>
            <input className="a-input" placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)} />
          </form>
          <button className="a-btn-ghost !px-3" onClick={toggleTheme} aria-label="Toggle theme">{dark ? '☀' : '☾'}</button>
          <Link href="/admin/products?new=1" className="a-btn hidden sm:inline-flex">+ Add Product</Link>
        </header>
        <main className="p-4 sm:p-6 max-w-[1440px] mx-auto">{children}</main>
      </div>
    </div>
  );
}
