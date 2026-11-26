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

## Audit cleanup follow-up — strict HTTPS, asset/modal markup and crawl hygiene

### Source changes
- Preserved the unexpected stale workspace (including its local-release runbook) in a named recovery stash; fast-forwarded this same branch to merged-release source `1977dab2` before editing. No stale cumulative changes were folded into this cleanup.
- Apex redirects now explicitly select HTTPS. Canonical-host public GET/HEAD requests upgrade HTTP and collapse repeated literal path slashes while preserving encoded path/query values. API/admin/private paths and mutation methods retain their existing handling; preview/foreign hosts are untouched. Private-route fail-closed regression retained.
- No literal `http://perfumeregistry.com` or `http://www.perfumeregistry.com` references were found in the scanned active source, so no speculative global protocol replacement was performed. Standards namespaces and third-party URLs were not rewritten.
- Replaced inactive, source-less PDP images with the existing translated photo-unavailable text in shared public shells; actual EN/ES edge PDP rendering upgrades that placeholder to a dimensioned eager image only when a real catalog photo exists. Removed unused source-less lightbox images: the existing `openLightbox` controller already creates its image on demand. Includes the four category shells. Informational/policy pages received only common placeholder markup edits, not policy text changes.
- Featured Picks now prefer distinct supplied catalog brands, deduplicate product slugs and deterministically fill remaining slots if needed. More to Explore excludes featured products in build, ES generation and hydration. No price formula, catalog record or stock eligibility change.
- Brand-directory injection removes both marked blocks and unmarked legacy directory navs before inserting one canonical directory; repeated builds remain idempotent. Initial EN/ES home/collection responses are checked for duplicate directories.

### Fresh validation
- `bash build.sh`: PASS (`/tmp/https-cleanup-final-build.log`, session-local).
- Full lean `node scripts/run-tests.cjs ci`: **283/283 PASS, 59 files**, zero failures/skips/cancellations; ~198.8 seconds (`/tmp/https-cleanup-final-lean.log`). All 278 prior cases retained without dropping/weakening them.
- Five new permanent cases in `scripts/test/cycle49-cleanup.test.js`, registered in ci: normalization/protected-route boundaries; all generated public HTML image-source hygiene and directory idempotence; factual merchandising diversity/deduplication; initial EN/ES Worker layout/assets/metadata/Product/Offer/BreadcrumbList; robots and all EN/ES sitemap locations.
- Generated-public scan covers **12,006 HTML files**, excluding private admin assets: no missing/empty image sources or insecure own-host HTTP references in those outputs after final fixes.
- All canonical sitemap locations are unique HTTPS URLs with no repeated path slashes, queries or fragments. Inventory unchanged: **11,776 EN / 11,775 ES**. Existing robots allowances include Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, PerplexityBot and ClaudeBot. Existing facet noindex/canonical policy and Load More behavior retained.
- `git diff --check`: PASS. No changes to admin.html, commerce/payment implementations, auth handlers, stock policy, catalog data, dependencies or Actions workflows. Scheduled publishing, KV data and integrations untouched.

### Release limits
Not committed, merged or deployed in this follow-up. Local Worker/jsdom and generated-file evidence only: no live production crawl, Google/Merchant Center inspection, Chrome visual/Lighthouse certification or CTR claim. The GitHub Actions account allowance does not affect running these local tests; no paid services were added. Await release authorization.

## PDP gallery correction — spurious fallback and centering

The preceding audit cleanup was committed and merged through PR162. This section describes the subsequent, currently uncommitted gallery correction.

### Root cause
The EN/ES edge transforms changed the placeholder `<p id="pdImage">Product photo unavailable</p>` to an `img` using `tagName`, but left its original text content. Since an image is a void element, the text was emitted beside the hero, becoming another flex item and pushing the photo off center. The existing square gallery already used flex; the stray text, rather than a missing product photo, caused the observed layout issue.

### Fix
- Replace the entire placeholder element with escaped, complete image markup in both English Worker and Spanish adapter. No fallback text is emitted when a verified photo URL is present. Preserve width/height 500, eager loading, high fetch priority and catalog-based alt text.
- Existing `product-gallery.js` now binds photo load/error state independently of video behavior and without catalog/network requests. In-flight images do not show a fallback; decoded cache hits (`complete && naturalWidth > 0`) are handled immediately. Actual image error replaces only that image with localized fallback text. Stale events from a removed image cannot overwrite a newer gallery.
- Client PDP rendering retains dimensions/eager/high priority for newly created images; image/fallback replacement preserves sibling wishlist/zoom overlays. Its error handler ignores detached images.
- Explicit square, border-box media container with responsive balanced padding, flex centering, contain-fit image sizing and centered fallback text. Geometry reserves the same card before/after image state changes; zero measured CLS is not claimed without real-browser layout evidence.
- Missing-photo listings remain text-only; no empty image sources or invented images. `/es/products/*` retains its canonical redirect to `/es/productos/*` rather than introducing a duplicate product URL.

### Validation
- Fresh `bash build.sh`: PASS (`/tmp/pdp-gallery-final-build.log`, session-local).
- Full lean: **286/286 PASS, 60 files**, no failures/skips/cancellations; ~257.2 seconds (`/tmp/pdp-gallery-final-lean.log`). All previous 283 tests retained unchanged.
- Three permanent cases in `scripts/test/pdp-photo-state.test.js`, registered in ci: real initial EN/ES Worker hero markup with no fallback sibling, canonical ES alias, CSS/LCP/static-output contracts; pending/loaded/cached/error/recovery/stale-event states in EN/ES; actual missing-photo Worker listings in EN/ES.
- `git diff --check`: PASS. No changes to checkout, Stripe intents/confirmation, formulas, stock rules, auth, policy content, catalog data, admin.html/workflows, dependencies or Actions workflows. Existing deferred-PDP/video/cart regressions preserved.
- Preserved the stale local workspace in a named recovery stash and restored the same active branch to PR162 source `2b123a86` before this correction.

### Current release state
This gallery follow-up is not committed, pushed, merged or deployed. Local Worker/jsdom and CSS-contract evidence only; no production fetch, real-browser centering screenshot, Lighthouse/CLS measurement or deployment certification. Await release authorization.
