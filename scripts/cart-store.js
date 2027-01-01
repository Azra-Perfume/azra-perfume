const storageKey = "azra-cart-v1";

function readCart(storage) {
  try {
    const items = JSON.parse(storage.getItem(storageKey) ?? "[]");
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export function createCartStore(storage = globalThis.localStorage, notify = () => {}) {
  function getItems() { return readCart(storage); }
  function save(items) {
    storage.setItem(storageKey, JSON.stringify(items));
    notify(getItems());
    return getItems();
  }
  function addProduct(productId, sizeMl, quantity = 1) {
    const items = getItems();
    const existing = items.find((item) => item.type === "product" && item.productId === productId && item.sizeMl === sizeMl);
    if (existing) existing.quantity = Math.min(20, existing.quantity + quantity);
    else items.push({ type: "product", productId, sizeMl: Number(sizeMl), quantity });
    return save(items);
  }
  function addCombo(comboId, selectedItems, quantity = 1) {
    const items = getItems();
    items.push({ type: "combo", comboId, items: selectedItems.map(({ productId, sizeMl }) => ({ productId, sizeMl: Number(sizeMl) })), quantity });
    return save(items);
  }
  function updateQuantity(index, quantity) {
    const items = getItems();
    if (!items[index]) return items;
    if (quantity < 1) items.splice(index, 1);
    else items[index].quantity = Math.min(20, Number(quantity));
    return save(items);
  }
  function updateComboSize(index, itemIndex, sizeMl) {
    const items = getItems();
    const selected = items[index]?.items?.[itemIndex];
    if (!selected || ![6, 10].includes(Number(sizeMl))) return items;
    selected.sizeMl = Number(sizeMl);
    return save(items);
  }
  function remove(index) {
    const items = getItems();
    items.splice(index, 1);
    return save(items);
  }
  function clear() { return save([]); }
  return { getItems, addProduct, addCombo, updateQuantity, updateComboSize, remove, clear };
}

const memoryStorage = { getItem: () => null, setItem: () => {} };
const browserStorage = globalThis.document ? globalThis.localStorage : memoryStorage;

export const cart = createCartStore(browserStorage, (items) => {
  globalThis.document?.querySelectorAll("[data-cart-count]").forEach((node) => {
    node.textContent = String(items.reduce((sum, item) => sum + Number(item.quantity || 0), 0));
  });
  globalThis.dispatchEvent?.(new CustomEvent("azra-cart-updated", { detail: items }));
});

globalThis.document?.querySelectorAll("[data-cart-count]").forEach((node) => {
  node.textContent = String(cart.getItems().reduce((sum, item) => sum + Number(item.quantity || 0), 0));
});
