# Pricing verification

`functions/lib/pricing.js` is the shared price source for catalogue and order APIs, storefront, product pages, cart, checkout and admin display. Combo prices are computed from each selected size with one discount and rounding rule; legacy `combos.price_bdt` values are ignored. Order submission re-reads active, in-stock variants from D1 and ignores client-submitted prices.

Approved variant prices are 6ml Tk 449 and 10ml Tk 549. Uniform 2/3/5-bottle totals are Tk 870/Tk 1,290/Tk 2,130 at 6ml and Tk 1,070/Tk 1,580/Tk 2,610 at 10ml. Mixed sizes are calculated from their actual selected variants.

`0008_variant_prices.sql` updates only the ten product-variant prices and includes reverse SQL. Local D1 and remote preview D1 applied the migration successfully; the preview query returned the ten expected prices. Production was read-only inspected: it has only this migration pending and its existing ten variants are active/in stock at Tk 399. A verified production export and checksum were saved outside the repository with private permissions.

Production prices remain unchanged until compatible code is deployed. The release sequence is to deploy `main`, immediately apply only `0008_variant_prices.sql`, then verify the public catalogue and computed totals after the API cache window. No delivery, stock, availability, customer, order or combo configuration was changed.
