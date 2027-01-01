import assert from "node:assert/strict";
import test from "node:test";
import { onRequestPost } from "../functions/api/orders.js";
import { committedQuantity, createCartStore } from "../scripts/cart-store.js";

class MemoryD1 {
  constructor(deliveryCharges = { Dhaka: 60 }) { this.orders = new Map(); this.items = []; this.history = []; this.rateLimits = new Map(); this.deliveryCharges = deliveryCharges; }
  prepare(query) {
    const statement = { query, values: [], bind(...values) { statement.values = values; return statement; } };
    statement.first = async () => {
      const values = statement.values;
      if (query.includes("FROM orders")) return this.orders.get(values[0]) ?? null;
      if (query.includes("FROM order_rate_limits")) return { requests: this.rateLimits.get(`${values[0]}:${values[1]}`) ?? 0 };
      if (query.includes("FROM settings")) return { value: JSON.stringify(this.deliveryCharges) };
      if (query.includes("FROM combos")) return values[0] === "oud-duo" ? { id: "oud-duo", name_en: "Oud Duo", price_bdt: 749, pick_count: null } : null;
      if (query.includes("FROM products")) {
        const [productId, sizeMl] = values;
        const valid = ["oriental-oud", "oud-noor", "sold-out", "inactive-product"].includes(productId) && [6, 10].includes(sizeMl);
        if (!valid) return null;
        return { name_en: productId, active: productId === "inactive-product" ? 0 : 1, price_bdt: sizeMl === 6 ? 449 : 549, in_stock: productId === "sold-out" ? 0 : 1 };
      }
      return null;
    };
    statement.all = async () => ({ results: [{ product_id: "oriental-oud" }, { product_id: "oud-noor" }] });
    statement.run = async () => {
      if (query.includes("INSERT INTO order_rate_limits")) {
        const key = `${statement.values[0]}:${statement.values[1]}`;
        this.rateLimits.set(key, (this.rateLimits.get(key) ?? 0) + 1);
      }
      return {};
    };
    return statement;
  }
  async batch(statements) {
    const orderInsert = statements.find((statement) => statement.query.includes("INSERT INTO orders"));
    const [id, order_number, created_at, customer_name, phone, address, area, note, subtotal_bdt, delivery_bdt, total_bdt, key] = orderInsert.values;
    if (this.orders.has(key)) throw new Error("unique idempotency key");
    this.orders.set(key, { order_number, subtotal_bdt, delivery_bdt, total_bdt, status: "new" });
    for (const statement of statements.filter((item) => item.query.includes("INSERT INTO order_items"))) this.items.push(statement.values);
    this.history.push({ orderId: id, status: "new", createdAt: created_at });
    return [];
  }
}

function makeRequest(key, body) {
  return new Request("https://azra.test/api/orders", { method: "POST", headers: { "content-type": "application/json", "idempotency-key": key, "cf-connecting-ip": "198.51.100.8" }, body: JSON.stringify({ ...body, turnstileToken: body.turnstileToken || "test-token" }) });
}

const previousFetch = globalThis.fetch;
globalThis.fetch = async () => Response.json({ success: true });
const testEnv = (DB) => ({ DB, RATE_LIMIT_SECRET: "stage-three-test-rate-secret-32-bytes", TURNSTILE_SECRET: "stage-three-test-turnstile-secret" });
test.after(() => { globalThis.fetch = previousFetch; });

test("order API recalculates prices and saves order, items, and initial status", async () => {
  const db = new MemoryD1();
  const key = "b8e6f9bb-6ce1-4e03-9d7a-1e18e78c8811";
  const response = await onRequestPost({ request: makeRequest(key, {
    customer: { name: "Customer", phone: "01712345678", address: "Road 1, Dhaka", area: "Dhaka", note: "Call first" },
    lines: [{ type: "product", productId: "oriental-oud", sizeMl: 6, quantity: 2, unitPrice: 1, priceBdt: 1 }],
  }), env: testEnv(db) });
  const result = await response.json();
  assert.equal(response.status, 201);
  assert.equal(result.subtotal, 898);
  assert.equal(result.delivery, 60);
  assert.equal(result.total, 958);
  assert.equal(db.orders.size, 1);
  assert.equal(db.items.length, 1);
  assert.equal(db.history.length, 1);
});

