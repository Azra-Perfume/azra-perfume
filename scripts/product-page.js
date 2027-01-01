import { cart } from "./cart-store.js";

const translations = {
  "Shop": "দোকান", "Combos": "কম্বো", "About": "আমাদের সম্পর্কে", "Collection": "সংগ্রহ",
  "Visual Study": "ছবির গ্যালারি", "Five studio and natural-light perspectives.": "স্টুডিও ও প্রাকৃতিক আলোয় পাঁচটি ছবি।",
  "Select any frame below to inspect the 6ml and 10ml bottles at full scale.": "৬ ও ১০ মিলি বোতল বড় করে দেখতে নিচের ছবি বেছে নিন।",
  "Two bottle sizes, one transparent price.": "দুই সাইজ, স্বচ্ছ দাম।", "Select Bottle Size": "বোতলের সাইজ বেছে নিন",
  "Choose 6ml or 10ml": "৬ বা ১০ মিলি বেছে নিন", "Quantity": "পরিমাণ", "Order Now": "অর্ডার করুন",
  "Order via WhatsApp": "WhatsApp-এ অর্ডার করুন", "Message on WhatsApp": "WhatsApp-এ বার্তা দিন",
  "Curated Sets": "বাছাই করা সেট", "Explore All Combos": "সব কম্বো দেখুন",
  "Continue Exploring": "আরও ঘুরে দেখুন", "The other four editions.": "অন্য চারটি সুগন্ধি।",
  "Need help choosing between 6ml and 10ml or building a gift set?": "সাইজ বা উপহারের সেট বাছতে সাহায্য লাগবে?",
  "Need help choosing between 6ml and 10ml?": "সাইজ বাছতে সাহায্য লাগবে?",
  "Cash on Delivery": "ক্যাশ অন ডেলিভারি", "Delivery charges are extra": "ডেলিভারি চার্জ আলাদা",
  "Edition Notes": "সংস্করণের তথ্য", "Two bottle sizes, one transparent price.": "দুই সাইজ, স্বচ্ছ দাম।",
  "Select any frame below to inspect the 6ml and 10ml bottles at full scale.": "৬ ও ১০ মিলি বোতল বড় করে দেখতে নিচের ছবি বেছে নিন।",
  "Please select 6ml or 10ml before ordering.": "অর্ডারের আগে ৬ বা ১০ মিলি বেছে নিন।",
  "Inspect": "দেখুন", "Inspect Full View": "বড় করে দেখুন", "Previous": "আগেরটি", "Next": "পরেরটি",
  "Delivery charges extra": "ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে", "Delivery charge confirmed by phone": "ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে",
  "All individual fragrances Tk 399. Delivery charges are extra.": "সব সুগন্ধি ৬ ও ১০ মিলি সাইজে পাওয়া যায়। ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে।",
  "Both 6ml and 10ml editions are offered at Tk 399 each.": "৬ ও ১০ মিলি—দুই সাইজই পাওয়া যায়।",
  "6ml & 10ml Sizes": "৬ ও ১০ মিলি সাইজ", "All 5 Collection": "সব ৫টি সুগন্ধি",
  "Combo Savings": "কম্বো সাশ্রয়", "Daily Signature Duo": "দৈনিক সিগনেচার ডুও",
  "Need help choosing between 6ml and 10ml or building a gift set?": "সাইজ বা উপহারের সেট বাছতে সাহায্য লাগবে?",
  "Need help choosing between 6ml and 10ml?": "সাইজ বাছতে সাহায্য লাগবে?",
  "Order directly for Cash on Delivery, or message us on WhatsApp.": "ক্যাশ অন ডেলিভারিতে অর্ডার করুন, অথবা WhatsApp-এ বার্তা দিন।",
  "Order directly on our website and pay when your parcel arrives.": "ওয়েবসাইটে অর্ডার করুন এবং পণ্য পৌঁছালে মূল্য দিন।",
  "Order directly on the website for Cash on Delivery, or message us on WhatsApp for personal assistance.": "ক্যাশ অন ডেলিভারিতে ওয়েবসাইটে অর্ডার করুন, অথবা ব্যক্তিগত সহায়তার জন্য WhatsApp-এ বার্তা দিন।",
};
const money = (amount) => `Tk ${Number(amount).toLocaleString("en-BD")}`;
const slug = location.pathname.split("/").filter(Boolean).at(-1);
let catalogue;
let product;
let language = "en";
let size = null;
let quantity = 1;
let galleryIndex = 0;

