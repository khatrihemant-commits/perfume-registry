# Merchant segmentation, catalog hubs and Ads readiness

Date: 2026-11-07. Local implementation only; no commit, push, deployment, production requests, payments or email sends.

## Delivered
- Shared catalog-fact Merchant titles (150-character cap), concentration/size/gender composition, repeated brand/concentration removal and promotional phrase cleanup. Catalog identifiers remain on their existing validated paths.
- EN/ES Merchant XML custom_label_0: full-bottle, tester, gift-set or mini-sample only when supported. Ambiguous formats and refill/body-product formats receive no guessed full-bottle label.
- custom_label_1 uses the existing retail-price function, with exact ranges: below25, 25–below50, 50–below100, 100plus USD. No pricing-policy changes.
- Eight concentration/price hub pairs, minimum12 stock-policy eligible listings. Catalog-policy availability is not a new physical inventory claim. Pages expose first60 products with matching ItemList, visible FAQ/FAQPage, self canonical and reciprocal en/es/x-default. FAQ schema does not guarantee rich-result eligibility.
- Sitemaps, canonical coverage inventory, related-hub links and translated storefront discovery links. Worker exact manifest routes enforce eligibility, trailing-slash301, query noindex, GET/HEAD, unknown404 and failure503; direct /hub-content/ access404.

## Analytics audit and integration boundary
Existing checkout already fires the Ads conversion and GA4 purchase with transaction_id/value/USD/items, using Ecommerce.claim to prevent repeat purchase firing. Verified Stripe recovery remains unchanged. ecommerce.js, checkout-gateways.js, core.js, config.js and catalog-policy.js byte-match fetched main.

New assets/google-ads-purchase.js is an analytics-only adapter, not a payment or second conversion trigger. It emits a deduplicated pr_purchase_ready diagnostic event with valid item fields. Do NOT configure that diagnostic as an additional Ads purchase conversion or GA4 purchase event.

Enhanced Conversions is readiness-only and default-deny. A consent integration must explicitly call window.GoogleAdsPurchase.setConsent({ad_user_data:'granted',ad_storage:'granted'}) only after genuine consent. Revocation must call setConsent with denied values. No consent is inferred from checkout or email entry. The API does not replace Google Consent Mode configuration.

After consent, setCustomer accepts RAW email and optional address fields first_name/last_name/street/city/region/postal_code/country. Do not supply prehashed values: Google handles hashing. Existing Stripe email input is read transiently only on a conversion after consent. Address is available through the API, not newly collected or automatically wired to Stripe. User data is scoped to the existing conversion's parameters, not a persistent global gtag user_data setting or the GA4 purchase/readiness event. No customer data is stored by this adapter. Call clear() when abandoning/changing customer context. The existing consent manager is NOT automatically wired; until wired, Enhanced Conversions remains off. Live Ads account acceptance/matching is unverified.

## Review feed boundary
Existing approved-only review publication/feed implementation is unchanged. Cycle42 regression exercises pending, approval and rejection, matching purchased product and absence of customer email in the review feed. No live reviews were invented or fetched. No moderation/AFS gating changes.

## Validation
- bash build.sh PASS, including EN/ES XML/CSV exact catalog fact/price/ID parity and canonical sitemap audits for11240 products.
- node scripts/run-tests.cjs ci:225/225 PASS across45 files, retaining220 previous tests plus5 new tests in catalog-segmentation.test.js.
- Actual local workerd routing tests: EN/ES200, HEAD empty200, slash301, query noindex, invalid/private404.
- New tests cover minimum and inactive hub exclusion, deterministic membership, schema/canonical/hreflang/sitemap/discovery, format/title/retail tiers across catalog, and default-deny/transient consent-gated analytics.
- git diff --check PASS.
- Local logs: /tmp/segments-build.log, /tmp/segments-lean.log. No new dependencies, paid tools, CI jobs or billing changes.

The branch contains substantial earlier work relative to its old base; do not blanket-reset or conflate it with this change. Deployment and external Merchant/Ads validation remain separate owner actions.
