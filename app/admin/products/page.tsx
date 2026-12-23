'use client';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { adminFetch } from '../../../lib/adminFetch';

const money = (n: number) => `৳${Math.round(Number(n)).toLocaleString('en-US')}`;
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const emptyForm = { name: '', slug: '', sku: '', category_id: '', brand_id: '', seller_id: '', collection: '', style: '', price: '', compare_price: '', cost_price: '', stock: '10', low_stock_threshold: '5', status: 'active', featured: false, bestseller: false, is_new: false, description: '', image_url: '', gallery: '', colors: '', sizes: 'S,M,L' };

function ProductsInner() {
  const params = useSearchParams();
  const [items, setItems] = useState<Any[]>([]);
  const [meta, setMeta] = useState<Any>({ categories: [], brands: [], sellers: [] });
  const [total, setTotal] = useState(0); const [pages, setPages] = useState(1); const [page, setPage] = useState(1);
  const [alerts, setAlerts] = useState<Any>({ low: 0, out: 0 });
  const [q, setQ] = useState(params.get('q') || ''); const [category, setCategory] = useState('');
  const [status, setStatus] = useState(''); const [stockFilter, setStockFilter] = useState(''); const [sort, setSort] = useState('newest');
  const [selected, setSelected] = useState<number[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [toast, setToast] = useState('');
  const [formOpen, setFormOpen] = useState(params.get('new') === '1');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Any>({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(0); const [dragOver, setDragOver] = useState(false); const [urlInput, setUrlInput] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3500); };
  const seq = useRef(0);
  const load = useCallback(async () => {
    const my = ++seq.current; setLoading(true);
    const u = new URLSearchParams({ page: String(page), perPage: '20', q, category, status, stock: stockFilter, sort });
    const { ok, data: d } = await adminFetch(`/api/admin/products?${u}`);
    if (my !== seq.current) return;
    setLoading(false);
    if (!ok) { setError(d.error || 'Could not load products.'); setItems([]); return; }
    setError(''); setItems(Array.isArray(d.items) ? d.items : []); setTotal(Number(d.total || 0)); setPages(Number(d.pages || 1)); setAlerts(d.alerts || { low: 0, out: 0 });
  }, [page, q, category, status, stockFilter, sort]);
  useEffect(() => { const t = setTimeout(load, q ? 400 : 0); return () => clearTimeout(t); }, [load, q]);
  useEffect(() => { adminFetch('/api/admin/meta').then(({ ok, data }) => { if (ok) setMeta({ categories: data.categories || [], brands: data.brands || [], sellers: data.sellers || [] }); }); }, []);

  const openNew = () => { setEditingId(null); setForm({ ...emptyForm }); setFormOpen(true); };
  const openEdit = async (id: number) => {
    const res = await fetch(`/api/admin/products/${id}`); const d = await res.json().catch(() => ({}));
    if (!res.ok) { showToast(d.error || 'Could not load product.'); return; }
    const parse = (v: Any) => { try { const a = typeof v === 'string' ? JSON.parse(v) : v; return Array.isArray(a) ? a.join(',') : ''; } catch { return ''; } };
    setEditingId(id);
    setForm({ ...emptyForm, ...d, category_id: d.category_id || '', brand_id: d.brand_id || '', seller_id: d.seller_id || '',
      featured: !!d.featured, bestseller: !!d.bestseller, is_new: !!d.is_new,
      image_url: d.images?.[0]?.image_url || '', gallery: (d.images || []).slice(1).map((i: Any) => i.image_url).join('\n'),
      colors: parse(d.colors), sizes: parse(d.sizes) });
    setFormOpen(true);
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    const res = await fetch(editingId ? `/api/admin/products/${editingId}` : '/api/admin/products', {
      method: editingId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const d = await res.json().catch(() => ({})); setSaving(false);
    if (!res.ok) { showToast(d.error || 'Save failed.'); return; }
    setFormOpen(false); showToast(editingId ? 'Product updated.' : 'Product created.'); load();
  };
  const remove = async (p: Any) => {
    if (!confirm(`Delete "${p.name}" permanently?`)) return;
    const res = await fetch(`/api/admin/products/${p.id}`, { method: 'DELETE' });
    if (res.ok) { showToast('Product deleted.'); load(); } else showToast('Delete failed.');
  };
  const bulk = async (bulkAction: string) => {
    if (!selected.length) return;
    if (bulkAction === 'delete' && !confirm(`Delete ${selected.length} products permanently?`)) return;
    const res = await fetch('/api/admin/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'bulk', ids: selected, bulkAction }) });
    if (res.ok) { setSelected([]); showToast('Bulk action done.'); load(); } else showToast('Bulk action failed.');
  };
  const importCsv = async (file: File) => {
    const csv = await file.text();
    const res = await fetch('/api/admin/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'import', csv }) });
    const d = await res.json().catch(() => ({}));
    showToast(res.ok ? `Imported ${d.created} products (${d.skipped} skipped).` : (d.error || 'Import failed.'));
    if (res.ok) load();
  };
  const set = (k: string, v: Any) => setForm((f: Any) => ({ ...f, [k]: v, ...(k === 'name' && !editingId ? { slug: slugify(v) } : {}) }));
  const photoList: string[] = [form.image_url, ...String(form.gallery||'').split('\n')].map((x:string)=>x.trim()).filter(Boolean);
  const setPhotos = (list: string[]) => setForm((f: Any) => ({ ...f, image_url: list[0] || '', gallery: list.slice(1).join('\n') }));
  const uploadFiles = async (files: FileList | File[]) => {
    const imgs = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (!imgs.length) { showToast('Please choose image files.'); return; }
    setUploading(n => n + imgs.length);
    const urls: string[] = [];
    for (const f of imgs) {
      try { const fd = new FormData(); fd.append('file', f);
        const r = await fetch('/api/admin/upload', { method: 'POST', body: fd });
        const d = await r.json().catch(() => ({}));
        if (r.ok && d.url) urls.push(d.url); else showToast(d.error || `Upload failed: ${f.name}`);
      } catch { showToast(`Upload failed: ${f.name}`); }
      setUploading(n => Math.max(0, n - 1));
    }
    if (urls.length) { setPhotos([...photoList, ...urls]); showToast(`${urls.length} photo(s) uploaded.`); }
  };
  const badge = (s: string) => s === 'active' ? 'bg-emerald-100 text-emerald-800' : s === 'draft' ? 'bg-amber-100 text-amber-800' : 'bg-gray-200 text-gray-700';

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div><h1 className="text-[26px] font-bold">Products</h1><p style={{ color: 'var(--a-muted)' }}>{total} products · prices in BDT (৳)</p></div>
        <div className="flex flex-wrap gap-2">
          <a className="a-btn-ghost" href="/api/admin/products?format=csv">⬇ Export CSV</a>
          <button className="a-btn-ghost" onClick={() => fileRef.current?.click()}>⬆ Import CSV</button>
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={e => e.target.files?.[0] && importCsv(e.target.files[0])} />
          <button className="a-btn" onClick={openNew}>+ Add Product</button>
        </div>
      </div>

      {(Number(alerts.low) > 0 || Number(alerts.out) > 0) && (
        <div className="mb-4 rounded-[12px] border border-amber-300 bg-amber-50 text-amber-900 px-4 py-3 text-[14px] font-semibold">
          ⚠ Stock alerts: {alerts.out || 0} out of stock · {alerts.low || 0} low stock
          <button className="underline ml-3" onClick={() => { setStockFilter('low'); setPage(1); }}>View low</button>
          <button className="underline ml-2" onClick={() => { setStockFilter('out'); setPage(1); }}>View out</button>
        </div>
      )}
      {error && <div className="a-card p-6 mb-4"><h2 className="font-bold text-[17px] mb-2">Could not load products</h2><p className="text-[15px] mb-3">{error}</p>
        <button className="a-btn" onClick={load}>Retry</button></div>}

      <div className="a-card p-4 mb-4 grid sm:grid-cols-2 xl:grid-cols-5 gap-3">
        <input className="a-input" placeholder="Search name / SKU…" value={q} onChange={e => { setQ(e.target.value); setPage(1); }} />
        <select className="a-input" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
          <option value="">All Categories</option>{meta.categories.map((c: Any) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="a-input" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All Status</option><option value="active">Active</option><option value="draft">Draft</option><option value="archived">Archived</option>
        </select>
        <select className="a-input" value={stockFilter} onChange={e => { setStockFilter(e.target.value); setPage(1); }}>
          <option value="">All Stock</option><option value="in">In Stock</option><option value="low">Low Stock</option><option value="out">Out of Stock</option>
        </select>
        <select className="a-input" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="newest">Newest</option><option value="oldest">Oldest</option><option value="price-asc">Price ↑</option>
          <option value="price-desc">Price ↓</option><option value="name">Name A–Z</option><option value="stock">Stock ↑</option>
        </select>
      </div>

      {selected.length > 0 && (
        <div className="a-card p-3 mb-4 flex flex-wrap items-center gap-2 text-[14px] font-semibold">
          {selected.length} selected
          <button className="a-btn-ghost !py-1.5" onClick={() => bulk('active')}>Set Active</button>
          <button className="a-btn-ghost !py-1.5" onClick={() => bulk('draft')}>Set Draft</button>
          <button className="a-btn-ghost !py-1.5" onClick={() => bulk('archived')}>Archive</button>
          <button className="a-btn-ghost !py-1.5 !text-red-600" onClick={() => bulk('delete')}>Delete</button>
        </div>
      )}

      <div className="a-card overflow-x-auto">
        {loading ? <div className="p-6 space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-12 rounded-[10px] animate-pulse" style={{ background: 'var(--a-line)' }} />)}</div>
        : items.length === 0 ? <div className="p-10 text-center"><div className="text-[40px] mb-2">👜</div><p className="font-semibold">No products found.</p><p style={{ color: 'var(--a-muted)' }}>Add your first product or clear filters.</p></div>
        : (
          <table className="min-w-[900px]">
            <thead><tr>
              <th><input type="checkbox" checked={selected.length === items.length && items.length > 0} onChange={e => setSelected(e.target.checked ? items.map(i => i.id) : [])} /></th>
              <th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Flags</th><th className="!text-right">Actions</th>
            </tr></thead>
            <tbody>
              {items.map(p => (
                <tr key={p.id}>
                  <td><input type="checkbox" checked={selected.includes(p.id)} onChange={e => setSelected(e.target.checked ? [...selected, p.id] : selected.filter(id => id !== p.id))} /></td>
                  <td><div className="flex items-center gap-3">
                    {p.image_url ? <img src={p.image_url} alt="" className="w-12 h-12 rounded-[10px] object-contain bg-white border" style={{ borderColor: 'var(--a-line)' }} /> : <div className="w-12 h-12 rounded-[10px] grid place-items-center" style={{ background: 'var(--a-line)' }}>👜</div>}
                    <div><div className="font-semibold">{p.name}</div><div className="text-[12px]" style={{ color: 'var(--a-muted)' }}>{p.sku || p.slug}{p.seller_name ? ` · ${p.seller_name}` : ''}</div></div>
                  </div></td>
                  <td>{p.category_name || '—'}{p.collection ? <div className="text-[12px]" style={{ color: 'var(--a-muted)' }}>{p.collection}</div> : null}</td>
                  <td><span className="font-bold">{money(p.price)}</span>{p.compare_price ? <span className="block text-[12px] line-through" style={{ color: 'var(--a-muted)' }}>{money(p.compare_price)}</span> : null}</td>
                  <td><span className={p.stock <= 0 ? 'text-red-600 font-bold' : p.stock <= p.low_stock_threshold ? 'text-amber-600 font-bold' : 'font-semibold'}>{p.stock}</span></td>
                  <td><span className={`px-2.5 py-1 rounded-full text-[12px] font-bold capitalize ${badge(p.status)}`}>{p.status}</span></td>
                  <td className="text-[12px] font-semibold">{[p.featured && 'Featured', p.bestseller && 'Bestseller', p.is_new && 'New'].filter(Boolean).join(' · ') || '—'}</td>
                  <td className="text-right whitespace-nowrap">
                    <button className="a-btn-ghost !px-3 !py-1.5 mr-2" onClick={() => openEdit(p.id)}>Edit</button>
                    <button className="a-btn-ghost !px-3 !py-1.5 !text-red-600" onClick={() => remove(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex items-center justify-between mt-4 text-[14px] font-semibold">
        <span style={{ color: 'var(--a-muted)' }}>Page {page} of {pages}</span>
        <div className="flex gap-2">
          <button className="a-btn-ghost !py-1.5" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Prev</button>
          <button className="a-btn-ghost !py-1.5" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next →</button>
        </div>
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-[60] overflow-y-auto p-3 sm:p-6" style={{ background: 'rgba(4,32,29,.55)' }}>
          <form onSubmit={save} className="a-card max-w-[880px] mx-auto p-5 sm:p-7 my-4">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[21px] font-bold">{editingId ? 'Edit Product' : 'Add Product'}</h2>
              <button type="button" className="a-btn-ghost !px-3" onClick={() => setFormOpen(false)}>✕</button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2"><label className="a-label">Product Name *</label><input className="a-input" required value={form.name} onChange={e => set('name', e.target.value)} /></div>
              <div><label className="a-label">Slug</label><input className="a-input" value={form.slug} onChange={e => set('slug', e.target.value)} /></div>
              <div><label className="a-label">SKU</label><input className="a-input" value={form.sku || ''} onChange={e => set('sku', e.target.value)} placeholder="AES-001" /></div>
              <div><label className="a-label">Category</label><select className="a-input" value={form.category_id} onChange={e => set('category_id', e.target.value)}>
                <option value="">— None —</option>{meta.categories.map((c: Any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div><label className="a-label">Brand</label><select className="a-input" value={form.brand_id} onChange={e => set('brand_id', e.target.value)}>
                <option value="">— None —</option>{meta.brands.map((b: Any) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
              <div><label className="a-label">Seller (optional)</label><select className="a-input" value={form.seller_id} onChange={e => set('seller_id', e.target.value)}>
                <option value="">AESTY (own store)</option>{meta.sellers.map((s: Any) => <option key={s.id} value={s.id}>{s.store_name}</option>)}</select></div>
              <div><label className="a-label">Collection</label><input className="a-input" value={form.collection || ''} onChange={e => set('collection', e.target.value)} placeholder="classic / premium / timeless…" /></div>
              <div><label className="a-label">Style</label><input className="a-input" value={form.style || ''} onChange={e => set('style', e.target.value)} placeholder="tote / shoulder / flap…" /></div>
              <div><label className="a-label">Status</label><select className="a-input" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="active">Active</option><option value="draft">Draft</option><option value="archived">Archived</option></select></div>
              <div><label className="a-label">Price (৳) *</label><input className="a-input" type="number" min="0" step="0.01" required value={form.price} onChange={e => set('price', e.target.value)} /></div>
              <div><label className="a-label">Compare Price (৳)</label><input className="a-input" type="number" min="0" step="0.01" value={form.compare_price || ''} onChange={e => set('compare_price', e.target.value)} /></div>
              <div><label className="a-label">Cost Price (৳)</label><input className="a-input" type="number" min="0" step="0.01" value={form.cost_price || ''} onChange={e => set('cost_price', e.target.value)} /></div>
              <div><label className="a-label">Stock</label><input className="a-input" type="number" min="0" value={form.stock} onChange={e => set('stock', e.target.value)} /></div>
              <div><label className="a-label">Low Stock Alert At</label><input className="a-input" type="number" min="0" value={form.low_stock_threshold} onChange={e => set('low_stock_threshold', e.target.value)} /></div>
              <div className="sm:col-span-2 flex flex-wrap gap-5 pt-1">
                {([['featured', 'Featured'], ['bestseller', 'Bestseller'], ['is_new', 'New Arrival']] as const).map(([k, label]) => (
                  <label key={k} className="flex items-center gap-2 font-semibold text-[14px] cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 accent-teal-700" checked={!!form[k]} onChange={e => set(k, e.target.checked)} />{label}
                  </label>
                ))}
              </div>
              <div className="sm:col-span-2">
                <label className="a-label">Product Photos</label>
                <div
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={e => { e.preventDefault(); setDragOver(false); uploadFiles(e.dataTransfer.files); }}
                  className="rounded-[16px] border-2 border-dashed p-6 text-center transition"
                  style={{ borderColor: dragOver ? 'var(--a-teal)' : 'var(--a-line)', background: dragOver ? 'rgba(13,148,136,.08)' : 'transparent' }}>
                  <div className="text-[40px] leading-none mb-2">🖼️</div>
                  <p className="font-bold text-[16px] mb-1">Drag &amp; drop product photos here</p>
                  <p className="text-[13px] mb-4" style={{ color: 'var(--a-muted)' }}>Main photo + gallery — select multiple photos at once. First photo is the main photo.</p>
                  <label className="a-btn cursor-pointer !px-8 !py-3.5 !text-[16px] inline-block">
                    {uploading ? `Uploading ${uploading} photo(s)…` : '⬆ Upload Photos'}
                    <input type="file" accept="image/*" multiple className="hidden" onChange={e => { if (e.target.files) uploadFiles(e.target.files); e.target.value=''; }} />
                  </label>
                </div>
                {photoList.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-4">
                    {photoList.map((src, i) => (
                      <div key={src + i} className="relative group">
                        <img src={src} alt="" className="w-full h-24 rounded-[12px] object-cover bg-white border" style={{ borderColor: i===0 ? 'var(--a-teal)' : 'var(--a-line)', borderWidth: i===0 ? 2 : 1 }} />
                        {i === 0
                          ? <span className="absolute top-1.5 left-1.5 text-white text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: 'var(--a-teal)' }}>MAIN</span>
                          : <button type="button" title="Make main photo" onClick={() => setPhotos([src, ...photoList.filter((_, j) => j !== i)])} className="absolute bottom-1.5 left-1.5 bg-black/70 text-white text-[10px] font-bold px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100">Make main</button>}
                        <button type="button" title="Remove photo" onClick={() => setPhotos(photoList.filter((_, j) => j !== i))}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 text-white text-[13px] font-bold leading-none shadow">✕</button>
                      </div>
                    ))}
                  </div>
                )}
                <details className="mt-3">
                  <summary className="text-[13px] font-semibold cursor-pointer" style={{ color: 'var(--a-muted)' }}>Or add photo by URL (optional)</summary>
                  <div className="flex gap-2 mt-2">
                    <input className="a-input" value={urlInput} onChange={e => setUrlInput(e.target.value)} placeholder="https://…" />
                    <button type="button" className="a-btn-ghost shrink-0" onClick={() => { if (urlInput.trim()) { setPhotos([...photoList, urlInput.trim()]); setUrlInput(''); } }}>Add URL</button>
                  </div>
                </details>
              </div>
              <div><label className="a-label">Colors (hex, comma separated)</label><input className="a-input" value={form.colors} onChange={e => set('colors', e.target.value)} placeholder="#111,#d8ccbc" /></div>
              <div><label className="a-label">Sizes (comma separated)</label><input className="a-input" value={form.sizes} onChange={e => set('sizes', e.target.value)} placeholder="S,M,L" /></div>
              <div className="sm:col-span-2"><label className="a-label">Description</label>
                <textarea className="a-input" rows={4} value={form.description || ''} onChange={e => set('description', e.target.value)} /></div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button type="button" className="a-btn-ghost" onClick={() => setFormOpen(false)}>Cancel</button>
              <button className="a-btn" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Update Product' : 'Create Product'}</button>
            </div>
          </form>
        </div>
      )}
      {toast && <div className="fixed bottom-5 right-5 z-[70] text-white font-semibold text-[14px] px-5 py-3 rounded-[12px] shadow-xl" style={{ background: 'var(--a-teal)' }}>{toast}</div>}
    </div>
  );
}
export default function ProductsPage() { return <Suspense><ProductsInner /></Suspense>; }
