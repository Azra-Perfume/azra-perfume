import { normalizeBangladeshWhatsAppNumber, normalizeDeliveryArea } from "../functions/lib/validation.js";
export { normalizeBangladeshWhatsAppNumber } from "../functions/lib/validation.js";

export function formatDeliveryDraft(deliveryCharges = {}) {
  return Object.entries(deliveryCharges).map(([area, charge]) => `${area} | ${charge}`).join("\n");
}

export function parseDeliveryDraft(draft) {
  if (typeof draft !== "string") return { ok: false, line: 1, lineText: String(draft), reason: "format" };
  const deliveryAreas = [];
  const seen = new Set();
  for (const [index, rawLine] of draft.split(/\r?\n/).entries()) {
    if (!rawLine.trim()) continue;
    const match = rawLine.match(/^\s*(.*?)\s*\|\s*(\d+)\s*$/);
    if (!match) return { ok: false, line: index + 1, lineText: rawLine, reason: "format" };
    const name = normalizeDeliveryArea(match[1]);
    const chargeBdt = Number(match[2]);
    if (!name) return { ok: false, line: index + 1, lineText: rawLine, reason: "area" };
    if (!Number.isSafeInteger(chargeBdt)) return { ok: false, line: index + 1, lineText: rawLine, reason: "charge" };
    const key = name.toLocaleLowerCase();
    if (seen.has(key)) return { ok: false, line: index + 1, lineText: rawLine, reason: "duplicate" };
    seen.add(key);
    deliveryAreas.push({ name, chargeBdt });
  }
  return { ok: true, deliveryAreas };
}
