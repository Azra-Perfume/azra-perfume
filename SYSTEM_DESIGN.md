# AZRA Perfume — System Design Document

| | |
|---|---|
| **Repo** | `Azra-Perfume/azra-perfume` (baseline: commit `da23316`) |
| **Status** | Draft v0.1 — 31 Dec 2026 |
| **Target launch** | 10 Jan 2027 (MVP) |
| **Format note** | Kept as `.md` because `.gitignore` contains `*.pdf`. Export to PDF locally if a printout is needed. |

---

## 1. Executive Summary

AZRA Perfume is today a static, bilingual (English/Bangla) showcase site. It has six products, and every call-to-action opens `https://wa.me/8801325996717` with a prefilled enquiry. There is no backend, no build step, no forms and no cart. Prices, notes, sizes and delivery details are unconfirmed (`TODO.md`).

**The MVP turns the enquiry into a structured order**, without adding a paid service or a traditional server:

1. The customer picks a scent, a size (**6 ml / 10 ml**) and a quantity, then taps **Order Now**.
2. A mandatory form collects name, phone, email, age and delivery address.
3. The browser `POST`s to a **Cloudflare Pages Function** (`/api/orders`). The function verifies Turnstile, validates the input and stores the order in **Cloudflare D1** for later market analysis.
4. The browser opens **WhatsApp** with the order details prefilled. The manager confirms the price and handles **bKash or Cash on Delivery manually** in the chat.
5. If the API fails or is slow, the customer can still open WhatsApp directly with the full details. **No order is lost because of an outage.**

**Design principles**

- **Free tier only**: infrastructure cost is $0 (see §8 for the domain-renewal exception).
- **Keep the existing stack**: vanilla HTML/CSS/JS, no framework, no build step.
- **WhatsApp stays the fulfillment channel**. There is no payment gateway, no user accounts and no admin UI in the MVP.
- **Graceful degradation**: every backend component can fail without blocking a purchase.

**Out of scope for the MVP**: online payment, login or signup, inventory, an order dashboard, email notifications.

---

## 2. High-Level Architecture

```mermaid
flowchart LR
  B["Customer browser<br/>mobile-first, EN / BN"]
  P["Cloudflare Pages<br/>index.html, js/site.js,<br/>css/styles.css, assets/"]
  F["Pages Function<br/>functions/api/orders.js"]
  T["Cloudflare Turnstile"]
  D[("D1 database<br/>primary storage")]
  K[("KV namespace<br/>dead-letter fallback")]
  W["WhatsApp<br/>+880 1325-996717"]
  M["Manager<br/>bKash / COD, manual"]

  B -->|"GET static files"| P
  B -->|"POST /api/orders + Turnstile token"| F
  F -->|"siteverify"| T
  F -->|"INSERT order"| D
  F -.->|"only if D1 write fails"| K
  F -->|"201 + orderRef"| B
  B -->|"wa.me deep link"| W
  B -.->|"API failed or slow: direct link, full details"| W
  W --> M
```

**Component responsibilities**

| Component | Responsibility | Exists today? |
|---|---|---|
| Static frontend (Pages) | Catalog, i18n, product dialog, order form, WhatsApp link builder | Yes (extended) |
| Pages Function `functions/api/orders.js` | Verify Turnstile, validate, rate-limit, persist, return `orderRef` | New |
| D1 (`azra-orders`) | System of record for orders and analytics | New |
| KV (`ORDERS_KV`) | Dead-letter queue if a D1 write fails | New |
| Turnstile | Bot protection | New |
| WhatsApp | Customer ↔ manager conversation, price confirmation, payment | Yes |

**Hosting configuration (Cloudflare Pages)**

| Setting | Value |
|---|---|
| Source | GitHub repo, production branch `main` |
| Build command | *(empty)* or `exit 0` |
| Build output directory | `/` |
| Functions directory | `functions/` (auto-detected) |
| Preview deployments | On for all non-`main` branches. Every review branch gets its own preview URL. |

> **Deployment note.** Because the output directory is `/`, **every file in the repo is publicly reachable** (for example `/TODO.md`, `/README.md` and this document). Nothing in them is secret, but never commit secrets or customer data. A later cleanup is to move the site into a `public/` folder and set that as the output directory (§11).

---

## 3. Frontend Architecture and Bilingual i18n

### 3.1 What already exists (do not break)

