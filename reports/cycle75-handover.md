# Cycle75 — bilingual comparisons and product snippet audit

## PR187 baseline and live propagation
PR187 was marked ready and merged as **4a754480a53db431fff45760702ce0f35cbd1ee8** after remote regression run [46979207081](https://github.com/khatrihemant-commits/perfume-registry/actions/runs/46979207081) succeeded at a76be9bda3a2899334b9684b617f834949e37ae6; product-cls skipped. Cycle75 uses an isolated archive/temp index based on that merge.

Post-merge live retrievals: `/guides` and `/es/guias` show categorized **276-guide** hubs; the public marker is **2201e308fb538aa7cf0fe5241e52c83ae9ccd70a** (PR186), not PR187. `/es/marca/versace` has a Versace document title but storefront/catalog extraction; **live hydrated brand H1 is not verified**. Production cannot be reached by direct sandbox Chromium under outbound host restrictions. No manual deployment or cache change. Local browser evidence is not live parity. Details: `cycle75-live-parity.md`.

## Explicitly approved scope adjustment
The requested broad Lattafa vs Armaf owner already exists in both languages. Owner selected **upgrade existing owner**, not a duplicate. Therefore Cycle75 delivers **five bilingual comparisons: one upgraded pair + four new pairs (8 new URLs)**, rather than ten new URLs. Revised targets approved in conversation: **24,996 canonical URLs**, **12,498 EN + 12,498 ES**, four shards of **10,000 + 2,498 per language**, and **209,987 historical patterns**.

Comparisons:
- Upgraded `/guides/lattafa-vs-armaf` ↔ `/es/guias/lattafa-frente-a-armaf`.
- New `/guides/rasasi-vs-afnan` ↔ `/es/guias/rasasi-frente-a-afnan`.
- New `/guides/dior-vs-yves-saint-laurent` ↔ `/es/guias/dior-frente-a-yves-saint-laurent`.
- New `/guides/jean-paul-gaultier-vs-valentino` ↔ `/es/guias/jean-paul-gaultier-frente-a-valentino`.
- New `/guides/creed-vs-parfums-de-marly` ↔ `/es/guias/creed-frente-a-parfums-de-marly`.

Every article selects **12 distinct eligible SKUs, six per house**, with literal oz size, brand, labeled format/concentration, retail price and deterministic price tier. Visible table, direct buyer Q&A, standalone Article with H1-matching headline, ItemList, FAQPage and reciprocal EN/ES/x-default hreflang. New-owner maximum Jaccard overlap: **0.411765, 0.333333, 0.333333, 0.315789**, all below 0.8. Prior guide-owner membership is frozen where needed to keep existing cohorts stable. Contextual backlinks from 3–5 relevant sources per guide; no new broad duplicate owner. See `cycle75-guide-coverage.json` and `cycle75-contextual-links.json`.

Demand clusters are owner-supplied, not independently measured Ads/GSC volume. No inferred notes, wear-time rankings from concentration, oz/mL conversions, house-wide scent/authenticity/stock claims. Missing notes: **Not verified / No verificadas**. Free US shipping at **$50.00+**, **$7.95** under $50.00; a single under-$50 listing does not qualify alone. No paid indexing or submissions.

## Product snippet and imageless audit
Read-only source + exhaustive canonical Worker response inspection:
- **11,242 image-present Product responses per language**: image, literal brand, SKU, offers/positive USD price/availability/shippingDetails/hasMerchantReturnPolicy present and validated.
- **206 imageless responses per language**: no public Product JSON-LD. Canonical/indexable PDPs preserved with no invented placeholder product images. Spanish internal merchantEligible=false schemas are withheld by the unchanged adapter.
- **Semantic caveat:** image-present SKUs **453519 and 467995** retain literal brand **Unknown**. Property presence does not verify brand identity; no brand was fabricated. Both remain excluded from Merchant feeds.
- Merchant feeds: **11,240 included per language**, excluding 206 imageless + 2 invalid-brand records. EN/ES XML membership checked; built CSV/gzip audit also passes, matching IDs/facts/prices and decompressed bytes, zero warnings.
- All **11,448 product URLs per language** remain in the canonical inventory and return 200. Sitemap eligibility does not imply rich-result eligibility.

See `cycle75-product-snippets.md/json`, `cycle75-feeds.json`. No schema-generation policy/catalog/Worker/PDP config changes for this audit. Completeness is not Google rich-result display certification or supplier image accessibility verification.

## Single build and sequential release evidence
**One uninterrupted clean build PASS**, never repeated. Then strictly sequential:
1. Four XML shards: **24,996** total, all **24,988 baseline canonicals retained**; **24,996 canonical GETs all HTTP200**, reciprocal hreflang, zero noindex/canonical failures. **4,779,967 internal anchors**, zero malformed or remaining public internal redirect/error targets.
2. **209,987 historical patterns**: all 209,971 prior patterns plus 16 additive slash/case forms; **1,426 HTTP200 + 208,561 HTTP301**; **4,106 final-target checks**, zero failures.
3. **150 Chromium route/viewport checks** at 390×844 and 1440×1000: PASS, no viewport overflow and one visible H1, including Spanish Versace and all ten changed comparison pages. **23 protected hashes PASS**, exact approved historical Worker boundary reversals PASS; **entire Worker byte-identical to PR187**; PDP startup config **88,893 bytes** unchanged.

Audit environment incident: after completed canonical→historical→browser phases, protected comparison stopped because this shallow clone lacked the older PR185 git object. Fetched that exact object from origin and resumed **only the unfinished protected phase**. No production edit, rebuild or repeated earlier phase. Initial error and resolution retained in `cycle75-verification.json`; this is not represented as an uninterrupted all-green audit invocation.

Post-release regression: **475/475 CI-profile tests PASS**, **28/28 additional discovery/guide tests PASS**. Scoped prebuild checks **19/19 PASS**. Separate built feed audit PASS. No assertion weakening or workflow/dependency changes.

## Preservation and limits
All **26,063 original workspace file hashes**, local HEAD **8ad88faa8aa8162e7b4dbdf26f96732caaa833f8**, and original Git index bytes reverified unchanged; see `cycle75-preservation.json`. Isolated commit-tree parent is merged PR187; push only the fixed active branch. Original unrelated edits not staged or committed. Commerce/payment/orders/auth/admin/Shorts/protected config untouched. Recovery stash absent; historical waiver was PR181-only, not renewed and no stash restoration/preservation certified.

**Draft PR only; do not merge Cycle75 yet.** Outstanding external verification: remote CI on this PR, live PR187 marker propagation and actual production-browser hydrated brand H1. No live deployment, field CWV, payment, indexing, rankings or CTR certification.
