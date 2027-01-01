import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./admin.css";

const labels = {
  en: { title: "AZRA owner", orders: "Orders", products: "Products", combos: "Combos", settings: "Settings", search: "Order number, name, or phone", filter: "Status", all: "All", new: "New", confirmed: "Confirmed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled", export: "Export CSV", detail: "Order details", save: "Save", ownerNote: "Owner note", items: "Items", area: "Area", subtotal: "Subtotal", delivery: "Delivery", total: "Total", customer: "Customer", phone: "Phone", address: "Address", created: "Created", add: "Add product", name: "Name", description: "Description", colour: "Colour", active: "Active", size: "Size", price: "Price (Tk)", stock: "In stock", photo: "Upload product photo", addCombo: "Add combo", pick: "Pick count", fixed: "Fixed products", whatsapp: "WhatsApp number", areas: "Delivery area | charge (one per line)", showButton: "Show WhatsApp button", saved: "Saved", denied: "Admin access is required. Open this page through the protected AZRA admin address.", failed: "Could not load or save this information.", select: "Select an order", language: "বাংলা", dashboard: "Dashboard" },
  bn: { title: "AZRA মালিক", orders: "অর্ডার", products: "পণ্য", combos: "কম্বো", settings: "সেটিংস", search: "অর্ডার নম্বর, নাম বা ফোন", filter: "অবস্থা", all: "সব", new: "নতুন", confirmed: "নিশ্চিত", shipped: "পাঠানো হয়েছে", delivered: "পৌঁছেছে", cancelled: "বাতিল", export: "CSV ডাউনলোড", detail: "অর্ডারের তথ্য", save: "সংরক্ষণ", ownerNote: "মালিকের নোট", items: "পণ্যসমূহ", area: "এলাকা", subtotal: "উপমোট", delivery: "ডেলিভারি", total: "মোট", customer: "গ্রাহক", phone: "ফোন", address: "ঠিকানা", created: "তারিখ", add: "পণ্য যোগ করুন", name: "নাম", description: "বর্ণনা", colour: "রং", active: "সক্রিয়", size: "সাইজ", price: "দাম (টাকা)", stock: "স্টকে আছে", photo: "পণ্যের ছবি দিন", addCombo: "কম্বো যোগ করুন", pick: "পছন্দের সংখ্যা", fixed: "নির্দিষ্ট পণ্য", whatsapp: "WhatsApp নম্বর", areas: "ডেলিভারি এলাকা | চার্জ (প্রতি লাইনে একটি)", showButton: "WhatsApp বোতাম দেখান", saved: "সংরক্ষিত হয়েছে", denied: "অ্যাডমিন প্রবেশাধিকার প্রয়োজন। সুরক্ষিত AZRA অ্যাডমিন ঠিকানা দিয়ে খুলুন।", failed: "তথ্য লোড বা সংরক্ষণ করা যায়নি।", select: "একটি অর্ডার বেছে নিন", language: "English", dashboard: "ড্যাশবোর্ড" },
};
const emptyProduct = () => ({ id: "", name: { en: "", bn: "" }, description: { en: "", bn: "" }, colour: "olive", active: true, sortOrder: 100, variants: [{ sizeMl: 6, priceBdt: 0, inStock: true }, { sizeMl: 10, priceBdt: 0, inStock: true }] });

async function api(path, options = {}) {
  const response = await fetch(`/api/admin/${path}`, { ...options, headers: { ...(options.body instanceof FormData ? {} : { "content-type": "application/json" }), ...(options.headers || {}) } });
  let body;
  try { body = await response.json(); } catch { body = {}; }
  if (!response.ok) throw new Error(response.status === 403 ? "denied" : body.error || "failed");
  return body;
}

