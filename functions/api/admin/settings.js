import { requireAdmin } from "../../lib/access.js";
import { readLimitedJson } from "../../lib/request.js";
import { normalizeBangladeshWhatsAppNumber, normalizeDeliveryArea } from "../../lib/validation.js";

const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

export async function onRequestPost({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  const body = await readLimitedJson(request, 16384);
  const whatsappNumber = normalizeBangladeshWhatsAppNumber(body?.whatsappNumber);
  if (!body || typeof body !== "object" || Array.isArray(body) || !whatsappNumber
    || typeof body.showWhatsAppButton !== "boolean" || !Array.isArray(body.deliveryAreas) || body.deliveryAreas.length > 40) {
    return Response.json({ error: "invalid_settings" }, { status: 400, headers });
  }
  const charges = {};
  for (const area of body.deliveryAreas) {
    const name = normalizeDeliveryArea(area?.name);
    if (!name || !Number.isSafeInteger(area.chargeBdt) || area.chargeBdt < 0 || Object.hasOwn(charges, name)) {
      return Response.json({ error: "invalid_delivery_area" }, { status: 400, headers });
    }
    charges[name] = area.chargeBdt;
  }
  await env.DB.batch([
    env.DB.prepare("INSERT INTO settings (key,value) VALUES ('whatsapp_number',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify(whatsappNumber)),
    env.DB.prepare("INSERT INTO settings (key,value) VALUES ('show_whatsapp_button',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify(body.showWhatsAppButton)),
    env.DB.prepare("INSERT INTO settings (key,value) VALUES ('delivery_charges',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify(charges)),
  ]);
  return Response.json({ ok: true }, { headers });
}
