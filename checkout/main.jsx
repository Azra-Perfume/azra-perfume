import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { cart } from "../scripts/cart-store.js";
import "./checkout.css";

const copy = {
  en: { back: "← Back to AZRA", title: "Your order", empty: "Your cart is empty.", remove: "Remove", qty: "Quantity", details: "Delivery details", name: "Full name", phone: "BD mobile number", address: "Full address", area: "Delivery area", note: "Optional note", subtotal: "Subtotal", delivery: "Delivery", deliveryUnknown: "Delivery charge confirmed by phone", total: "Total", place: "Place COD order", placing: "Submitting…", privacy: "We collect your name, mobile number, address, delivery area and optional note to process and deliver this order.", success: "Order request received", status: "Your order request has been saved. AZRA will contact you to confirm it.", error: "Please review your details and try again.", unavailable: "An item is unavailable or out of stock. Refresh your cart and try again.", noCatalog: "The catalogue could not be loaded. Please try again shortly.", required: "Please complete the required fields.", phoneError: "Enter a valid Bangladesh mobile number, such as 01712345678.", order: "Order", language: "বাংলা", product: "Product", combo: "Combo", size: "Size", whatsapp: "Continue on WhatsApp", securityMissing: "Checkout security is not configured yet.", challenge: "Complete the security check before placing your order." },
  bn: { back: "← AZRA-তে ফিরুন", title: "আপনার অর্ডার", empty: "আপনার কার্ট খালি।", remove: "সরান", qty: "পরিমাণ", details: "ডেলিভারির তথ্য", name: "পুরো নাম", phone: "বাংলাদেশি মোবাইল নম্বর", address: "সম্পূর্ণ ঠিকানা", area: "ডেলিভারি এলাকা", note: "অতিরিক্ত নোট (ঐচ্ছিক)", subtotal: "উপমোট", delivery: "ডেলিভারি", deliveryUnknown: "ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে", total: "মোট", place: "ক্যাশ অন ডেলিভারি অর্ডার করুন", placing: "পাঠানো হচ্ছে…", privacy: "অর্ডারটি প্রক্রিয়া ও পৌঁছে দিতে আপনার নাম, মোবাইল নম্বর, ঠিকানা, এলাকা এবং ঐচ্ছিক নোট নেওয়া হবে।", success: "অর্ডারের অনুরোধ গ্রহণ করা হয়েছে", status: "আপনার অর্ডারের অনুরোধ সংরক্ষণ করা হয়েছে। নিশ্চিত করতে AZRA আপনার সঙ্গে যোগাযোগ করবে।", error: "তথ্যগুলো যাচাই করে আবার চেষ্টা করুন।", unavailable: "একটি পণ্য পাওয়া যাচ্ছে না বা স্টকে নেই। কার্ট রিফ্রেশ করে চেষ্টা করুন।", noCatalog: "ক্যাটালগ লোড হয়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।", required: "প্রয়োজনীয় তথ্যগুলো পূরণ করুন।", phoneError: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন, যেমন 01712345678।", order: "অর্ডার", language: "English", product: "পণ্য", combo: "কম্বো", size: "সাইজ", whatsapp: "WhatsApp-এ চালিয়ে যান", securityMissing: "চেকআউট নিরাপত্তা এখনো কনফিগার করা হয়নি।", challenge: "অর্ডার দেওয়ার আগে নিরাপত্তা যাচাই সম্পন্ন করুন।" },
};

function Checkout() {
  const [lang, setLang] = useState("en");
  const [items, setItems] = useState(cart.getItems());
  const [catalogue, setCatalogue] = useState(null);
  const [customer, setCustomer] = useState({ name: "", phone: "", address: "", area: "", note: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(null);
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileWidget = useRef(null);
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || "";
  const t = copy[lang];

  useEffect(() => {
    const update = (event) => setItems(event.detail || cart.getItems());
    window.addEventListener("azra-cart-updated", update);
    fetch("/api/catalog", { headers: { accept: "application/json" } }).then((response) => {
      if (!response.ok) throw new Error("catalog");
      return response.json();
    }).then(setCatalogue).catch(() => setError("catalog"));
    return () => window.removeEventListener("azra-cart-updated", update);
  }, []);

  useEffect(() => {
    if (!turnstileSiteKey) return;
    if (!window.turnstile) {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true; script.defer = true;
      document.head.appendChild(script);
      script.onload = () => {
        if (!window.turnstile || !document.getElementById("turnstile-widget")) return;
        turnstileWidget.current = window.turnstile.render("#turnstile-widget", { sitekey: turnstileSiteKey,
          callback: setTurnstileToken, "expired-callback": () => setTurnstileToken(""), "error-callback": () => setTurnstileToken("") });
      };
    } else turnstileWidget.current = window.turnstile.render("#turnstile-widget", { sitekey: turnstileSiteKey,
      callback: setTurnstileToken, "expired-callback": () => setTurnstileToken(""), "error-callback": () => setTurnstileToken("") });
  }, [turnstileSiteKey]);

  const priced = useMemo(() => {
    if (!catalogue) return [];
    return items.map((item) => {
      if (item.type === "product") {
        const product = catalogue.products.find((row) => row.id === item.productId);
        const variant = product?.variants.find((row) => row.sizeMl === Number(item.sizeMl));
        return { ...item, label: product?.name?.[lang] ?? product?.name?.en ?? item.productId,
          amount: variant?.priceBdt ?? 0, unavailable: !variant?.inStock };
      }
      const combo = catalogue.combos.find((row) => row.id === item.comboId);
      return { ...item, label: combo?.name?.[lang] ?? combo?.name?.en ?? item.comboId,
        amount: combo?.priceBdt ?? 0, unavailable: !combo };
    });
  }, [catalogue, items, lang]);
  const subtotal = priced.reduce((sum, item) => sum + item.amount * item.quantity, 0);
  const deliveryCharge = Number.isInteger(catalogue?.settings?.deliveryCharges?.[customer.area]) ? catalogue.settings.deliveryCharges[customer.area] : null;
  const money = (amount) => lang === "en" ? `Tk ${Number(amount).toLocaleString("en-US")}` : `৳ ${String(amount).replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[digit])}`;

  function update(field, value) { setCustomer((current) => ({ ...current, [field]: value })); }
  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!customer.name.trim() || !customer.address.trim() || !customer.area.trim() || !/^01[3-9]\d{8}$/.test(customer.phone.trim())) {
      setError(!/^01[3-9]\d{8}$/.test(customer.phone.trim()) ? "phone" : "required");
      return;
    }
    if (priced.some((item) => item.unavailable)) { setError("unavailable"); return; }
    if (!turnstileSiteKey) { setError("securityMissing"); return; }
    if (!turnstileToken) { setError("challenge"); return; }
    setBusy(true);
    try {
      const response = await fetch("/api/orders", { method: "POST", headers: { "content-type": "application/json", "idempotency-key": idempotencyKey },
        body: JSON.stringify({ customer, lines: items, turnstileToken }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "order");
      setOrder(result);
      setTurnstileToken("");
      if (window.turnstile && turnstileWidget.current !== null) window.turnstile.reset(turnstileWidget.current);
      cart.clear();
    } catch (cause) {
      setError(cause.message === "items_unavailable" ? "unavailable" : cause.message === "challenge_failed" ? "challenge" : "submit");
    } finally { setBusy(false); }
  }

  return <main className="checkout-shell">
    <header className="checkout-head"><a href="/">AZRA</a><button type="button" onClick={() => setLang(lang === "en" ? "bn" : "en")}>{t.language}</button></header>
    <a className="checkout-back" href="/">{t.back}</a>
    <h1>{order ? t.success : t.title}</h1>
    {error && <p className="checkout-alert" role="alert">{error === "catalog" ? t.noCatalog : error === "phone" ? t.phoneError : error === "required" ? t.required : error === "unavailable" ? t.unavailable : error === "challenge" ? t.challenge : error === "securityMissing" ? t.securityMissing : t.error}</p>}
    {order ? <section className="checkout-success"><p className="order-number">{t.order} {order.orderNumber}</p><p>{t.status}</p>
      <p>{t.subtotal}: {money(order.subtotal)}</p><p>{t.delivery}: {order.delivery === null ? t.deliveryUnknown : money(order.delivery)}</p>
      {order.total !== null && <strong>{t.total}: {money(order.total)}</strong>}
      {catalogue?.settings?.showWhatsAppButton !== false && <a className="checkout-primary" href={`https://wa.me/${catalogue?.settings?.whatsappNumber || "8801325996717"}?text=${encodeURIComponent(`${t.order} ${order.orderNumber}`)}`}>{t.whatsapp}</a>}
    </section> : <div className="checkout-grid">
      <section className="checkout-panel"><h2>{t.title}</h2>
        {!items.length ? <p>{t.empty}</p> : priced.map((item, index) => <article className="cart-line" key={`${item.type}-${item.productId || item.comboId}-${index}`}>
          <div><strong>{item.label}</strong>{item.type === "product" ? <p>{t.size}: {item.sizeMl}ml</p> : <div className="combo-size-list">{item.items.map((entry, itemIndex) => <label key={entry.productId}>{catalogue?.products.find((product) => product.id === entry.productId)?.name?.[lang] || entry.productId}<select value={entry.sizeMl} onChange={(event) => cart.updateComboSize(index, itemIndex, Number(event.target.value))}><option value="6">6ml</option><option value="10">10ml</option></select></label>)}</div>}
            <span>{money(item.amount)} · {t.qty} {item.quantity}</span></div>
          <div className="cart-line-controls"><input aria-label={t.qty} type="number" min="1" max="20" value={item.quantity} onChange={(event) => cart.updateQuantity(index, Number(event.target.value))} /><button type="button" onClick={() => cart.remove(index)}>{t.remove}</button></div>
        </article>)}
        <dl className="checkout-total"><div><dt>{t.subtotal}</dt><dd>{money(subtotal)}</dd></div><div><dt>{t.delivery}</dt><dd>{deliveryCharge == null ? t.deliveryUnknown : money(deliveryCharge)}</dd></div>
          {deliveryCharge != null && <div><dt>{t.total}</dt><dd>{money(subtotal + deliveryCharge)}</dd></div>}</dl>
      </section>
      <form className="checkout-panel checkout-form" onSubmit={submit}><h2>{t.details}</h2>
        {[['name','name',120],['phone','phone',11],['address','address',500]].map(([field, key, maxLength]) => <label key={field}>{t[key]}<input required maxLength={maxLength} value={customer[field]} onChange={(event) => update(field, event.target.value)} inputMode={field === "phone" ? "tel" : undefined} /></label>)}
        <label>{t.area}{catalogue?.settings?.deliveryAreas?.length ? <select required value={customer.area} onChange={(event) => update("area", event.target.value)}><option value=""></option>{catalogue.settings.deliveryAreas.map((area) => <option key={area} value={area}>{area}</option>)}</select> : <input required maxLength="80" value={customer.area} onChange={(event) => update("area", event.target.value)} />}</label>
        <label>{t.note}<textarea maxLength="500" value={customer.note} onChange={(event) => update("note", event.target.value)} /></label>
        <div id="turnstile-widget" aria-label="Cloudflare Turnstile"></div>
        <p className="privacy-note">{t.privacy}</p>
        <button className="checkout-primary" disabled={busy || !items.length || !catalogue}>{busy ? t.placing : t.place}</button>
      </form>
    </div>}
  </main>;
}

createRoot(document.getElementById("checkout-root")).render(<Checkout />);