test("fixed combo uses mixed selected variant prices, ignores client prices and records selected sizes", async () => {
  const db = new MemoryD1();
  const response = await onRequestPost({ request: makeRequest(crypto.randomUUID(), {
    customer: { name: "Customer", phone: "01712345678", address: "Address", area: "Dhaka" },
    lines: [{ type: "combo", comboId: "oud-duo", quantity: 1, priceBdt: 1, items: [
      { productId: "oriental-oud", sizeMl: 6, priceBdt: 1 }, { productId: "oud-noor", sizeMl: 10, priceBdt: 1 },
    ] }],
  }), env: testEnv(db) });
  const result = await response.json();
  assert.equal(response.status, 201);
  assert.equal(result.subtotal, 970);
  assert.equal(db.items[0][6], 970);
  assert.equal(db.items[0][7], JSON.stringify([{ productId: "oriental-oud", sizeMl: 6 }, { productId: "oud-noor", sizeMl: 10 }]));
});

test("idempotent retry returns the original order without inserting another", async () => {
  const db = new MemoryD1();
  const key = "790f9291-ef73-41a1-9b01-c942711f5109";
  const original = { customer: { name: "Customer", phone: "01712345678", address: "Address", area: "Dhaka" },
    lines: [{ type: "product", productId: "oriental-oud", sizeMl: 10, quantity: 1 }] };
  const first = await onRequestPost({ request: makeRequest(key, original), env: testEnv(db) });
  const firstBody = await first.json();
  const changedRetry = await onRequestPost({ request: makeRequest(key, { ...original, lines: [{ ...original.lines[0], quantity: 10 }] }), env: testEnv(db) });
  const retryBody = await changedRetry.json();
  assert.equal(retryBody.duplicate, true);
  assert.equal(retryBody.orderNumber, firstBody.orderNumber);
  assert.equal(retryBody.total, firstBody.total);
  assert.equal(db.orders.size, 1);
  assert.equal(db.items.length, 1);
  assert.equal([...db.rateLimits.values()].reduce((sum, value) => sum + value, 0), 1);
});

test("invalid mobile numbers and unavailable products are rejected", async () => {
  const db = new MemoryD1();
  const validBody = { customer: { name: "Customer", phone: "01712345678", address: "Address", area: "Dhaka" },
    lines: [{ type: "product", productId: "oriental-oud", sizeMl: 6, quantity: 1 }] };
  const invalidPhone = await onRequestPost({ request: makeRequest("790f9291-ef73-41a1-9b01-c942711f5110", { ...validBody, customer: { ...validBody.customer, phone: "02123456789" } }), env: testEnv(db) });
  assert.equal(invalidPhone.status, 400);
  const unavailable = await onRequestPost({ request: makeRequest("790f9291-ef73-41a1-9b01-c942711f5111", { ...validBody, lines: [{ ...validBody.lines[0], productId: "inactive-product" }] }), env: testEnv(db) });
  assert.equal(unavailable.status, 400);
  const outOfStock = await onRequestPost({ request: makeRequest(crypto.randomUUID(), { ...validBody, lines: [{ ...validBody.lines[0], productId: "sold-out" }] }), env: testEnv(db) });
  assert.equal(outOfStock.status, 400);
  for (const quantity of [0, 2.5, 21, "2", null]) {
    const invalidQuantity = await onRequestPost({ request: makeRequest(crypto.randomUUID(), { ...validBody, lines: [{ ...validBody.lines[0], quantity }] }), env: testEnv(db) });
    assert.equal(invalidQuantity.status, 400);
  }
  assert.equal(db.orders.size, 0);
});

test("optional order note accepts omitted, empty, and normal strings but rejects invalid type and length", async () => {
  const base = { customer: { name: "Customer", phone: "01712345678", address: "Address", area: "Dhaka" },
    lines: [{ type: "product", productId: "oriental-oud", sizeMl: 6, quantity: 1 }] };
  const cases = [
    [{}, 201],
    [{ note: "" }, 201],
    [{ note: "Please call first." }, 201],
    [{ note: { text: "not a string" } }, 400],
    [{ note: "x".repeat(501) }, 400],
  ];
  for (const [notePatch, expectedStatus] of cases) {
    const db = new MemoryD1();
    const customer = { ...base.customer, ...notePatch };
    const response = await onRequestPost({ request: makeRequest(crypto.randomUUID(), { ...base, customer }), env: testEnv(db) });
    assert.equal(response.status, expectedStatus);
    if (expectedStatus === 201) assert.equal(db.orders.size, 1);
    else assert.equal(db.orders.size, 0);
  }
});

