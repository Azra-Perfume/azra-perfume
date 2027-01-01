# AZRA Premium progress

## Done
- Latest approved Stitch repository confirmed by owner.
- Approved bilingual Stitch storefront source is present; no deployment was performed for this work.
- Created `premium` work branch for all new work.
- Stage 1: one canonical page, scoped desktop/mobile Stitch layouts, compiled Tailwind CSS.
- Stage 2: D1 catalogue schema and seed, public `/api/catalog`, dynamic catalogue cards (up to 100).
- Stage 3: device cart, bilingual React COD checkout, server pricing, atomic idempotent orders.
- Stage 4: responsive React owner dashboard and protected order/product/combo/settings APIs; product photos now use committed static WebP assets.
- Stage 5: Access JWT signature/audience/issuer/expiry checks, bounded input, Turnstile, and HMAC rate limits.
- Stage 6: bilingual owner guide and Linux Mint manual D1 export/restore guide; removed automated storage backup Worker.
- Free-only image update: added forward migration 0006 and 20 optimized product WebP files; preview D1 remains separate from production.
- Earlier implementation stages are committed on `premium`; free-only architecture changes in this worktree are uncommitted. No deployment or merge to `main` was made.

## External setup still needed
- Cloudflare account setup, Access app policy, Turnstile/rate secrets, and remote preview migration/restore verification.
- Choose customer order retention/deletion before launch.

## Decisions
- Existing prices remain unchanged; combos allow either size.
- Delivery shows “confirmed by phone” until settings are configured.
- Keep WhatsApp ordering alongside cart checkout.
- Never merge, deploy, or go live without owner approval.
