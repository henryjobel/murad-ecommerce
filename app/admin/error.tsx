'use client';
export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="a-card p-6 max-w-[560px]">
      <h1 className="text-[22px] font-bold mb-2">Something went wrong</h1>
      <p className="mb-4" style={{ color: 'var(--a-muted)' }}>
        The page hit a problem loading. Tap Retry — your data is safe in the database.
      </p>
      <p className="text-[13px] mb-4" style={{ color: 'var(--a-muted)' }}>{error?.message}</p>
      <button className="a-btn" onClick={() => reset()}>Retry</button>
    </div>
  );
}
