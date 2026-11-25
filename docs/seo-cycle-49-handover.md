# Cycle 49 — Collection linking, buyer snippets and merchant presentation

## Scope
- Native descriptive EN/ES concentration/price collection links on initial shop/category/brand Worker responses and PDP discovery, based on exact eligible SKU membership. Existing verified brand, category, guide and related-PDP pathways retained; no scent similarity inferred.
- PDP snippets include supplied size, abbreviated concentration and labeled packaging where present. They direct shoppers to current listing price/availability instead of promising stock or embedding stale prices. Existing SKU uniqueness and metadata budgets retained.
- Brand/category and concentration/price-hub metadata emphasize labeled size, format and packaging comparison.
- Static EN, initial Worker EN and generated ES Product schemas include supplied size, format and labeled packaging PropertyValues alongside the original conservative unit value. Existing Offer prices, availability, NewCondition, identifiers, photo gate, approved-review rules, shipping/returns and Organization policies unchanged.
- Initial EN/ES Worker PDP BreadcrumbList added. Canonical/hreflang retained.
- Collection FAQPage markup removed from brand edge/generation and client collection injection; visible FAQs retained. Retired guide/hub FAQPage remains retired.
- Hub cards show catalog-qualified availability, labeled packaging and eligible listed-ounce value. Existing storefront/PDP scannable size/format/price/availability controls remain intact.
- Spanish metadata callbacks ignore responses after document teardown.

## Crawl/layout and protected boundaries
Existing facet noindex/canonical policy, bounded initial cards, Load More, crawlable catalog pagination, hub thresholds and URL normalization are unchanged. Native links do not create new facet permutations. Tests verify main precedes a single footer; this is DOM/HTTP evidence, not pixel-level certification.

No changes to checkout, Stripe intents/confirmation, pricing formulas, stock policy, auth, store policies, catalog data or admin workflows. No new dependencies, paid services or GitHub Actions workflows. Featured Picks, bilingual category strip, verified-note behavior and cart/PDP delivery regressions pass.

## Recovery and fresh validation
After the workspace unexpectedly reverted to base commit 8ad88faa with stale cumulative changes, preserved all those tracked/untracked changes in a named local recovery stash. Fast-forwarded this same active branch to remote PR160 source 447b254d; reconstructed the missing Cycle49 implementation from the session's prior implementation details. No backup changes were discarded or included blindly.

Fresh recovery validation:
- `bash build.sh`: PASS (`/tmp/cycle49-recovered-build.log`, session-local).
- `node scripts/run-tests.cjs ci`: **278/278 PASS, 58 files**, no failures/skips/cancellations; approximately 241 seconds (`/tmp/cycle49-recovered-lean.log`, session-local).
- `git diff --check`: PASS.
- All 274 prior cases retained plus four permanent Cycle49 cases: exact localized collection membership; factual bilingual snippets/properties; actual EN/ES Worker layout/metadata/schema; rendered hub cards and absence of collection-level Offers.
- Cycle41 exact-array checks now require factual properties plus the original precise unit-value property; ineligible calculations remain absent. Isolated product-title fixture copies the additional helper dependencies.
- Canonical inventory remains 11,776 EN and 11,775 ES URLs. Inventory is not a production crawl.

## Limits
Local build/Worker/jsdom evidence only. No live CTR/conversion measurement, Google rich-result certification, Chrome visual/Lighthouse audit or deployment verification. Previous hosted CI billing/spending block may still apply. No payment/admin actions performed. Inspect representative production EN/ES responses and merchant/search reports after deployment.
