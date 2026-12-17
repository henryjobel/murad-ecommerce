'use client';
import { useCallback, useEffect, useState } from 'react';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
export default function TaxonomyPage({ kind }: { kind: 'categories' | 'brands' }) {
  const title = kind === 'categories' ? 'Categories' : 'Brands';
  const [items, setItems] = useState<Any[]>([]);
  const [error, setError] = useState(''); const [toast, setToast] = useState('');
  const [form, setForm] = useState<Any>({ name: '', slug: '', description: '', image_url: '', status: 'active', sort_order: 0 });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3000); };
  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/${kind}`); const d = await res.json().catch(() => ({}));
    if (!res.ok) { setError(d.error || 'Could not load.'); return; }
    setError(''); setItems(d.items);
  }, [kind]);
  useEffect(() => { load(); }, [load]);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(editingId ? `/api/admin/${kind}/${editingId}` : `/api/admin/${kind}`, {
      method: editingId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) { showToast(d.error || 'Save failed.'); return; }
    setOpen(false); showToast('Saved.'); load();
  };
  const remove = async (item: Any) => {
    if (!confirm(`Delete "${item.name}"? Products using it will keep existing without this ${kind.slice(0, -1)}.`)) return;
    const res = await fetch(`/api/admin/${kind}/${item.id}`, { method: 'DELETE' });
    showToast(res.ok ? 'Deleted.' : 'Delete failed.'); if (res.ok) load();
  };
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div><h1 className="text-[26px] font-bold">{title}</h1><p style={{ color: 'var(--a-muted)' }}>{items.length} total</p></div>
        <button className="a-btn" onClick={() => { setEditingId(null); setForm({ name: '', slug: '', description: '', image_url: '', status: 'active', sort_order: 0 }); setOpen(true); }}>+ Add {title.slice(0, -1)}</button>
      </div>
      {error && <div className="a-card p-6 mb-4"><h2 className="font-bold mb-2">Database not connected</h2><p>{error}</p></div>}
      <div className="a-card overflow-x-auto">
        {items.length === 0 && !error ? <p className="p-10 text-center font-semibold">Nothing here yet.</p> : (
          <table className="min-w-[640px]"><thead><tr><th>Name</th><th>Slug</th><th>Status</th><th>Sort</th><th className="!text-right">Actions</th></tr></thead>
          <tbody>{items.map(i => (
            <tr key={i.id}><td className="font-semibold">{i.name}</td><td>{i.slug}</td>
              <td><span className={`px-2.5 py-1 rounded-full text-[12px] font-bold capitalize ${i.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'}`}>{i.status}</span></td>
              <td>{i.sort_order}</td>
              <td className="text-right whitespace-nowrap">
                <button className="a-btn-ghost !px-3 !py-1.5 mr-2" onClick={() => { setEditingId(i.id); setForm({ ...i }); setOpen(true); }}>Edit</button>
                <button className="a-btn-ghost !px-3 !py-1.5 !text-red-600" onClick={() => remove(i)}>Delete</button>
              </td></tr>
          ))}</tbody></table>
        )}
      </div>
      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-center p-3" style={{ background: 'rgba(4,32,29,.55)' }}>
          <form onSubmit={save} className="a-card w-full max-w-[520px] p-6">
            <h2 className="text-[20px] font-bold mb-4">{editingId ? 'Edit' : 'Add'} {title.slice(0, -1)}</h2>
            <div className="space-y-4">
              <div><label className="a-label">Name *</label><input className="a-input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
              <div><label className="a-label">Slug</label><input className="a-input" value={form.slug || ''} onChange={e => setForm({ ...form, slug: e.target.value })} placeholder="auto from name" /></div>
              <div><label className="a-label">Description</label><textarea className="a-input" rows={3} value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
              <div><label className="a-label">Image URL</label><input className="a-input" value={form.image_url || ''} onChange={e => setForm({ ...form, image_url: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="a-label">Status</label><select className="a-input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
                <div><label className="a-label">Sort Order</label><input className="a-input" type="number" value={form.sort_order} onChange={e => setForm({ ...form, sort_order: e.target.value })} /></div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6"><button type="button" className="a-btn-ghost" onClick={() => setOpen(false)}>Cancel</button><button className="a-btn">Save</button></div>
          </form>
        </div>
      )}
      {toast && <div className="fixed bottom-5 right-5 z-[70] text-white font-semibold text-[14px] px-5 py-3 rounded-[12px] shadow-xl" style={{ background: 'var(--a-teal)' }}>{toast}</div>}
    </div>
  );
}
