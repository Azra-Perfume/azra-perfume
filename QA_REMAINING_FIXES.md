# QA remaining fixes and limits

## Verified

- API regression tests cover server-authoritative prices, active/stock checks, optional notes, delivery-area strings, Turnstile rejection/retry, idempotency, five-valid-order rate limits and invalid-attempt handling.
- Pricing and cart tests cover size prices, fixed/custom combo counts, mixed-size totals, rounding, quantity validation and cart retention.
- Playwright passed 16 desktop/mobile checks at 1280px and 390px: homepage ordering, custom combo completeness/pricing, Quick View size images and cart add, checkout item/price preservation, all five product pages, product gallery navigation, size selectors, Journal index/eight articles and overflow.
- Local and preview D1 price migrations passed. Production migration 0008 was applied after backup verification. Production D1/API prices, stock flags, aggregate records and mixed-size combo display were verified. No order was submitted.
- Production checkout loaded its Turnstile script without a missing-key warning; the owner manually checked the widget and Cloudflare Access admin login.

## Remaining real-world checks

- The owner’s genuine phone checkout and admin verification remain in `PRE_ADS_CHECKLIST.md`; no automated or live order was submitted.
- Decide delivery rates before advertising. Existing delivery configuration was left unchanged.
- Search Console access was unavailable; sitemap submission and indexing requests remain unverified.
- Exact fragrance references and AZRA-specific note pyramids remain unverified, so public copy makes no unsupported match or formula claim.
- Product JSON-LD reflects the committed catalogue availability snapshot. Production variants were active and in stock at the migration verification; keep static structured availability aligned if inventory changes.
