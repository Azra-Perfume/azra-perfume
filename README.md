# AZRA Perfume

A bilingual (English and Bangla) static perfume shopping website built with HTML, CSS and vanilla JavaScript. Customers can browse five fragrances, open four-image product galleries, choose fixed or custom combo offers, and prepare an order message for WhatsApp. Customers submit an order by pressing Send in WhatsApp; the site has no backend.

## Run locally

Open `index.html` in a browser or serve this folder with any static file server. Product details and prices are maintained in the `products` and `combos` structures in `js/site.js`.

## Product image sources

The 20 original JPEGs are kept locally in `product-images/` and ignored by Git. Published image files are generated as WebP at 420, 640 and 860 pixel widths. To regenerate them, install Pillow locally and run:

```sh
python3 scripts/optimize-images.py
```

## Brand name note

The trial catalogue includes the supplied name Hugo Boss. The business should verify its rights to use third-party brand names before wider marketing. This site does not imply an official brand affiliation.

The canonical URL, sitemap and robots file use `https://azraperfume.com/`; hosting and DNS are configured separately.
