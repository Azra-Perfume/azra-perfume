# AZRA Premium progress

## Done
- Premium baseline `734112d` and approved Stitch/storefront architecture are on `main`; repairs are isolated on local `azra-checkout-fixes`.
- Checkpoint 1 complete on local `azra-checkout-fixes`: null-safe checkout loading, retryable catalogue failure, optional note validation, and Turnstile reset after failed order requests.
- Checkpoint 1 files: `checkout/main.jsx`, `checkout/order-request.js`, `functions/api/orders.js`, `test/checkout-checkpoint1.test.mjs`, `test/stage3.test.mjs`, `PROGRESS.md`.
- Checkpoint 1 tests passed: actual React SSR loading/error/ready views; catalogue retry; note omitted/empty/valid/type/length; failed Turnstile clears token/resets widget; retry keeps customer/cart and idempotency key; build and diff check.
- Checkpoint 1 failures: none. Browser interaction testing is not available in this environment; render state is covered with React server rendering and mocked requests.

## External setup still needed
- Cloudflare Access and Turnstile/rate secret configuration and remote migration state were not inspected. Production verification used read-only public HTTP requests; no production D1 commands or data changes were made.
- Customer order retention/deletion policy remains to be chosen.

## Decisions
- Preserve prices; delivery remains owner-configurable; WhatsApp remains secondary; keep the free Cloudflare architecture.

## Checkpoint 2
- Checkpoint 2 complete locally: validated Bangladesh delivery areas, raw-text delivery editor, normalized customer/admin WhatsApp numbers, consistent camelCase settings round-trip, settings-driven WhatsApp visibility, and a 30-second catalogue edge cache.
- Checkpoint 2 files: `admin/main.jsx`, `admin/settings-utils.js`, `functions/lib/validation.js`, `functions/api/orders.js`, `functions/api/admin/catalog.js`, `functions/api/admin/settings.js`, `functions/api/catalog.js`, `scripts/product-page.js`, `stitch/desktop/index.html`, `stitch/mobile/index.html`, generated `scripts/storefront.js`, related stage tests, and this file.
- Checkpoint 2 tests passed: delivery-area valid/invalid names; editor input parsing and preservation; WhatsApp format normalization and Access-protected GET→POST→GET; public catalogue settings/defaults; invalid input and failed Turnstile consume no rate slot; valid submissions retain the five-per-IP limit; duplicate idempotency request consumes no extra slot.
- Checkpoint 2 failures: none. Build and diff check pass. Browser interaction verification remains outstanding; no browser was installed. Shared public IPs still share the unchanged five-valid-order limit because safely separating customers requires a verified customer identity; invalid attempts no longer consume it.
- Checkpoint 3 complete locally: website checkout is primary; Quick View and product orders retain selected sizes; Pick Any requires distinct explicit choices; product pages render all configured eligible combos; cart and checkout enforce integer quantities and preserve invalid/in-progress quantity drafts; product and combo availability is checked in UI, catalogue, and order API.
- Checkpoint 3 regression coverage: ordering availability filtering, fixed combo eligibility, invalid/duplicate combo selections, string-size normalization, quantity bounds/draft handling, checkout retry/settings, delivery, WhatsApp, Turnstile, and five-valid-order rate limit.
- Responsive gallery/navigation/SEO work: product gallery thumbnail, Enlarge, hero image tap, viewer navigation and close are wired; size controls hide unavailable variants; sitemap now includes homepage and all five canonical product URLs; homepage copy describes five fragrances in 6ml and 10ml sizes.
- Current local verification: all 8 test files pass (including the new catalogue availability, route/metadata, gallery wiring, mobile section-link, cart, order API, and checkout regressions); `npm run build` passes; `git diff --check` passes.
- Browser interaction verification: unavailable; no browser, Playwright, or Puppeteer installation was present, and the local preview server could not bind in the sandbox (`listen EPERM`). No desktop or mobile interaction results are claimed.
- Release: repair branch `azra-checkout-fixes` is pushed; its repairs were merged into `main` with history-preserving merge commits and pushed. Cloudflare Pages project `azra-perfume` detected the production `main` release commit `e346a38` as Active. The homepage, five product routes, sitemap, public catalogue, product WebP, and built CSS/JS were checked using read-only HTTPS requests. The public catalogue returns five products and all five configured combo IDs.
- No migrations were added or applied. Prices, inventory values, delivery settings, customer records, and order records were not changed.