| Component | Location | Notes |
|---|---|---|
| `products` array | `js/site.js` | 6 items with `id`, `category`, `image`, `en{}`, `bn{}` |
| `strings.en` / `strings.bn` | `js/site.js` | Flat key → string maps. `copy(key)` reads the current language. |
| `setLanguage(next)` | `js/site.js` | Updates `<html lang>`, all `data-i18n`, `data-i18n-aria` and `data-i18n-alt` nodes, the WhatsApp links, then calls `renderProducts()` and `renderStage()`. Re-opens the dialog if it is open. |
| Filter row | `#collection` | `setFilter()` + `renderProducts()` |
| Constellation finder | `#finder` | Buttons call `setFilter()` and scroll to `#collection` |
| Stage carousel | `#stage` | `currentStage`, `renderStage()` |
| Quick-view `<dialog>` | `#product-dialog` | `openProduct(id)` fills it and calls `showModal()` |
| Mobile menu | `.menu-toggle` / `#main-nav` | Escape and outside-click close it |
| WhatsApp helpers | `waUrl(product)`, `generalWaUrl()` | `encodeURIComponent` on a template literal |
| Fonts | Google Fonts | Cormorant Garamond, Noto Sans Bengali, Noto Serif Bengali |

> `styles.css` lists `Inter` first in `--sans` but never loads it, so text falls back to `system-ui`. Either add Inter to the Google Fonts URL or drop it from the stack. This is cosmetic.

### 3.2 Data-driven catalog

Adding or removing a scent or size means editing this array only. Everything downstream (grid, stage, dialog, size picker, order form, WhatsApp text) reads from it.

```js
const SIZES = [6, 10]; // ml — default size set

const products = [
  {
    id: 'sapphire',
    category: 'perfume',            // perfume | attar | gift (drives filters)
    image: 'sapphire',
    available: true,
    sizes: [                        // priceBdt: null => "Message AZRA for the price"
      { ml: 6,  priceBdt: null },
      { ml: 10, priceBdt: null }
    ],
    en: { name: 'Sapphire Blue', format: 'Perfume spray',
          description: '', notes: '' },
    bn: { name: 'নীল স্যাফায়ার', format: 'পারফিউম স্প্রে',
          description: '', notes: '' }
  },
  // ...5 more, same shape
];
```

Rules:

- **Empty `description` or `notes`**: the UI shows the existing "Message AZRA for fragrance notes" string (`dialogDetail`). The site never invents copy, which keeps `TODO.md`'s "no unconfirmed claims" promise.
- **`priceBdt: null`**: show `priceMessage`. If a size has a price, show `৳` + the formatted number. Order totals are shown only when the price is known, and are labelled indicative. The manager's confirmation in WhatsApp is authoritative.
- **Digits**: use Latin digits in form fields and WhatsApp messages so the manager can copy and paste phone numbers. Bangla digits are optional for display prices only.
- **Open question**: the two gift sets (Gold & Emerald Duo, Frosted & Amber) are bundles. The client said "2 sizes per scent", so the same `sizes` shape is used for all six. If a bundle has fixed contents, set a single entry in its `sizes` and relabel it.

### 3.3 UI changes (extend, don't replace)

1. **`#product-dialog` becomes the product detail view.** Add the description, notes, a size selector (radio group, 6 ml / 10 ml), a quantity stepper (1–10) and the price line. The primary button is **Order Now**. The existing "Ask on WhatsApp" link stays as a secondary text link (the generic enquiry path).
2. **New `<dialog id="order-dialog">`** holds the order form. It is static markup in `index.html`, so typed values survive language toggles.
3. **Card and stage buttons**: "Order Now" opens the product dialog (pre-selects the first available size), then the form.
4. **State lives outside the DOM**:

```js
const orderState = { productId: null, sizeMl: null, quantity: 1 };
```

> **Known pitfall.** The current `setLanguage()` ends with `if(dialog.open) openProduct(activeProduct.id)`. That re-renders the dialog and would reset the size and quantity. `openProduct()` must read from and write to `orderState`, not hardcode defaults.

### 3.4 i18n integration

The convention stays flat: one key in both `strings.en` and `strings.bn`, read with `copy(key)`.

| Group | Example keys |
|---|---|
| Product detail | `sizeLabel`, `quantityLabel`, `descLabel`, `notesLabel`, `orderNow`, `priceFrom`, `unavailable` |
| Form labels | `ordTitle`, `ordName`, `ordPhone`, `ordEmail`, `ordAge`, `ordAddress`, `ordScent`, `ordSize`, `ordQty`, `ordSubmit`, `ordConsent` |
| Validation | `errRequired`, `errName`, `errPhone`, `errEmail`, `errAge`, `errAddress`, `errQty` |
| Status | `ordSending`, `ordSuccess`, `ordContinueWa`, `ordFallbackTitle`, `ordFallbackBody`, `ordFallbackCta`, `errRateLimited`, `errTurnstile`, `errNetwork` |
| WhatsApp | `waOrderHello`, `waRef`, `waProduct`, `waSize`, `waQty`, `waName`, `waPhone`, `waAddress`, `waPayment` |

