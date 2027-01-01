import { requireAdmin } from "../../lib/access.js";
import { readLimitedJson } from "../../lib/request.js";
import { normalizeBangladeshWhatsAppNumber } from "../../lib/validation.js";
import { comboFromPrice } from "../../lib/pricing.js";
import { publicProductDescription, publicProductName } from "../../lib/public-products.js";

const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const colours = new Set(["olive", "stone", "rose", "sage", "sand"]);

function validText(value, limit) { return typeof value === "string" && value.trim().length > 0 && value.length <= limit; }
function integer(value, min = 0, max = 100000000) { return Number.isInteger(value) && value >= min && value <= max; }

export function normalizeAdminSettings(raw = {}) {
  const deliveryCharges = raw.delivery_charges && typeof raw.delivery_charges === "object" && !Array.isArray(raw.delivery_charges)
    ? raw.delivery_charges : {};
  return {
    whatsappNumber: normalizeBangladeshWhatsAppNumber(raw.whatsapp_number) ?? "8801325996717",
    showWhatsAppButton: typeof raw.show_whatsapp_button === "boolean" ? raw.show_whatsapp_button : true,
    deliveryCharges,
    deliveryAreas: Object.keys(deliveryCharges).length ? Object.keys(deliveryCharges) : Array.isArray(raw.delivery_areas) ? raw.delivery_areas : [],
  };
}

async function readCatalogue(db) {
  const [products, variants, images, combos, comboProducts, settings] = await Promise.all([
    db.prepare("SELECT * FROM products ORDER BY sort_order,id").all(),
    db.prepare("SELECT * FROM variants ORDER BY product_id,size_ml").all(),
    db.prepare("SELECT * FROM product_images ORDER BY product_id,sort_order,id").all(),
    db.prepare("SELECT * FROM combos ORDER BY sort_order,id").all(),
    db.prepare("SELECT combo_id,product_id FROM combo_products WHERE active=1 ORDER BY combo_id,sort_order").all(),
    db.prepare("SELECT key,value FROM settings").all(),
  ]);
  const variantsById = new Map((variants.results ?? []).map((item) => [item.id, item]));
  const productsById = new Map();
  for (const row of products.results ?? []) productsById.set(row.id, { id: row.id, name: publicProductName(row.id, { en: row.name_en, bn: row.name_bn }),
    description: publicProductDescription(row.id, { en: row.description_en, bn: row.description_bn }), colour: row.colour, active: Boolean(row.active), sortOrder: row.sort_order, variants: [], images: [] });
  for (const row of variants.results ?? []) productsById.get(row.product_id)?.variants.push({ id: row.id, sizeMl: row.size_ml, priceBdt: row.price_bdt, inStock: Boolean(row.in_stock) });
  for (const row of images.results ?? []) productsById.get(row.product_id)?.images.push({ id: row.id, variantId: row.variant_id,
    variantSizeMl: variantsById.get(row.variant_id)?.size_ml ?? null, localPath: row.local_path,
    label: { en: row.label_en, bn: row.label_bn }, order: row.sort_order });
  const idsByCombo = new Map();
  for (const row of comboProducts.results ?? []) {
    const ids = idsByCombo.get(row.combo_id) ?? [];
    ids.push(row.product_id);
    idsByCombo.set(row.combo_id, ids);
  }
  const parsedSettings = Object.fromEntries((settings.results ?? []).map((row) => {
    try { return [row.key, JSON.parse(row.value)]; } catch { return [row.key, null]; }
  }));
  const productList = [...productsById.values()];
  const adminCombos = (combos.results ?? []).map((row) => {
    const productIds = idsByCombo.get(row.id) ?? [];
    return { id: row.id, name: { en: row.name_en, bn: row.name_bn }, priceBdt: comboFromPrice({ pickCount: row.pick_count, productIds }, productList), ...(row.pick_count ? { pickCount: row.pick_count } : { productIds }),
      active: Boolean(row.active), sortOrder: row.sort_order };
  });
  return { products: productList, combos: adminCombos, settings: normalizeAdminSettings(parsedSettings) };
}

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  return Response.json(await readCatalogue(env.DB), { headers });
}

export async function onRequestPost({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  const product = await readLimitedJson(request, 32768);
  if (!product || typeof product !== "object" || Array.isArray(product)) return Response.json({ error: "invalid_request" }, { status: 400, headers });
  const id = typeof product.id === "string" ? product.id : "";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 80 || !validText(product.name?.en, 120) || !validText(product.name?.bn, 120)
    || !validText(product.description?.en, 1000) || !validText(product.description?.bn, 1000) || !colours.has(product.colour)
    || typeof product.active !== "boolean" || !integer(product.sortOrder, 0, 10000) || !Array.isArray(product.variants)
    || product.variants.length < 1 || product.variants.length > 4) return Response.json({ error: "invalid_product" }, { status: 400, headers });
  const seenSizes = new Set();
  for (const variant of product.variants) {
    if (![6, 10].includes(variant.sizeMl) || seenSizes.has(variant.sizeMl) || !integer(variant.priceBdt) || typeof variant.inStock !== "boolean") {
      return Response.json({ error: "invalid_variant" }, { status: 400, headers });
    }
    seenSizes.add(variant.sizeMl);
  }
  const existing = await env.DB.prepare("SELECT id FROM products WHERE id=?").bind(id).first();
  const statements = [env.DB.prepare(`INSERT INTO products (id,name_en,name_bn,description_en,description_bn,colour,active,sort_order) VALUES (?,?,?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET name_en=excluded.name_en,name_bn=excluded.name_bn,description_en=excluded.description_en,description_bn=excluded.description_bn,colour=excluded.colour,active=excluded.active,sort_order=excluded.sort_order`)
    .bind(id, product.name.en.trim(), product.name.bn.trim(), product.description.en.trim(), product.description.bn.trim(), product.colour, Number(product.active), product.sortOrder)];
  for (const variant of product.variants) {
    const variantId = `${id}-${variant.sizeMl}ml`;
    statements.push(env.DB.prepare(`INSERT INTO variants (id,product_id,size_ml,price_bdt,in_stock) VALUES (?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET price_bdt=excluded.price_bdt,in_stock=excluded.in_stock`)
      .bind(variantId, id, variant.sizeMl, variant.priceBdt, Number(variant.inStock)));
  }
  await env.DB.batch(statements);
  return Response.json({ ok: true, created: !existing }, { status: existing ? 200 : 201, headers });
}