function setText(node, value) {
  if (!node) return;
  const icon = [...node.children].find((child) => child.classList.contains("material-symbols-outlined"));
  node.replaceChildren(document.createTextNode(value));
  if (icon) node.append(" ", icon);
}

function productImage(kind) {
  const images = product.images;
  if (kind === "pair") return images.find((image) => !image.variantSizeMl) || images[0];
  if (kind === "6studio") return images.find((image) => image.variantSizeMl === 6 && /studio/i.test(image.label.en)) || { src: `/assets/products/${slug}/${slug}-6-studio.webp`, label: { en: "6ml Studio", bn: "৬ মিলি স্টুডিও" } };
  if (kind === "10studio") return images.find((image) => image.variantSizeMl === 10 && /studio/i.test(image.label.en)) || images.find((image) => image.variantSizeMl === 10);
  const variantSize = kind.startsWith("6") ? 6 : 10;
  return images.find((image) => image.variantSizeMl === variantSize && /original/i.test(image.label.en)) || images.find((image) => image.variantSizeMl === variantSize);
}

function updateProductImages() {
  const kinds = ["pair", "10studio", "6studio", "10original", "6original"];
  const gallery = kinds.map(productImage).filter(Boolean);
  const sourceByAlt = (alt) => {
    const lower = alt.toLowerCase();
    if (lower.includes("6ml and 10ml") || lower.includes("pair")) return productImage("pair");
    if (lower.includes("6ml studio")) return productImage("6studio");
    if (lower.includes("10ml studio")) return productImage("10studio");
    if (lower.includes("6ml")) return productImage("6original");
    if (lower.includes("10ml")) return productImage("10original");
    if (lower.includes(product.name.en.toLowerCase())) return productImage("pair");
    return null;
  };
  document.querySelectorAll("#product-desktop-layout img, #product-mobile-layout img").forEach((image) => {
    const match = sourceByAlt(image.alt || "");
    if (match) image.src = match.src;
  });
  document.querySelectorAll("[data-gallery-select]").forEach((button) => {
    const index = Number(button.dataset.gallerySelect);
    button.addEventListener("click", () => {
      galleryIndex = index;
      const selected = gallery[index] || gallery[0];
      document.querySelectorAll("[data-gallery-main]").forEach((image) => { image.src = selected.src; });
    });
  });
  document.querySelectorAll("#product-desktop-layout [id$='hero-qty'], #product-mobile-layout [id$='hero-qty']").forEach((node) => { node.dataset.quantityValue = ""; node.textContent = quantity; });
  document.querySelectorAll("#product-desktop-layout, #product-mobile-layout").forEach((root) => {
    const gallerySection = [...root.querySelectorAll("section")].find((section) => [...section.querySelectorAll("h2")].some((heading) => /Five studio|five studio/i.test(heading.textContent)));
    const images = [...(gallerySection?.querySelectorAll("button img") || [])];
    images.forEach((image, index) => {
      image.dataset.galleryMain = "";
      image.closest("button").dataset.gallerySelect = String(index);
      image.closest("button").addEventListener("click", () => {
        galleryIndex = index;
        const dialog = root.querySelector("dialog");
        const lightboxImage = dialog?.querySelector("img");
        if (lightboxImage) lightboxImage.src = image.src;
        if (dialog?.showModal) dialog.showModal();
      });
    });
    const dialog = root.querySelector("dialog");
    dialog?.querySelector("[data-lightbox-close]")?.addEventListener("click", () => dialog.close());
    dialog?.querySelector("[data-lightbox-previous]")?.addEventListener("click", () => moveLightbox(root, -1));
    dialog?.querySelector("[data-lightbox-next]")?.addEventListener("click", () => moveLightbox(root, 1));
  });
  document.querySelectorAll("[data-delivery-note]").forEach((node) => { node.textContent = language === "en" ? "Delivery charge confirmed by phone" : "ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে"; });
}

function moveLightbox(root, direction) {
  const images = [...root.querySelectorAll("[data-gallery-main]")];
  if (!images.length) return;
  galleryIndex = (galleryIndex + direction + images.length) % images.length;
  const image = root.querySelector("dialog img");
  if (image) image.src = images[galleryIndex].src;
  const caption = root.querySelector("dialog [id$='lb-caption']");
  if (caption) caption.textContent = `0${galleryIndex + 1} · ${images[galleryIndex].alt}`;
}

