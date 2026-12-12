# Cycle 70 — remaining qualified cohorts and Winter 2026 comparisons

## Provenance and status

PR #182 was confirmed regression-green on exact head `878f03f37d27a43f07a66fb5e9978c012adca12a`, marked ready, and merged into main as **`cd532954a9c3bd901770280e67d25629598eeb8e`**. Regression run: https://github.com/khatrihemant-commits/perfume-registry/actions/runs/46917126471 . Browser product-CLS was skipped, not certified.

Cycle70 uses an isolated archive of that merge and a temporary Git index. The fixed Arena branch is reused with a commit parented to merged main; the original checkout stays on local HEAD `8ad88faa8aa8162e7b4dbdf26f96732caaa833f8`. All **26,063 original file hashes** and original index bytes were reverified unchanged. Unrelated edits and original `reports/pr181-*` deliverables are not staged or pushed.

**Draft PR only:** no Cycle70 merge, live deployment, indexing submission, payment test, traffic/rank/CTR improvement, AI citation win or production crawl certification is claimed.

## Candidate admission and editorial scope

All **18 remaining candidates** from the 23 screened proposals in the original read-only `reports/pr181-keyword-candidates.json` / `reports/pr181-post-review.md` were re-screened against the merged catalog, beyond the five Cycle69 cohorts. All eighteen pass: at least 12 unique eligible SKUs, strict maximum SKU-set Jaccard <0.80 against all **12,451 merged language-pair owners (24,902 canonicals)** and preceding admitted siblings. Complete known brand/shop/collection memberships and existing guide product references are used, not first-page card samples. Pairwise sibling overlap tests also pass. No candidate was padded or forced through a gate; the closest overlap is Maison Alhambra 3.4 oz under $50 at **0.7924528301886793**. Literal brand/gender/format/size/retail-price predicates are retained in `scripts/data/cycle70-candidates.json` and independently evaluated against current catalog records.

The Extrait/EDP candidate is an explicitly labeled bottle-comparison **subslice**, linked into the existing collection directory, not a third competing editorial guide. It retains all 3,184 eligible SKU references, rather than truncating its membership to featured cards. Every new cohort has parent hub → subslice → sibling links in both languages.

The two requested winter guides are catalog-backed buying comparisons with visible 12-row HTML tables and five direct buyer Q&A entries per language. Each EN/ES guide emits **standalone Article, ItemList and FAQPage JSON-LD**; the nonempty root Article headline exactly matches the H1, and ItemList/table/FAQ contents agree. Both guides have self-canonical www URLs, reciprocal en/es/x-default, collection and sibling links, and discovery through guide listings and the collection directory.

“Best” answers a shopping question, not demonstrated superiority. Winter 2026 is buying context, not verified cold-weather suitability or measured seasonal demand. The houses guide gives two deterministic bottle examples under $100 for each of Afnan, Al Haramain, Armaf, Lattafa, Maison Alhambra and Rasasi; these are catalog brand groupings, not manufacturing-origin certification. The intensity guide gives four deterministic examples per literal Extrait/Elixir/Intense label, with literal 3.4 oz size and price below $100, deduplicated to twelve SKUs. Elixir/Intense are not standardized concentration grades, and concentration does not rank wear time. Guide SKU-set maximum Jaccards, also checked against baseline and new cohorts, are **0.1111111111111111** and **0.0975609756097561**.

## Exact new EN/ES URLs

Twenty language pairs = **40 canonical URLs**. The final two pairs are the winter guides.

