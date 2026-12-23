// Admin API fetch with hard timeout + one retry so a slow cPanel/Passenger
// response can never leave the page on "Loading…" or crash the client.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function adminFetch(url: string, init: RequestInit = {}, timeoutMs = 9000): Promise<{ ok: boolean; status: number; data: any }> {
  let lastErr: unknown = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...init, signal: ctrl.signal, cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, status: res.status, data };
    } catch (e) {
      lastErr = e;
      if (e instanceof Error && e.name === "AbortError") break; // server already too slow: do not double the wait
      if (attempt === 0) await new Promise(r => setTimeout(r, 800));
    } finally {
      clearTimeout(timer);
    }
  }
  const msg = lastErr instanceof Error && lastErr.name === 'AbortError'
    ? 'Server is taking too long. Please tap Retry.'
    : 'Could not reach the server. Please tap Retry.';
  return { ok: false, status: 0, data: { error: msg } };
}
