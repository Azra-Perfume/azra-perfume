import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const seed = JSON.parse(await readFile("data/catalog.json", "utf8"));
const sitemap = await readFile("sitemap.xml", "utf8");
const robots = await readFile("robots.txt", "utf8");
const extractSchema = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));

test("public product pages have unique metadata, canonicals and source-level priced ProductGroup data", async () => {
  const titles = new Set(); const descriptions = new Set();
  for (const product of seed.products) {
    const html = await readFile(`products/${product.id}/index.html`, "utf8");
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta content="([^"]+)" name="description"\/>/)?.[1];
    assert.ok(title); assert.ok(description);
    assert.ok(!titles.has(title)); assert.ok(!descriptions.has(description));
    titles.add(title); descriptions.add(description);
    assert.ok(html.includes(`https://azraperfume.com/products/${product.id}`));
    const graph = extractSchema(html).flatMap((schema) => schema["@graph"] || [schema]);
    const group = graph.find((item) => item["@type"] === "ProductGroup");
    assert.equal(group.name, product.name.en);
    assert.equal(group.hasVariant.length, 2);
    assert.deepEqual(group.hasVariant.map((variant) => [variant.size.value, variant.offers.priceCurrency, variant.offers.price]), product.variants.map((variant) => [variant.sizeMl, "BDT", String(variant.priceBdt)]));
    assert.ok(group.hasVariant.every((variant) => variant.offers.availability === "https://schema.org/InStock"));
  }
});

test("homepage and all journal routes have crawlable metadata and valid initial-source JSON-LD", async () => {
  const pages = ["index.html", "journal/index.html", ...seed.products.map((product) => `products/${product.id}/index.html`)];
  const content = await readFile("scripts/journal-content.mjs", "utf8");
  const slugs = [...content.matchAll(/slug: "([a-z0-9-]+)"/g)].map((match) => match[1]);
  assert.equal(slugs.length, 8);
  for (const slug of slugs) pages.push(`journal/${slug}/index.html`);
  const titles = new Set();
  for (const page of pages) {
    const html = await readFile(page, "utf8");
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title); assert.ok(!titles.has(title)); titles.add(title);
    assert.match(html, /name="description"/);
    assert.ok(extractSchema(html).length > 0, `${page} needs JSON-LD in initial HTML`);
  }
  for (const slug of slugs) {
    assert.ok(sitemap.includes(`https://azraperfume.com/journal/${slug}/`));
    const html = await readFile(`journal/${slug}/index.html`, "utf8");
    assert.match(html, /<article class="journal-body">/);
    assert.match(html, /<img[^>]+width="1200" height="780"/);
  }
});

test("sitemap contains only intended public routes and robots protects private entry points", async () => {
  assert.equal((sitemap.match(/<loc>/g) || []).length, 15);
  assert.match(sitemap, /https:\/\/azraperfume\.com\//);
  assert.doesNotMatch(sitemap, /\/admin\/|\/checkout\/|\/api\//);
  assert.match(robots, /Disallow: \/admin\//);
  assert.match(robots, /Disallow: \/checkout\//);
  assert.match(robots, /Disallow: \/api\//);
  assert.match(await readFile("admin/index.html", "utf8"), /noindex,nofollow/);
  assert.match(await readFile("checkout/index.html", "utf8"), /noindex,nofollow/);
});