function Admin() {
  const [lang, setLang] = useState("en");
  const [tab, setTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [order, setOrder] = useState(null);
  const [products, setProducts] = useState([]);
  const [combos, setCombos] = useState([]);
  const [settings, setSettings] = useState({ whatsappNumber: "8801325996717", showWhatsAppButton: true, deliveryAreas: [] });
  const [product, setProduct] = useState(emptyProduct());
  const [combo, setCombo] = useState({ id: "", name: { en: "", bn: "" }, priceBdt: 0, active: true, sortOrder: 100, productIds: [] });
  const [status, setStatus] = useState("");
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [newCount, setNewCount] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const t = labels[lang];

  async function loadOrders() {
    try { const result = await api(`orders?status=${encodeURIComponent(filter)}&q=${encodeURIComponent(search)}`); setOrders(result.orders); setNewCount(result.newCount); setError(""); }
    catch (cause) { setError(cause.message); }
  }
  async function loadCatalogue() {
    try {
      const result = await api("catalog"); setProducts(result.products); setCombos(result.combos);
      setSettings({ whatsappNumber: result.settings.whatsapp_number || "8801325996717", showWhatsAppButton: result.settings.show_whatsapp_button !== false,
        deliveryAreas: Object.entries(result.settings.delivery_charges || {}).map(([name, chargeBdt]) => ({ name, chargeBdt })) }); setError("");
    } catch (cause) { setError(cause.message); }
  }
  useEffect(() => { loadOrders(); loadCatalogue(); }, []);
  useEffect(() => { if (tab === "orders") loadOrders(); }, [filter, search]);

  async function openOrder(id) {
    try { setOrder(await api(`orders?id=${encodeURIComponent(id)}`)); setError(""); }
    catch (cause) { setError(cause.message); }
  }
  async function saveOrder() {
    try { await api("orders", { method: "PATCH", body: JSON.stringify({ id: order.id, status: order.status, ownerNote: order.owner_note }) }); await openOrder(order.id); await loadOrders(); setNotice(t.saved); }
    catch (cause) { setError(cause.message); }
  }
  async function saveProduct(event) {
    event?.preventDefault();
    try { await api("catalog", { method: "POST", body: JSON.stringify(product) }); await loadCatalogue(); setNotice(t.saved); }
    catch (cause) { setError(cause.message); }
  }
  async function uploadPhoto(file) {
    try {
      const bitmap = await createImageBitmap(file);
      const ratio = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas"); canvas.width = Math.round(bitmap.width * ratio); canvas.height = Math.round(bitmap.height * ratio);
      canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
      const webp = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.84));
      if (!product.id || !webp) throw new Error("failed");
      await api("catalog", { method: "POST", body: JSON.stringify(product) });
      const form = new FormData(); form.set("productId", product.id); form.set("file", webp, "product.webp");
      const result = await api("photos", { method: "POST", body: form });
      await loadCatalogue(); setNotice(result.src);
    } catch (cause) { setError(cause.message); }
  }
  async function saveCombo(event) {
    event.preventDefault();
    const payload = { ...combo, productIds: combo.pickCount ? undefined : combo.productIds };
    try { await api("combos", { method: "POST", body: JSON.stringify(payload) }); await loadCatalogue(); setNotice(t.saved); }
    catch (cause) { setError(cause.message); }
  }
  async function saveSettings(event) {
    event.preventDefault();
    try { await api("settings", { method: "POST", body: JSON.stringify(settings) }); await loadCatalogue(); setNotice(t.saved); }
    catch (cause) { setError(cause.message); }
  }
  function updateProduct(field, value) { setProduct((current) => ({ ...current, [field]: value })); }
  function updateVariant(index, field, value) { setProduct((current) => ({ ...current, variants: current.variants.map((variant, row) => row === index ? { ...variant, [field]: value } : variant) })); }

  return <main className="admin-shell">
    <header className="admin-head"><h1>{t.title}</h1><button onClick={() => setLang(lang === "en" ? "bn" : "en")}>{t.language}</button></header>
    {error && <p className="admin-alert" role="alert">{error === "denied" ? t.denied : t.failed}</p>}{notice && <p className="admin-notice">{notice}</p>}
    <nav className="admin-tabs">{["orders", "products", "combos", "settings"].map((item) => <button className={tab === item ? "selected" : ""} key={item} onClick={() => setTab(item)}>{t[item]}{item === "orders" && newCount > 0 ? ` · ${newCount}` : ""}</button>)}</nav>
    {tab === "orders" && <section className="orders-layout"><aside className="admin-panel order-list"><div className="admin-list-tools"><input aria-label={t.search} placeholder={t.search} value={search} onChange={(event) => setSearch(event.target.value)} /><select aria-label={t.filter} value={filter} onChange={(event) => setFilter(event.target.value)}><option value="">{t.all}</option>{["new", "confirmed", "shipped", "delivered", "cancelled"].map((value) => <option key={value}>{value}</option>)}</select><a href="/api/admin/orders?format=csv">{t.export}</a></div>
      {orders.map((item) => <button key={item.id} className={`order-row ${order?.id === item.id ? "selected" : ""}`} onClick={() => openOrder(item.id)}><strong>{item.order_number}</strong><span>{item.customer_name} · {item.phone}</span><span>{item.status} · Tk {item.total_bdt ?? `${item.subtotal_bdt}+delivery`}</span><small>{new Date(item.created_at).toLocaleString()}</small></button>)}</aside>
      <section className="admin-panel order-detail"><h2>{t.detail}</h2>{order ? <><div className="order-customer"><strong>{order.customer_name}</strong><a href={`tel:${order.phone}`}>{order.phone}</a><a href={`https://wa.me/${order.phone.replace(/^0/, "88")}`}>WhatsApp</a><p>{order.address}</p><p>{order.area}</p><small>{order.created_at}</small></div>
        <h3>{t.items}</h3>{order.items.map((item, index) => <p key={index}>{item.name_snapshot} {item.size_ml ? `· ${item.size_ml}ml` : ""} · {item.quantity} × Tk {item.unit_price_bdt}{item.selection_snapshot ? ` · ${item.selection_snapshot}` : ""}</p>)}
        <p>{t.subtotal}: Tk {order.subtotal_bdt}</p><p>{t.delivery}: {order.delivery_bdt == null ? "confirmed by phone" : `Tk ${order.delivery_bdt}`}</p><strong>{t.total}: {order.total_bdt == null ? "confirmed by phone" : `Tk ${order.total_bdt}`}</strong>
        <label>{t.filter}<select value={order.status} onChange={(event) => setOrder({ ...order, status: event.target.value })}>{["new", "confirmed", "shipped", "delivered", "cancelled"].map((value) => <option key={value}>{value}</option>)}</select></label>
        <label>{t.ownerNote}<textarea value={order.owner_note || ""} onChange={(event) => setOrder({ ...order, owner_note: event.target.value })} maxLength="1000" /></label><button className="primary" onClick={saveOrder}>{t.save}</button>
        </> : <p>{t.select}</p>}</section></section>}
    {tab === "products" && <section className="admin-panel"><div className="admin-two-col"><div><h2>{t.products}</h2><div className="admin-cards">{products.map((item) => <button key={item.id} className="admin-card" onClick={() => { setProduct(structuredClone(item)); setNotice(""); }}><strong>{item.name[lang]}</strong><span>{item.active ? t.active : "Inactive"} · {item.variants.map((variant) => `${variant.sizeMl}ml Tk${variant.priceBdt}`).join(" / ")}</span></button>)}</div><button onClick={() => setProduct(emptyProduct())}>{t.add}</button></div>
      <form className="admin-form" onSubmit={saveProduct}><h2>{product.id || t.add}</h2><label>ID<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={product.id} onChange={(event) => updateProduct("id", event.target.value)} /></label>
        {[["name", "en", "English name"], ["name", "bn", "বাংলা নাম"], ["description", "en", "English description"], ["description", "bn", "বাংলা বর্ণনা"]].map(([group, key, title]) => <label key={`${group}-${key}`}>{title}<textarea required value={product[group][key]} onChange={(event) => setProduct({ ...product, [group]: { ...product[group], [key]: event.target.value } })} /></label>)}
        <label>{t.colour}<select value={product.colour} onChange={(event) => updateProduct("colour", event.target.value)}>{["olive", "stone", "rose", "sage", "sand"].map((value) => <option key={value}>{value}</option>)}</select></label>
        <label className="check"><input type="checkbox" checked={product.active} onChange={(event) => updateProduct("active", event.target.checked)} />{t.active}</label>
        {product.variants.map((variant, index) => <fieldset key={variant.sizeMl}><legend>{t.size} {variant.sizeMl}ml</legend><label>{t.price}<input type="number" min="0" step="1" value={variant.priceBdt} onChange={(event) => updateVariant(index, "priceBdt", Number(event.target.value))} /></label><label className="check"><input type="checkbox" checked={variant.inStock} onChange={(event) => updateVariant(index, "inStock", event.target.checked)} />{t.stock}</label></fieldset>)}
        <button className="primary">{t.save}</button><label>{t.photo}<input type="file" accept="image/*" onChange={(event) => event.target.files?.[0] && uploadPhoto(event.target.files[0])} /></label><div className="photo-list">{product.images?.map((image) => <img key={image.id} src={image.src || image.localPath} alt={image.label?.[lang] || "Product"} />)}</div>
      </form></div></section>}
    {tab === "combos" && <section className="admin-panel admin-two-col"><div><h2>{t.combos}</h2>{combos.map((item) => <button className="admin-card" key={item.id} onClick={() => setCombo(structuredClone(item))}><strong>{item.name[lang]}</strong><span>Tk {item.priceBdt} · {item.active ? t.active : "Inactive"}</span></button>)}<button onClick={() => setCombo({ id: "", name: { en: "", bn: "" }, priceBdt: 0, active: true, sortOrder: 100, productIds: [] })}>{t.addCombo}</button></div>
      <form className="admin-form" onSubmit={saveCombo}><label>ID<input required value={combo.id} onChange={(event) => setCombo({ ...combo, id: event.target.value })} /></label><label>{t.name} (English)<input required value={combo.name.en} onChange={(event) => setCombo({ ...combo, name: { ...combo.name, en: event.target.value } })} /></label><label>{t.name} (বাংলা)<input required value={combo.name.bn} onChange={(event) => setCombo({ ...combo, name: { ...combo.name, bn: event.target.value } })} /></label><label>{t.price}<input type="number" min="0" value={combo.priceBdt} onChange={(event) => setCombo({ ...combo, priceBdt: Number(event.target.value) })} /></label>
        <label>{t.pick}<input type="number" min="1" max="100" value={combo.pickCount || ""} onChange={(event) => setCombo({ ...combo, pickCount: event.target.value ? Number(event.target.value) : undefined, productIds: [] })} /></label>
        {!combo.pickCount && <fieldset><legend>{t.fixed}</legend>{products.filter((item) => item.active).map((item) => <label className="check" key={item.id}><input type="checkbox" checked={combo.productIds?.includes(item.id) || false} onChange={(event) => setCombo({ ...combo, productIds: event.target.checked ? [...(combo.productIds || []), item.id] : combo.productIds.filter((id) => id !== item.id) })} />{item.name[lang]}</label>)}</fieldset>}
        <label className="check"><input type="checkbox" checked={combo.active} onChange={(event) => setCombo({ ...combo, active: event.target.checked })} />{t.active}</label><button className="primary">{t.save}</button>
      </form></section>}
    {tab === "settings" && <form className="admin-panel admin-form settings-form" onSubmit={saveSettings}><h2>{t.settings}</h2><label>{t.whatsapp}<input value={settings.whatsappNumber} onChange={(event) => setSettings({ ...settings, whatsappNumber: event.target.value })} /></label><label className="check"><input type="checkbox" checked={settings.showWhatsAppButton} onChange={(event) => setSettings({ ...settings, showWhatsAppButton: event.target.checked })} />{t.showButton}</label>
      <label>{t.areas}<textarea value={settings.deliveryAreas.map((area) => `${area.name} | ${area.chargeBdt}`).join("\n")} onChange={(event) => setSettings({ ...settings, deliveryAreas: event.target.value.split("\n").filter(Boolean).map((row) => { const [name, charge] = row.split("|"); return { name: name?.trim() || "", chargeBdt: Number(charge?.trim()) }; }) })} placeholder="Dhaka | 80" /></label><button className="primary">{t.save}</button>
    </form>}
  </main>;
}

createRoot(document.getElementById("admin-root")).render(<Admin />);
