# AZRA Premium progress

## Done
- Premium baseline `734112d` and approved Stitch/storefront architecture are on `main`; repairs are isolated on local `azra-checkout-fixes`.
- Checkpoint 1 complete on local `azra-checkout-fixes`: null-safe checkout loading, retryable catalogue failure, optional note validation, and Turnstile reset after failed order requests.
- Checkpoint 1 files: `checkout/main.jsx`, `checkout/order-request.js`, `functions/api/orders.js`, `test/checkout-checkpoint1.test.mjs`, `test/stage3.test.mjs`, `PROGRESS.md`.
- Checkpoint 1 tests passed: actual React SSR loading/error/ready views; catalogue retry; note omitted/empty/valid/type/length; failed Turnstile clears token/resets widget; retry keeps customer/cart and idempotency key; build and diff check.
- Checkpoint 1 failures: none. Browser interaction testing is not available in this environment; render state is covered with React server rendering and mocked requests.

## External setup still needed
- Cloudflare Access, Turnstile/rate secrets, and remote migration verification; no production access was made in these checkpoints.
- Customer order retention/deletion policy remains to be chosen.

## Decisions
- Preserve prices; delivery remains owner-configurable; WhatsApp remains secondary; never deploy without approval.

## Checkpoint 2
- Checkpoint 2 complete locally: validated Bangladesh delivery areas, raw-text delivery editor, normalized customer/admin WhatsApp numbers, consistent camelCase settings round-trip, settings-driven WhatsApp visibility, and a 30-second catalogue edge cache.
- Checkpoint 2 files: `admin/main.jsx`, `admin/settings-utils.js`, `functions/lib/validation.js`, `functions/api/orders.js`, `functions/api/admin/catalog.js`, `functions/api/admin/settings.js`, `functions/api/catalog.js`, `scripts/product-page.js`, `stitch/desktop/index.html`, `stitch/mobile/index.html`, generated `scripts/storefront.js`, related stage tests, and this file.
- Checkpoint 2 tests passed: delivery-area valid/invalid names; editor input parsing and preservation; WhatsApp format normalization and Access-protected GET→POST→GET; public catalogue settings/defaults; invalid input and failed Turnstile consume no rate slot; valid submissions retain the five-per-IP limit; duplicate idempotency request consumes no extra slot.
- Checkpoint 2 failures: none. Build and diff check pass. Browser interaction verification remains outstanding; no browser was installed. Shared public IPs still share the unchanged five-valid-order limit because safely separating customers requires a verified customer identity; invalid attempts no longer consume it.
- Stopped after Checkpoint 2. Checkpoint 3 has not started; no push, merge, deploy, or production access.
