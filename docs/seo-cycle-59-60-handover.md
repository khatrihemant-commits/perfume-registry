# Cycles 59–60 — catalog-scale long-tail engine

Canonical origin: **https://www.perfumeregistry.com** (unchanged).

Release status: **all local release gates passed**. Final fresh build, entire 650-test suite and exhaustive 24,072-URL local Worker sitemap check are green. Remote release evidence: [PR #175](https://github.com/khatrihemant-commits/perfume-registry/pull/175); its check and merge records are authoritative for the published revision. Machine-readable evidence and the exact clusters 51–120 ownership list: `docs/seo-cycle-59-60-verification.json`.

## Catalog and surface counts

| Surface | Exact count |
| --- | ---: |
| Active catalog-backed EN PDP entry points | 11,448 |
| Active catalog-backed ES PDP entry points | 11,448 |
| Combined SKU-language PDP entry points | 22,896 |
| Distinct supplied brand/name/type/size/packaging tuples, excluding SKU | 11,324 |
| New semantic collection pairs | 38 |
| New bounded catalog directory-page pairs | 115 |
| New collection/directory index pair | 1 |
| Total new canonical route pairs | 154 |
| Existing concentration/price hub pairs retained | 8 |
| Existing curated hub pairs retained | 8 |
| Total attribute/curated/scale collection-directory pairs | 170 |
| Existing bilingual brand owners retained | 141 |
| Clusters 51–120 assigned | 70 |
| New cluster rows using existing owners | 31 |
| New cluster rows using new semantic owners | 38 |
| Deferred cluster rows | 1 |
| Combined Cycle58 + Cycle59–60 supported intent rows | 119 (50 + 69) |
| Combined bilingual supported intent-row surface | 238 language-intent mappings |
| Distinct combined canonical EN intent-owner paths, excluding fragments | 105 |
| EN sitemap URLs | 12,036 |
| ES sitemap URLs | 12,036 |
| Combined sitemap URL surface | 24,072 |
| EN sitemap uncompressed bytes | 7,357,869 |
| ES sitemap uncompressed bytes | 6,745,436 |
| PDP startup configuration bytes | 88,893 |

Intent rows, SKU-language entries and distinct evidence tuples are different counts, not additive keyword-volume estimates or ranking claims. Different supplier SKUs can have identical verified tuples: all 11,448 SKU identities remain distinct through explicit SKU disambiguation. Catalog listings are not warehouse-unit or real-time stock counts.

## Buyer identities and factual parity

Prepared shards now include EN/ES transactional titles and heading identities assembled from supplied brand/product name, labeled concentration, literal listed size and verified packaging. Missing concentration/size/packaging uses Unspecified / No especificado. Each rendered heading retains exactly one SKU marker; titles include the SKU. Proper names remain catalog-backed, Spanish descriptors use the existing translator, and only whitespace is normalized in literal size strings—no mL conversion or inferred quantity.

The full supplied identity is intentionally not clipped to the former 60-character PDP snippet budget. Search engines can truncate display text; truncation must not remove the required variant attributes. Legacy compact metadata projection remains available to existing feed/static consumers; the final Worker PDP presentation applies the prepared rich identity. Existing merchant Product names/feed parity remain intact.

Every prepared PDP includes a bilingual nine-row SSR specification table: Brand, Product/Line, Concentration, Listed oz, Price, Price per listed oz, Packaging, US shipping and Returns. The same rows are serialized into Product additionalProperty. Existing offers, eligible unit-price schema, breadcrumb and organization/policy graphs are retained. Strict unit-value eligibility is unchanged: sets, bundles and unsupported formats show unavailable, not inferred $/oz. Supplied non-single-container size text is displayed literally, not treated as a calculated single-bottle ounce quantity.

Packaging uses explicit supplied evidence only: Unboxed, Tester, Gift Set/coffret, Retail Box/boxed, otherwise Unspecified. Unboxed/tester evidence retains precedence. Policies remain free US shipping at $50+, $7.95 below; unopened returns within 30 days of delivery, customer pays return postage. No checkout/policy execution was changed.

## Active ownership and graph

- `scripts/lib/catalog-scale.cjs` is the build-time cluster 51–120 ownership source. Existing brand/guide/curated/concentration owners are reused rather than cloned.
- `scripts/generate-catalog-scale.cjs` writes the existing hub artifact format and appends synchronized EN/ES sitemap entries after original hub/curated generation. No new route subsystem or dependency.
- All nonempty planned houses/lines activate, including one-listing Amouage. Zimaya alone is deferred because no exact catalog brand exists. Montblanc and Ard Al Zaafaran reuse the existing owners for supplied Mont Blanc and Al Zaafaran. Separate Dumont records receive an exact-brand collection rather than being silently merged into Dumont Paris.
- No catalog-backed designer/niche taxonomy exists for every item. Price/concentration/house predicates are labeled as such; no designer/niche, country-of-manufacture or scent-equivalence claims were fabricated.
- Home and category/brand pages link to `/discover/scale-index` (ES `/es/descubrir/scale-index`). The index links every non-PDP sitemap route and all 115 bounded catalog pages; each bounded page exposes all assigned product anchors, at most 100 listings. The tested path is home → directory → collection/catalog page → PDP (three clicks maximum); non-PDP sitemap pages are within two clicks. Zero sitemap orphans in both languages.
- Existing sibling anchors remain crawlable. Every PDP additionally has four concentration-matched product anchors, preferring same-brand and nearby eligible unit-value bands, plus a parent collection and an existing buying-guide anchor: six contextual links. These are comparison candidates, not scent/dupe recommendations.
- Existing URLs are retained: historical sitemap URL hashes still match after separating the additive scale namespace and the English-only informational AI endpoint. `/ai` remains 200 and linked in the directory but is omitted from bilingual sitemaps because no verified Spanish counterpart exists. No translated AI page was invented.

## Sitemap and protection contracts

Both sitemaps are regenerated on every build using the www origin. All 12,036 canonical pairs have self/en/es/x-default links. Files are far below 50,000 URLs and 50 MiB; no sitemap index or robots changes are necessary. Existing robots references remain correct.

The original 23 protected source hashes remain unchanged, including admin, payment/cart/core/auth integrations, policy source, pricing/stock policy and dependencies. Worker changes stay inside the existing public presentation boundary except one exact collection-count predicate: old hubs retain their minimum of 12; trusted generated `scale-*` hubs require at least one listing. The protection normalizer recognizes only this exact predicate extension; every other Worker byte outside the pre-existing allowed boundaries is still hashed against the accepted baseline. No blanket function exclusion or baseline rehash.

Historical URL assertions still hash the full prior inventory; they do not accept arbitrary removals. `/ai` is explicitly checked as 200, and additions are checked separately against the exact new route plan. The old Gift Set fixture and compact rendered-PDP title assertion were updated for the newly requested explicit Gift Set and full identity behavior; absent-packaging and non-PDP snippet-budget checks remain.

PDP runtime retains one hashed shard lookup and a two-shard cache, with no full-catalog PDP request. The prepared shards remain ignored build artifacts, not startup payloads. Largest prepared shard: **888,739 bytes**, below the existing 1,500,000-byte cap. Aggregate prepared disk bytes: 157,080,711; this is not runtime heap or startup size. Startup config remains **88,893 bytes**, well below 220,000.

## Verification

Scoped tests during iteration covered identities, complete membership, table/schema parity, all new EN/ES routes, sitemap reciprocity/limits, every sitemap URL's three-click graph, hydration identity persistence, historical URL preservation, protection fingerprints, old segmentation and Spanish sitemap contracts. Latest selected protection/domain checkpoint: **43 passed, 0 failed, 0 skipped**, followed by additional passing scoped checks.

The initial full-suite attempt was stopped after three legacy-contract failures: the old exact Product property list omitted the nine new specification rows, and Cycle47/48's original image-backed merchandising audit had expanded unintentionally to the new complete-catalog directory namespace. The exact property assertion now requires legacy properties plus all nine rows. The legacy audit remains scoped to its original surfaces; the independent scale tests cover every new route and complete no-photo-inclusive directory membership. A focused rerun passed **27/27**, with zero failures/skips. Generated sitemap trailing whitespace was also corrected before the final rerun.

The next complete run finished **648 passed, 2 failed, 0 skipped**. The remaining failures were an H1 fixture regex that did not allow the new identity attributes and the isolated packaging fixture missing the new generator stub. Both fixtures were corrected without storefront/protected-system edits; their focused rerun passed **4/4**, zero failures/skips. These unsuccessful attempts are not represented as the final passing gate.

Final release gate (restarted after all scoped corrections):

```sh
bash build.sh
node scripts/run-tests.cjs full
node scripts/audit-sitemap-purity.cjs --worker
git diff --check
```

- Fresh production build: **PASS**.
- Entire test suite: **PASS — 650 passed, 0 failed, 0 skipped, 0 cancelled**, 137 files; **788,917.147858 ms**.
- Exhaustive local production-Worker sitemap HEAD checks: **PASS — 24,072 checked, 0 errors**; 12,036 EN plus 12,036 ES, all direct 200 without redirects/noindex.
- `git diff --check`: **PASS**. All 23 protected source hashes and the normalized protected Worker fingerprint match the accepted baseline.
- Remote regression CI and merge evidence: [PR #175](https://github.com/khatrihemant-commits/perfume-registry/pull/175). The release is authorized only after its regression check succeeds. GitHub records supply the final CI conclusion and merge SHA; the handover does not self-certify deployment.

The HTTP evidence is local production-Worker emulation, not a live production crawl. No Semrush result, ranking, field CWV, LCP/INP/CLS certification or deployment-success claim is made. Existing browser-lab workflow is not required for the full Node suite and has not been represented as a passing browser run.
