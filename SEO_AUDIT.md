# SEO audit

- Canonicals use `https://azraperfume.com`; product routes remain stable. Each product, Journal landing page and article has a unique title and description, Open Graph fields, a visible H1 and contextual internal links.
- Product pages include initial-source JSON-LD for Organization, BreadcrumbList, ProductGroup and variant Offers. Prices/currency are generated from `data/catalog.json`; availability is generated from its current `inStock` values. Production D1 stock must remain in sync with this static initial-source data if stock changes.
- Journal pages are static HTML with Article and BreadcrumbList JSON-LD in source. `robots.txt` allows public pages and disallows `/admin/`, `/checkout/` and `/api/`. Admin and checkout carry noindex metadata.
- Sitemap includes the homepage, five stable product routes, Journal index and eight article routes. Private admin/checkout/API routes are excluded.
- No reviews, ratings, GTINs, delivery rates, shipping promises, return terms, address, ingredient list, concentration, longevity or certification claims are created.
- Verified limitations: no Search Console session is connected in this environment; sitemap submission and indexing requests are not performed. Structured availability is build-time seed data, not a live D1 feed.
