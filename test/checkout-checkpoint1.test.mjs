import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { catalogueView, loadCatalogue, submitOrderRequest } from "../checkout/order-request.js";
import { createCartStore } from "../scripts/cart-store.js";

const checkoutSource = await readFile("checkout/main.jsx", "utf8");

test("actual checkout render shows loading, catalogue failure with retry, and ready WhatsApp CTA", async (context) => {
  const vite = await createServer({ configFile: "vite.config.js", server: { middlewareMode: true }, appType: "custom" });
  context.after(() => vite.close());
  const { Checkout } = await vite.ssrLoadModule("/checkout/main.jsx");
  const loading = renderToStaticMarkup(React.createElement(Checkout));
  assert.match(loading, /Loading the latest fragrance catalogue/);
  assert.doesNotMatch(loading, /Cannot read properties of null/);

  const failed = renderToStaticMarkup(React.createElement(Checkout, { initialCatalogueStatus: "error" }));
  assert.match(failed, /The catalogue could not be loaded/);
  assert.match(failed, /Try again/);

  const ready = renderToStaticMarkup(React.createElement(Checkout, { initialCatalogue: {
    products: [], combos: [], settings: { whatsappNumber: "8801325996717", showWhatsAppButton: true, deliveryAreas: [] },
  }, initialCatalogueStatus: "ready" }));
  assert.match(ready, /Continue on WhatsApp/);
  assert.match(ready, /wa\.me\/8801325996717/);
});

test("checkout has a safe loading view before catalogue resolution and a retryable failure view", async () => {
  assert.equal(catalogueView(null, "loading"), "loading");
  let calls = 0;
  await assert.rejects(() => loadCatalogue(async () => { calls += 1; throw new Error("offline"); }));
  assert.equal(catalogueView(null, "error"), "error");
  const catalogue = await loadCatalogue(async () => { calls += 1; return Response.json({ settings: {}, products: [], combos: [] }); });
  assert.equal(calls, 2);
  assert.equal(catalogueView(catalogue, "ready"), "ready");
  assert.match(checkoutSource, /catalogue && catalogue\.settings\?\.showWhatsAppButton/);
  assert.match(checkoutSource, /setCatalogueAttempt\(\(attempt\) => attempt \+ 1\)/);
});

test("failed order resets Turnstile, clears token, and preserves customer, cart, and idempotency key for retry", async () => {
  const storageValues = new Map();
  const cart = createCartStore({ getItem: (key) => storageValues.get(key) ?? null, setItem: (key, value) => storageValues.set(key, value) });
  cart.addProduct("oriental-oud", 6, 2);
  const customer = { name: "Test Customer", phone: "01712345678", address: "Test Road", area: "Dhaka", note: "" };
  const itemsBefore = cart.getItems();
  const requests = [];
  const resets = [];
  let token = "single-use-token";
  const turnstile = { reset: (widgetId) => resets.push(widgetId) };
  const options = { customer, lines: itemsBefore, idempotencyKey: "790f9291-ef73-41a1-9b01-c942711f5112", widgetId: "widget-1", turnstile,
    clearToken: () => { token = ""; }, fetchOrder: async (url, request) => {
      requests.push({ url, request });
      return requests.length === 1 ? Response.json({ error: "challenge_failed" }, { status: 403 }) : Response.json({ orderNumber: "AZ-TEST", status: "new" }, { status: 201 });
    } };
  await assert.rejects(() => submitOrderRequest({ ...options, turnstileToken: token }), /challenge_failed/);
  assert.equal(token, "");
  assert.deepEqual(resets, ["widget-1"]);
  assert.deepEqual(customer, { name: "Test Customer", phone: "01712345678", address: "Test Road", area: "Dhaka", note: "" });
  assert.deepEqual(cart.getItems(), itemsBefore);

  token = "fresh-token";
  const result = await submitOrderRequest({ ...options, turnstileToken: token });
  assert.equal(result.orderNumber, "AZ-TEST");
  assert.equal(resets.length, 1);
  const firstRequest = JSON.parse(requests[0].request.body);
  const secondRequest = JSON.parse(requests[1].request.body);
  assert.equal(firstRequest.turnstileToken, "single-use-token");
  assert.equal(secondRequest.turnstileToken, "fresh-token");
  assert.equal(requests[0].request.headers["idempotency-key"], requests[1].request.headers["idempotency-key"]);
  assert.deepEqual(cart.getItems(), itemsBefore);
  assert.equal((checkoutSource.match(/cart\.clear\(\)/g) || []).length, 1);
});
