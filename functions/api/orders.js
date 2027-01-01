import { consumeOrderLimit, verifyTurnstile } from "../lib/rate-limit.js";
import { readLimitedJson } from "../lib/request.js";
import { normalizeDeliveryArea } from "../lib/validation.js";
import { calculateComboPrice } from "../lib/pricing.js";

const phonePattern = /^01[3-9]\d{8}$/;

function text(value, maximum, required = true) {
  if (value === undefined && !required) return "";
  if (typeof value !== "string") return null;
  const clean = value.trim();
  if ((required && !clean) || clean.length > maximum) return null;
  return clean;
}

function orderId() { return crypto.randomUUID(); }
function orderNumber() {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `AZ-${new Date().toISOString().slice(2, 10).replaceAll("-", "")}-${[...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

async function existingOrder(db, key) {
  return db.prepare("SELECT order_number,subtotal_bdt,delivery_bdt,total_bdt,status FROM orders WHERE idempotency_key=?")
    .bind(key).first();
}

function publicOrder(row) {
  return { orderNumber: row.order_number, subtotal: row.subtotal_bdt, delivery: row.delivery_bdt,
    total: row.total_bdt, status: row.status, duplicate: true };
}

async function priceLines(db, lines) {
  if (!Array.isArray(lines) || lines.length < 1 || lines.length > 30) return null;
  const priced = [];
  let subtotal = 0;
  for (const line of lines) {
    if (!line || typeof line !== "object" || Array.isArray(line)) return null;
    const quantity = line.quantity;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) return null;
    if (line.type === "product") {
      const productId = text(line.productId, 80);
      const sizeMl = Number(line.sizeMl);
      if (!productId || ![6, 10].includes(sizeMl)) return null;
      const row = await db.prepare("SELECT p.name_en,p.active,v.price_bdt,v.in_stock FROM products p JOIN variants v ON v.product_id=p.id WHERE p.id=? AND v.size_ml=?")
        .bind(productId, sizeMl).first();
      if (!row || !row.active || !row.in_stock) return null;
      priced.push({ type: "product", name: row.name_en, sizeMl, quantity, unitPrice: row.price_bdt, selection: null });
      subtotal += row.price_bdt * quantity;
    } else if (line.type === "combo") {
      const comboId = text(line.comboId, 80);
      if (!comboId) return null;
      const combo = await db.prepare("SELECT id,name_en,pick_count FROM combos WHERE id=? AND active=1").bind(comboId).first();
      if (!combo) return null;
      const selected = Array.isArray(line.items) ? line.items : [];
      if (selected.some((item) => !item || typeof item !== "object" || Array.isArray(item))) return null;
      const ids = selected.map((item) => text(item.productId, 80));
      const sizes = selected.map((item) => Number(item.sizeMl));
      if (ids.some((id) => !id) || new Set(ids).size !== ids.length || sizes.some((size) => ![6, 10].includes(size))) return null;
      if (combo.pick_count && (![2, 3, 5].includes(combo.pick_count) || ids.length !== combo.pick_count)) return null;
      if (!combo.pick_count) {
        const fixed = await db.prepare("SELECT product_id FROM combo_products WHERE combo_id=? ORDER BY sort_order,product_id").bind(combo.id).all();
        const required = (fixed.results ?? []).map((item) => item.product_id).sort();
        if (![2, 3, 5].includes(required.length)) return null;
        if (ids.length !== required.length || [...ids].sort().some((id, index) => id !== required[index])) return null;
      }
      const unitPrices = [];
      for (const [index, productId] of ids.entries()) {
        const variant = await db.prepare("SELECT p.name_en,p.active,v.price_bdt,v.in_stock FROM products p JOIN variants v ON v.product_id=p.id WHERE p.id=? AND v.size_ml=?")
          .bind(productId, sizes[index]).first();
        if (!variant || !variant.active || !variant.in_stock) return null;
        unitPrices.push(variant.price_bdt);
      }
      const unitPrice = calculateComboPrice(unitPrices);
      if (unitPrice === null) return null;
      priced.push({ type: "combo", name: combo.name_en, sizeMl: null, quantity, unitPrice,
        selection: selected.map((item, index) => ({ productId: ids[index], sizeMl: sizes[index] })) });
      subtotal += unitPrice * quantity;
    } else return null;
  }
  return { priced, subtotal };
}

export async function onRequestPost({ request, env }) {
  const idempotencyKey = request.headers.get("idempotency-key") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(idempotencyKey)) return Response.json({ error: "invalid_request" }, { status: 400 });
  const previous = await existingOrder(env.DB, idempotencyKey);
  if (previous) return Response.json(publicOrder(previous));

  const body = await readLimitedJson(request, 32768);
  if (!body || typeof body !== "object" || Array.isArray(body)) return Response.json({ error: "invalid_request" }, { status: 400 });
  if (!env.TURNSTILE_SECRET) return Response.json({ error: "checkout_protection_unavailable" }, { status: 503 });
  if (!await verifyTurnstile(body.turnstileToken, env.TURNSTILE_SECRET)) return Response.json({ error: "challenge_failed" }, { status: 403 });
  const customerName = text(body.customer?.name, 120);
  const phone = text(body.customer?.phone, 11);
  const address = text(body.customer?.address, 500);
  const area = normalizeDeliveryArea(text(body.customer?.area, 80));
  const note = text(body.customer?.note, 500, false);
  if (!customerName || !phone || !phonePattern.test(phone) || !address || !area || note === null) {
    return Response.json({ error: "invalid_customer_details" }, { status: 400 });
  }
  if (!area) return Response.json({ error: "invalid_area" }, { status: 400 });

  const result = await priceLines(env.DB, body.lines);
  if (!result) return Response.json({ error: "items_unavailable" }, { status: 400 });
  const setting = await env.DB.prepare("SELECT value FROM settings WHERE key='delivery_charges'").first();
  let deliveryCharges = {};
  try { deliveryCharges = JSON.parse(setting?.value ?? "{}"); } catch { deliveryCharges = {}; }
  if (deliveryCharges && typeof deliveryCharges === "object" && Object.keys(deliveryCharges).length && !Object.hasOwn(deliveryCharges, area)) {
    return Response.json({ error: "invalid_area" }, { status: 400 });
  }
  let delivery = deliveryCharges && typeof deliveryCharges === "object" ? deliveryCharges[area] : null;
  if (!Number.isInteger(delivery) || delivery < 0) delivery = null;
  const rate = await consumeOrderLimit(request, env);
  if (rate.unavailable) return Response.json({ error: "order_protection_unavailable" }, { status: 503 });
  if (!rate.allowed) return Response.json({ error: "rate_limited" }, { status: 429, headers: { "Retry-After": String(rate.retryAfter), "Cache-Control": "no-store" } });
  const order = { id: orderId(), number: orderNumber(), createdAt: new Date().toISOString(), customerName, phone,
    address, area, note, subtotal: result.subtotal, delivery, total: delivery === null ? null : result.subtotal + delivery };
  const statements = [
    env.DB.prepare("INSERT INTO orders (id,order_number,created_at,customer_name,phone,address,area,note,subtotal_bdt,delivery_bdt,total_bdt,idempotency_key) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(order.id, order.number, order.createdAt, customerName, phone, address, area, note, order.subtotal, order.delivery, order.total, idempotencyKey),
    ...result.priced.map((item) => env.DB.prepare("INSERT INTO order_items (id,order_id,line_type,name_snapshot,size_ml,quantity,unit_price_bdt,selection_snapshot) VALUES (?,?,?,?,?,?,?,?)")
      .bind(orderId(), order.id, item.type, item.name, item.sizeMl, item.quantity, item.unitPrice, item.selection ? JSON.stringify(item.selection) : null)),
    env.DB.prepare("INSERT INTO order_status_history (id,order_id,old_status,new_status,who,created_at) VALUES (?,?,NULL,'new','customer',?)")
      .bind(orderId(), order.id, order.createdAt),
  ];
  try {
    await env.DB.batch(statements);
  } catch {
    const raced = await existingOrder(env.DB, idempotencyKey);
    if (raced) return Response.json(publicOrder(raced));
    return Response.json({ error: "order_unavailable" }, { status: 503 });
  }
  return Response.json({ orderNumber: order.number, subtotal: order.subtotal, delivery: order.delivery, total: order.total,
    status: "new", deliveryMessage: order.delivery === null ? "Delivery charge confirmed by phone" : null }, { status: 201 });
}