| English canonical | Spanish canonical | Eligible unique SKUs / table examples | Maximum Jaccard |
|---|---|---:|---:|
| https://www.perfumeregistry.com/discover/scale-cycle70-afnan-women-under-50 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-afnan-mujer-menos-50 | 45 | 0.51724138 |
| https://www.perfumeregistry.com/discover/scale-cycle70-al-haramain-men-under-50 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-al-haramain-hombre-menos-50 | 45 | 0.22641509 |
| https://www.perfumeregistry.com/discover/scale-cycle70-al-haramain-women-under-50 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-al-haramain-mujer-menos-50 | 62 | 0.24800000 |
| https://www.perfumeregistry.com/discover/scale-cycle70-al-haramain-3-4-oz-under-50 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-al-haramain-3-4-oz-menos-50 | 13 | 0.48148148 |
| https://www.perfumeregistry.com/discover/scale-cycle70-armaf-intense-under-100 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-armaf-intense-menos-100 | 13 | 0.23076923 |
| https://www.perfumeregistry.com/discover/scale-cycle70-armaf-men-under-50 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-armaf-hombre-menos-50 | 121 | 0.62371134 |
| https://www.perfumeregistry.com/discover/scale-cycle70-armaf-women-under-50 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-armaf-mujer-menos-50 | 73 | 0.37628866 |
| https://www.perfumeregistry.com/discover/scale-cycle70-armaf-3-4-oz-under-50 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-armaf-3-4-oz-menos-50 | 143 | 0.73711340 |
| https://www.perfumeregistry.com/discover/scale-cycle70-lattafa-men-under-50 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-lattafa-hombre-menos-50 | 120 | 0.45112782 |
| https://www.perfumeregistry.com/discover/scale-cycle70-lattafa-3-4-oz-under-50 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-lattafa-3-4-oz-menos-50 | 204 | 0.76691729 |
| https://www.perfumeregistry.com/discover/scale-cycle70-maison-alhambra-men-under-50 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-maison-alhambra-hombre-menos-50 | 56 | 0.35220126 |
| https://www.perfumeregistry.com/discover/scale-cycle70-maison-alhambra-women-under-50 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-maison-alhambra-mujer-menos-50 | 95 | 0.59748428 |
| https://www.perfumeregistry.com/discover/scale-cycle70-maison-alhambra-3-4-oz-under-50 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-maison-alhambra-3-4-oz-menos-50 | 126 | 0.79245283 |
| https://www.perfumeregistry.com/discover/scale-cycle70-rasasi-men-under-50 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-rasasi-hombre-menos-50 | 35 | 0.41666667 |
| https://www.perfumeregistry.com/discover/scale-cycle70-rasasi-women-under-50 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-rasasi-mujer-menos-50 | 49 | 0.58333333 |
| https://www.perfumeregistry.com/discover/scale-cycle70-intense-3-4-oz-under-100 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-intense-3-4-oz-menos-100 | 59 | 0.22413793 |
| https://www.perfumeregistry.com/discover/scale-cycle70-gift-sets-50-to-under-100 | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-sets-regalo-50-menos-100 | 28 | 0.36363636 |
| https://www.perfumeregistry.com/discover/scale-cycle70-extrait-edp-3-4-oz-comparison | https://www.perfumeregistry.com/es/descubrir/scale-cycle70-comparar-extrait-edp-3-4-oz | 3184 | 0.67996568 |
| https://www.perfumeregistry.com/guides/best-middle-eastern-perfumes-winter-2026 | https://www.perfumeregistry.com/es/guias/mejores-perfumes-arabes-invierno-2026 | 12 | 0.11111111 |
| https://www.perfumeregistry.com/guides/best-winter-colognes-high-intensity-fragrances-2026 | https://www.perfumeregistry.com/es/guias/mejores-perfumes-invierno-alta-concentracion-2026 | 12 | 0.09756098 |

## Factual and commerce guardrails

- Missing notes: **Not verified / No verificadas**. No inferred scent pyramid, sweetness, accords, performance, popularity, authenticity, warehouse availability or market-comparison claims.
- Literal oz are retained. No inferred 3.4 oz / 100 ml equivalence. No summing gift-set component volumes; unspecified packaging remains Unspecified / No especificado. Existing zero-rating omission behavior is unchanged.
- Every new page/guide explains the threshold: **Free US shipping at $50.00+; $7.95 under $50.00**. A single item strictly under $50 never qualifies alone. Prices/availability must be checked on the PDP and at checkout.
- Returns remain 30 days from delivery, unopened; customer pays return postage. No commerce, pricing, checkout/payment/order, stock/KV, voucher, shipping, email, webhook, auth, admin, YouTube Shorts or separate RangOutletOrders changes.
- No new dependencies, workflows, robots/config/_redirects changes, paid APIs/services/indexing, billing, credits or secrets. No competitor prose or facts imported into our SKU evidence.

