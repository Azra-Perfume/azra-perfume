# AZRA Premium project guide

## Stack
- Static storefront: HTML, CSS, vanilla JavaScript.
- Cloudflare Pages Functions and D1, Access, Turnstile; static WebP product photos only.
- React + Vite only for checkout and admin.
- Cloudflare free plans only; no deploy or DNS changes without owner approval.

## Commands
- `npm run dev` — static Vite preview.
- `npm run dev:pages` — Pages Functions emulator after `npm run build`.
- `npm test` — full project tests.
- `npm run build` — production build.
- Run the smallest related test while working, then all tests once per stage.

## Folders
- `stitch/desktop`, `stitch/mobile` — approved source layouts and images.
- `assets/stitch/gallery` — local product gallery photos.
- `data/catalog.json` — initial product and combo seed.
- `functions/` — Pages Functions and API routes.
- `migrations/` — D1 schema and seed migrations.
- `checkout/`, `admin/` — Vite React applications.
- `assets/products` — committed static WebP product photos.

## Rules
- Preserve the Stitch look and both mobile/desktop experiences.
- Never add R2 or paid services; use manual D1 exports documented in `BACKUP_SETUP.md`.
- Search with `rg` before reading; read only relevant lines.
- Never print whole HTML, images, lockfiles, minified files, or build output.
- Keep output quiet; send long logs to files and show errors or last 20 lines.
- Make small patches. Do not stage customer data, secrets, or credentials.
- Do not force-push, merge to `main`, deploy, or change DNS.
