import assert from "node:assert/strict";
import test from "node:test";
import { calculateComboPrice, comboFromPrice, selectedComboPrice, variantPrice } from "../functions/lib/pricing.js";
import { createCartStore } from "../scripts/cart-store.js";

const products = ["oriental-oud", "oud-noor", "rose-milk", "hugo-boss", "dolce-vita"].map((id) => ({
  id, variants: [{ sizeMl: 6, priceBdt: 449, inStock: true }, { sizeMl: 10, priceBdt: 549, inStock: true }],
}));

test("shared variant and combo pricing covers all approved bottle counts and mixed sizes", () => {
  assert.equal(variantPrice(products[0], 6), 449);
  assert.equal(variantPrice(products[0], 10), 549);
  assert.deepEqual([calculateComboPrice([449, 449]), calculateComboPrice([549, 549])], [870, 1070]);
  assert.deepEqual([calculateComboPrice([449, 449, 449]), calculateComboPrice([549, 549, 549])], [1290, 1580]);
  assert.deepEqual([calculateComboPrice([449, 449, 449, 449, 449]), calculateComboPrice([549, 549, 549, 549, 549])], [2130, 2610]);
  assert.equal(selectedComboPrice([{ productId: "oriental-oud", sizeMl: 6 }, { productId: "oud-noor", sizeMl: 10 }], products), 970);
  assert.equal(calculateComboPrice([449]), null);
  assert.equal(calculateComboPrice([449, NaN]), null);
});

test("catalogue combo from price uses eligible source variants rather than stored combo prices", () => {
  const source = products.map((product, index) => index === 4 ? { ...product, variants: product.variants.map((variant) => ({ ...variant, inStock: false })) } : product);
  assert.equal(comboFromPrice({ productIds: ["oriental-oud", "oud-noor"] }, source), 870);
  assert.equal(comboFromPrice({ pickCount: 3 }, source), 1290);
});

test("cart retains validated variants and prices combo lines from selected sizes", () => {
  const storage = { value: null, getItem() { return this.value; }, setItem(_key, value) { this.value = value; } };
  const cart = createCartStore(storage);
  cart.addCombo("pick-2", [{ productId: "oriental-oud", sizeMl: 6 }, { productId: "oud-noor", sizeMl: 10 }]);
  assert.equal(cart.unitPrice(cart.getItems()[0], products), 970);
});
