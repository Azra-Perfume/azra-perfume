# AZRA backup and restore

## Nightly job

`workers/backup/` is a separate Worker and Workflow. Its `0 20 * * *` schedule is 02:00 Bangladesh time. It first copies every R2 object under `products/` to the private backup bucket with the same key. It then starts a D1 export through the REST API, polls every 30 seconds for up to 30 minutes, streams the SQL dump into `database/`, and removes only SQL exports older than 30 days. Photo keys are never removed by this cleanup. The dump is stored with private/no-store metadata; R2 server-side encryption is used.

The Workflow is designed for the Workers Free plan: low-compute steps, one daily run, and short R2/D1 work. Workers Free currently provides 10 ms CPU per step, 3,000 Workflow steps per day, and shared request limits. R2's Standard free allowance currently includes 10 GB-month and operation quotas; usage beyond free allowances can incur charges. Do not activate R2 until the owner has reviewed account setup and billing/card requirements.

## First setup (requires Cloudflare account access)

1. Create separate preview and production D1 databases and update the placeholder IDs/names in the root `wrangler.jsonc`.
2. Create private Standard R2 product and backup buckets. Do not enable public bucket access. Put the names in Pages and `workers/backup/wrangler.jsonc`.
3. Configure Pages Functions bindings for each environment. Set `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD`; create Access applications/policies for `/admin/*` and `/api/admin/*` on both `azraperfume.com` and Pages previews.
4. Add these as Cloudflare secrets: `TURNSTILE_SECRET`, `RATE_LIMIT_SECRET` (at least 32 random characters), and `D1_REST_API_TOKEN`. Scope the D1 token to the production database with the least D1 permission Cloudflare allows for export (the documented export permission is D1 Edit). Keep the Turnstile site key public, as `VITE_TURNSTILE_SITE_KEY` in the Pages build environment.
5. Deploy the Pages project and the separate Worker only after the owner says “go live”. Apply production migrations before checkout traffic. Deploy the backup Worker with `workers/backup/wrangler.jsonc`, then check a manual Workflow run and its private R2 objects.
6. The original approved images are still served from local Stitch files until R2 contains their keys. After the private product bucket is ready, upload the initial catalogue images once:

   ```sh
   node scripts/upload-catalog-photos.mjs <private-product-bucket-name>
   ```

   This needs Wrangler login and uploads the exact `r2Key` values from `data/catalog.json`. After upload, the catalogue API serves them through the cached read-only `/images/*` Function. Newly uploaded admin photos already use that route.

## Monthly copy outside Cloudflare

Create an R2 API token with read access to the private backup bucket. Keep the access key and secret in your local AWS CLI environment, not in this repository. Then copy one recent SQL object and all preserved product-photo keys:

```sh
aws s3 cp s3://<private-backup-bucket>/database/azra-<bookmark>.sql ./azra-monthly.sql --endpoint-url https://<account-id>.r2.cloudflarestorage.com --region auto
aws s3 sync s3://<private-backup-bucket>/products/ ./azra-product-photos/ --endpoint-url https://<account-id>.r2.cloudflarestorage.com --region auto
```

Keep `azra-monthly.sql` and `azra-product-photos/` outside Cloudflare. R2 keys are preserved under the `products/` folder.

## Restore

Restore into a new, empty D1 database. Do not import over a live database. After creating the empty database in Cloudflare and configuring its ID:

```sh
npx wrangler d1 execute <empty-restore-database-name> --remote --file=./azra-monthly.sql
npx wrangler d1 execute <empty-restore-database-name> --remote --command="SELECT COUNT(*) AS products FROM products; SELECT COUNT(*) AS orders FROM orders;"
aws s3 sync ./azra-product-photos/ s3://<private-product-bucket>/products/ --endpoint-url https://<account-id>.r2.cloudflarestorage.com --region auto
```

The local restore test completed: Wrangler exported local D1 to `/tmp/azra-stage6-export.sql`, restored that SQL into a different empty local D1 database, and confirmed 5 products, 10 variants, and 0 orders. No Cloudflare account was connected, so a remote R2 backup and remote restore have not been run.