Mechanics:

- **Static labels**: use the existing `data-i18n` and `data-i18n-aria`. Add one new attribute, `data-i18n-placeholder`, plus a matching loop in `setLanguage()`.
- **Validation messages are dynamic**. Each error `<span>` stores a key (`data-error-key="errPhone"`). A small `renderErrors()` rewrites the text from `copy()` and runs at the end of `setLanguage()`, so a visible error flips language instantly.
- **The API returns error codes, never prose** (§6). The client maps `code → i18n key`.
- **Form inputs are never re-rendered** by `setLanguage()`. Only labels and messages change.
- **`<html lang>`** is already toggled. Add `:lang(bn){ line-height:1.8 }` in CSS, because Bengali glyphs need more vertical room than the current `1.65`.

### 3.5 Bangla typography

- Fonts are already loaded: `Noto Sans Bengali` (UI) and `Noto Serif Bengali` (headings, via the `--serif` stack). Google Fonts serves unicode-range subsets, so Bangla glyphs download only when used.
- Use `font-display: swap` (already in the URL) so text is never invisible.
- Test inputs with Bangla names and addresses, since they are stored as UTF-8. Treat length limits as **characters, not bytes**.

---

## 4. Order Submission Sequence

```mermaid
sequenceDiagram
  autonumber
  actor C as Customer
  participant UI as Browser (site.js)
  participant TS as Turnstile
  participant API as Pages Function
  participant DB as D1
  participant KV as KV (dead-letter)
  participant WA as WhatsApp (manager)

  C->>UI: Choose size and quantity, tap Order Now
  UI->>TS: Render widget in order form
  C->>UI: Fill form, submit
  UI->>UI: Client validation, disable button, start 6 s timer
  UI->>API: POST /api/orders (JSON + token + clientRequestId)
  API->>TS: siteverify(token)
  TS-->>API: success
  API->>API: Validate, normalize, rate-limit check
  alt D1 write ok
    API->>DB: INSERT order
    DB-->>API: ok
  else D1 write fails
    API->>KV: PUT pending:orderRef (30-day TTL)
  end
  API-->>UI: 201 { orderRef }
  UI-->>C: Confirmation panel, "Continue on WhatsApp" button
  UI->>WA: Open wa.me link (user tap or auto-redirect after 1.5 s)
  C->>WA: Send prefilled message
  WA-->>C: Manager confirms price and stock, offers bKash or COD
  Note over C,WA: Payment and delivery are handled manually in chat

  alt API error, 429, or 6 s timeout
    API--xUI: error / no response
    UI-->>C: Banner "We couldn't save your order online"
    UI->>WA: wa.me link with full details, no orderRef
  end
```

**Why a confirmation button, not only an auto-redirect.** After an `await`, `window.open()` is often blocked by iOS Safari and in-app browsers, because it is no longer tied to a user gesture. The reliable pattern is:

1. Show the success panel with a primary **Continue on WhatsApp** button (a real tap, so it always works).
2. Also try `location.assign(waLink)` after about 1.5 s for convenience.

**Duplicate protection.** The client generates `clientRequestId = crypto.randomUUID()` once per form session and reuses it on retry. The API treats it as an idempotency key (§5, §6).

---

## 5. Data Model

### 5.1 Storage decision

| Option | For | Against | Role |
|---|---|---|---|
| **Cloudflare D1** (SQLite) | Relational and queryable (`GROUP BY`, `JOIN`), so it fits "market analysis" directly. Same platform and account, so no extra credentials. Export is a single command (`wrangler d1 export`). Free tier is far above expected volume. | Young product with some operational limits. Needs a migration step for schema changes. | **Primary** |
| **Workers KV** | Trivial API, very fast reads. Same platform. | Key-value only, so there are no aggregate queries. Eventually consistent. **1,000 writes/day** on free. Awkward for analysis. | **Fallback (dead-letter)**: if the D1 write throws, store the validated order JSON under `pending:{orderRef}` (30-day TTL) and still return success. Replay into D1 later. |
| **Google Sheets** (via Apps Script webhook) | Manager-friendly view. Easy sharing and charts. | Secret-bearing webhook, an extra copy of PII in a personal Google account (a handover headache), slow and quota-limited, and an external dependency on the hot path. | **Not in MVP.** Optional Phase 2 *reporting mirror* fed by a scheduled export. |

**Resulting fallback chain**

1. D1 write fails → KV dead-letter, and the customer is unaffected.
2. KV also fails or the function is down → the client falls back to the **direct WhatsApp link with full details** (§7).
3. Every layer ends in the manager receiving the order on WhatsApp.

### 5.2 D1 schema (`migrations/0001_init.sql`)

