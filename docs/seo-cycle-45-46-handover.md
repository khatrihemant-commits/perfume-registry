# Cycles 45–46: PDP comparison and bilingual buying resources

Date: 2026-11-07. Implemented locally on `arena/d0da5aa2-perfume-registry`, after PR148. No new commit, push, deployment, production fetch, payment submission or email send in this cycle.

## PDP conversion and cross-linking

- Added `assets/pdp-comparison.js`: one display-only implementation embedded by the existing presentation generator into the edge Worker and client view. Static product generation uses the same module.
- A compact block immediately after the stock disclosure links to existing shipping/returns and authenticity pages. Existing price, stock and unit-value owners remain intact. This is DOM placement near purchase controls, not a measured mobile above-fold guarantee.
- Collapsed comparison lists prevent another large generic PDP Q&A block. Maximum four sibling listings and four related listings. Current SKU, duplicate IDs, inactive/unorderable/archived and explicitly unavailable records are excluded. Related selection is same exact brand, then same category, never scent similarity.
- Siblings require the same exact brand, gender/category scope and catalog-line prefix after removing an exact separately supplied type suffix. No fuzzy title matching; uncertain families are omitted. Body products can appear as different formats in the same catalog line, never as equivalent fragrances.
- Deterministic SKU ordering; WeakMap per-catalog indexes avoid rebuilding the full selection index per PDP. Client uses already-loaded catalog data, with no additional fetch or dependency. Existing render cache owns the new block too.
- Unit values use the unchanged ProductUnitValue eligibility helper and the existing displayed retail price. Compound sizes, gift sets, refills and ambiguous formats do not receive invented $/oz. No mL conversion, savings or performance inference.
- On this snapshot, 4,928 products have eligible exact-family sibling links. In-stock wording continues to mean the existing owner-authorized catalog stock policy, not independently verified physical inventory.

## Three new EN/ES guide pairs

1. `/guides/compare-fragrance-formats-prices-policies`
   - `/es/guias/comparar-presentaciones-precios-politicas`
2. `/guides/bottle-size-tester-gift-set-buying-checklist`
   - `/es/guias/tamanos-testers-sets-lista-compra`
3. `/guides/blind-buying-reviews-shipping-returns-checklist`
   - `/es/guias/compra-sin-probar-resenas-envios-devoluciones`

Each page has a bounded table selected from available catalog listings, exact product links, raw format/size/condition facts, current build-snapshot retail price and eligible unit values. Concentration does not establish longevity/projection/similarity. Gift-set components are not invented. Blind-buying guidance cautions against assuming an opened item can be returned; approved reviews and Trustpilot are feedback sources, not guarantees or fabricated recommendations.

Policy wording comes from the existing verified policy module: free standard US shipping from $50, $7.95 below; 1–2 business-day handling and 3–5 business-day transit; unopened returns within30 days of delivery, customer-paid return postage. Full policy links remain authoritative. Policies themselves were not changed.

New pages include ItemList and BreadcrumbList, normalized Organization identity with established address/Trustpilot sameAs, self canonical and reciprocal en/es/x-default. No FAQPage markup added to these guides. Existing earlier content/schema remains intact. Guide listings, RSS/discovery, sitemaps and concentration/price hubs link to the new resources. Spanish guide destination auditing now recognizes only exact generated eligible hub-manifest paths, not a broad bypass.

## Freshness and entity audit

`node scripts/audit-cycle45-46.cjs docs/seo-cycle-45-46-evidence.json` is an offline audit, not another CI workflow or remote crawler.

- 264 guides per language after adding3 pairs; no pre-2026 years in guide titles on this snapshot.
- Historical publication dates, launch-year references and canonical URL years were not rewritten to imply new research.
- 183 legacy guides remain outside the audited-guide list and retain existing editorial-review warnings; this cycle does not certify their fragrance prose. No invented notes, performance, equivalence or clone claims were added.
- New page Organization identity normalizes to `PerfumeRegistry`, including existing Trustpilot sameAs and store address. Catalog brand/product names and identifiers remain the source of truth.
- Merchant custom_label_0/1 helpers are unchanged; full build XML/CSV audits passed with exact title/description/identifier/retail parity. Offline audit verifies stock-selection parity and deterministic price-tier boundaries across the catalog.

## Reviews and protected workflows

No changes to review moderation, review publication or AFS/invitations. Existing Cycle42 approved-only tests still exercise pending → approval → rejection, Product/AggregateRating/Review schema and product-review feed omission when no approved reviews exist. No review count or rating was synthesized.

Byte-identical to cycle-start HEAD: `admin.html`, admin review/hub scripts/styles, checkout-gateways, ecommerce, core, config, catalog-policy, product-unit-value, shipping-and-returns and all GitHub Actions workflows. Worker changes are presentation-only additions; payment/auth/admin business handlers were not changed. No dependencies, paid services, new workflows/jobs or billing changes.

## Validation

- Fresh `bash build.sh`: PASS; business identity, guide routes, Merchant/schema/feed parity and canonical sitemap checks have zero errors.
- `node scripts/run-tests.cjs ci`: **230/230 PASS across46 files**. All225 previous tests retained plus5 new tests in `scripts/test/cycle45-46.test.js`.
- New tests: conservative sibling identity, stock parity over full catalog, bounded escaped bilingual comparison HTML, schema/canonical/hreflang and table checks, actual local Worker EN/ES PDP and new guide routes, shared client/edge implementation without network/storage/payment calls.
- Local Worker spot checks: `/guides`, `/es/guias`, `/discover/concentration-edp`, `/es/descubrir/concentration-edp` return200 and link to new guide content.
- `git diff --check`: PASS. Local logs: `/tmp/cycle4546-build.log`, `/tmp/cycle4546-lean.log`.

Boundaries: no live competitor scrape, device-browser measurements, production crawl, Google eligibility guarantee or live Ads/review delivery validation claimed. Enhanced Conversions retains the prior default-deny consent-integration boundary. Deployment remains a separate action.
