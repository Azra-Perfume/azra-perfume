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

## Next
- Stage 6: scheduled backups, restore verification, bilingual owner guide.

## Decisions
- Existing prices remain unchanged; combos allow either size.
- Delivery shows “confirmed by phone” until settings are configured.
- Keep WhatsApp ordering alongside cart checkout.
- Never merge, deploy, or go live without owner approval.
