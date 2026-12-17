// Usage: node scripts/hash-password.mjs "YourStrongPassword"
// Prints ADMIN_PASSWORD_HASH value (scrypt) for .env / cPanel env vars.
import { randomBytes, scryptSync } from 'crypto';
const password = process.argv[2];
if (!password || password.length < 8) { console.error('Give a password of at least 8 characters.'); process.exit(1); }
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64);
console.log(`scrypt$${salt.toString('hex')}$${hash.toString('hex')}`);
