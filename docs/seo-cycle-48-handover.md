# Cycle48 — catalog shopping paths and release verification

Date: 2026-11-07. Local implementation on `arena/d0da5aa2-perfume-registry`, after merged PR150. No commit/push/merge/deployment or production requests in this cycle.

## Internal-link improvements

- Added `scripts/lib/catalog-shopping-paths.cjs`. Buying guides now link to generated eligible concentration/price hubs that contain an **exact selected SKU** instead of two fixed hub destinations. Minimum12, availability and product eligibility still come from the existing hub/stock owners. No relationship is inferred from scent, notes or performance.
- Both EN/ES programmatic hubs now link back to all three existing buying-guide pairs. Existing sister-hub links remain intact.
- Guide tables and hub lists have one `#catalog-listings` target, a clear “View available listings”/“Ver fichas disponibles” jump link, and visible exact catalog SKU labels. No extra product list, price calculation or ranking was added.
- Existing12-SKU editorial priority and diversity/selection limits are unchanged. Priority is not a bestseller/review claim; unavailable priorities are omitted by the existing selector.
- Spanish internal-destination auditing now resolves fragment links against the actual current article URL, not the site root. It continues validating exact generated destinations rather than broadly permitting unknown paths.

## Schema/entity consistency

- Hubs now explicitly include the established, normalized `PerfumeRegistry` Organization identity, store @id, address and Trustpilot sameAs alongside their existing ItemList/BreadcrumbList.
- Guide and hub visible product links/ItemList remain a single selection/order; no FAQPage markup was added. Self canonical, reciprocal en/es/x-default and sitemap checks remain passing for22 pages.
- Priority PDP checks accept the established OnlineStore/Store Organization subtype with the same canonical retailer @id/name/Trustpilot sameAs. No duplicate identity or Product schema was introduced.

## Merchant, review and Product checks

- Extended the existing full-catalog feed audit with explicit availability, condition and retail-price parity. No feed-generation, pricing, stock or identifier rules changed in this cycle.
- Both EN/ES Merchant feeds:11240 eligible items each,42756 factual highlights each,0 video links/GTINs/MPNs where source fields are absent. Titles/labels/highlights/real brand/SKU and existing identifier safeguards remain validated by Cycle47 audit/tests. Merchant `id` is catalog SKU; catalog absence is not permission to invent manufacturer identifiers.
- Merchant condition stays `new`; tester/unboxed packaging is a separate factual listing disclosure, not an assertion that the item is used. Existing Product Offer NewCondition is checked for consistency on priority routes.
- Actual local Worker checks24 EN/ES priority-product routes against source catalog SKU/brand, USD retail price, InStock availability and NewCondition; one self canonical and established retailer identity are verified. These checks do not certify physical warehouse stock.
- Added review-feed GET/HEAD fixture checks using actual local D1/Worker: only approved rows publish, SKU/URLs match catalog/domain, customer email is absent, HEAD is empty XML200, and zero-approved output is empty. Existing Cycle42/47 tests continue proving EN/ES approved-only AggregateRating/Review and removal when approved reviews are absent. Review/moderation/invitation owners were not edited.

## Release verification tool and checklist

- `node scripts/verify-cycle48-release.cjs docs/seo-cycle-48-evidence.json` runs offline feed validation and actual local Worker traversal. It accepts no production origin and performs no external requests, payments, emails, submissions or Ads calls.
- Feed DOM verification runs in a short-lived subprocess to release its large parsed XML windows before route checks; this avoids a combined-audit heap limit encountered during development. No new dependency, workflow, runner or paid resource was added.
- Report:22 guide/hub pages,22 unique generated sister destinations,24 priority-product language routes,12 eligible priority SKUs; all pass direct200/schema/catalog consistency checks. Guide/hub HEAD bodies are empty200.
- Clean release checklist: `docs/seo-cycle-48-release-checklist.md`. Local completed checks are separated from unchecked commit/merge/deployment and post-deployment read-only checks. Merge success is explicitly not deployment success.

## Validation

- Fresh `bash build.sh`: PASS, including Merchant/schema/business-identity/feed/guide-route/canonical sitemap checks.
- Full lean `node scripts/run-tests.cjs ci`: **241/241 PASS across48 files**;236 prior tests preserved plus5 new Cycle48 tests; zero failures/skips.
- New coverage: exact-SKU sister-hub relevance, threshold/out-of-stock exclusion, EN/ES destinations, whole-feed fact parity, local release traversal, missing retailer/Trustpilot failure checks and actual approved-only review-feed GET/HEAD/empty behavior.
- Offline release verifier: PASS. Evidence: `docs/seo-cycle-48-evidence.json`.
- `git diff --check`: PASS. Logs: `/tmp/cycle48-build.log`, `/tmp/cycle48-lean.log`.
- Byte-identical to cycle-start HEAD: `_worker.js`, admin.html/admin workflow owners, checkout-gateways, ecommerce, core, config, catalog-policy, product-unit-value, review-hub/product-reviews, Google Ads consent adapter, policy pages, backend workers and GitHub Actions. No auth, Stripe intent/confirmation, pricing/stock, consent, store-policy or admin business-workflow changes.

Boundaries: local fixtures and build evidence only. No production crawl, Google Merchant ingestion, live Ads/consent integration, video reachability, review delivery, physical device/above-fold or independent fragrance-performance claim. Existing Enhanced Conversions default-deny integration boundary remains unchanged. No new services, dependencies, workflows, billing changes, production payment or email submissions.
