import { readFile, writeFile } from "node:fs/promises";
const catalogue = JSON.parse(await readFile("data/catalog.json", "utf8"));
const descriptions = {
  "oriental-oud": "Oriental Oud by AZRA, 6ml Tk 449, 10ml Tk 549. A bold woody oriental for evenings: warm, spicy dark oud that settles into amber and smoky woods.",
  "oud-noor": "Oud Noor by AZRA, 6ml Tk 449, 10ml Tk 549. A softer, luminous oud: orange blossom and a hint of plum over grey amber and musk.",
  "rose-milk": "Rose Milk by AZRA, 6ml Tk 449, 10ml Tk 549. Soft rose petals and milky vanilla cream, cosy and comforting for every day.",
  "hugo-boss": "Sage Reserve by AZRA, 6ml Tk 449, 10ml Tk 549. A calm unisex herbal scent: dry sage and bergamot over cedar, a touch of leather and musk.",
  "dolce-vita": "Golden Reverie by AZRA, 6ml Tk 449, 10ml Tk 549. A warm, bright, slightly sweet scent: bergamot, neroli and jasmine with amber and vanilla."
};
const pageCopy = {
  "oriental-oud": "A bold woody oriental for evenings: warm, spicy dark oud that settles into amber and smoky woods. Some scents introduce you before you speak.",
  "oud-noor": "A softer, luminous oud: orange blossom and a hint of plum over grey amber and musk. Noor means light.",
  "rose-milk": "Soft rose petals and milky vanilla cream, cosy and comforting for every day. A name that sounds like a soft memory.",
  "hugo-boss": "A calm unisex herbal scent: dry sage and bergamot over cedar, a touch of leather and musk. Quiet confidence does not need to announce itself.",
  "dolce-vita": "A warm, bright, slightly sweet scent: bergamot, neroli and jasmine with amber and vanilla. For the part of the day you wish would last longer."
};
const notes = {
  "oriental-oud": [
    "Dark oud accord, saffron, cardamom",
    "Rosewood, soft floral woods",
    "Amber, labdanum, smoky resinous woods"
  ],
  "oud-noor": [
    "Gentle oud, orange blossom, plum",
    "Cardamom, patchouli, soft florals",
    "Grey amber, musk"
  ],
  "rose-milk": [
    "Rose petal, milky accord",
    "Rose, vanilla cream",
    "White musk, sandalwood"
  ],
  "hugo-boss": [
    "Dry sage, bergamot",
    "Lavender-like aromatics",
    "Cedar, leather, musk"
  ],
  "dolce-vita": [
    "Bergamot, soft citrus",
    "Neroli, jasmine",
    "Amber, cedar, vanilla, musk"
  ]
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
home = home.replace(/<title>[^<]*<\/title>/, "<title>AZRA Perfume Bangladesh | 6ml & 10ml Sprays from Tk 449</title>");
// Crawlable links to product pages and the journal (shown on desktop and mobile).
const links = catalogue.products.map((p) => `<a href="/products/${p.id}">${p.name.en}</a>`).concat('<a href="/journal/">Journal</a>').join("\n");
home = home.replace(/<nav data-seo-links[\s\S]*?<\/nav>\n?/, "");
home = home.replace("</body>", `<nav data-seo-links aria-label="All fragrances" style="display:flex;flex-wrap:wrap;justify-content:center;gap:1rem;padding:2rem 1rem;text-decoration:underline">\n${links}\n</nav>\n</body>`);
await writeFile("index.html", home);

for (const product of catalogue.products) {
  const path = `products/${product.id}/index.html`;
  let html = await readFile(path, "utf8");
  const title = `${product.name.en} Price in Bangladesh, 6ml & 10ml | AZRA`;
  const description = descriptions[product.id];
  const offers = product.variants.map((variant) => ({ "@type": "Offer", url: `https://azraperfume.com/products/${product.id}`, priceCurrency: "BDT", price: String(variant.priceBdt), availability: variant.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", itemCondition: "https://schema.org/NewCondition", name: `${product.name.en} ${variant.sizeMl}ml`, eligibleQuantity: { "@type": "QuantitativeValue", value: 1, unitText: "bottle" } }));
  const schema = { "@context": "https://schema.org", "@graph": [org, { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "AZRA Perfume", item: "https://azraperfume.com/" }, { "@type": "ListItem", position: 2, name: "Fragrances", item: "https://azraperfume.com/#collection" }, { "@type": "ListItem", position: 3, name: product.name.en, item: `https://azraperfume.com/products/${product.id}` }] }, { "@type": "ProductGroup", name: product.name.en, description, productGroupID: product.id, brand: { "@type": "Brand", name: "AZRA" }, variesBy: "https://schema.org/size", hasVariant: product.variants.map((variant, index) => ({ "@type": "Product", name: `${product.name.en} ${variant.sizeMl}ml`, description, image: `https://azraperfume.com${product.images.find((image) => image.variantId === variant.id)?.localPath || product.images[0].localPath}`, size: { "@type": "QuantitativeValue", value: variant.sizeMl, unitCode: "MLT" }, brand: { "@type": "Brand", name: "AZRA" }, offers: offers[index] })) }] };
  const json = `<script type="application/ld+json">${escapeJson(schema)}</script>`;
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  html = html.replace(/<meta content="[^"]*" name="description"\/>/, `<meta content="${description}" name="description"/>`);
  html = html.replace(/<meta content="[^"]*" property="og:title"\/>/, `<meta content="${title}" property="og:title"/>`);
  html = html.replace(/<meta content="[^"]*" property="og:description"\/>/, `<meta content="${description}" property="og:description"/>`);
  html = html.replace(/(<p [^>]*data-product-description="">)[^<]*(<\/p>)/g, (_, open, close) => `${open}${pageCopy[product.id]}${close}`);
  const [top, heart, base] = notes[product.id];
  html = html.replace(/(<section [^>]*aria-labelledby="[a-z-]+-character-heading"><div[^>]*>)[\s\S]*?(<\/div><\/section>)/g, (_, open, close) => `${open}<h2 id="${product.id}-character-heading" class="font-headline text-headline-md">${product.name.en} scent notes</h2><p><strong>Top:</strong> ${top}</p><p><strong>Heart:</strong> ${heart}</p><p><strong>Base:</strong> ${base}</p>${close}`);
  // Each layout had the notes section twice in a row; keep one.
  html = html.replace(/(<section [^>]*-character-heading">(?:(?!<\/section>)[\s\S])*<\/section>)(?:\s*\1)+/g, "$1");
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
