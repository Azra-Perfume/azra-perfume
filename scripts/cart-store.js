const storageKey = "azra-cart-v1";

export function isValidCartQuantity(value) { return Number.isInteger(value) && value >= 1 && value <= 20; }
export function isValidCartSize(value) { return [6, 10].includes(Number(value)); }
export function committedQuantity(draft, previous) {
  const value = typeof draft === "string" && /^[1-9]\d?$/.test(draft) ? Number(draft) : NaN;
  return isValidCartQuantity(value) ? value : previous;
}

function validComboItems(items) {
  return Array.isArray(items) && items.length >= 2 && items.length <= 5
    && items.every((item) => item && typeof item.productId === "string" && item.productId.trim() && isValidCartSize(item.sizeMl))
    && new Set(items.map((item) => item.productId)).size === items.length;
}

function readCart(storage) {
  try {
    const items = JSON.parse(storage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(items)) return [];
    return items.filter((item) => item && isValidCartQuantity(item.quantity) && (
      item.type === "product" && typeof item.productId === "string" && item.productId.trim() && isValidCartSize(item.sizeMl)
      || item.type === "combo" && typeof item.comboId === "string" && item.comboId.trim() && validComboItems(item.items)
    ));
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
    if (typeof productId !== "string" || !productId.trim() || !isValidCartSize(sizeMl) || !isValidCartQuantity(quantity)) return getItems();
    sizeMl = Number(sizeMl);
    const items = getItems();
    const existing = items.find((item) => item.type === "product" && item.productId === productId && item.sizeMl === sizeMl);
    if (existing && !isValidCartQuantity(existing.quantity + quantity)) return items;
    if (existing) existing.quantity += quantity;
    else items.push({ type: "product", productId, sizeMl: Number(sizeMl), quantity });
    return save(items);
  }
  function addCombo(comboId, selectedItems, quantity = 1) {
    if (typeof comboId !== "string" || !comboId.trim() || !validComboItems(selectedItems) || !isValidCartQuantity(quantity)) return getItems();
    const items = getItems();
    items.push({ type: "combo", comboId, items: selectedItems.map(({ productId, sizeMl }) => ({ productId, sizeMl: Number(sizeMl) })), quantity });
    return save(items);
  }
  function updateQuantity(index, quantity) {
    const items = getItems();
    if (!items[index] || !isValidCartQuantity(quantity)) return items;
    items[index].quantity = quantity;
    return save(items);
  }
  function updateComboSize(index, itemIndex, sizeMl) {
    const items = getItems();
    const selected = items[index]?.items?.[itemIndex];
    if (!selected || !isValidCartSize(sizeMl)) return items;
    selected.sizeMl = Number(sizeMl);
    return save(items);
  }
  function remove(index) {
    const items = getItems();
    if (!Number.isInteger(index) || index < 0 || index >= items.length) return items;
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
