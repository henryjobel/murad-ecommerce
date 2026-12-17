# AESTY — Where aesthetic meets everyday

Luxury handbags ecommerce for Bangladesh (prices in BDT ৳).

Premium handbag ecommerce homepage built with Next.js (App Router), Tailwind CSS and Framer Motion.
White / beige editorial design with Didone serif typography, animated hero, carousels, quick view and cart drawer.

> Brand: AESTY — tagline "Where aesthetic meets everyday" (set by Henry, 2026-12-18).
> Update product names, prices and images with the real bag catalogue before launching.

Images are Unsplash direct URLs (images.unsplash.com), not copied from the reference theme.
Prices shown in Bangladeshi Taka (BDT ৳). Free standard shipping over ৳5,000; standard ৳120, express ৳240.

## Run
```bash
npm install
npm run dev
```
Build check: `npm run build`

## Admin Panel (Phase 1)
- `/admin/login` — Super Admin login (env `ADMIN_EMAIL` + `ADMIN_PASSWORD_HASH`, signed httpOnly session cookie, middleware-protected).
- `/admin` — Dashboard with real MySQL stats (revenue, orders, products, customers, sellers, pending, commission, payouts) + 14-day sales chart. Without DB env it shows setup instructions, never fake numbers.
- `/admin/products` — Full product CRUD: search, category/status/stock filters, sort, server pagination, add/edit (price/compare/cost BDT, stock, flags, images/gallery, colors/sizes, seller), delete confirm, bulk actions, stock alerts, CSV export/import.
- `/admin/categories`, `/admin/brands` — CRUD.
- Orders/Customers/Sellers/Coupons/Banners/Settings/Inventory are Phase 2 (honest placeholder, tables already in schema).
- Storefront `/shop` and `/products/[slug]` read MySQL when DB env is set, otherwise fall back to the built-in catalogue so Vercel keeps working.

### Database setup (cPanel)
1. cPanel → MySQL Databases → create database + user → add user with All Privileges.
2. cPanel → phpMyAdmin → select database → Import `database/schema.sql`, then `database/seed.sql` (categories, AESTY brand, coupon, current 20 products).
3. Set env vars from `.env.example` (`DB_*`, `ADMIN_*`). Generate password hash: `node scripts/hash-password.mjs "YourPassword"`.
4. Restart Node app. Open `/admin/login`.

### Deploy notes (mrtrims.info / cPanel CloudLinux Node Selector)
1. Upload/extract the deploy zip into the app root (e.g. `~/aesty-app`, outside `public_html` if possible).
2. cPanel → **Setup Node.js App** → Create Application: Node.js **20 or 22**, Application mode **Production**, Application root = that folder, Application URL = `mrtrims.info`, Application startup file = **`server.js`**.
3. In the app screen, add environment variables from `.env.example` (`DB_*`, `ADMIN_*`, `NODE_ENV=production`, `NEXT_PUBLIC_SITE_URL=https://mrtrims.info`). Do NOT set `PORT` — Passenger provides it.
4. Click **Run NPM Install**, then run `npm run build` (cPanel Terminal in the app root, after activating the Node virtualenv command shown in the Node app screen).
5. Create the MySQL database/user and import `database/schema.sql` + `database/seed.sql` (see Database setup above).
6. **Restart** the Node app, enable SSL (AutoSSL), open `https://mrtrims.info` and `/admin/login`.
- `npm start` runs `NODE_ENV=production node server.js` (custom Next.js server, respects `PORT`, binds `0.0.0.0`). Vercel ignores `server.js`.
- Do not commit `.env` files or real passwords.
