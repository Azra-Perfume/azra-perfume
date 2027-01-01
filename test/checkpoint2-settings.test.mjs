import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { onRequestGet as getAdminCatalogue } from "../functions/api/admin/catalog.js";
import { onRequestPost as saveAdminSettings } from "../functions/api/admin/settings.js";
import { formatDeliveryDraft, normalizeBangladeshWhatsAppNumber, parseDeliveryDraft } from "../admin/settings-utils.js";

if (!globalThis.crypto) globalThis.crypto = webcrypto;
const adminSource = await readFile("admin/main.jsx", "utf8");
const desktopSource = await readFile("stitch/desktop/index.html", "utf8");
const mobileSource = await readFile("stitch/mobile/index.html", "utf8");
const productSource = await readFile("scripts/product-page.js", "utf8");

test("delivery editor keeps its raw draft while typing and parses complete lines only for save", () => {
  let draft = "";
  for (const character of "Dhaka | 60") draft += character;
  assert.deepEqual(parseDeliveryDraft(draft), { ok: true, deliveryAreas: [{ name: "Dhaka", chargeBdt: 60 }] });
  assert.match(adminSource, /value=\{deliveryDraft\} onChange=\{\(event\) => \{ setDeliveryDraft\(event\.target\.value\)/);
  assert.match(adminSource, /const parsed = parseDeliveryDraft\(deliveryDraft\)/);
  assert.deepEqual(parseDeliveryDraft(formatDeliveryDraft({ Dhaka: 60, "Outside Dhaka": 120 })).deliveryAreas,
    [{ name: "Dhaka", chargeBdt: 60 }, { name: "Outside Dhaka", chargeBdt: 120 }]);
});

test("delivery draft rejects missing, negative, decimal, duplicate, or invalid area entries with exact line", () => {
  for (const [draft, line] of [["Dhaka", 1], ["Dhaka | -1", 1], ["Dhaka | 1.5", 1], ["Dhaka | 60\ndhaka | 70", 2], ["<script> | 5", 1]]) {
    const parsed = parseDeliveryDraft(draft);
    assert.equal(parsed.ok, false, draft);
    assert.equal(parsed.line, line, draft);
    assert.equal(typeof parsed.lineText, "string");
  }
  assert.deepEqual(parseDeliveryDraft("\n"), { ok: true, deliveryAreas: [] });
});

test("Bangladesh WhatsApp number normalization handles local and international forms safely", () => {
  assert.equal(normalizeBangladeshWhatsAppNumber("01712345678"), "8801712345678");
  assert.equal(normalizeBangladeshWhatsAppNumber("8801712345678"), "8801712345678");
  assert.equal(normalizeBangladeshWhatsAppNumber("+880 171-234-5678"), "8801712345678");
  assert.equal(normalizeBangladeshWhatsAppNumber("881712345678"), null);
  assert.equal(normalizeBangladeshWhatsAppNumber("0181234567"), null);
});

test("admin GET and save round-trip camelCase WhatsApp and delivery settings", async () => {
  const keyPair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", keyPair.publicKey);
  jwk.kid = "checkpoint-two";
  const previousFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ keys: [jwk] });
  const team = "https://azra-test.cloudflareaccess.com";
  const env = { ACCESS_TEAM_DOMAIN: team, ACCESS_AUD: "azra-checkpoint-two", DB: createSettingsDb({
    whatsapp_number: "\"01712345678\"", show_whatsapp_button: "false", delivery_charges: '{"Dhaka":60}',
  }) };
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = encode({ alg: "RS256", kid: jwk.kid });
  const payload = encode({ iss: team, aud: [env.ACCESS_AUD], exp: Math.floor(Date.now() / 1000) + 120 });
  const input = `${header}.${payload}`;
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", keyPair.privateKey, new TextEncoder().encode(input));
  const jwt = `${input}.${Buffer.from(signature).toString("base64url")}`;
  const request = (url, init = {}) => new Request(url, { ...init, headers: { "cf-access-jwt-assertion": jwt, ...(init.headers || {}) } });
  try {
    const before = await (await getAdminCatalogue({ request: request("https://azra.test/api/admin/catalog"), env })).json();
    assert.deepEqual(before.settings, { whatsappNumber: "8801712345678", showWhatsAppButton: false,
      deliveryCharges: { Dhaka: 60 }, deliveryAreas: ["Dhaka"] });
    const body = { ...before.settings, whatsappNumber: "+880 132-599-6717", showWhatsAppButton: true,
      deliveryAreas: [{ name: "Dhaka", chargeBdt: 60 }, { name: "Outside Dhaka", chargeBdt: 120 }] };
    const saved = await saveAdminSettings({ request: request("https://azra.test/api/admin/settings", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
    }), env });
    assert.equal(saved.status, 200);
    const after = await (await getAdminCatalogue({ request: request("https://azra.test/api/admin/catalog"), env })).json();
    assert.deepEqual(after.settings, { whatsappNumber: "8801325996717", showWhatsAppButton: true,
      deliveryCharges: { Dhaka: 60, "Outside Dhaka": 120 }, deliveryAreas: ["Dhaka", "Outside Dhaka"] });
  } finally { globalThis.fetch = previousFetch; }
});

test("homepage and product WhatsApp actions use catalogue settings and honor the visibility switch", () => {
  for (const source of [desktopSource, mobileSource]) {
    assert.match(source, /canonicalCatalogue\?\.settings\?\.whatsappNumber/);
    assert.match(source, /canonicalCatalogue\?\.settings\?\.showWhatsAppButton === false/);
    assert.match(source, /applyWhatsAppVisibility\(\)/);
    assert.match(source, /applyWhatsAppVisibility\(\);/);
    assert.doesNotMatch(source, /WHATSAPP_NUMBER\s*=\s*"\d+"/);
  }
  assert.match(productSource, /catalogue\?\.settings\?\.whatsappNumber/);
  assert.match(productSource, /showWhatsAppButton === false/);
  assert.doesNotMatch(productSource, /const whatsappNumber = "\d+"/);
  assert.doesNotMatch(adminSource, /whatsappNumber: "\d+"/);
});

function createSettingsDb(initialSettings) {
  const settings = new Map(Object.entries(initialSettings));
  return {
    prepare(query) {
      const statement = { query, values: [], bind(...values) { statement.values = values; return statement; } };
      statement.all = async () => query.includes("FROM settings")
        ? { results: [...settings].map(([key, value]) => ({ key, value })) } : { results: [] };
      return statement;
    },
    async batch(statements) {
      for (const statement of statements) {
        const key = statement.query.match(/VALUES \('([^']+)'/)?.[1];
        if (key) settings.set(key, statement.values[0]);
      }
      return [];
    },
  };
}
