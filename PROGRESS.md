# AZRA Premium progress

## Done
- Latest approved Stitch repository confirmed by owner.
- Static bilingual storefront published on `main`; local worktree clean.
- Created `premium` work branch for all new work.
- Stage 1: one canonical page, scoped desktop/mobile Stitch layouts, compiled Tailwind CSS.
- Stage 2: D1 catalogue schema and seed, public `/api/catalog`, dynamic catalogue cards (up to 100).
- Stage 3: device cart, bilingual React COD checkout, server pricing, atomic idempotent orders.
- Stage 4: responsive React owner dashboard, protected order/product/combo/settings APIs, private R2 photo upload/read route.
- Stage 5: Access JWT signature/audience/issuer/expiry checks, bounded input, Turnstile, HMAC rate limits, private photo delivery.
- Stage 6: scheduled D1/R2 backup Workflow, 30-day SQL retention, bilingual owner/restore guides, and local empty-DB restore test.
- All six implementation stages are local commits on `premium`; no deploy or merge to `main` was made.

## External setup still needed
- Cloudflare account, preview/production IDs, Access app policy, Turnstile/rate secrets, private R2 bucket setup, and remote backup/restore test.
- Choose customer order retention/deletion before launch.

## Decisions
- Existing prices remain unchanged; combos allow either size.
- Delivery shows “confirmed by phone” until settings are configured.
- Keep WhatsApp ordering alongside cart checkout.
- Never merge, deploy, or go live without owner approval.
