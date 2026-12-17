import { NextResponse } from 'next/server';
import { createSessionToken, isAuthConfigured, SESSION_COOKIE, verifyPassword } from '../../../../lib/auth';

const attempts = new Map<string, { count: number; until: number }>();

export async function POST(req: Request) {
  if (!isAuthConfigured())
    return NextResponse.json({ error: 'Admin login is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD) and ADMIN_SESSION_SECRET in environment variables.' }, { status: 503 });
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  const now = Date.now();
  const rec = attempts.get(ip);
  if (rec && rec.until > now && rec.count >= 8)
    return NextResponse.json({ error: 'Too many login attempts. Try again in a few minutes.' }, { status: 429 });
  const { email, password } = await req.json().catch(() => ({}));
  const ok = typeof email === 'string' && typeof password === 'string' &&
    email.trim().toLowerCase() === (process.env.ADMIN_EMAIL || '').trim().toLowerCase() && verifyPassword(password);
  if (!ok) {
    attempts.set(ip, { count: (rec && rec.until > now ? rec.count : 0) + 1, until: now + 1000 * 60 * 10 });
    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  }
  attempts.delete(ip);
  const res = NextResponse.json({ ok: true, usingPlainPassword: !process.env.ADMIN_PASSWORD_HASH });
  res.cookies.set(SESSION_COOKIE, createSessionToken(email.trim().toLowerCase()), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
