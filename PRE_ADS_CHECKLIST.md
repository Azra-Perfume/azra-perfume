# Before advertising

1. Owner acceptance test: place one genuine phone checkout with real Turnstile, then verify the saved order in admin, every selected product/size/quantity and price, and the order status.
2. Decide and publish delivery rates before advertising. Current public wording is “Delivery charge extra, confirmed by phone.” This release does not change delivery settings.
3. Confirm product/variant availability and the public fragrance descriptions. No specific reference match, AZRA formula notes, ingredients, concentration, allergen statement, shelf life, performance or certification is claimed without source records.
4. Confirm the required Cloudflare environment variables are present in the correct production scope; never paste secret values into the repository.
5. Before release, verify the required production Pages values in the `azra-perfume` project’s Production Variables and Secrets settings: `VITE_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET`, `RATE_LIMIT_SECRET`, `ACCESS_TEAM_DOMAIN`, and `ACCESS_AUD`. Wrangler’s secret listing had no entries and does not display ordinary plaintext variables. Keep secret values out of Git and chat.
