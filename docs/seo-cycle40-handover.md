# Cycle40 — bilingual presentation, ecommerce telemetry and drawer UX

Read Cycle39 ledger/handover first. This is an incremental change, not a replay of Cycles1–39.

## Implemented

### Bilingual presentation

- Extended existing exact-text overrides for shared shell, header/footer, condition/authenticity overview, notifications, payment validation/loading text and guide labels. Replaced identity “translations” such as Top Brands, FAQ, guide steps, choices and brand-pick labels. Product/brand proper names, SKU, USD amounts and shared Spanish/English words (Total, Subtotal, Legal, Unisex) intentionally remain unchanged.
- Existing translator now recognizes Spanish-origin dictionary text/attributes and can restore English without a previous English visit. Title attributes join existing placeholder/ARIA translation. New asynchronous text remains reversible; original controls, handlers and form values are not replaced.
- Removed overbroad drawer text exclusion: Remove and dynamic status messages translate, while proper names/descriptors are handled separately. Existing catalog translator now covers cart item titles/format labels reversibly, retaining exact identities.
- Aligned 27 server-rendered header/footer translations with client dictionary to reduce differing SSR/client vocabulary. Existing URL resolver, language selector, lang, metadata and popstate behavior retained and exercised.
- All standalone guide pages now advertise the opposite language, including withdrawn articles (withdrawal/noindex unchanged). Static product fallback includes its paired Spanish link and ecommerce adapter; canonical Worker product pages still use the shared shell.
- Source-hash audit: **11,448/11,448 catalog description translations present and matching**, zero missing/stale. Guide language links checked across the full generated library; existing build checks exact-text guide translation availability.

- Added the missing read-only Spanish paginated catalog counterpart at `/es/catalog/page/N`, paired with `/catalog/page/N`. Bilingual heading, pagination, descriptions, product links, canonical/alternates and language switch; exact listing sizes/prices unchanged. The existing descriptor translator is embedded from its single source by the existing presentation generator, not reimplemented. Representative first/second/last pages, HEAD and invalid-page responses are covered.

### Ecommerce analytics only

`assets/ecommerce.js` loads after core but before view/app exports, normalizing view_item, add_to_cart, begin_checkout and purchase to GA4 arrays (item_id, item_name, price, USD currency, quantity; optional brand/variant). Checkout cart fallback uses existing cart identity/totals, never new price rules. Existing global tracking and other pixel callbacks remain; their numeric item counts are derived from arrays where applicable.

PDP impression suppression covers repeated callbacks/page_view calls on the same URL/item/variant; A→shop→A and back/forward allow a new impression. A single persistent purchase claim is shared by core PayPal, gateway inline Stripe and redirect-return dispatchers. Google Ads uses its existing destination/value/transaction ID; no new tag/account. If gtag or both storage mechanisms are unavailable, purchase tracking fails closed rather than risking a reload duplicate. Claim is recorded before dispatch; network delivery is not guaranteed, and a blocked/failed tag can undercount. This is browser at-most-once dispatch, **not server-side exactly-once delivery or cross-device attribution**. Concurrent cross-tab writes are not an atomic backend transaction.

PayPal purchase analytics now requires COMPLETED capture status and passes actual items; capture, local order save and cart behavior unchanged.

### Stripe redirect return

Before existing confirmPayment, store only analytics context: order ID, PaymentIntent ID (not client secret), items, total and timestamp in sessionStorage. Existing return URL/confirm arguments remain byte-identical. On Stripe's redirect query plus existing `#order-confirmed?id=...`, retrievePaymentIntent is read-only. Require same session/order/intent, context age at most 24h, succeeded status, matching USD currency and exact amount before invoking the shared purchase dispatcher. SDK/error/processing/mismatch/missing context fails closed. Verified return strips Stripe secret/status query parameters and analytics context. No confirmation, capture, fulfillment, order save, email, auth, cart clearing or UI success message is introduced on return. Payment fulfillment remains the existing backend responsibility; this handler must never be used as proof to fulfill an order.

Real gateway dispatcher tested with mocked gtag: one purchase and one existing Ads conversion across repeated inline/global calls. Reload persistence and invalid/processing/error returns tested without payment network requests. Stripe create-intent request, Elements block and confirm arguments are hash-guarded against Cycle39 bytes in regressions. **No production fetches or test conversions/payments sent.**

### Drawer UX

Separate presentation-only CSS/JS: one scroll surface so long address/payment widgets cannot compress cart items into a tiny nested scroller, dynamic viewport height, sticky close/title bar, safe-area bottom space, wrapping content, larger quantity targets, mobile form/input sizing and reduced-motion support.

Condition is derived only from explicit listing text (tester/unboxed/retail); unknown packaging is labelled “Check this listing’s packaging,” never assumed sealed or retail. Reuses existing live $50 progress calculation and adds accessible progress semantics, bilingual quantity labels and card/PayPal plus unopened-30-day policy links. No invented certification badges. No thresholds, shipping calculations, pricing, discount, inventory or stock policy changed.

## Verification

- `bash build.sh`: PASS (final `/tmp/c40-build-final2.log`).
- Lean `node scripts/run-tests.cjs ci`: **165/165 PASS**, 36 files, 79,528 ms; no skips/failures (final `/tmp/c40-lean-final2.log`).
- 12 new lightweight tests added to same lean workflow/tier: payloads, view dedup incl repeated page_view, storage/reload claims, successful/invalid/error Stripe return mocks, real gateway dispatcher, EN↔ES shared shell/dynamic controls, Spanish-origin recovery, drawer condition/progress, full guide links, all catalog source hashes/static product entry immutable Stripe processing blocks and bilingual numbered catalog routes.
- First parity test caught remaining identity translations (FAQ, Top Brands, footer product labels); corrected before final passing build/tests.
- Restored unrelated generated shard/deployment-marker churn after verification; builds regenerate Spanish SEO with the updated dictionary. No large generated dataset committed.
- No new CI job/workflow/dependency/service/runner. $0 extra paid-Actions constraint retained; repository cannot enforce account billing. Accept hosted billing blocks rather than raising spending.

## Honest coverage boundaries / remaining review

Shared-shell test covers authored text in active/inactive template sections, promo/header/footer, controls and late drawer messages with explicit proper-name/shared-word exceptions. It is **not a claim that a human reviewed every translated phrase on every URL**. Historical source .html/page-template files are legacy templates (some reference absent assets/app.js); canonical Worker routes use index.html/translated SSR, not those obsolete applications. The previously English-only numbered catalog now has a paired Spanish counterpart; it is discovery-only, not a new stock or pricing endpoint.

Provider-owned Stripe/PayPal iframe language is SDK/browser-controlled; we do not rewrite cross-origin frames or reload an in-flight payment SDK on language change. Browser-level screenshot/keyboard/real-device visual review and provider-locale review were not performed; CSS/unit assertions do not prove zero viewport overlap. Existing privacy/consent behavior is unchanged; no new consent compliance claim. Full live “zero untranslated leftovers everywhere,” payment delivery, GA4 ingestion and Ads attribution are not established by these local tests. Prior standalone all-routes JSDOM extractor did not finish within its timeout; it was stopped and replaced by isolated deterministic template/guide/catalog tests, not counted as a passing exhaustive audit.

Deployment: merge is not a successful Cloudflare deployment. Verify actual deployed revision, provider-localized UI and authorized GA4/Ads diagnostics separately without creating real orders or synthetic production conversions. Do not increase the paid Actions limit to perform that review.
