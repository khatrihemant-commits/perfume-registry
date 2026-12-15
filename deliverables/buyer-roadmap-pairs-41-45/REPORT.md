# Wave 5 release report: Pairs 41–45

Base main: PR 246, `3fec87e3e188f5d37228433a0a01af5ca3a656f2`.

## New guides and mappings

Ten new bilingual articles cover Versace everyday designer comparison, Jean Paul Gaultier versus Paco Rabanne bottle/concentration checks, fresh/blue/woody designer cologne research, travel/mini/full size value checks, and gift sets versus single bottle delivered cost. All ten canonical URLs and complete exact product, SKU, brand, collection and policy mappings are in [LINKS.md](LINKS.md) and [pairs.json](pairs.json).

| Pair | Exact catalog SKUs | Brand hubs |
| --- | --- | --- |
| 41 | 454936, 498150, 554295 | Versace |
| 42 | 533218, 566681, 502609, 574924 | Jean Paul Gaultier, Paco Rabanne |
| 43 | 402074, 539408, 498150 | Davidoff, Dolce & Gabbana, Versace |
| 44 | 535137, 456675, 456436, 454936 | Calvin Klein, Versace |
| 45 | 511837, 501445, 446248, 402074 | Paco Rabanne, Davidoff |

All selected SKUs are present in the active catalog and resolve to `in_stock` under the existing product feed rule. Direct local Worker checks verify all new manuscript anchor targets. The English Dolce & Gabbana canonical route is `/brand/dolce-and-gabbana`, whereas Spanish remains `/es/marca/dolce-gabbana`. Other Spanish routes are `/es/marca/versace`, `/es/brand/jean-paul-gaultier`, `/es/marca/paco-rabanne`, `/es/brand/davidoff` and `/es/marca/calvin-klein`. Linking to protected brand hubs does not modify their responses.

Every guide has a unique data-guide-slug, one H1, Article schema, reciprocal en/es/x-default alternatives and a canonical URL. Both searchable guide hubs, source sitemaps, manifest and deployed bilingual sitemap shards include the new routes. New manuscript titles, descriptions, visible copy and accessibility attributes contain zero ASCII hyphens. Gift set quantity placeholders are retained only as machine mapping data; visible text enumerates listed contents instead.

Merchant scent wording is explicitly attributed and separated from independent verification. Missing notes, including Le Male Elixir, remain unverified. No invented performance, scent equivalence, ingredient certification, authenticity, season, workplace or airline certification is made. Travel labels do not guarantee applicators, refillability or airline acceptance. Body product volumes in gift sets are not summed as perfume volume. No ounce to milliliter conversion is inferred.

The delivered under $50 collections are `/discover/curated-delivered-under-50` and `/es/descubrir/curated-delivered-under-50`; policies are `/shipping-and-returns` and `/es/envios-y-devoluciones`. Advice includes shipping and tax, not item price alone. US shipping remains $7.95 below $50 and free on eligible orders of $50 or more. Eligible unopened purchases have a 30 day return window; opening for scent testing is not an eligible unopened return. No featured bottle or set is automatically claimed to be below $50 delivered. Jomashop-related commercial query intent is planning only: no competitor discount, achieved ranking, sales result or paid spend is claimed.

## PDP discovery coverage

The deterministic plan enriches **4,416 nonprotected canonical PDPs**: **2,213 EN and 2,203 ES**, with **9,149 contextual guide links**. The identical pure selector is embedded into the Worker and exhaustively tested for every catalog product in both locales. Exact SKU matches take priority over exact canonical brand matcher membership, ordered by descending pair number; links are deduplicated and capped at three. Guide identities and references come only from pinned Wave 1–5 manuscripts, Pairs 21–45. The block explicitly describes research paths, not scent substitutes or use guarantees.

All **218 protected redirect-chain paths** are excluded before product lookup. This includes 181 Spanish product paths, 161 present in the current catalog, and ten that would otherwise qualify for links. All protected guide, product and brand responses, including Spanish Valentino, remain unchanged. The complete exclusion list, brand coverage, exact selector input map and eligible path set hash are in [pdp-plan.json](pdp-plan.json) and [pdp-guide-data.json](pdp-guide-data.json).

The server rendered Related Buyer Guides block is appended to the existing product view, preserving CRO reassurance. It reuses the existing catalog cache and adds no asset fetch, external request, client script, persistent cache or per-product build writer. Missing catalog/product, protected, query, HEAD, non-HTML and non-200 cases add no block and never manufacture a 404. The old Wave 4 hub plan remains unchanged: 32 locale hubs and 104 reciprocal links.

## Validation and retention

Final machine readable counts are in [validation.json](validation.json). Production build passed with **27,700 combined canonicals and 944 guides**: **13,850 canonicals and 472 guides per locale**. Catalog **207/207**, indexing **21/21** and explicit focused tests **25/25** passed with no skips. The explicit route/copy/schema/guard tests overlap catalog coverage and are not summed as unique tests.

Byte parity confirms all **934 prior articles**, all **12,209 built product HTML files**, **256 built plus 256 source Spanish lookup shards**, and **27,690 existing serialized sitemap entries**. Removing only the five new entries per locale reconstructs both exact prior source sitemap files. All **205 protected pages' complete local response bodies, statuses and redirect chains** match the base, and the unchanged PR 234 ranking guard passes **205/205**.

[PDP response parity](pdp-response-parity.json) compares **152 complete PDP responses** across 76 exact SKU and brand samples. It compares the complete responses for every referenced exact SKU and actual matching catalog brand sample, preserving all old bytes after removing only the exact marked addition. It also verifies all 32 existing Wave 4 hub responses byte for byte. The eligibility count is exhaustive; this is not a claim that every one of the 4,416 PDP responses was fetched individually. Existing CRO copy, canonical/head metadata, product schema and old internal links are covered by whole-body sample parity.

The first direct link preflight found the English Dolce & Gabbana alias redirect. Only the new guide link was corrected to the direct canonical route, with the Spanish route left intact. The PDP map and coverage did not change. The production build and full focused validation were then rerun. No unrelated legacy drift was repaired or tests weakened.

## Build and source safeguards

The PR 245 build speedup, build.sh and historical performance boundary remain unchanged. The added build work derives a small deterministic guide map; no old product HTML or lookup shard is rewritten by the new feature. This is not a new performance benchmark or hosted build timing claim. Production task timings are included for diagnosis.

Neither `.github/workflows/update-catalog.yml` nor `.github/workflows/auto-index.yml` is modified or dispatched. Protected CSV, ranking baseline, redirects, authored config, source Spanish route map, robots and service configuration are unchanged; hashes are in [guardrails.json](guardrails.json). Worker and adapter additions are exact, reversible and pinned, reconstructing historical bytes rather than repinning expectations. No updater, CSV replay, orders API or indexing submission is dispatched. Generated report/brand FAQ drift is excluded from publication. Owner worktree files and raw Git index are preserved through isolated archives and an alternate publication index. The unrelated historical legacy suite is intentionally not run or refactored.

## External network scope

All **26 external probes were blocked before any HTTP response**, while the corresponding **26 local probes passed**. [external-network-status.json](external-network-status.json) records read only production probes separately from [local-worker-parity.json](local-worker-parity.json). Sandbox connection failures before an HTTP response are neither observed route failures nor passed live checks. Local Worker parity is the release evidence where external HTTPS is blocked. No hosted deployment, indexing, Search Console observation or fresh search position is claimed.
