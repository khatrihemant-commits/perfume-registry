# Cycle47 — Merchant feeds, priority cross-links, schema and consent hygiene

Date: 2026-11-07. Local work on `arena/d0da5aa2-perfume-registry`, following merged PR149. No commit, push, deployment, production fetch, payment submission or email send performed in this cycle.

## Merchant product feed audit and additions

- `scripts/lib/merchant-enrichment.cjs` generates repeated `product_highlight` XML elements from structured brand, recognized concentration, simple listed size, catalog gender and narrowly recognized condition only. Supplier descriptions are never used as highlight sources. Promotional/comparison wording, shouty casing, unsafe text and oversized values are rejected or case-normalized. At least two factual highlights are required; uncertain facts are omitted.
- Both EN and ES feeds use the same deterministic format and verified retail-price tier helpers as before. No pricing/stock-policy changes. Existing title composition remains capped150 characters; audit allows punctuation belonging to a real catalog brand, such as `Joop!`, rather than treating it as invented promotional punctuation.
- Real SKU is emitted as Merchant `id`, not fabricated manufacturer MPN/GTIN. Existing length/checksum-validated identifiers are retained only if present in catalog source. Current eligible catalog has no manufacturer GTIN/MPN values, so none are emitted. Missing identifiers are not converted to `identifier_exists=false`.
- Explicit catalog `video_link` values support validated HTTPS YouTube watch/short URLs or first-party `/assets/videos/*.mp4` URLs. Unsafe protocols, credentials, invalid IDs, unapproved hosts and tracking/secret query parameters are omitted. This is syntax/host validation, not a fetch/reachability, content-rights or Google-acceptance claim. No video is inferred from SKU, title, external search or a runtime KV receipt.
- Current built output: **11,240 products per language; 42,756 factual highlight entries per language; zero video links, GTINs or MPNs**. Catalog currently has no explicit video_link fields. No invented video URLs were added.

## Guide/hub priority links and schema

- `scripts/data/catalog-link-priority.json` documents12 exact SKUs already cited by audited guides at cycle start. This is editorial internal-link priority, not a sales/popularity/rating or scent recommendation.
- Shared `catalog-link-priority.cjs` orders priority SKUs before stable SKU-ID fallback. Every selection rechecks availability, orderability, real image, valid brand and segment membership. Unavailable priorities are omitted; products are never forced into unrelated concentration/format/price selections.
- The three EN/ES buying-guide pairs retain concentration/format-diverse tables (up to8 items) or six policy-guide examples. Programmatic hubs prioritize relevant SKUs within their existing first60 product limit. Rendered links and ItemList use exactly the same selection/order in both languages.
- Replaced earlier hub FAQPage markup with BreadcrumbList; retained visible explanatory Q&A text. All three new guide pairs and all eight hub pairs now have **ItemList + BreadcrumbList, no FAQPage**, matching visible product links and current stock-policy eligibility.
- Self canonicals, reciprocal en/es/x-default, and correct language sitemap membership verified across22 generated pages. Guide/hub route owners and eligibility minimum12 remain unchanged.
- Existing segmentation regression assertion was updated from the superseded hub FAQPage expectation to BreadcrumbList/no-FAQPage; the test itself remains in the suite. No prior test was removed.

## Product reviews and approved-only schema

No review publication, moderation, admin UI, schema owner or invitation/AFS code was changed. Added real local D1/Worker regression fixtures containing approved, pending, rejected and approved-but-unmapped records:

- `/feeds/product-reviews.xml` publishes only the approved record mapped to a current catalog product.
- Product and review URLs use `https://www.perfumeregistry.com/products/<verified-slug>`; SKU matches the catalog. Customer email is absent from output.
- EN/ES PDP AggregateRating/Review schema counts only the approved record, including a1-star review. Rejection removes the rating/review schema even while a pending review exists.
- Existing Cycle42 full pending→approval→rejection/feed lifecycle tests also remain passing. No production reviews queried or invented.

## Consent-gated tracking hygiene

Changed only the analytics adapter `assets/google-ads-purchase.js`, not ecommerce/checkout/payment owners:

- Default-deny remains: Enhanced Conversions requires explicit API grant for both ad_user_data and ad_storage. A grant is not inferred from entering checkout details.
- Google consent `default`/`update` denial of either permission immediately clears transient customer/readiness state. A Google grant alone does not silently enable this adapter; explicit consent API wiring is still required.
- Raw opt-in customer data is conversion-event-scoped, never added to the GA4 purchase/readiness event or persisted to storage. Caller params are not mutated. Supplied conversion user_data is removed while denied; opt-in data is reconstructed from the allowed raw customer fields. No prehashing or double hashing is performed.
- Customer API state is consumed after a conversion; readiness is transaction-scoped and consumed after the diagnostic. `pr_purchase_ready` remains diagnostic only and must NOT be configured as another purchase/conversion trigger.
- Fixed a retry hazard: if the underlying analytics library throws after attempting a conversion, the adapter no longer retries the same event. Delegation is once-only and failure-isolated.
- Address remains an optional API input, not new checkout collection. Existing Stripe email input may be read transiently only after consent. API/consent-manager integration and live Google Ads acceptance remain separate, unverified owner actions.

## Validation and protected scope

- Fresh `bash build.sh`: PASS, including existing exact XML/CSV title/description/ID/price parity, business identity, Merchant/schema, guide-route and canonical sitemap audits.
- `node scripts/run-tests.cjs ci`: **236/236 PASS across47 files**, retaining230 prior tests plus6 new tests in `scripts/test/cycle47.test.js`; zero failures/skips.
- `node scripts/audit-cycle47.cjs docs/seo-cycle-47-evidence.json`: PASS. Audits every eligible EN/ES Merchant item and all22 new-guide/hub pages. Evidence records priority IDs linked on each route.
- New tests cover hostile highlight/video inputs, missing identifiers, catalog-wide feed assertions, all guide/hub schema/canonical/hreflang/sitemap and visible-link parity, unavailable priority exclusion, consent revocation/transient PII/delegation failures, and actual mixed-status D1 review/feed/PDP schema output.
- `git diff --check`: PASS.
- Byte-identical to cycle-start HEAD: admin.html and all admin workflow owners; checkout-gateways, ecommerce, core, config, catalog-policy, product-unit-value; review-hub and product-reviews; policy pages; backend workers; all GitHub Actions workflows. No dependency, paid service, workflow/job or billing changes.
- Logs: `/tmp/cycle47-build.log`, `/tmp/cycle47-lean.log`. Evidence: `docs/seo-cycle-47-evidence.json`.

Boundaries: local fixtures/build evidence only; not a production crawl, physical stock certification, Google Merchant ingestion/approval, video reachability test, Google rich-result guarantee, live Ads test, or review/email delivery test.
