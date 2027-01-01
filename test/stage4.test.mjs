import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { onRequestGet as getOrders } from "../functions/api/admin/orders.js";
import { onRequestGet as getCatalogue } from "../functions/api/admin/catalog.js";
import { onRequestPost as updateSettings } from "../functions/api/admin/settings.js";
import { verifyAccessToken } from "../functions/lib/access.js";

if (!globalThis.crypto) globalThis.crypto = webcrypto;
const routes = JSON.parse(await readFile("dist/_routes.json", "utf8"));

test("admin APIs fail closed without a verified Access assertion", async () => {
  const request = new Request("https://azra.test/api/admin/orders");
  assert.equal((await getOrders({ request, env: {} })).status, 403);
  assert.equal((await getCatalogue({ request, env: {} })).status, 403);
  const settingsRequest = new Request("https://azra.test/api/admin/settings", { method: "POST", body: "{}" });
  assert.equal((await updateSettings({ request: settingsRequest, env: {} })).status, 403);
  assert.equal(await verifyAccessToken("not-a-token", {}), false);
});

test("Access validation checks RSA signature, issuer, audience, and expiry", async () => {
  const pair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
  const publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  publicJwk.kid = "test-key";
  const previousFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ keys: [publicJwk] });
  try {
    const team = "https://azra-test.cloudflareaccess.com";
    async function token(payload) {
      const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
      const header = encode({ alg: "RS256", kid: "test-key", typ: "JWT" });
      const body = encode(payload);
      const input = `${header}.${body}`;
      const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(input));
      return `${input}.${Buffer.from(signature).toString("base64url")}`;
    }
    const base = { iss: team, aud: ["azra-admin-audience"], exp: Math.floor(Date.now() / 1000) + 60, nbf: Math.floor(Date.now() / 1000) - 1 };
    assert.equal(await verifyAccessToken(await token(base), { ACCESS_TEAM_DOMAIN: team, ACCESS_AUD: "azra-admin-audience" }), true);
    assert.equal(await verifyAccessToken(await token({ ...base, aud: ["other"] }), { ACCESS_TEAM_DOMAIN: team, ACCESS_AUD: "azra-admin-audience" }), false);
    assert.equal(await verifyAccessToken(await token({ ...base, exp: 1 }), { ACCESS_TEAM_DOMAIN: team, ACCESS_AUD: "azra-admin-audience" }), false);
  } finally { globalThis.fetch = previousFetch; }
});

test("Pages routes invoke Functions only for API and cached product photo paths", () => {
  assert.deepEqual(routes, { version: 1, include: ["/api/*", "/images/*"], exclude: [] });
  assert.ok(!routes.include.includes("/*"));
});