```sql
CREATE TABLE IF NOT EXISTS orders (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  order_ref          TEXT    NOT NULL UNIQUE,          -- e.g. AZ-270105-7K3F
  client_request_id  TEXT    NOT NULL UNIQUE,          -- idempotency key (UUID)
  created_at         TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),

  -- workflow (manager updates by hand via D1 console / wrangler)
  status             TEXT    NOT NULL DEFAULT 'new'
                     CHECK (status IN ('new','contacted','confirmed','paid',
                                       'delivered','cancelled','spam')),
  payment_method     TEXT    CHECK (payment_method IN ('bkash','cod')),
  manager_notes      TEXT,

  -- customer (PII)
  full_name          TEXT    NOT NULL CHECK (length(full_name) BETWEEN 2 AND 80),
  phone              TEXT    NOT NULL,                 -- normalized +8801XXXXXXXXX
  email              TEXT    NOT NULL CHECK (length(email) <= 254),
  age                INTEGER NOT NULL CHECK (age BETWEEN 13 AND 99),
  address            TEXT    NOT NULL CHECK (length(address) BETWEEN 10 AND 300),

  -- item
  product_id         TEXT    NOT NULL,                 -- 'sapphire', 'duo', ...
  product_name       TEXT    NOT NULL,                 -- English name snapshot
  size_ml            INTEGER NOT NULL CHECK (size_ml IN (6, 10)),
  quantity           INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 10),
  unit_price_bdt     INTEGER,                          -- client-reported, advisory only

  -- context / analytics / abuse
  lang               TEXT    NOT NULL CHECK (lang IN ('en','bn')),
  country            TEXT,                             -- request.cf.country
  ip_hash            TEXT,                             -- HMAC-SHA256(ip, IP_HASH_SALT)
  user_agent         TEXT    CHECK (length(user_agent) <= 300)
);

CREATE INDEX IF NOT EXISTS idx_orders_created     ON orders (created_at);
CREATE INDEX IF NOT EXISTS idx_orders_ip_created  ON orders (ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_orders_product     ON orders (product_id, size_ml);
CREATE INDEX IF NOT EXISTS idx_orders_status      ON orders (status);
```

Design notes:

- **Product and size are stored as allowlisted IDs** plus an English name snapshot. A later rename in `site.js` doesn't rewrite history.
- **`unit_price_bdt` is never trusted.** The catalog lives in client JS, so the field is advisory. The manager's WhatsApp confirmation sets the real price. Phase 2 moves the catalog to a shared JSON file the function can import (§11).
- **`ip_hash` is a keyed hash, not a raw IP.** It supports rate limiting and spam clustering without storing the address.
- **`order_ref`** is `AZ-YYMMDD-XXXX` (4 random base-32 characters, retried on collision). It is short enough for the customer to quote.

**Starter analysis queries**

```sql
-- Best sellers by scent and size
SELECT product_name, size_ml, SUM(quantity) AS units, COUNT(*) AS orders
FROM orders WHERE status NOT IN ('spam','cancelled')
GROUP BY product_id, size_ml ORDER BY units DESC;

-- Age bands and language split
SELECT CASE WHEN age < 20 THEN '13-19' WHEN age < 30 THEN '20-29'
            WHEN age < 40 THEN '30-39' ELSE '40+' END AS band,
       lang, COUNT(*) FROM orders GROUP BY band, lang;
```

---

## 6. API Contract — `POST /api/orders`

**File**: `functions/api/orders.js` (`export async function onRequestPost({ request, env })`). Same origin as the site, so there is no cross-origin traffic.

### 6.1 Request

`Content-Type: application/json`, body ≤ 8 KB.

```json
{
  "fullName": "Rahim Uddin",
  "phone": "01712345678",
  "email": "rahim@example.com",
  "age": 27,
  "address": "House 12, Road 4, Khulshi, Chattogram",
  "productId": "sapphire",
  "sizeMl": 10,
  "quantity": 2,
  "unitPriceBdt": null,
  "lang": "bn",
  "clientRequestId": "0b1f6c1e-7a52-4a43-9a7c-4f6b6a4d8f10",
  "turnstileToken": "<token from widget>",
  "website": ""
}
```

`website` is the honeypot (§9). It is hidden from users and must be empty.

### 6.2 Validation and sanitisation

| Field | Rule |
|---|---|
| `fullName` | Trim, collapse whitespace, 2–80 characters. Unicode letters, spaces and `.'-` only. |
| `phone` | Strip spaces and dashes. Accept `^(?:\+?88)?01[3-9]\d{8}$`. Store as `+8801XXXXXXXXX`. |
| `email` | Trim, lowercase, ≤ 254 characters, pragmatic regex. No deliverability check. |
| `age` | Integer 13–99. |
| `address` | Trim, 10–300 characters, strip control characters. |
| `productId` | Must be in the server allowlist (the 6 IDs). |
| `sizeMl` | Must be `6` or `10`. |
| `quantity` | Integer 1–10. |
| `lang` | `en` or `bn`, otherwise default to `en`. |
| `clientRequestId` | UUID format. |
| Whole request | Reject unknown content types (415), oversize bodies (413) and non-JSON (400). |

