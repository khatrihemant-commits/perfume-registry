# Wave 4 release report: Pairs 36–40

Base main: PR 245, `c1fd00a1abe18a70b623c4ac23016b62b6dffa89`.

## Release inventory

Ten new EN/ES articles produce **27,690 canonical URLs and 934 guides**: **13,845 canonicals and 467 guides per locale**. Both searchable guide hubs, the manifest, source sitemaps and deployed bilingual sitemap shards include the new routes. All ten canonical URLs, product names, SKUs and exact mixed Spanish brand, collection and policy mappings are in [LINKS.md](LINKS.md) and [pairs.json](pairs.json).

| Pair | Topic | Exact catalog SKUs |
| --- | --- | --- |
| 36 | Chanel concentration labels and bottle sizes | 532705, 532708, 532550, 532566 |
| 37 | Arabiyat Prestige versus French Avenue formats | 561667, 567870, 572674 |
| 38 | Cologne for men daily and office shortlist checks | 425075, 535900, 534903 |
| 39 | Perfume for women floral and vanilla gift checks | 401731, 400148, 441820 |
| 40 | Designer versus Middle Eastern house bottle value | 400148, 458682, 563816, 565710, 561667 |

All selected SKUs are present in the active catalog and resolve to `in_stock` under the existing product feed availability rule. Internal product, brand, collection, policy and separate research destinations are direct local Worker 200s, not redirect aliases. Spanish old hubs retain `/es/marca/` and newer hubs retain `/es/brand/` as verified by exact routes. The delivered collection uses `/es/descubrir/curated-delivered-under-50`, not the generic mapper fallback.

Every manuscript has its data-guide-slug, Article schema, canonical and reciprocal en/es/x-default links, one H1 and zero ASCII hyphens in visible copy, titles, descriptions and accessibility attributes. Catalog facts are distinct from buying advice. Scent language is attributed to retained merchant descriptions; missing notes remain unverified. No invented performance, similarity, ingredient, authentication, season or workplace certification is made. Search intent priorities and supplied Keyword Gap positions are planning inputs only, not achieved ranking claims.

US shipping remains $7.95 below $50 and free on eligible orders of $50 or more. Delivered cost advice includes shipping and tax. Featured bottles are not represented as all under $50 delivered. Eligible returns require unopened purchases within 30 days; opening for scent testing is not an eligible unopened return.

## Reciprocal hub updates and exclusions

**32 locale specific hubs receive 104 contextual Buyer Guides & Comparisons links** into Waves 1–4, Pairs 21–40. Updated in both EN and ES: Lancome, Givenchy, Prada, Marc Jacobs, Tom Ford, Chanel, French Avenue, Khadlaj, Arabiyat Prestige, Guerlain, Parfums de Marly, Lattafa, Armaf, men's cologne, women's perfume, and delivered under $50.

No requested brand or men's/women's collection hub was skipped: none overlaps the protected set. Before selecting any path, all **218 distinct protected redirect-chain paths** were excluded. Protected hub/FAQ paths left unchanged include `/es/brand/byredo`, `/es/brand/davidoff`, `/es/brand/jean-paul-gaultier`, `/es/brand/valentino` and `/es/preguntas-frecuentes`. These were not requested eligible hubs. Protected product and guide paths are excluded too. Exact per-hub pair mappings and exclusion lists are in [hub-plan.json](hub-plan.json).

Only manuscripts already linking directly to a hub qualify as reciprocal destinations; no old article is edited to manufacture a link. The reviewed plan and Worker map are asserted exactly during the build. The server renders the section; a small relative asset enhancer preserves it during client navigation, avoids duplicates, removes stale sections and adds nothing if its data asset fails. No catalog or asset failure is converted into a false 404. This presentation change does not replace the catalog, routing, authentication or collection handlers.

## Validation

| Check | Final result |
| --- | --- |
| Clean production build | Passed |
| Focused catalog tier | 194/194 |
| Focused indexing tier | 21/21 |
| Explicit new route, copy, schema, guard and build tests | 24/24 |
| Local production equivalent route probes | 44/44 |
| Unchanged protected ranking signatures | 205/205 |
| Prior article byte parity | 924/924 |
| Product HTML byte parity | 12,209/12,209 |
| Built Spanish lookup shards | 256/256 byte identical |
| Source Spanish lookup shards | 256/256 byte identical |
| Existing serialized sitemap entries | 27,680 byte identical |
| Exact source sitemap reconstruction after removing only new entries | 2/2 |
| Protected full response bodies, statuses and redirect chains | 205/205 identical |
| Updated hub full bodies outside exact marked additions | 32/32 identical |

The explicit tests overlap catalog coverage; counts are not summed as unique tests. All final focused tests passed without skips. Full body hub parity is stronger than a metadata-only comparison: removing only the two exact marked additions reproduces the entire prior hub response body. All 40 Wave 1–4 locale article destinations appear in the reviewed hub plan. Prior article and Spanish shard pins are unchanged. Exact pinned Worker and Spanish adapter additions reconstruct historical bytes and reject unrelated edits; there is no baseline repin or blanket exclusion.

The first focused run exposed a JSDOM-only teardown issue: an observer remained queued after its document closed. The test now disconnects tracked observers before closing, without changing production behavior or assertions. The whole focused sequence was rerun and passed. The unrelated historical legacy suite was intentionally not run or refactored.

## Build and owner-work safeguards

The PR 245 build speedup implementation, build.sh and strict performance boundary are unchanged. This is not a fresh performance improvement claim. The baseline and candidate initially overlapped and exhausted practical memory headroom; the interrupted candidate was stopped, then rebuilt alone after the clean baseline finished. Only the completed build is counted. Production build task timings are included for diagnosis, not as a new benchmark or hosted deployment timing.

Neither `.github/workflows/update-catalog.yml` nor `.github/workflows/auto-index.yml` was changed or dispatched. The protected CSV and ranking baseline, redirects, robots, service configuration, authored config and Spanish source route map remain unchanged. No updater, feed replay, orders API or indexing submission was dispatched. Guardrail hashes are in [guardrails.json](guardrails.json). Generated report/brand FAQ drift is not published. Source publication uses an isolated archive and alternate Git index; owner files and raw index are preserved.

## Network limitation

All **44 read only external production probes were blocked before any HTTP response**, with connection resets. They are neither HTTP route failures nor successful live checks. The corresponding local Worker routes all passed. [external-network-status.json](external-network-status.json) records each blocked probe, and [local-worker-parity.json](local-worker-parity.json) records the local outcomes. No hosted deployment, Google indexing, GSC observation or fresh search position is claimed.

Machine readable results and evidence are in [validation.json](validation.json), [build-byte-parity.json](build-byte-parity.json), [hub-response-parity.json](hub-response-parity.json), [ranking-protection.json](ranking-protection.json) and [retention-result.json](retention-result.json).
