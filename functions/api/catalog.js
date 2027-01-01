import { normalizeBangladeshWhatsAppNumber } from "../lib/validation.js";
import { comboFromPrice } from "../lib/pricing.js";
import { publicProductDescription, publicProductName } from "../lib/public-products.js";

function parseSetting(value, fallback) {
  if (value === undefined) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function onRequestGet({ env }) {
  if (!env.DB) return Response.json({ error: "catalog_unavailable" }, { status: 503 });

  const [productResult, variantResult, imageResult, comboResult, comboProductResult, settingResult] = await Promise.all([
    env.DB.prepare("SELECT id,name_en,name_bn,description_en,description_bn,colour,sort_order FROM products WHERE active=1 ORDER BY sort_order,id LIMIT 100").all(),
    env.DB.prepare("SELECT id,product_id,size_ml,price_bdt,in_stock FROM variants ORDER BY product_id,size_ml").all(),
    env.DB.prepare("SELECT id,product_id,variant_id,local_path,label_en,label_bn,sort_order FROM product_images ORDER BY product_id,sort_order,id").all(),
    env.DB.prepare("SELECT id,name_en,name_bn,price_bdt,pick_count,sort_order FROM combos WHERE active=1 ORDER BY sort_order,id").all(),
    env.DB.prepare("SELECT cp.combo_id,cp.product_id FROM combo_products cp JOIN combos c ON c.id=cp.combo_id WHERE c.active=1 AND cp.active=1 ORDER BY cp.combo_id,cp.sort_order").all(),
    env.DB.prepare("SELECT key,value FROM settings WHERE key IN ('whatsapp_number','show_whatsapp_button','delivery_charge','delivery_charges','delivery_areas')").all(),
  ]);
  const rows = (result) => result.results ?? [];
  const variantsByProduct = new Map();
  for (const row of rows(variantResult)) {
    const list = variantsByProduct.get(row.product_id) ?? [];
    list.push({ id: row.id, sizeMl: row.size_ml, priceBdt: row.price_bdt, inStock: Boolean(row.in_stock) });
    variantsByProduct.set(row.product_id, list);
  }
  const imagesByProduct = new Map();
  const variantSize = new Map(rows(variantResult).map((row) => [row.id, row.size_ml]));
  for (const row of rows(imageResult)) {
    const list = imagesByProduct.get(row.product_id) ?? [];
    list.push({ id: row.id, variantId: row.variant_id, variantSizeMl: variantSize.get(row.variant_id) ?? null,
      src: row.local_path, localPath: row.local_path, label: { en: row.label_en, bn: row.label_bn } });
    imagesByProduct.set(row.product_id, list);
  }
  const settings = Object.fromEntries(rows(settingResult).map((row) => [row.key, parseSetting(row.value, null)]));
  const comboProducts = new Map();
  for (const row of rows(comboProductResult)) {
    const ids = comboProducts.get(row.combo_id) ?? [];
    ids.push(row.product_id);
    comboProducts.set(row.combo_id, ids);
  }
  const eligibleProductIds = new Set(rows(productResult).filter((product) => (variantsByProduct.get(product.id) ?? []).some((variant) => variant.inStock)).map((product) => product.id));
  const availableCombos = rows(comboResult).filter((combo) => {
    if (combo.pick_count) return eligibleProductIds.size >= combo.pick_count;
    const required = comboProducts.get(combo.id) ?? [];
    return required.length > 0 && required.every((id) => eligibleProductIds.has(id));
  });
  const products = rows(productResult).map((row) => ({ id: row.id, name: publicProductName(row.id, { en: row.name_en, bn: row.name_bn }),
    description: publicProductDescription(row.id, { en: row.description_en, bn: row.description_bn }), colour: row.colour,
    variants: variantsByProduct.get(row.id) ?? [], images: imagesByProduct.get(row.id) ?? [] }));
  const combos = availableCombos.map((row) => {
    const productIds = comboProducts.get(row.id) ?? [];
    const combo = { pickCount: row.pick_count, productIds };
    return { id: row.id, name: { en: row.name_en, bn: row.name_bn },
      priceBdt: comboFromPrice(combo, products), ...(row.pick_count ? { pickCount: row.pick_count } : { productIds }) };
  });
  return Response.json({
    currency: "BDT",
    products,
    combos,
    settings: { whatsappNumber: normalizeBangladeshWhatsAppNumber(settings.whatsapp_number) ?? "8801325996717", showWhatsAppButton: settings.show_whatsapp_button ?? true,
      deliveryCharge: settings.delivery_charge, deliveryCharges: settings.delivery_charges ?? {},
      deliveryAreas: Object.keys(settings.delivery_charges ?? {}).length ? Object.keys(settings.delivery_charges) : settings.delivery_areas ?? [] },
  }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=30, must-revalidate", "X-Content-Type-Options": "nosniff" } });
}
