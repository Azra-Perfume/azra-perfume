const windowSeconds = 15 * 60;
const requestLimit = 5;

async function opaqueClientKey(ip, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(ip)));
  return [...digest].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function consumeOrderLimit(request, env) {
  const ip = request.headers.get("cf-connecting-ip");
  if (!env.RATE_LIMIT_SECRET || env.RATE_LIMIT_SECRET.length < 32 || !ip || ip.length > 64) return { allowed: false, unavailable: true };
  const key = await opaqueClientKey(ip, env.RATE_LIMIT_SECRET);
  const window = Math.floor(Date.now() / 1000 / windowSeconds);
  await env.DB.prepare(`INSERT INTO order_rate_limits (client_key,window_id,requests) VALUES (?,?,1)
    ON CONFLICT(client_key,window_id) DO UPDATE SET requests=order_rate_limits.requests+1`).bind(key, window).run();
  const row = await env.DB.prepare("SELECT requests FROM order_rate_limits WHERE client_key=? AND window_id=?").bind(key, window).first();
  if (window % 16 === 0) await env.DB.prepare("DELETE FROM order_rate_limits WHERE window_id<?").bind(window - 2).run();
  return { allowed: Number(row?.requests) <= requestLimit, retryAfter: Math.max(1, (window + 1) * windowSeconds - Math.floor(Date.now() / 1000)) };
}

export async function verifyTurnstile(token, secret) {
  if (!secret || typeof token !== "string" || token.length < 1 || token.length > 2048) return false;
  const form = new URLSearchParams({ secret, response: token });
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form,
    headers: { "content-type": "application/x-www-form-urlencoded" } });
  if (!response.ok) return false;
  const result = await response.json();
  return result.success === true;
}
