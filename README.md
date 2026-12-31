# AZRA Perfume

The approved AZRA fragrance storefront is a static website with separate Stitch desktop and mobile experiences. Product data and prices live in one JSON catalogue. Orders open WhatsApp with the selected fragrance, size, quantity, and calculated total; the customer reviews and sends the message, and AZRA confirms availability and delivery details in the chat.

## Run locally

Serve this folder with any static file server. For example:

```sh
python3 -m http.server 8000
```

Then open <http://127.0.0.1:8000>. The catalogue is loaded from `data/catalog.json`, so the website should be served over HTTP rather than opened directly as a `file://` page.

## Project layout

- `index.html` — desktop/mobile experience selector.
- `stitch/desktop/` — approved desktop design, its interactions, and local screen images.
- `stitch/mobile/` — approved mobile design, its interactions, and local screen images.
- `assets/stitch/gallery/` — recovered original individual product photographs used by the quick-view galleries and set builder.
- `data/catalog.json` — authoritative product variants, prices, combinations, and WhatsApp number.

No Node.js server, database, or custom API is required. Static hosting can serve the site.
