# Stitch implementation and image status

The desktop and mobile Stitch exports remain separate in `stitch/desktop/` and `stitch/mobile/`. Their original section structure, styling, hover transition, gallery controls, language switch, scroll effects, and responsive layout are retained. Catalogue and ordering code now reads `data/catalog.json` and opens a prepared WhatsApp message directly; the site no longer calls a custom API.

The product cards start with each two-bottle composition and retain the original smooth transition to the 10ml studio photo on desktop hover. On touch devices, the original size controls and gallery open the selected product without relying on hover.

The set builder reads the same local product image bindings as quick view. Selecting a fragrance or changing its size updates the builder images immediately; deselecting a fragrance removes it.

Four gallery images are available for each fragrance: pair composition, 10ml Studio, 10ml Original, and 6ml Original. The original 6ml Studio image is missing for all five products in the complete `(3).zip`; the source URLs redirect to Google sign-in. The five unavailable slots are listed in `STITCH_MISSING_ASSETS.md`. No inaccessible Google image URLs are used by the final pages.