All SQL uses **prepared statements with bound parameters**. Customer text is never concatenated into SQL, and the API never renders HTML. Text is escaped at output time wherever it is displayed later.

### 6.3 Responses

**201 Created** (also returned for an idempotent replay of the same `clientRequestId`):

```json
{ "ok": true, "orderRef": "AZ-270105-7K3F" }
```

The server returns the reference only. **The client builds the WhatsApp message** with the same helper used for the fallback (§7), so there is a single template per language.

**Errors**: always `{ "ok": false, "code": "...", ... }`, with no human-readable prose (the client localises it).

| HTTP | `code` | When | Client behaviour |
|---|---|---|---|
| 400 | `validation_error` + `fields: { phone: "invalid" }` | A field failed validation | Show per-field errors |
| 403 | `turnstile_failed` | Token missing, invalid or reused | Reset the widget, show `errTurnstile`, offer the WhatsApp fallback |
| 413 / 415 | `payload_too_large` / `unsupported_media_type` | Malformed request | Generic error, fallback |
| 429 | `rate_limited` (+ `Retry-After`) | Limit hit (§6.5) | Show `errRateLimited`, offer the WhatsApp fallback |
| 500 / 503 | `server_error` | Unexpected failure | Fallback |

Honeypot hit: return `201` with a fake `orderRef` and **store nothing**. Bots get no signal.

### 6.4 CORS

- The site and API share one origin, so **no CORS headers are needed**, and `Access-Control-Allow-Origin: *` must never be set.
- The function also checks `Origin` against `env.ALLOWED_ORIGIN` (`https://azraperfume.com`). `*.pages.dev` preview origins are accepted only in the Preview environment.
- `OPTIONS` returns `204` with no CORS headers, so cross-site browsers block the request.
- API responses carry `Cache-Control: no-store`.

### 6.5 Rate limits (layered)

| Layer | Rule |
|---|---|
| **Cloudflare WAF rate-limiting rule** (edge) | `POST /api/orders`: 10 requests / 10 min per IP, then block for 10 min. The free plan includes a small number of rules, so verify the current limit in the dashboard. |
| **In-function (D1 count by `ip_hash`)** | Max 5 orders/hour and 20 orders/day per `ip_hash`, else `429`. |
| **Turnstile** | Every request needs a fresh single-use token. |
| **Idempotency** | A repeated `clientRequestId` returns the existing order and writes nothing. |

### 6.6 Function skeleton

```js
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request, env)) return json(403, { ok:false, code:'forbidden' });
  const body = await readJson(request, 8192);              // 413/415/400 inside
  if (body.website) return json(201, { ok:true, orderRef: fakeRef() }); // honeypot

  const ip = request.headers.get('CF-Connecting-IP') || '';
  if (!(await verifyTurnstile(body.turnstileToken, ip, env.TURNSTILE_SECRET)))
    return json(403, { ok:false, code:'turnstile_failed' });

  const { data, errors } = validate(body);                 // allowlists, normalize
  if (errors) return json(400, { ok:false, code:'validation_error', fields: errors });

  const ipHash = await hmac(env.IP_HASH_SALT, ip);
  if (await overLimit(env.DB, ipHash)) return json(429, { ok:false, code:'rate_limited' },
                                                   { 'Retry-After': '600' });
  const orderRef = await insertOrder(env, data, ipHash, request);  // D1, KV on failure
  return json(201, { ok:true, orderRef });
}
```

---

## 7. WhatsApp Deep Link

