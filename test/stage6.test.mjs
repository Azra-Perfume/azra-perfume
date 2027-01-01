import assert from "node:assert/strict";
import test from "node:test";
import { runBackup } from "../workers/backup/src/backup-logic.js";

class MemoryBucket {
  constructor() { this.objects = new Map(); }
  async put(key, value, options = {}) {
    const data = value instanceof Uint8Array ? value : new Uint8Array(await new Response(value).arrayBuffer());
    this.objects.set(key, { data, options, uploaded: new Date() });
  }
  async get(key) {
    const item = this.objects.get(key);
    return item ? { body: new Response(item.data).body, httpMetadata: item.options.httpMetadata, customMetadata: item.options.customMetadata } : null;
  }
  async list({ prefix }) {
    return { objects: [...this.objects.entries()].filter(([key]) => key.startsWith(prefix)).map(([key, value]) => ({ key, uploaded: value.uploaded })), truncated: false };
  }
  async delete(keys) { for (const key of Array.isArray(keys) ? keys : [keys]) this.objects.delete(key); }
}

test("nightly backup polls D1, stores SQL, copies photos by key, and prunes only expired exports", async () => {
  const productPhotos = new MemoryBucket();
  const backupBucket = new MemoryBucket();
  await productPhotos.put("products/oriental-oud/photo.webp", new Uint8Array([1, 2, 3]), { httpMetadata: { contentType: "image/webp" } });
  await backupBucket.put("products/old/photo.webp", new Uint8Array([4]));
  await backupBucket.put("database/old.sql", new Uint8Array([5]));
  backupBucket.objects.get("database/old.sql").uploaded = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000);
  const calls = [];
  const oldFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    if (String(url).includes("/d1/database/db-id/export")) {
      const payload = JSON.parse(options.body); calls.push(payload);
      return Response.json({ success: true, result: calls.length === 1 ? { at_bookmark: 123 } : calls.length === 2 ? {} : { signed_url: "https://signed.test/export.sql" } });
    }
    assert.equal(String(url), "https://signed.test/export.sql");
    return new Response("CREATE TABLE sample (id INTEGER);\nINSERT INTO sample VALUES (1);", { status: 200 });
  };
  try {
    let slept = 0;
    const step = { do: (_name, callback) => callback(), sleep: async () => { slept += 1; } };
    const result = await runBackup({ ACCOUNT_ID: "account-id", DATABASE_ID: "db-id", D1_REST_API_TOKEN: "token-value",
      PRODUCT_PHOTOS: productPhotos, BACKUP_BUCKET: backupBucket }, step);
    assert.equal(result.exportKey, "database/azra-123.sql");
    assert.equal(result.photosCopied, 1);
    assert.equal(result.expiredExportsRemoved, 1);
    assert.equal(slept, 1);
    assert.deepEqual(calls, [{ output_format: "polling" }, { current_bookmark: 123 }, { current_bookmark: 123 }]);
    assert.ok(backupBucket.objects.has("products/oriental-oud/photo.webp"));
    assert.ok(backupBucket.objects.has("products/old/photo.webp"));
    assert.equal(backupBucket.objects.has("database/old.sql"), false);
    assert.match(await new Response(backupBucket.objects.get(result.exportKey).data).text(), /CREATE TABLE sample/);
  } finally { globalThis.fetch = oldFetch; }
});

test("backup fails closed when private R2 or export credentials are missing", async () => {
  await assert.rejects(() => runBackup({}, { do: async (_name, callback) => callback() }), /configuration is incomplete/);
});
