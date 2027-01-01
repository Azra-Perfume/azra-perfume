import { requireAdmin } from "../../lib/access.js";

const limitBytes = 5 * 1024 * 1024;
const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

function contentType(bytes) {
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46
    && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
  if (bytes.length >= 8 && bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10") return "image/png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  return null;
}

export async function onRequestPost({ request, env }) {
  const denied = await requireAdmin(request, env);
  if (denied) return denied;
  if (!env.PRODUCT_PHOTOS) return Response.json({ error: "photo_storage_unavailable" }, { status: 503, headers });
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > limitBytes + 16384) return Response.json({ error: "file_too_large" }, { status: 413, headers });
  let form;
  try { form = await request.formData(); } catch { return Response.json({ error: "invalid_upload" }, { status: 400, headers }); }
  const file = form.get("file");
  const productId = form.get("productId");
  const variantIdValue = form.get("variantId");
  const variantId = typeof variantIdValue === "string" && variantIdValue ? variantIdValue : null;
  if (!(file instanceof File) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(productId ?? "") || file.size < 1 || file.size > limitBytes) {
    return Response.json({ error: "invalid_upload" }, { status: 400, headers });
  }
  const product = await env.DB.prepare("SELECT id FROM products WHERE id=?").bind(productId).first();
  if (!product) return Response.json({ error: "product_not_found" }, { status: 404, headers });
  if (variantId) {
    const variant = await env.DB.prepare("SELECT id FROM variants WHERE id=? AND product_id=?").bind(variantId, productId).first();
    if (!variant) return Response.json({ error: "variant_not_found" }, { status: 400, headers });
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = contentType(bytes);
  if (!type) return Response.json({ error: "unsupported_image" }, { status: 415, headers });
  const r2Key = `products/${productId}/${crypto.randomUUID()}.${type === "image/webp" ? "webp" : type === "image/png" ? "png" : "jpg"}`;
  await env.PRODUCT_PHOTOS.put(r2Key, bytes, { httpMetadata: { contentType: type, cacheControl: "public, max-age=31536000, immutable" } });
  const imageId = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO product_images (id,product_id,variant_id,r2_key,local_path,label_en,label_bn,sort_order) SELECT ?,?,?,?,?,?,?,COALESCE(MAX(sort_order),0)+10 FROM product_images WHERE product_id=?")
    .bind(imageId, productId, variantId, r2Key, `/images/${r2Key}`, "Product photo", "পণ্যের ছবি", productId).run();
  return Response.json({ id: imageId, r2Key, src: `/images/${r2Key}`, contentType: type }, { status: 201, headers });
}