## Build record — failed initial attempt and explicit authorized retry

The first clean build stopped during `generate-llms-guides.js`, before artifact generation, because the two new authored winter titles were missing from the shared exact-text Spanish dictionary. It was **not resumed or silently restarted**. The exact authored translations were registered; five focused tests, including the translation regression, passed. The owner then explicitly selected **“Authorize fresh build”**, permitting one additional clean build followed by sequential audits.

The authorized fresh clean `bash build.sh` completed uninterrupted, exit 0. No additional local build or resume was run afterward. Evidence logs, retained locally under `.git/` rather than committed as release assets:

- `cycle70-build.log`: initial early failure (not a successful build).
- `cycle70-translation-fix.log`: 5/5 scoped tests after the fix.
- `cycle70-authorized-build.log`: authorized clean build PASS.
- `cycle70-audit.log`: complete sequential release audit PASS.
- `cycle70-postbuild-tests.log`: 103/103 post-build tests PASS, zero failures/skips.
- Earlier edit-time scoped runs: 22/22 plus 6/6 automation checks PASS.

## Sequential release verification — no concurrent audits/tests

The authorized clean build finished before the audit started. The audit ran XML/MIME → canonical GET/internal links/hreflang → historical/variants → protected hashes/Worker/PDP, without concurrent tests or audits. Only after it exited successfully did the sequential-concurrency=1 post-build compatibility tests run.

1. **Sitemaps and canonicals PASS:** 24,942 exact canonical URLs = **12,471 EN + 12,471 ES**. Both indexes and all four shards return 200 with XML MIME and valid XML. Shards: EN **10,000 + 2,471**, ES **10,000 + 2,471**. All **24,902** baseline canonicals and exact language pairs remain; source-sitemap set comparison confirms exactly **20 EN + 20 ES** additions. Public manifest and guide manifests are generated by the existing build.
2. **Canonical GET/internal/hreflang PASS:** **24,942 direct 200** with self-canonicals, reciprocal en/es/x-default and no noindex leakage. **4,764,777 initial-HTML internal anchors** observed; zero malformed URLs, public redirect targets, transport errors, 404s or server errors. Protected checkout endpoints are deliberately not requested by the diagnostic. This is not a hydrated-DOM/browser audit.
3. **Historical/variant continuity PASS:** **209,879 checks = 209,799 baseline + 80 additive slash/case variants** for the forty new canonicals; **1,426 direct 200 + 208,453 single-hop 301**, **4,106 additional target checks**, zero failures. Existing historical registries/aliases and Worker routing are unchanged.
4. **Protected PASS:** all **23 protected hashes**, approved exact Worker presentation-boundary verification, **entire Worker byte-identical to merged PR182**, PDP startup config **88,893 bytes**. This is an artifact/startup bound, not heap or field-CWV certification.
5. **Post-build regression PASS:** **103/103**, including new/previous cohort eligibility and full rendered membership, bilingual winter standalone schema and visible FAQ parity, Cycle58/61–62/65–66/68/69 compatibility, sitemap mutation rejection, catalog scale, guide library/bilingual/content/citation, Spanish build, restoration/AI resources/search metadata, product-title fixture, automation and CI-budget tests. No assertion was relaxed to hide a failing cohort.

Machine-readable evidence: `docs/seo-cycle-70-verification.json`, `docs/seo-cycle-70-cohorts.json`. The inherited diagnostic metadata references the historical **PR181-only** missing-stash waiver; it is not a newly granted waiver or a claim that stash `7e00ea338812076e2b404dca6687cfb8f9c3917f` was restored/preserved. Original checkout preservation is independently hash/index/HEAD-verified as described above.

Generated build assets are retained for local verification but are not checked into source; existing CI/build generates them for its actual commit. The generated deployment marker is excluded from the selective commit. GitHub PR regression CI is a separate gate and must be reported by exact head/status, not inferred from local results.
