# Cycle39 — discovery and read-only funnel audit

## Scope and local evidence

Incremental on Cycles1–38. No cart, checkout, pricing, stock, authentication or payment source changes. No new dependencies, services, workflows or CI jobs. Paid Actions ceiling remains $0; account billing cannot be enforced by repository code. No production fetches or payment/analytics submissions were performed.

- `bash build.sh`: PASS.
- `node scripts/run-tests.cjs ci`: 153/153 PASS, 35 files, 73563 ms.
- Existing lean test file extended for factual generator parity and local Worker resource behavior (no extra runner).
- GET for three discovery resources tested with browser plus all six named crawlers: 200, exact built text, `text/plain; charset=utf-8`, no redirect/SPA. HEAD empty 200; POST 405; apex 301 changes hostname only, preserving path/query.
- No live Cloudflare firewall, crawler uptake, GA4 ingestion, Ads attribution or deployment success inferred from local checks.

## Discovery changes

Explicit allow group: Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot. Wildcard allow and both sitemaps retained, query URLs remain crawlable to expose canonical/noindex signals.

A shared generated section in summary/full resources explains 11,448 listing snapshot (not unique scents/stock), canonical bilingual products, catalog pagination, guides, price indexes, English/Spanish merchant XML and separate editorial RSS. Existing English feed remains unchanged; Spanish remains separately generated. Shipping/returns/packaging copy still uses existing policy. Authenticity is attributed to retailer policy, not independent brand authorization; no fabricated reviews/performance claims. Resource allowlists recognize the added XML links. Existing Worker asset handler now serves robots/LLM text before SPA/bot rendering with MIME/no-store/GET+HEAD restrictions; existing apex contract is unchanged. Static headers match.

## Funnel source inventory (read-only)

Source presence is not delivery proof. No actual conversion events were sent.

| Event/path | Observed wiring | Risk / missing evidence |
| --- | --- | --- |
| `view_item` | `assets/view.js` invokes `window.trackEvent` on PDP path before unchanged render-key guard | Repeat callbacks can count another view without a new product impression. Payload uses flat item fields, not GA4 `items` array. SSR-only impressions without client execution are not covered by this call. |
| `add_to_cart` | `assets/core.js` invokes helper after cart/save/render/SDK-loading path | Flat item fields rather than GA4 ecommerce array. Quantity adjustment/removal functions do not emit these target events; do not interpret absence as failed additions. |
| `begin_checkout`, PayPal | Core create-order callback, after pending order ID creation | Measures payment initiation, not drawer opening (`view_cart` exists). No items array. Repeated payment attempts can repeat begin events. |
| `begin_checkout`, Stripe | `assets/checkout-gateways.js` calls namespace helper just before `confirmPayment` | **Helper is present**: `assets/app-v2.js` exports `trackEvent:window.trackEvent` on `window.PerfumeRegistry`. Not a missing namespace trigger. Validation/SDK failures before confirmation are not measured as checkout starts; no items array. |
| `purchase`, PayPal | Core capture promise builds order and calls global helper | `items` is a number, not an array; event call is not gated on capture status `COMPLETED` even though local order status distinguishes paid/pending. No explicit event dedup store found. This is an audit finding, not a payment change. |
| `purchase`, Stripe inline success | Gateway's `paymentIntent.status === succeeded` calls `fireMultiPixelPurchase` | Sends array with item ID/name/price/quantity. Direct helper bypasses shared `trackEvent`. No explicit dedup guard in helper; transaction IDs are supplied but downstream dedup unverified. |
| Stripe redirect return | `return_url` uses `/#order-confirmed?id=...`, `redirect:if_required` | Repository browser assets contain this return URL but no matching redirect-return purchase handler was found. Inline succeeded branch cannot prove redirected payment attribution/reconciliation. No runtime payment test performed. |
| Google tags | `index.html` configures GA4 `G-JDKC89837Y` and Ads `AW-734504524`; core shared purchase helper and gateway helper send Ads destination `AW-734504524/teDYCPeB-ZMdEMzMnt4C` with transaction/value/USD | Wiring exists; Ads destination validity, conversion settings, network receipt and attribution are not verified. Separate purchase dispatchers complicate schema/dedup parity. |

## Checkout UX bottlenecks / follow-up backlog (not implemented)

1. Drawer opening emits view_cart but begin_checkout waits for payment initiation/confirmation. Funnel definitions can undercount users who abandon while SDK/address/payment UI loads. Decide event semantics before adding triggers.
2. Gateway loading disables the card button with “Securing Checkout...” / “Connecting card gateway...”; iframe absence can cause retry polling every 400 ms while drawer is open. External SDK/API latency and failure could cause abandonment. No latency claim measured here.
3. Email/address validation precedes Stripe confirm; messages and button reset exist, but failure-stage telemetry is absent from the four audited events. Error fallback offers PayPal. Validate accessibility/focus and retry behavior separately with mocks.
4. Capture callback's thank-you text/purchase event can precede a verified COMPLETED-only interpretation; review in a separately authorized payment correctness task. No payment changes made here.
5. Standardize GA4 items and dedup/redirect recovery only in a separately approved analytics/commerce task with mocked gateway tests and consent verification.
6. Consent UI is present (`cookieAccept`/`cookieDecline`); UET has separate consent storage/updates in `assets/microsoft-uet.js`. Google config is initialized in index. This audit does **not** establish end-to-end Google consent gating or consent-mode compliance; do not claim consent is absent or compliant from these sources.

Owner follow-up: inspect GA4 DebugView/Ads diagnostics only with authorized test setup; do not create real purchases or send synthetic production conversions merely to verify wiring. Confirm external Cloudflare rules permit named crawlers after deployment. llms files/robots cannot override account security rules.
