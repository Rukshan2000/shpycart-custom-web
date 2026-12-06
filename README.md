# ShofyCart + Astro storefront

A complete, plug-and-play online shop built with [Astro](https://astro.build) on the ShofyCart storefront API: home, product list (search, category, sort, pages), product page, cart, checkout (delivery, payment, coupon), order tracking and online payment redirect. No client-side JS needed.

## Quick start

1. Install Node 20+ and unzip this folder.
2. `npm install`
3. `cp .env.example .env` and fill in:
   - `SHOPYCART_API_URL`: your ShofyCart API, e.g. `https://api.yourdomain.com/api/v1`
   - `SHOPYCART_API_KEY`: store API key (`sk_shop_...`) from the ShofyCart admin
   - `SITE_URL`: this site's public URL. It must match the site URL saved on the API key, or online payments will refuse the return link.
4. `npm run dev` → http://localhost:4321

Production: `npm run build && npm start` (Node server in `dist/`, port via `PORT`).

## Where things are

| File | What |
|---|---|
| `src/lib/api.ts` | API client, cart cookie, money formatting. The key never reaches the browser. |
| `src/pages/*.astro` | Pages (home, products, cart, checkout, orders) |
| `src/pages/cart/update.ts`, `checkout/place.ts` | Form handlers (cart changes, place order, start payment) |
| `src/layouts/Layout.astro`, `public/style.css` | Header, footer, styling. Edit freely. |

Endpoints used: `/storefront/context, products, products/:slug, categories, cart, cart/items, delivery-methods, payment-methods, checkout, orders/:no, orders/:no/pay`.
