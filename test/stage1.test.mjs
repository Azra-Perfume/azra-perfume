import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const storefront = await readFile("index.html", "utf8");
const script = await readFile("scripts/storefront.js", "utf8");
const css = await readFile("assets/site.css", "utf8");
const componentMarkup = `${storefront}\n${script}`;

test("one canonical document contains both responsive Stitch layouts", () => {
  assert.doesNotMatch(storefront, /<iframe\b/i);
  assert.match(storefront, /id="azra-desktop-layout"/);
  assert.match(storefront, /id="azra-mobile-layout"/);
  assert.match(css, /max-width:\s*767px/);
  assert.match(css, /min-width:\s*768px/);
});

test("layout IDs and anchor targets are unique and valid", () => {
  const ids = [...storefront.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, target] of storefront.matchAll(/\bhref="#([^"]+)"/g)) assert.ok(ids.includes(target), `Missing anchor target: ${target}`);
  assert.match(storefront, /href="#mobile-collection"/);
});

test("Tailwind is compiled and the original pair-to-bottle transition remains", () => {
  assert.doesNotMatch(storefront, /cdn\.tailwindcss\.com/);
  assert.match(css, /\.bg-env-olive/);
  assert.match(storefront, /\.product-gallery-card:hover \.product-card-img-alt/);
  assert.match(storefront, /\.product-gallery-card:hover \.product-card-img-main/);
});

test("both scoped controllers retain their original interactive handlers", () => {
  for (const name of ["azraDesktop", "azraMobile"]) assert.match(script, new RegExp(`window\\.${name} =`));
  for (const name of ["openQuickView", "setQvSize", "setComboMode", "orderCustomCombo", "orderWhatsApp"]) {
    assert.match(componentMarkup, new RegExp(`window\\.azraDesktop\\.${name}\\(`));
    assert.match(componentMarkup, new RegExp(`window\\.azraMobile\\.${name}\\(`));
  }
  assert.match(script, /createScopedDocument/);
});

test("Stitch collection, combo builder, FAQ, and language controls remain in the page", () => {
  for (const id of ["collection", "combos", "about", "lang-toggle", "quick-view-dialog", "combo-grid"]) {
    assert.match(storefront, new RegExp(`id="${id}"`));
    assert.match(storefront, new RegExp(`id="mobile-${id}"`));
  }
  assert.match(storefront, /data-i18n="faq1_q"/);
});
