export function normalizeDeliveryArea(value) {
  if (typeof value !== "string") return null;
  const area = value.trim();
  if (area.length < 2 || area.length > 80 || !/^[\p{L}\p{M}\p{N} ,.'’/()\-]+$/u.test(area)) return null;
  return area;
}

export function normalizeBangladeshWhatsAppNumber(value) {
  if (typeof value !== "string") return null;
  const number = value.trim().replace(/[\s-]/g, "").replace(/^\+/, "");
  if (/^01[3-9]\d{8}$/.test(number)) return `88${number}`;
  if (/^8801[3-9]\d{8}$/.test(number)) return number;
  return null;
}
