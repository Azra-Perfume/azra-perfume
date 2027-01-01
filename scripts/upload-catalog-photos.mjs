import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";

const bucket = process.argv[2];
if (!bucket || !/^[a-z0-9-]+$/.test(bucket)) throw new Error("Pass the exact private product-photo bucket name as the first argument.");
const catalog = JSON.parse(await readFile("data/catalog.json", "utf8"));
let uploaded = 0;
for (const product of catalog.products) {
  for (const image of product.images) {
    if (!image.localPath?.startsWith("/") || image.localPath.includes("..")) throw new Error(`Invalid local image path for ${image.id}.`);
    const file = resolve(image.localPath.slice(1));
    const extension = extname(file).toLowerCase();
    const contentType = extension === ".png" ? "image/png" : extension === ".jpg" || extension === ".jpeg" ? "image/jpeg" : extension === ".webp" ? "image/webp" : null;
    if (!contentType) throw new Error(`Unsupported image file type for ${image.id}.`);
    execFileSync("npx", ["wrangler", "r2", "object", "put", `${bucket}/${image.r2Key}`, "--file", file,
      "--content-type", contentType, "--cache-control", "public, max-age=31536000, immutable", "--remote"], { stdio: "ignore" });
    uploaded += 1;
  }
}
process.stdout.write(`Uploaded ${uploaded} approved catalogue photos.\n`);