The number stays the existing constant (`WHATSAPP_NUMBER = '8801325996717'`). A new `buildOrderWaUrl(order, orderRef?)` sits beside `waUrl()` and `generalWaUrl()` and uses the **same pattern**: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`.

**English template**

```
Hello AZRA, I'd like to place an order.
Order ref: AZ-270105-7K3F
Product: Sapphire Blue
Size: 10 ml
Quantity: 2
Name: Rahim Uddin
Phone: 01712345678
Address: House 12, Road 4, Khulshi, Chattogram
Please confirm the price and payment (bKash or Cash on Delivery).
```

**Bangla template**: the same lines with Bangla labels from `strings.bn` (`waOrderHello`, `waProduct`, and so on). Customer-entered values are inserted as typed. Product names are the localised names from the catalog.

Rules:

- **Age and email are not included.** They are stored for analysis only, which keeps the chat short and limits PII exposure in WhatsApp.
- **Success path**: the `Order ref` line is included. The manager can look the order up in D1.
- **Fallback path** (no stored record): omit the ref line. The message therefore carries all the details the manager needs, and a missing ref tells the manager the order was not saved online.
- **Encoding and length**: `encodeURIComponent` expands each Bangla character to 9 characters (`%E0%A6%XX` × 3 bytes), spaces and newlines to 3, and ASCII letters to 1. A Bangla message is therefore roughly 5–8× longer when encoded than it looks.
  - **Budget: 2,000 encoded characters** (a conservative engineering limit for in-app browsers and older Android WebViews, not a documented WhatsApp cap).
  - If the budget is exceeded: (1) switch labels to compact English labels, which are 1 byte per character, (2) truncate the address to 140 characters with `…`. In the success path the full address is already in D1. In the fallback path never drop the address.
- **Fallback trigger conditions**: network error, non-2xx response, or no response within **6 seconds** (`AbortController`). The UI shows a banner (`ordFallbackTitle`) and a single **Send order via WhatsApp** button with the full-details link.
- **Turnstile blocked** (ad-blocker or script failed to load): skip the API call and show the same fallback. The customer can always order, and only the analytics record is lost.
- The existing generic enquiry link (`generalWaUrl()`) and the floating WhatsApp button remain unchanged.

---

## 8. Free-Tier Infrastructure and Quotas

**Infrastructure cost: $0/month.** Limits below are published free-plan values at time of writing. **Re-verify on Cloudflare's pricing pages before launch**, as they change.

| Service | Free allowance (approx.) | Expected MVP use | Watch threshold |
|---|---|---|---|
| Cloudflare Pages (static) | Unlimited static requests and bandwidth; ~500 builds/month | A few builds/week | > 300 builds/month |
| Pages Functions (Workers Free) | 100,000 requests/day (shared with any Workers on the account); ~10 ms CPU per request | 20–200 calls/day | > 50,000/day |
| D1 | 5 GB storage; 5 M rows read/day; 100 K rows written/day | ~1 KB/order. 100 orders/day ≈ 0.04 GB/year | > 1 GB or > 50 K writes/day |
| KV | 1 GB; 100 K reads/day; **1 K writes/day** | Only on D1 failure, so almost zero | > 500 writes/day |
| Turnstile | Free, unlimited verifications (widget count limited) | 1 per order attempt | n/a |
| DNS and SSL (Cloudflare) | Free | Existing zone | n/a |
| GitHub **private** repo | Free, unlimited private repos | 1 repo | n/a |
| WhatsApp / `wa.me` links | Free | n/a | n/a |

Notes:

- **Static assets stay free and unlimited even if the Function quota is exhausted.** The failure mode is graceful: `/api/orders` errors, the client shows the fallback, and the customer still orders on WhatsApp.
- **Not covered by "$0"**: the `azraperfume.com` domain registration/renewal (paid to the registrar) and bKash transaction fees (external). The README says DNS and hosting are configured separately, so confirm the registrar.
- **Cloudflare account**: create it under a **client-owned email**, with the developer added as a member. This avoids a later account transfer (§11).
- **Secrets and bindings**: `TURNSTILE_SECRET`, `IP_HASH_SALT`, `ALLOWED_ORIGIN` are Pages environment variables/secrets. D1 and KV are bindings (`DB`, `ORDERS_KV`). **None of these may appear in client JS.** Only the Turnstile *site key* is public.

```toml
# wrangler.toml (committed; contains IDs, not secrets)
name = "azra-perfume"
compatibility_date = "2026-12-01"
pages_build_output_dir = "."

[[d1_databases]]
binding = "DB"
database_name = "azra-orders"
database_id = "<uuid>"

