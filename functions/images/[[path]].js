export async function onRequestGet({ request, env, params }) {
  const path = Array.isArray(params.path) ? params.path.join("/") : String(params.path ?? "");
  if (!/^products\/[a-z0-9-]+\/[0-9a-f-]{36}\.(?:webp|png|jpg)$/.test(path) || !env.PRODUCT_PHOTOS || !env.DB) {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  const image = await env.DB.prepare("SELECT p.active FROM product_images i JOIN products p ON p.id=i.product_id WHERE i.r2_key=?").bind(path).first();
  if (!image?.active) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const object = await env.PRODUCT_PHOTOS.get(path);
  if (!object) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const headers = new Headers({ "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800", "X-Content-Type-Options": "nosniff" });
  object.writeHttpMetadata(headers);
  if (object.httpEtag) headers.set("ETag", object.httpEtag);
  if (request.headers.get("if-none-match") === object.httpEtag) return new Response(null, { status: 304, headers });
  return new Response(object.body, { headers });
}
