# Wave 3 and build performance release

## Production command and measured result

The production service is perfume-registry-engine in wrangler.jsonc. Its existing bash build.sh command is preserved and optimized. Both benchmark variants use fresh source archives and a clean artifact directory, with dependencies already installed on the same two CPU sandbox. The optimized build includes ten more guides.

| Measurement | Main baseline | Optimized with Wave 3 |
| --- | ---: | ---: |
| Complete local artifact build | 731.806 s, 12m 11.8s | 460.625 s, 7m 40.6s |
| Ordered contextual navigation | 106.079 s | 27.453 s |
| Approved guide integration and subsequent overlays | 184.889 s | 70.570 s |
| Canonical inventory audit | 47.288 s | 16.159 s |
| Sitemap shard generation | 27.754 s | 18.211 s |

Total observed local reduction: 37.056 percent. The under eight minute end of the local target is met in this run. The user reported hosted 25m 59s was not independently reproduced. No Cloudflare queue, dependency install, upload, bundling or actual deployment duration is claimed. Single run observations are not a statistical performance guarantee.

Complete per command and nested task durations are in build-benchmark.json and build-timings.tsv. Nested task durations overlap their parent and concurrent task durations must not be summed as wall time. The canonical inventory row no longer includes the implicit rendered ranking regression; that complete check now runs explicitly in focused validation. Structural deploy audits are retained.

## Optimizations

At most two disjoint artifact tasks execute concurrently, with barriers before consumers. PDP depth and Spanish generation overlap; product page generation overlaps source sitemap preparation; sitemap sharding overlaps disjoint asset minification. Sequential navigation writers share one immutable catalog plan and bound each shard to one read per pass. New only overlays share one ordered child with a 2048 MB V8 heap cap rather than rebuilding the catalog plan once per batch. Source sitemap generation reuses one inventory snapshot. Guide hub link sets are read once rather than once per guide.

A narrow generated XML fast path preserves the old serializer bytes; unsupported namespace, escaping, comments and extension forms retain the original strict DOM fallback. Differential parser tests and complete old sitemap entry byte comparisons passed. No stale persistent output cache, source hash repin or catalog fact change is introduced. Operational feed and deployment timestamps remain intentionally dynamic and are not claimed deterministic. HTML, sitemap entry and lookup bytes are verified separately.

The new strict build boundary reconstructs exact merged main build.sh before applying the historical hook boundary. Historical expected hashes are unchanged, and unrelated source edits are rejected. Focused source ordering assertions follow the real new runners rather than stale command strings. The unrelated historical legacy suite is not run or refactored.

## Wave 3 content and internal links

Pairs 31–35 cover Lancome editions, Valentino formats, Tom Ford labels and sizes, Marc Jacobs Daisy sizes, and Lattafa versus Armaf delivered value. All ten URLs and exact SKU, canonical brand, collection, policy and research link mappings are in LINKS.md and pairs.json. Every new manuscript has data-guide-slug, reciprocal alternatives, Article schema and zero visible ASCII hyphens. Merchant description claims are attributed; missing notes are not invented. No setting, season, scent equivalence or achieved ranking is certified. Under $50 advice uses delivered cost, and no advertising spend is used.

Seven verified brand hubs receive relevant links from the new guides, including Chanel as a separate research option. Cross links among the new guides strengthen paths into Lancome, Valentino, Tom Ford and Marc Jacobs without editing old article copy. Spanish Valentino uses /es/brand/valentino and remains completely unchanged. The guide hubs expose every new route.

## Focused validation and parity

Production build passed. Catalog 182/182, indexing 21/21, explicit guide, CRO, retired language and build tests 28/28, and local production equivalent probes 24/24. Explicit tests overlap catalog coverage; these counts are not summed as unique tests. No focused tests were skipped. All 205 original ranking pages passed the unchanged guard.

Byte parity passed for all 914 prior guide files, all 12,209 product HTML files, 256 built Spanish shards, 256 source shards and all 27,670 old serialized sitemap entries. Removing only the five new entries per locale reconstructs both exact prior source sitemap files. Complete rendered local response bodies, statuses and redirect locations match for all 205 protected Spanish pages and their chains, including Valentino. Evidence is in build-byte-parity.json.

Inventory is now 27,680 canonicals and 924 guides: 13,840 canonicals and 462 guides per locale. Protected workflows, CSV, ranking baseline, redirects, Worker, source route map, authored config, robots and service configuration remain unchanged. Generated report and brand FAQ drift is not published. Dirty owner worktree and raw index are preserved with isolated alternate index publication.

## External network status

All 24 read only production probes were blocked before any HTTP response with ECONNRESET. Per instruction, this is documented separately and is not treated as a release blocker or an observed production route failure. The corresponding 24 local Worker cases passed, and all new guide destinations also passed direct local 200 checks. No live deployment, search indexing, GSC result or fresh Semrush position is claimed.
