import { readFile, writeFile } from "node:fs/promises";
const catalogue = JSON.parse(await readFile("data/catalog.json", "utf8"));
const descriptions = {
  "oriental-oud": "Explore AZRA Oriental Oud, an independent inspired spray in 6ml and 10ml sizes. Check current size pricing and availability before website checkout.",
  "oud-noor": "Discover AZRA Oud Noor, an independent inspired spray offered in 6ml and 10ml sizes. Review current pricing and availability before checkout.",
  "rose-milk": "Meet AZRA Rose Milk, an independent inspired spray in 6ml and 10ml sizes. Product-specific notes are not published; see current size pricing and availability.",
  "hugo-boss": "Discover AZRA Sage Reserve, an independent inspired spray offered in 6ml and 10ml sizes. Its exact reference is unverified; review price and availability.",
  "dolce-vita": "Explore AZRA Golden Reverie, an independent inspired spray in 6ml and 10ml sizes. Its exact reference is unverified; review current price and availability.",
};
const escapeJson = (value) => JSON.stringify(value).replaceAll("<", "\\u003c");
const org = { "@type": "Organization", name: "AZRA Perfume", url: "https://azraperfume.com/" };
const website = { "@type": "WebSite", name: "AZRA Perfume", url: "https://azraperfume.com/" };
let home = await readFile("index.html", "utf8");
const homeGraph = { "@context": "https://schema.org", "@graph": [org, website, { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "AZRA Perfume", item: "https://azraperfume.com/" }] }] };
const homeJson = `<script type="application/ld+json">${escapeJson(homeGraph)}</script>`;
home = home.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
home = home.replace("  <title>", `  ${homeJson}\n  <title>`);
home = home.replace(/<meta name="description" content="[^"]*"/, '<meta name="description" content="Explore five independent AZRA inspired spray fragrances in 6ml and 10ml sizes. Compare current prices, check availability and order through website checkout."');
await writeFile("index.html", home);

for (const product of catalogue.products) {
  const path = `products/${product.id}/index.html`;
  let html = await readFile(path, "utf8");
  const title = `${product.name.en} | AZRA Perfume`;
  const description = descriptions[product.id];
  const offers = product.variants.map((variant) => ({ "@type": "Offer", url: `https://azraperfume.com/products/${product.id}`, priceCurrency: "BDT", price: String(variant.priceBdt), availability: variant.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", itemCondition: "https://schema.org/NewCondition", name: `${product.name.en} ${variant.sizeMl}ml`, eligibleQuantity: { "@type": "QuantitativeValue", value: 1, unitText: "bottle" } }));
  const schema = { "@context": "https://schema.org", "@graph": [org, { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "AZRA Perfume", item: "https://azraperfume.com/" }, { "@type": "ListItem", position: 2, name: "Fragrances", item: "https://azraperfume.com/#collection" }, { "@type": "ListItem", position: 3, name: product.name.en, item: `https://azraperfume.com/products/${product.id}` }] }, { "@type": "ProductGroup", name: product.name.en, description, productGroupID: product.id, brand: { "@type": "Brand", name: "AZRA" }, variesBy: "https://schema.org/size", hasVariant: product.variants.map((variant, index) => ({ "@type": "Product", name: `${product.name.en} ${variant.sizeMl}ml`, description, image: `https://azraperfume.com${product.images.find((image) => image.variantId === variant.id)?.localPath || product.images[0].localPath}`, size: { "@type": "QuantitativeValue", value: variant.sizeMl, unitCode: "MLT" }, brand: { "@type": "Brand", name: "AZRA" }, offers: offers[index] })) }] };
  const json = `<script type="application/ld+json">${escapeJson(schema)}</script>`;
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  html = html.replace(/<meta content="[^"]*" name="description"\/>/, `<meta content="${description}" name="description"/>`);
  html = html.replace(/<meta content="[^"]*" property="og:title"\/>/, `<meta content="${title}" property="og:title"/>`);
  html = html.replace(/<meta content="[^"]*" property="og:description"\/>/, `<meta content="${description}" property="og:description"/>`);
  html = html.replace("</head>", `${json}</head>`);
  await writeFile(path, html);
}
for (const path of ["checkout/index.html", "admin/index.html"]) {
  let html = await readFile(path, "utf8");
  if (!/<meta[^>]+name=["']robots["']/.test(html)) html = html.replace("</head>", '<meta name="robots" content="noindex,nofollow"></head>');
  await writeFile(path, html);
}
const { articles } = await import("./journal-content.mjs");
const urls = ["https://azraperfume.com/", ...catalogue.products.map((product) => `https://azraperfume.com/products/${product.id}`), "https://azraperfume.com/journal/", ...articles.map((article) => `https://azraperfume.com/journal/${article.slug}/`)];
await writeFile("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}\n</urlset>\n`);
