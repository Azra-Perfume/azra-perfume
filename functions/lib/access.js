let cachedKeys;
let keysExpireAt = 0;

function decodeBase64Url(value) {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function decodeJsonPart(value) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value)));
}

async function accessKeys(teamDomain) {
  if (cachedKeys && Date.now() < keysExpireAt) return cachedKeys;
  const response = await fetch(`${teamDomain}/cdn-cgi/access/certs`, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error("access_keys_unavailable");
  const result = await response.json();
  if (!Array.isArray(result.keys)) throw new Error("access_keys_invalid");
  cachedKeys = result.keys;
  keysExpireAt = Date.now() + 5 * 60 * 1000;
  return cachedKeys;
}

export async function verifyAccessToken(token, env) {
  if (typeof token !== "string" || token.length > 8192 || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return false;
  let domain;
  try { domain = new URL(env.ACCESS_TEAM_DOMAIN); } catch { return false; }
  if (domain.protocol !== "https:" || domain.pathname !== "/" || domain.search || domain.hash) return false;
  const expectedIssuer = domain.origin;
  try {
    const [encodedHeader, encodedPayload, encodedSignature] = token.split(".");
    if (!encodedHeader || !encodedPayload || !encodedSignature) return false;
    const header = decodeJsonPart(encodedHeader);
    const payload = decodeJsonPart(encodedPayload);
    if (header.alg !== "RS256" || !header.kid || payload.iss !== expectedIssuer) return false;
    const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    const now = Math.floor(Date.now() / 1000);
    if (!audiences.includes(env.ACCESS_AUD) || !Number.isFinite(payload.exp) || payload.exp <= now) return false;
    if (payload.nbf !== undefined && (!Number.isFinite(payload.nbf) || payload.nbf > now)) return false;
    const jwk = (await accessKeys(expectedIssuer)).find((key) => key.kid === header.kid && key.kty === "RSA");
    if (!jwk) return false;
    const publicKey = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, decodeBase64Url(encodedSignature), new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`));
    return Boolean(valid);
  } catch {
    return false;
  }
}

export async function requireAdmin(request, env) {
  const valid = await verifyAccessToken(request.headers.get("cf-access-jwt-assertion"), env);
  return valid ? null : Response.json({ error: "admin_access_required" }, { status: 403, headers: { "Cache-Control": "no-store" } });
}
