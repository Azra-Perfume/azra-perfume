import { requireAdmin } from "../../lib/access.js";

const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

export async function onRequestPost({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "invalid_request" }, { status: 400, headers }); }
  if (!body || typeof body !== "object" || Array.isArray(body) || !/^(?:\+?[0-9]{8,15})$/.test(body.whatsappNumber ?? "")
    || typeof body.showWhatsAppButton !== "boolean" || !Array.isArray(body.deliveryAreas) || body.deliveryAreas.length > 40) {
    return Response.json({ error: "invalid_settings" }, { status: 400, headers });
  }
  const charges = {};
  for (const area of body.deliveryAreas) {
    if (!area || typeof area.name !== "string" || area.name.trim().length > 80 || !Number.isInteger(area.chargeBdt) || area.chargeBdt < 0 || Object.hasOwn(charges, area.name.trim())) {
      return Response.json({ error: "invalid_delivery_area" }, { status: 400, headers });
    }
    charges[area.name.trim()] = area.chargeBdt;
  }
  await env.DB.batch([
    env.DB.prepare("INSERT INTO settings (key,value) VALUES ('whatsapp_number',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify(body.whatsappNumber)),
    env.DB.prepare("INSERT INTO settings (key,value) VALUES ('show_whatsapp_button',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify(body.showWhatsAppButton)),
    env.DB.prepare("INSERT INTO settings (key,value) VALUES ('delivery_charges',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify(charges)),
  ]);
  return Response.json({ ok: true }, { headers });
}
