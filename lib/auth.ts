import { createHmac, scryptSync, timingSafeEqual } from 'crypto';

export const SESSION_COOKIE = 'aesty_admin';
const secret = () => process.env.ADMIN_SESSION_SECRET || '';

export function isAuthConfigured() {
  return Boolean(process.env.ADMIN_EMAIL && (process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD) && secret());
}

/** Verify password against ADMIN_PASSWORD_HASH (scrypt$saltHex$hashHex) or ADMIN_PASSWORD (first setup only). */
export function verifyPassword(password: string): boolean {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (hash) {
    const [scheme, saltHex, hashHex] = hash.split('$');
    if (scheme !== 'scrypt' || !saltHex || !hashHex) return false;
    try {
      const expected = Buffer.from(hashHex, 'hex');
      const actual = scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length);
      return timingSafeEqual(actual, expected);
    } catch { return false; }
  }
  const plain = process.env.ADMIN_PASSWORD || '';
  if (!plain) return false;
  const a = Buffer.from(password), b = Buffer.from(plain);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function createSessionToken(email: string): string {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })).toString('base64url');
  const sig = createHmac('sha256', secret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): { email: string } | null {
  if (!token || !secret()) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = createHmac('sha256', secret()).update(payload).digest('base64url');
  const a = Buffer.from(sig), b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (!data.email || data.exp < Date.now()) return null;
    return { email: data.email };
  } catch { return null; }
}