[[kv_namespaces]]
binding = "ORDERS_KV"
id = "<namespace-id>"
```

---

## 9. Security, Privacy and Abuse Prevention

### 9.1 Personal data

The system stores name, phone, email, age and delivery address.

- **Minimise**: nothing beyond the listed fields. No cookies, no analytics scripts, no login.
- **Notice and consent**: a required checkbox (`ordConsent`, EN/BN) linking to a short privacy note saying what is collected, why (order handling and aggregate analysis) and who can see it. Have the client confirm the wording and applicable Bangladeshi legal requirements. This document is not legal advice.
- **Access**: only the Cloudflare account owner and the manager can read D1. No public read endpoint exists.
- **Retention**: keep orders 12 months, then anonymise (`full_name`, `phone`, `email`, `address` set to `NULL`/`'redacted'`), keeping aggregates. Deletion on request is a single `UPDATE`/`DELETE` by `order_ref`.
- **Minors**: the form accepts age 13+. If the business wants to avoid collecting data from under-18s, raise the minimum to 18 (one-line change in validation and DDL).
- **Logs**: never `console.log` the request body.

### 9.2 Abuse prevention

| Control | Detail |
|---|---|
| **Turnstile** | Widget in the order form (managed mode). Server-side `siteverify` on every request, with a single-use token. Cloudflare publishes dummy test keys for Preview and local use. |
| **Honeypot** | Hidden `website` input (`tabindex="-1"`, `autocomplete="off"`, off-screen, not `display:none`). Non-empty → silent fake success, nothing stored. |
| **Rate limiting** | Edge rule + per-IP-hash counters (§6.5). |
| **Input hardening** | Allowlists, prepared statements, size limits, `Content-Type` check, `Origin` check. |
| **Time trap (optional)** | Reject submissions < 2 s after form open. |

### 9.3 Security headers

Add a `_headers` file at the repo root (Pages reads it). Starting point, tested in Preview before enabling in production:

```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-src https://challenges.cloudflare.com; base-uri 'self'; form-action 'self'; frame-ancestors 'none'

