import assert from "node:assert/strict";
import test from "node:test";
import { consumeOrderLimit, verifyTurnstile } from "../functions/lib/rate-limit.js";
import { readLimitedJson } from "../functions/lib/request.js";

class RateD1 {
  constructor() { this.rows = new Map(); }
  prepare(query) {
    const statement = { query, values: [], bind(...values) { statement.values = values; return statement; } };
    statement.run = async () => {
      if (query.includes("INSERT INTO order_rate_limits")) {
        const key = `${statement.values[0]}:${statement.values[1]}`;
        this.rows.set(key, (this.rows.get(key) ?? 0) + 1);
      }
    };
    statement.first = async () => ({ requests: this.rows.get(`${statement.values[0]}:${statement.values[1]}`) ?? 0 });
    return statement;
  }
}

test("order rate limit is per-client opaque key and fails closed without configuration", async () => {
  const db = new RateD1();
  const request = new Request("https://azra.test/api/orders", { headers: { "cf-connecting-ip": "198.51.100.14" } });
  const env = { DB: db, RATE_LIMIT_SECRET: "test-only-secret-with-at-least-32-bytes" };
  for (let count = 0; count < 5; count += 1) assert.equal((await consumeOrderLimit(request, env)).allowed, true);
  assert.equal((await consumeOrderLimit(request, env)).allowed, false);
  assert.equal([...db.rows.keys()][0].startsWith("198.51.100.14"), false);
  assert.equal((await consumeOrderLimit(request, { DB: db })).unavailable, true);
});

test("Turnstile verification requires a successful server response", async () => {
  const oldFetch = globalThis.fetch;
  try {
    globalThis.fetch = async (_url, options) => {
      assert.match(options.body.toString(), /secret=server-secret/);
      return Response.json({ success: true });
    };
    assert.equal(await verifyTurnstile("valid-challenge-token", "server-secret"), true);
    globalThis.fetch = async () => Response.json({ success: false });
    assert.equal(await verifyTurnstile("invalid-challenge-token", "server-secret"), false);
    assert.equal(await verifyTurnstile("token", ""), false);
  } finally { globalThis.fetch = oldFetch; }
});

test("JSON request bodies are capped before parsing", async () => {
  const small = new Request("https://azra.test/api/orders", { method: "POST", body: JSON.stringify({ ok: true }) });
  assert.deepEqual(await readLimitedJson(small, 20), { ok: true });
  const large = new Request("https://azra.test/api/orders", { method: "POST", body: JSON.stringify({ value: "x".repeat(100) }) });
  assert.equal(await readLimitedJson(large, 20), null);
});
