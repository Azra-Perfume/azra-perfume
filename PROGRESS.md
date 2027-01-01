# AZRA Premium progress

## Done
- Latest approved Stitch repository confirmed by owner.
- Approved bilingual Stitch storefront source is present; no deployment was performed for this work.
- Premium baseline was promoted to `main` at commit `734112d` before this repair branch was created.
- Stage 1: one canonical page, scoped desktop/mobile Stitch layouts, compiled Tailwind CSS.
- Stage 2: D1 catalogue schema and seed, public `/api/catalog`, dynamic catalogue cards (up to 100).
- Stage 3: device cart, bilingual React COD checkout, server pricing, atomic idempotent orders.
- Stage 4: responsive React owner dashboard and protected order/product/combo/settings APIs; product photos now use committed static WebP assets.
- Stage 5: Access JWT signature/audience/issuer/expiry checks, bounded input, Turnstile, and HMAC rate limits.
- Stage 6: bilingual owner guide and Linux Mint manual D1 export/restore guide; removed automated storage backup Worker.
- Free-only image update: added forward migration 0006 and 20 optimized product WebP files; preview D1 remains separate from production.
- Production baseline `734112d2f09c7fe733c8dc1e6248b3625777c178` is present on `main`; repairs are isolated on local `azra-checkout-fixes`.
- Checkpoint 1 complete on local `azra-checkout-fixes`: null-safe checkout loading, retryable catalogue failure, optional note validation, and Turnstile reset after failed order requests.
- Checkpoint 1 files: `checkout/main.jsx`, `checkout/order-request.js`, `functions/api/orders.js`, `test/checkout-checkpoint1.test.mjs`, `test/stage3.test.mjs`, `PROGRESS.md`.
- Checkpoint 1 tests passed: actual React SSR loading/error/ready views; catalogue retry; note omitted/empty/valid/type/length; failed Turnstile clears token/resets widget; retry keeps customer/cart and idempotency key; build and diff check.
- Checkpoint 1 failures: none. Browser interaction testing is not available in this environment; render state is covered with React server rendering and mocked requests.

## External setup still needed
- Cloudflare account setup, Access app policy, Turnstile/rate secrets, and remote preview migration/restore verification.
- Choose customer order retention/deletion before launch.

## Decisions
- Existing prices remain unchanged; combos allow either size.
- Delivery shows “confirmed by phone” until settings are configured.
- Keep WhatsApp ordering alongside cart checkout.
- Never merge, deploy, or go live without owner approval.

## Next step
- Checkpoint 2: fix delivery-area validation, admin delivery draft parsing, WhatsApp number normalization, and settings round-trip tests. Keep work on `azra-checkout-fixes`; do not push, merge, deploy or access production.