function productVariant(sizeMl) {
  return product.variants.find((variant) => Number(variant.sizeMl) === Number(sizeMl));
}

function renderComboCards() {
  const section = [...document.querySelectorAll("section")].find((node) => [...node.querySelectorAll("h2")].some((heading) => /curated sets|curated combo/i.test(heading.textContent)));
  const grid = section?.querySelector(".grid");
  if (!grid) return;
  const relevant = catalogue.combos.filter((combo) => combo.productIds?.includes(product.id) || combo.pickCount).slice(0, 3);
  grid.replaceChildren(...relevant.map((combo) => {
    const card = document.createElement("article");
    card.className = "bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm";
    const items = combo.productIds?.map((id) => catalogue.products.find((row) => row.id === id)?.name?.[language]).filter(Boolean) || [];
    const description = combo.pickCount
      ? (language === "en" ? `Choose any ${combo.pickCount} fragrances in 6ml or 10ml.` : `৬ বা ১০ মিলির যেকোনো ${combo.pickCount}টি সুগন্ধি বেছে নিন।`)
      : items.join(" + ");
    card.innerHTML = `<p class="font-mono text-mono-sm uppercase">${combo.pickCount ? `${combo.pickCount}-BOTTLE SET` : `${items.length}-BOTTLE SET`}</p><h3 class="font-headline text-headline-sm"></h3><p class="font-body text-body-md"></p><strong class="font-headline text-headline-sm"></strong><a class="bg-light-primary text-light-on-primary px-gutter-lg py-gutter-md text-center" href="/checkout/"></a>`;
    card.querySelector("h3").textContent = combo.name[language] || combo.name.en;
    card.querySelector("p.font-body").textContent = description;
    card.querySelector("strong").textContent = money(combo.priceBdt);
    const button = card.querySelector("a");
    button.textContent = language === "en" ? "Order Now" : "অর্ডার করুন";
    button.dataset.comboId = combo.id;
    button.addEventListener("click", (event) => {
      event.preventDefault();
      const selectedIds = combo.productIds?.length ? combo.productIds : [product.id, ...catalogue.products.filter((row) => row.id !== product.id).map((row) => row.id)].slice(0, combo.pickCount);
      cart.addCombo(combo.id, selectedIds.map((productId) => ({ productId, sizeMl: size || 10 })));
      location.assign("/checkout/");
    });
    return card;
  }));
}

function updateSizeButtons() {
  document.querySelectorAll("[data-select-size]").forEach((button) => {
    const selected = Number(button.dataset.selectSize) === size;
    button.setAttribute("aria-pressed", String(selected));
    button.textContent = `${button.dataset.selectSize}ml — ${money(productVariant(button.dataset.selectSize)?.priceBdt || 0)}`;
    button.classList.toggle("bg-light-primary", selected);
    button.classList.toggle("text-light-on-primary", selected);
    button.classList.toggle("border-light-primary", selected);
  });
  document.querySelectorAll("#product-desktop-layout [data-price-display], #product-mobile-layout [data-price-display]").forEach((node) => { node.textContent = money(productVariant(size || 6)?.priceBdt || 0); });
}

function updateLanguage() {
  document.documentElement.lang = language;
  document.querySelectorAll("[data-product-name]").forEach((node) => { node.textContent = product.name[language] || product.name.en; });
  document.querySelectorAll("[data-product-description]").forEach((node) => { node.textContent = product.description[language] || product.description.en; });
  document.querySelectorAll("[data-language-toggle]").forEach((node) => { node.textContent = language === "en" ? "বাংলা" : "English"; });
  document.querySelectorAll("#product-desktop-layout, #product-mobile-layout").forEach((root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node._azraEnglish) {
        node._azraLeading = node.nodeValue.match(/^\s*/)?.[0] || "";
        node._azraTrailing = node.nodeValue.match(/\s*$/)?.[0] || "";
        node._azraEnglish = node.nodeValue.trim();
      }
      const translated = translations[node._azraEnglish];
      if (translated) node.nodeValue = `${node._azraLeading}${language === "bn" ? translated : node._azraEnglish}${node._azraTrailing}`;
    }
  });
  renderComboCards();
}

function setSize(value) {
  size = Number(value);
  updateSizeButtons();
}

