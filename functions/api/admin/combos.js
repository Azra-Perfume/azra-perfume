import { requireAdmin } from "../../lib/access.js";

const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const validText = (value) => typeof value === "string" && value.trim().length > 0 && value.length <= 120;

export async function onRequestPost({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  let combo;
  try { combo = await request.json(); } catch { return Response.json({ error: "invalid_request" }, { status: 400, headers }); }
  if (!combo || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(combo.id ?? "") || !validText(combo.name?.en) || !validText(combo.name?.bn)
    || !Number.isInteger(combo.priceBdt) || combo.priceBdt < 0 || typeof combo.active !== "boolean" || !Number.isInteger(combo.sortOrder)) {
    return Response.json({ error: "invalid_combo" }, { status: 400, headers });
  }
  const isPick = Number.isInteger(combo.pickCount) && combo.pickCount > 0 && combo.pickCount <= 100;
  const fixedIds = combo.productIds;
  if (isPick === Array.isArray(fixedIds) || (!isPick && (!Array.isArray(fixedIds) || fixedIds.length < 1 || fixedIds.length > 100 || fixedIds.some((id) => typeof id !== "string") || new Set(fixedIds).size !== fixedIds.length))) {
    return Response.json({ error: "invalid_combo_selection" }, { status: 400, headers });
  }
  if (!isPick) {
    const products = await env.DB.prepare(`SELECT id FROM products WHERE active=1 AND id IN (${fixedIds.map(() => "?").join(",")})`).bind(...fixedIds).all();
    if ((products.results ?? []).length !== fixedIds.length) return Response.json({ error: "invalid_combo_products" }, { status: 400, headers });
  }
  const statements = [env.DB.prepare(`INSERT INTO combos (id,name_en,name_bn,price_bdt,pick_count,active,sort_order) VALUES (?,?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET name_en=excluded.name_en,name_bn=excluded.name_bn,price_bdt=excluded.price_bdt,pick_count=excluded.pick_count,active=excluded.active,sort_order=excluded.sort_order`)
    .bind(combo.id, combo.name.en.trim(), combo.name.bn.trim(), combo.priceBdt, isPick ? combo.pickCount : null, Number(combo.active), combo.sortOrder),
    env.DB.prepare("UPDATE combo_products SET active=0 WHERE combo_id=?").bind(combo.id)];
  if (!isPick) fixedIds.forEach((id, index) => statements.push(env.DB.prepare(`INSERT INTO combo_products (combo_id,product_id,sort_order,active) VALUES (?,?,?,1)
    ON CONFLICT(combo_id,product_id) DO UPDATE SET sort_order=excluded.sort_order,active=1`).bind(combo.id, id, index + 1)));
  await env.DB.batch(statements);
  return Response.json({ ok: true }, { headers });
}
