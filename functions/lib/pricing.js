export const sizePrices = Object.freeze({ 6: 449, 10: 549 });

const discounts = Object.freeze({ 2: 0.03, 3: 0.04, 5: 0.05 });

export function comboDiscount(count) {
  return discounts[count] ?? null;
}

export function calculateComboPrice(unitPrices) {
  if (!Array.isArray(unitPrices) || !comboDiscount(unitPrices.length)
    || unitPrices.some((price) => !Number.isInteger(price) || price < 0)) return null;
  const sum = unitPrices.reduce((total, price) => total + price, 0);
  return Math.round(sum * (1 - comboDiscount(unitPrices.length)) / 10) * 10;
}

export function variantPrice(product, sizeMl) {
  return product?.variants?.find((variant) => Number(variant.sizeMl) === Number(sizeMl))?.priceBdt ?? null;
}

export function selectedComboPrice(items, products) {
  if (!Array.isArray(items) || !Array.isArray(products)) return null;
  const prices = items.map((item) => variantPrice(products.find((product) => product.id === item.productId), item.sizeMl));
  if (prices.some((price) => price === null)) return null;
  return calculateComboPrice(prices);
}

export function comboFromPrice(combo, products) {
  const pickCount = combo?.pickCount ?? combo?.pick_count;
  if (pickCount) {
    const cheapest = products.filter((product) => product.active !== false && product.variants.some((variant) => variant.inStock))
      .map((product) => Math.min(...product.variants.filter((variant) => variant.inStock).map((variant) => variant.priceBdt)))
      .sort((a, b) => a - b).slice(0, pickCount);
    return calculateComboPrice(cheapest);
  }
  const prices = (combo?.productIds ?? []).map((id) => {
    const product = products.find((item) => item.id === id);
    return product?.active === false ? NaN : Math.min(...(product?.variants ?? []).filter((variant) => variant.inStock).map((variant) => variant.priceBdt));
  });
  return calculateComboPrice(prices);
}