test("delivery areas accept Bangladesh names and reject empty, overlong, injected, or control input", async () => {
  const areas = ["Mirpur-10", "Sector 7", "Uttara, Dhaka", "ধানমন্ডি", "Ward 5/2"];
  const base = { customer: { name: "Customer", phone: "01712345678", address: "Address", area: "" },
    lines: [{ type: "product", productId: "oriental-oud", sizeMl: 6, quantity: 1 }] };
  for (const area of areas) {
    const db = new MemoryD1({});
    const response = await onRequestPost({ request: makeRequest(crypto.randomUUID(), { ...base, customer: { ...base.customer, area } }), env: testEnv(db) });
    assert.equal(response.status, 201, area);
  }
  for (const area of ["", "x".repeat(81), "<script>alert(1)</script>", "Dhaka\u0001"] ) {
    const db = new MemoryD1({});
    const response = await onRequestPost({ request: makeRequest(crypto.randomUUID(), { ...base, customer: { ...base.customer, area } }), env: testEnv(db) });
    assert.equal(response.status, 400, JSON.stringify(area));
    assert.equal([...db.rateLimits.values()].reduce((sum, value) => sum + value, 0), 0);
  }
  const configured = new MemoryD1({ Dhaka: 60 });
  const typo = await onRequestPost({ request: makeRequest(crypto.randomUUID(), { ...base, customer: { ...base.customer, area: "Dhakaa" } }), env: testEnv(configured) });
  assert.equal(typo.status, 400);
  assert.equal([...configured.rateLimits.values()].reduce((sum, value) => sum + value, 0), 0);
});

test("validation and failed Turnstile do not consume order allowance; valid retries remain limited", async () => {
  const db = new MemoryD1();
  const env = testEnv(db);
  const validBody = { customer: { name: "Customer", phone: "01712345678", address: "Address", area: "Dhaka" },
    lines: [{ type: "product", productId: "oriental-oud", sizeMl: 6, quantity: 1 }] };
  const invalid = await onRequestPost({ request: makeRequest(crypto.randomUUID(), { ...validBody, customer: { ...validBody.customer, phone: "02123456789" } }), env });
  assert.equal(invalid.status, 400);
  const missing = await onRequestPost({ request: makeRequest(crypto.randomUUID(), { ...validBody, customer: { ...validBody.customer, name: "" } }), env });
  assert.equal(missing.status, 400);
  const unavailable = await onRequestPost({ request: makeRequest(crypto.randomUUID(), { ...validBody, lines: [{ ...validBody.lines[0], productId: "missing" }] }), env });
  assert.equal(unavailable.status, 400);
  assert.equal([...db.rateLimits.values()].reduce((sum, value) => sum + value, 0), 0);
  const oldFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () => Response.json({ success: false });
    const failedChallenge = await onRequestPost({ request: makeRequest(crypto.randomUUID(), validBody), env });
    assert.equal(failedChallenge.status, 403);
  } finally { globalThis.fetch = oldFetch; }
  assert.equal([...db.rateLimits.values()].reduce((sum, value) => sum + value, 0), 0);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const accepted = await onRequestPost({ request: makeRequest(crypto.randomUUID(), validBody), env });
    assert.equal(accepted.status, 201);
  }
  const blocked = await onRequestPost({ request: makeRequest(crypto.randomUUID(), validBody), env });
  assert.equal(blocked.status, 429);
  assert.equal([...db.rateLimits.values()].reduce((sum, value) => sum + value, 0), 6);
});

test("device cart stores single products and combos, updates sizes, and removes lines", () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const store = createCartStore(storage);
  store.addProduct("oriental-oud", 6);
  store.addProduct("oriental-oud", "6");
  store.addProduct("oriental-oud", 6);
  store.addCombo("oud-duo", [{ productId: "oriental-oud", sizeMl: 10 }, { productId: "oud-noor", sizeMl: 6 }]);
  store.addCombo("bad-duplicate", [{ productId: "oud-noor", sizeMl: 6 }, { productId: "oud-noor", sizeMl: 10 }]);
  store.addCombo("bad-size", [{ productId: "oud-noor", sizeMl: 6 }, { productId: "oriental-oud", sizeMl: 12 }]);
  assert.equal(store.getItems().length, 2);
  store.updateComboSize(1, 1, 10);
  assert.equal(store.getItems()[0].quantity, 3);
  assert.equal(store.getItems()[1].items[1].sizeMl, 10);
  store.updateQuantity(0, 0);
  assert.equal(store.getItems()[0].quantity, 3);
  store.updateQuantity(0, 2.5);
  store.updateQuantity(0, Number.NaN);
  store.updateQuantity(0, 21);
  store.updateQuantity(0, "2");
  assert.equal(store.getItems()[0].quantity, 3);
  assert.equal(committedQuantity("", 2), 2);
  assert.equal(committedQuantity("NaN", 2), 2);
  assert.equal(committedQuantity("2.5", 2), 2);
  assert.equal(committedQuantity("21", 2), 2);
  assert.equal(committedQuantity("20", 2), 20);
  assert.equal(committedQuantity("1", 2), 1);
  store.remove(0);
  assert.equal(store.getItems().length, 1);
  store.clear();
  assert.deepEqual(store.getItems(), []);
});
