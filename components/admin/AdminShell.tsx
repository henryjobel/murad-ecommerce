'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const GROUPS: [string, [string, string, string][]][] = [
  ['Overview', [['Dashboard', '/admin', '▦']]],
  ['Catalog', [['Products', '/admin/products', '👜'], ['Categories', '/admin/categories', '▤'], ['Brands', '/admin/brands', '◆'], ['Inventory', '/admin/inventory', '▥']]],
  ['Sales', [['Orders', '/admin/orders', '🧾'], ['Customers', '/admin/customers', '👥'], ['Coupons', '/admin/coupons', '🎟']]],
  ['Store', [['Sellers', '/admin/sellers', '🏪'], ['Banners', '/admin/banners', '🖼'], ['Messages', '/admin/messages', '✉'], ['Newsletter', '/admin/subscribers', '📧'], ['Settings', '/admin/settings', '⚙']]],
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
      <Link href="/admin" className="px-6 pt-7 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-[14px] grid place-items-center font-display text-[22px] text-white shrink-0" style={{ background: 'linear-gradient(135deg,#0e9a8a,#065f56)' }}>A</div>
          <div><div className="font-display text-[26px] leading-none tracking-[.08em]" style={{ color: '#0c2b27' }}>AESTY</div>
          <div className="text-[10px] uppercase tracking-[.22em] mt-1" style={{ color: '#5d8a82' }}>Super Admin</div></div>
        </div>
      </Link>
      <nav className="a-sidebar-nav flex-1 overflow-y-auto px-3 pb-3">
        {GROUPS.map(([group, items]) => (
          <div key={group} className="mb-4">
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[.2em]" style={{ color: '#7a9a94' }}>{group}</div>
            <div className="space-y-1">
              {items.map(([label, href, icon]) => {
                const active = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
                return (
                  <Link key={href} href={href} onClick={() => setOpen(false)} className={`a-navlink ${active ? 'active' : ''}`}>
                    <span className="w-5 text-center">{icon}</span>{label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="p-3 space-y-1" style={{ borderTop: '1px solid #dcebe5' }}>
        <Link href="/" className="a-navlink">↗ View Store</Link>
        <button onClick={logout} className="a-navlink w-full text-left !text-red-600">⏻ Logout</button>
      </div>
    </div>
  );

  return (
    <div className={`admin ${dark ? 'dark' : ''}`}>
      <aside className="a-sidebar hidden lg:block fixed inset-y-0 left-0 w-[258px] z-40">{sidebar}</aside>
      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="a-sidebar absolute inset-y-0 left-0 w-[270px]">{sidebar}</aside>
        </div>
      )}
      <div className="lg:pl-[258px]">
        <header className="sticky top-0 z-30 flex items-center gap-3 px-4 sm:px-6 h-[70px] border-b backdrop-blur"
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
