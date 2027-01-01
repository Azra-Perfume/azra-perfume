import { requireAdmin } from "../../lib/access.js";

const statuses = new Set(["new", "confirmed", "shipped", "delivered", "cancelled"]);
const privateHeaders = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\s\u0000-\u001f]*[=+@-]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export async function onRequestGet({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  const url = new URL(request.url);
  if (url.searchParams.get("format") === "csv") {
    const result = await env.DB.prepare("SELECT order_number,created_at,customer_name,phone,address,area,note,subtotal_bdt,delivery_bdt,total_bdt,status FROM orders ORDER BY created_at DESC LIMIT 5000").all();
    const fields = ["order_number", "created_at", "customer_name", "phone", "address", "area", "note", "subtotal_bdt", "delivery_bdt", "total_bdt", "status"];
    const rows = [fields.join(","), ...(result.results ?? []).map((row) => fields.map((field) => csvCell(row[field])).join(","))];
    return new Response(rows.join("\r\n"), { headers: { ...privateHeaders, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=azra-orders.csv" } });
  }
  const id = url.searchParams.get("id");
  if (id) {
    const order = await env.DB.prepare("SELECT id,order_number,created_at,customer_name,phone,address,area,note,owner_note,subtotal_bdt,delivery_bdt,total_bdt,status FROM orders WHERE id=?").bind(id).first();
    if (!order) return Response.json({ error: "not_found" }, { status: 404, headers: privateHeaders });
    const [items, history] = await Promise.all([
      env.DB.prepare("SELECT line_type,name_snapshot,size_ml,quantity,unit_price_bdt,selection_snapshot FROM order_items WHERE order_id=? ORDER BY rowid").bind(id).all(),
      env.DB.prepare("SELECT old_status,new_status,who,created_at FROM order_status_history WHERE order_id=? ORDER BY created_at").bind(id).all(),
    ]);
    return Response.json({ ...order, items: items.results ?? [], history: history.results ?? [] }, { headers: privateHeaders });
  }
  const status = url.searchParams.get("status");
  const search = (url.searchParams.get("q") ?? "").trim().slice(0, 100);
  if (status && !statuses.has(status)) return Response.json({ error: "invalid_status" }, { status: 400, headers: privateHeaders });
  const result = await env.DB.prepare(`SELECT id,order_number,created_at,customer_name,phone,area,subtotal_bdt,delivery_bdt,total_bdt,status FROM orders
    WHERE (?='' OR status=?) AND (?='' OR order_number LIKE ? OR customer_name LIKE ? OR phone LIKE ?)
    ORDER BY created_at DESC LIMIT 300`)
    .bind(status ?? "", status ?? "", search, `%${search}%`, `%${search}%`, `%${search}%`).all();
  const badge = await env.DB.prepare("SELECT COUNT(*) AS count FROM orders WHERE status='new'").first();
  return Response.json({ orders: result.results ?? [], newCount: badge?.count ?? 0 }, { headers: privateHeaders });
}

export async function onRequestPatch({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "invalid_request" }, { status: 400, headers: privateHeaders }); }
  if (!body || typeof body.id !== "string" || body.id.length > 80) return Response.json({ error: "invalid_request" }, { status: 400, headers: privateHeaders });
  const current = await env.DB.prepare("SELECT id,status FROM orders WHERE id=?").bind(body.id).first();
  if (!current) return Response.json({ error: "not_found" }, { status: 404, headers: privateHeaders });
  const status = body.status === undefined ? current.status : body.status;
  const ownerNote = body.ownerNote === undefined ? null : body.ownerNote;
  if (!statuses.has(status) || (ownerNote !== null && (typeof ownerNote !== "string" || ownerNote.length > 1000))) return Response.json({ error: "invalid_request" }, { status: 400, headers: privateHeaders });
  const statements = [env.DB.prepare("UPDATE orders SET status=?,owner_note=COALESCE(?,owner_note) WHERE id=?").bind(status, ownerNote, body.id)];
  if (status !== current.status) statements.push(env.DB.prepare("INSERT INTO order_status_history (id,order_id,old_status,new_status,who,created_at) VALUES (?,?,?,?,?,?)")
    .bind(crypto.randomUUID(), body.id, current.status, status, "owner", new Date().toISOString()));
  await env.DB.batch(statements);
  return Response.json({ ok: true, status }, { headers: privateHeaders });
}