/api/*
  Cache-Control: no-store
```

- The current code uses no inline `<script>` and no inline `style=` attributes in `index.html`, so a strict CSP is achievable. Re-test after adding the form, since any inline style would need a fix.
- Enable **Always Use HTTPS** and **HSTS** in the Cloudflare dashboard.
- **Client rules**: no secrets in JS, `rel="noopener noreferrer"` on every `target="_blank"` link (already the case), and no `innerHTML` with customer-supplied values. The existing grid renders only static catalog data, and that rule must hold once order data is shown in the UI. Use `textContent` for anything the customer typed.

---

## 10. Bilingual SEO

The site is one page whose language is switched in JavaScript, so there is **one URL for both languages**, and search engines cannot index a language they cannot address. The MVP fix is minimal and needs no build step.

1. **Add `/bn/index.html`**: a copy of `index.html` with `<html lang="bn">`, Bangla `<title>`, meta description and Open Graph tags, `canonical` → `https://azraperfume.com/bn/`, and **absolute asset paths** (`/css/styles.css`, `/js/site.js`, `/assets/...`).
2. **`site.js` reads the initial language** from `document.documentElement.lang` (`bn` → `setLanguage('bn')` on load). The toggle calls `history.replaceState` to `/` or `/bn/`.
3. **`hreflang` in both heads**:

```html
<link rel="alternate" hreflang="en" href="https://azraperfume.com/">
<link rel="alternate" hreflang="bn" href="https://azraperfume.com/bn/">
<link rel="alternate" hreflang="x-default" href="https://azraperfume.com/">
<meta property="og:locale" content="en_US">
<meta property="og:locale:alternate" content="bn_BD">   <!-- reverse on /bn/ -->
```

4. **`sitemap.xml`**: list both URLs with `xhtml:link` alternates (add `xmlns:xhtml="http://www.w3.org/1999/xhtml"`).
5. **`robots.txt`**: keep `Allow: /`, add `Disallow: /api/`, keep the `Sitemap:` line.
6. **Later (Future Phase)**: Product `JSON-LD` with `Offer` once prices are confirmed (never publish placeholder prices). Pre-render product text into static HTML at build time.

**Known limitation**: on `/bn/`, product names and body text are filled by JavaScript, and the static HTML body is still English. Googlebot renders JS so this is acceptable for launch, but pre-rendering is the better long-term fix.

---

## 11. Handover and Future Scaling

### 11.1 Handover checklist

| Asset | Plan |
|---|---|
| **GitHub** | Create an org or use the client's account. Repo → Settings → Transfer ownership, or add the client as Owner. Keep the repo **private**. Pages' GitHub integration works with private repos. |
| **Cloudflare** | Prefer a client-owned login from day one. If the developer's account was used, Pages projects, D1 and KV **cannot be moved**. Recreate under the client account: `wrangler d1 export` → `import`, re-add bindings and secrets, repoint the custom domain. |
| **Client email (Gmail)** | Used for the Cloudflare and GitHub login and for recovery. Enable 2FA. Store recovery codes with the client. |
| **Secrets** | `TURNSTILE_SECRET`, `IP_HASH_SALT` are set in the dashboard. Hand over the list of names and where to rotate them. |
| **Docs** | This file, `README.md`, and a one-page "How to read orders" note. |

### 11.2 Reading and exporting orders (no admin UI in MVP)

- **Manager view**: D1 console in the Cloudflare dashboard (`SELECT * FROM orders ORDER BY id DESC LIMIT 50;`).
- **Status updates by hand**: `UPDATE orders SET status='confirmed', payment_method='bkash' WHERE order_ref='AZ-…';`.
- **Export**: `wrangler d1 export azra-orders --output=backup.sql` (full SQL) or `wrangler d1 execute azra-orders --command "SELECT …" --json` (CSV/JSON via a script) for Excel or Sheets analysis.
- **Replay dead letters**: list `pending:*` keys in KV and insert them into D1.

### 11.3 Future phases

| Item | Notes |
|---|---|
| Shared catalog file | Move products to `data/catalog.json`, imported by both `site.js` and the function. This removes the duplicated allowlist and enables server-side price checks. |
| Repo layout | Move the site into `public/` and set that as the output directory, so `*.md` and config files stop being served. |
| Order dashboard | A small protected page behind **Cloudflare Access** (free for small teams) reading D1. |
| Notifications | Email or Telegram alert on new orders (Workers can call Resend/Telegram on the free tiers). |
| Google Sheets mirror | Scheduled export to a Sheet for non-technical analysis. |
| Online payment | Replace the manual step with a **bKash payment gateway** (merchant onboarding, tokenised checkout, webhook). New `payments` table and a `payment_status` flow. Needs a merchant account and fees, so out of the free-tier scope. |
| Inventory and availability | A `stock` table or a flag in the catalog, plus a sold-out state on the cards. |
| Pre-rendered bilingual pages | A static generator, once a build step is acceptable. |
| Move beyond free tier | D1 paid, Workers paid, or Postgres, only if quotas in §8 are approached. |

---

## 12. Implementation Checklist and Milestones (to 10 Jan 2027)

**MVP** = required for launch. **Future** = after launch (see §11.3).

| Date | Milestone | Tasks | Label |
|---|---|---|---|
| **31 Dec – 1 Jan** | Foundations | - [ ] Commit this document. <br> - [ ] Create the client-owned Cloudflare account and the Pages project (build empty, output `/`). <br> - [ ] Create D1 `azra-orders` and the KV namespace. Apply `0001_init.sql`. <br> - [ ] Refactor `products` to the new shape (6 products × 2 sizes, EN/BN fields). | MVP |
| **2 – 3 Jan** | Product detail UI | - [ ] Extend `#product-dialog` with description, notes, price, size picker, quantity stepper. <br> - [ ] Introduce `orderState` and fix the dialog re-render on language change. <br> - [ ] Add i18n keys (EN/BN) for the product UI. | MVP |
| **3 – 5 Jan** | Order form and WhatsApp | - [ ] Add the order `<dialog>` with client validation and localised errors. <br> - [ ] Implement `buildOrderWaUrl()`, the length budget and the fallback banner. <br> - [ ] Add `data-i18n-placeholder`, `renderErrors()` and the consent checkbox. | MVP |
| **5 – 6 Jan** | Backend | - [ ] Write `functions/api/orders.js` (validate, Turnstile, rate-limit, D1, KV dead-letter). <br> - [ ] Add the Turnstile widget and secrets (use test keys in Preview). <br> - [ ] Add the WAF rate-limit rule. <br> - [ ] Test idempotency and the honeypot. | MVP |
| **7 Jan** | Hardening and SEO | - [ ] Add `_headers` (CSP etc.) and test in Preview. <br> - [ ] Add `/bn/index.html`, `hreflang`, the sitemap and the robots update. <br> - [ ] Make the privacy note live. | MVP |
| **8 Jan** | QA | - [ ] Real devices: Android Chrome, iOS Safari, WhatsApp installed and not installed. <br> - [ ] Bangla input and rendering. <br> - [ ] Force failures (API down, Turnstile blocked, slow network) and verify the fallback. <br> - [ ] Language toggle with the dialog open. | MVP |
| **9 Jan** | Content and UAT | - [ ] Client confirms prices, notes, descriptions and delivery text (`TODO.md`). <br> - [ ] Manager walks through a test order and the D1 console. <br> - [ ] Verify free-tier limits on the dashboard. | MVP |
| **10 Jan** | Launch and handover | - [ ] Merge to `main`, verify production. <br> - [ ] Transfer or confirm ownership (GitHub, Cloudflare, Gmail). <br> - [ ] Hand over the "How to read orders" note. | MVP |
| **After launch** | See §11.3 | Shared catalog, `public/` folder, dashboard, notifications, Sheets mirror, payment gateway, pre-rendering | Future |

### Open questions for the client

1. **Gift sets**: do Gold & Emerald Duo and Frosted & Amber also come in 6 ml / 10 ml, or are they fixed bundles?
2. **Prices** for each scent and size (until confirmed the UI shows "Message AZRA for the price").
3. **Minimum age**: 13+ as drafted, or 18+?
4. **Delivery areas and charges**: needed for the delivery text and the order message.
5. **Privacy wording**: who approves the notice, and who is the data contact?
