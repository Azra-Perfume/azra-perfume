import { mkdir, readFile, writeFile } from "node:fs/promises";

const catalog = JSON.parse(await readFile("data/catalog.json", "utf8"));
const quote = (value) => `'${String(value).replaceAll("'", "''")}'`;
const sql = (value) => value === null || value === undefined ? "NULL" : quote(value);
const bool = (value) => value ? 1 : 0;
const statements = ["PRAGMA foreign_keys = ON;"];

for (const product of catalog.products) {
  statements.push(`INSERT INTO products (id,name_en,name_bn,description_en,description_bn,colour,active,sort_order) VALUES (${[
    product.id, product.name.en, product.name.bn, product.description.en, product.description.bn,
    product.colour, bool(product.active), product.sortOrder,
  ].map(sql).join(",")});`);
  for (const variant of product.variants) {
    statements.push(`INSERT INTO variants (id,product_id,size_ml,price_bdt,in_stock) VALUES (${[
      variant.id, product.id, variant.sizeMl, variant.priceBdt, bool(variant.inStock),
    ].map(sql).join(",")});`);
  }
  for (const image of product.images) {
    statements.push(`INSERT INTO product_images (id,product_id,variant_id,r2_key,local_path,label_en,label_bn,sort_order) VALUES (${[
      image.id, product.id, image.variantId ?? null, image.r2Key, image.localPath, image.label.en, image.label.bn, image.order,
    ].map(sql).join(",")});`);
  }
}
for (const combo of catalog.combos) {
  statements.push(`INSERT INTO combos (id,name_en,name_bn,price_bdt,pick_count,active,sort_order) VALUES (${[
    combo.id, combo.name.en, combo.name.bn, combo.priceBdt, combo.pickCount ?? null, bool(combo.active), combo.sortOrder,
  ].map(sql).join(",")});`);
  for (const [index, productId] of (combo.productIds ?? []).entries()) {
    statements.push(`INSERT INTO combo_products (combo_id,product_id,sort_order) VALUES (${[combo.id, productId, index + 1].map(sql).join(",")});`);
  }
}

for (const [key, value] of Object.entries({
  whatsapp_number: catalog.whatsappNumber,
  show_whatsapp_button: true,
  delivery_charge: null,
  delivery_charges: {},
  delivery_areas: [],
})) {
  statements.push(`INSERT INTO settings (key,value) VALUES (${quote(key)},${quote(JSON.stringify(value))});`);
}
statements.push("");
await mkdir("migrations", { recursive: true });
await writeFile("migrations/0002_seed_catalog.sql", statements.join("\n"));
