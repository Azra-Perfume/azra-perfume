function requireConfig(env) {
  if (!env.ACCOUNT_ID || !env.DATABASE_ID || !env.D1_REST_API_TOKEN || !env.BACKUP_BUCKET || !env.PRODUCT_PHOTOS) {
    throw new Error("Backup Worker configuration is incomplete.");
  }
}

async function restExport(url, token, payload) {
  const response = await fetch(url, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify(payload) });
  if (!response.ok) throw new Error("D1 export request failed.");
  const result = await response.json();
  if (result.success !== true || !result.result) throw new Error("D1 export response was not successful.");
  return result.result;
}

async function copyProductPhotos(env, step) {
  let cursor;
  let copied = 0;
  do {
    const page = await step.do(`list-product-photo-page-${cursor ?? "start"}`, async () => {
      const listing = await env.PRODUCT_PHOTOS.list({ prefix: "products/", cursor, limit: 1000 });
      return { objects: listing.objects.map((item) => ({ key: item.key })), cursor: listing.cursor, truncated: listing.truncated };
    });
    for (const item of page.objects) {
      if (item.key.endsWith("/")) continue;
      await step.do(`copy-product-photo-${item.key}`, async () => {
        const source = await env.PRODUCT_PHOTOS.get(item.key);
        if (!source) throw new Error("A product photo disappeared during backup.");
        await env.BACKUP_BUCKET.put(item.key, source.body, {
          httpMetadata: source.httpMetadata,
          customMetadata: { ...source.customMetadata, backupCopiedAt: new Date().toISOString() },
        });
        return true;
      });
      copied += 1;
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return copied;
}

async function pruneDatabaseExports(env, step) {
  const cutoff = await step.do("calculate-30-day-retention-cutoff", () => Date.now() - 30 * 24 * 60 * 60 * 1000);
  let cursor;
  let removed = 0;
  do {
    const page = await step.do(`list-expired-backup-page-${cursor ?? "start"}`, async () => {
      const listing = await env.BACKUP_BUCKET.list({ prefix: "database/", cursor, limit: 1000 });
      return { objects: listing.objects.map((item) => ({ key: item.key, uploaded: item.uploaded.toISOString() })), cursor: listing.cursor, truncated: listing.truncated };
    });
    const expired = page.objects.filter((item) => Date.parse(item.uploaded) < cutoff).map((item) => item.key);
    if (expired.length) {
      await step.do(`delete-expired-database-exports-${cursor ?? "start"}`, async () => {
        await env.BACKUP_BUCKET.delete(expired);
        return expired.length;
      });
      removed += expired.length;
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return removed;
}

export async function runBackup(env, step) {
  requireConfig(env);
  const photosCopied = await copyProductPhotos(env, step);
  const exportUrl = `https://api.cloudflare.com/client/v4/accounts/${env.ACCOUNT_ID}/d1/database/${env.DATABASE_ID}/export`;
  const started = await step.do("start-d1-sql-export", () => restExport(exportUrl, env.D1_REST_API_TOKEN, { output_format: "polling" }));
  if (!started.at_bookmark) throw new Error("D1 did not provide an export bookmark.");
  if (!/^[A-Za-z0-9_-]+$/.test(String(started.at_bookmark))) throw new Error("D1 returned an invalid export bookmark.");
  let completed;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    completed = await step.do(`poll-d1-export-${attempt + 1}`, () => restExport(exportUrl, env.D1_REST_API_TOKEN, { current_bookmark: started.at_bookmark }));
    if (completed.signed_url) break;
    await step.sleep(`wait-d1-export-${attempt + 1}`, "30 seconds");
  }
  if (!completed?.signed_url) throw new Error("D1 export did not finish within 30 minutes.");
  const exportKey = `database/azra-${started.at_bookmark}.sql`;
  await step.do("download-and-save-d1-export", async () => {
    const response = await fetch(completed.signed_url);
    if (!response.ok || !response.body) throw new Error("D1 export download failed.");
    await env.BACKUP_BUCKET.put(exportKey, response.body, {
      httpMetadata: { contentType: "application/sql", cacheControl: "private, no-store" },
      customMetadata: { databaseId: env.DATABASE_ID, bookmark: String(started.at_bookmark) },
    });
    return true;
  });
  const expiredExportsRemoved = await pruneDatabaseExports(env, step);
  return { exportKey, photosCopied, expiredExportsRemoved };
}
