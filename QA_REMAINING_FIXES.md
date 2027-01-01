# QA remaining fixes and limits

## Verified locally

- API regression tests cover server-authoritative prices, active/stock checks, optional notes, delivery-area strings, Turnstile rejection/retry, idempotency, five-valid-order rate limits and invalid-attempt handling.
- Pricing and cart tests cover size prices, fixed/custom combo counts, mixed-size totals, rounding, quantity validation and cart retention.
- Playwright passed 16 desktop/mobile checks at 1280px and 390px: homepage ordering, custom combo completeness/pricing, Quick View size images and cart add, checkout item/price preservation, all five product pages, product gallery navigation, size selectors, Journal index/eight articles and overflow.
- Product combo lists are generated once per viewport from catalogue data. Local and preview D1 applied the price-only migration; production D1 was inspected read-only and backed up.

## Still pending

- Main push, Cloudflare Pages deployment and production read-only smoke checks have not happened yet.
- Production D1 still has Tk 399 prices. The prepared price-only migration must be applied immediately after compatible code deploys, then public prices checked after cache expiry.
- Search Console sitemap submission is unavailable because no authenticated Search Console connection/tool was present.
- Admin browser interaction behind Cloudflare Access and real Turnstile cannot be established in local browser tests. Existing API/admin regression tests passed; no production order was submitted.
- Product JSON-LD reflects the committed catalogue availability snapshot. Production variants were read as active/in stock at the release check; future stock changes require keeping the static structured data aligned.
- Exact reference matches and product-specific note pyramids remain unverified, so public copy makes no unsupported match or formula claim.
- Release gate: Wrangler’s production Pages secret listing returned no names and the available CLI cannot verify ordinary plaintext variables. Check `VITE_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET`, `RATE_LIMIT_SECRET`, `ACCESS_TEAM_DOMAIN`, and `ACCESS_AUD` in the `azra-perfume` project’s Production Variables and Secrets settings. Do not release until the required values are confirmed; the order API returns 503 without the server-side Turnstile and rate-limit secrets, and admin Access validation fails without its two Access variables.