function showOrderError(root) {
  let error = root.querySelector("[data-size-error]");
  if (!error) {
    error = document.createElement("p"); error.dataset.sizeError = "";
    error.className = "text-light-error font-label text-label-md";
    root.querySelector("[data-select-size]")?.parentElement?.after(error);
  }
  error.textContent = language === "en" ? "Choose a bottle size first." : "আগে বোতলের সাইজ বেছে নিন।";
}

function orderNow(root) {
  if (!size) { showOrderError(root); return false; }
  cart.addProduct(product.id, size, quantity);
  location.assign("/checkout/");
  return true;
}

function openWhatsApp(text) {
  const whatsappNumber = catalogue?.settings?.whatsappNumber;
  if (!whatsappNumber || catalogue.settings.showWhatsAppButton === false) return;
  window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
}

function renderDelivery() {
  const settings = catalogue.settings || {};
  const areas = settings.deliveryAreas || [];
  const line = areas.length
    ? areas.map((area) => `${area} ${Number.isInteger(settings.deliveryCharges?.[area]) ? money(settings.deliveryCharges[area]) : ""}`.trim()).join(" · ")
    : (language === "en" ? "Delivery charge confirmed by phone" : "ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে");
  document.querySelectorAll("[data-delivery-note]").forEach((node) => { node.textContent = line; });
}

function wirePage() {
  document.querySelectorAll("[data-select-size]").forEach((button) => button.addEventListener("click", () => setSize(button.dataset.selectSize)));
  document.querySelectorAll("[data-quantity]").forEach((button) => button.addEventListener("click", () => {
    quantity = Math.max(1, Math.min(20, quantity + Number(button.dataset.quantity)));
    document.querySelectorAll("[data-quantity-value]").forEach((node) => { node.textContent = quantity; });
  }));
  document.querySelectorAll("[data-order-now]").forEach((button) => button.addEventListener("click", (event) => { event.preventDefault(); orderNow(button.closest(".azra-product-layout")); }));
  document.querySelectorAll("[data-whatsapp-product]").forEach((button) => button.addEventListener("click", () => {
    if (!size) { showOrderError(button.closest(".azra-product-layout")); return; }
    openWhatsApp(`AZRA order request: ${product.name.en}, ${size}ml, quantity ${quantity}. Tk ${productVariant(size)?.priceBdt || 0} each. Delivery charge confirmed by phone.`);
  }));
  if (catalogue.settings?.showWhatsAppButton === false) document.querySelectorAll("[data-whatsapp-product]").forEach((button) => { button.hidden = true; });
  document.querySelectorAll("[data-language-toggle]").forEach((button) => button.addEventListener("click", () => { language = language === "en" ? "bn" : "en"; updateLanguage(); renderDelivery(); }));
  document.querySelectorAll("[data-related-product]").forEach((anchor) => {
    const linked = catalogue.products.find((row) => row.id === anchor.dataset.relatedProduct);
    if (!linked) return;
    const label = [...anchor.querySelectorAll("h3,h4,p,span")].find((node) => /Tk\s*399/.test(node.textContent));
    if (label) label.textContent = money(linked.variants.find((item) => item.sizeMl === 6)?.priceBdt || 0);
  });
  renderComboCards();
  renderDelivery();
  updateSizeButtons();
}

async function initialize() {
  try {
    const response = await fetch("/api/catalog", { headers: { accept: "application/json" } });
    if (!response.ok) throw new Error("catalogue");
    catalogue = await response.json();
    product = catalogue.products.find((item) => item.id === slug);
    if (!product) throw new Error("product");
    document.title = `${product.name.en} | AZRA Perfume`;
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", product.description.en);
    document.querySelectorAll("#product-desktop-layout span, #product-mobile-layout span, #product-desktop-layout p, #product-mobile-layout p").forEach((node) => {
      if (/^Tk\s*399$/.test(node.textContent.trim())) node.dataset.priceDisplay = "";
      if (/Delivery charges? (are )?extra|Inside Dhaka Tk/i.test(node.textContent)) node.dataset.deliveryNote = "";
    });
    wirePage();
    updateProductImages();
    updateLanguage();
  } catch {
    document.querySelectorAll("main").forEach((main) => { main.innerHTML = "<p>Catalogue temporarily unavailable. Please try again.</p>"; });
  }
}

initialize();
