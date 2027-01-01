# AZRA Premium

AZRA keeps the approved Stitch desktop and mobile storefront in HTML, CSS, and vanilla JavaScript. The catalogue comes from D1 through Pages Functions. Checkout and the owner dashboard are small React/Vite apps. Orders use cash on delivery; WhatsApp stays available. There is no separate server to run.

## Local development

Requirements: Node.js 20.19 or newer and npm.

```sh
npm install
npm run db:migrate:local
npm run build
npm run dev:pages
```

Open <http://127.0.0.1:8788>. `dev:pages` runs the static build and Pages Functions against local D1. Admin APIs deny access without a valid Access assertion. Checkout needs Turnstile site and secret keys before it accepts an order.

Useful commands:

- `npm run compose` — compose the single responsive page from the two Stitch source files.
- `npm run css` — compile Tailwind at build time.
- `npm run build` — produce storefront, checkout, and admin files under `dist/`.
- `npm test` — run automated tests.
- `npm run db:seed` — regenerate the catalogue seed migration from `data/catalog.json`.
- `npm run db:migrate:local` — apply unapplied migrations to local D1.

## Project map

- `stitch/desktop/`, `stitch/mobile/` — approved layouts, interactions, and screen images.
- `data/catalog.json` — source catalogue for the initial D1 seed.
- `functions/` — public catalogue, orders, protected admin APIs, and cached product-photo route.
- `migrations/` — D1 schema, seed, and incremental changes.
- `checkout/`, `admin/` — React/Vite applications.
- `workers/backup/` — separate scheduled backup Workflow.
- `OWNER_GUIDE.md`, `BACKUP_SETUP.md` — owner and backup instructions.

## Cloudflare setup

`wrangler.jsonc` contains placeholder preview/production database and photo-bucket identifiers. Replace them only after the owner provides Cloudflare access and chooses the account. Keep D1 and R2 private. Store `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD`, `TURNSTILE_SECRET`, and `RATE_LIMIT_SECRET` in Cloudflare settings; set the public `VITE_TURNSTILE_SITE_KEY` as a build variable. The backup Worker also needs `ACCOUNT_ID`, `DATABASE_ID`, `D1_REST_API_TOKEN`, and its private bucket bindings.

No deployment, DNS change, account resource creation, or paid upgrade has been performed. Do not merge `premium` into `main` or go live until the owner approves.
