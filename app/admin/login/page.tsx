'use client';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError('');
    const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setError(data.error || 'Login failed.'); return; }
    router.push(params.get('next') || '/admin'); router.refresh();
  };
  return (
    <div className="min-h-svh grid place-items-center p-4" style={{ background: 'linear-gradient(135deg,#07332e,#0d7a6f)' }}>
      <form onSubmit={submit} className="a-card w-full max-w-[420px] p-8 shadow-2xl">
        <div className="font-display text-[34px] tracking-[.08em] text-center">AESTY</div>
        <p className="text-center text-[12px] uppercase tracking-[.16em] mb-8" style={{ color: 'var(--a-muted)' }}>Super Admin Login</p>
        {error && <div className="mb-4 rounded-[10px] bg-red-50 border border-red-200 text-red-700 text-[14px] px-4 py-3">{error}</div>}
        <label className="a-label">Email</label>
        <input className="a-input mb-4" type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="admin@aesty.com" />
        <label className="a-label">Password</label>
        <input className="a-input mb-6" type="password" required value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" placeholder="••••••••" />
        <button className="a-btn w-full !py-3" disabled={busy}>{busy ? 'Signing in…' : 'Sign In'}</button>
        <p className="text-center text-[13px] mt-5" style={{ color: 'var(--a-muted)' }}>Where aesthetic meets everyday</p>
      </form>
    </div>
  );
}
export default function LoginPage() { return <Suspense><LoginInner /></Suspense>; }
