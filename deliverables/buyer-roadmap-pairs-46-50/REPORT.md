# Wave 6 and build architecture: explicitly accepted partial scope

Base main: PR 247, `e93203dc217831da3c652b13d16baa2f6902030e`.

## Important: the cold build target is not met

| Local measurement | Wall time | Cache |
| --- | --- | --- |
| Main baseline, clean public output | 466.19 seconds (7m 46.19s) | None |
| Candidate cold build including snapshot population | 491.87 seconds (8m 11.87s) | Miss |
| Candidate repeated deployment command | 18.33 seconds | Verified hit |

**Warm restoration is below 120 seconds. Cold generation is not; it was slower than the baseline. This work does not satisfy the requested sub-two-minute cold architecture.** The full cold pipeline remains multi-process, and this implementation is conservative whole-input snapshot caching rather than fine-grained per-SKU incremental invalidation. These limitations must not be represented as completed acceptance criteria. The user explicitly accepted this scope gap and authorized merging the validated Wave 6, hub links and warm-cache work. The cold target remains incomplete; that acceptance is not a claim that the original full request is satisfied.

Measurements are single local runs with the same preinstalled dependencies and workspace hardware, no concurrent full builds. They include the invoked build command, not dependency installation already completed before measurement, Cloudflare upload, queueing, bundling or deployment. The warm command is the configured `node scripts/build-engine.cjs` entry. An initial `npm run build` probe partitioned the cache because npm adds environment variables; that miss was interrupted and is not counted as a warm result. Equivalent command/environment identity is required for a hit. `npm run build` calls the same engine and runs no test suite, but its first distinct environment identity can miss.

Detailed results, the complete baseline step trace and selected captured completed-cold step timings are in [build-benchmark.json](build-benchmark.json), [before-build-timings.tsv](before-build-timings.tsv) and [cold-build-timings.tsv](cold-build-timings.tsv). The excluded npm probe reset the original cold step diagnostic, so the cold TSV is explicitly partial; measured wall times remain independently recorded. Nested timings overlap their parent and concurrent task timings must not be summed as wall time.

## Profile findings and implemented changes

The main remaining costs are the historical cycle80 editorial chain (about 94 seconds), approved/new-only guide integration (about 89 seconds), PDP depth generation (about 33 seconds), contextual navigation (about 26 seconds), Spanish SEO generation (about 25 seconds), and repeated inventory, serialization and normalization passes. The 4,416 PDP guide blocks are rendered at request time: deployment derives a small deterministic guide map, not 4,416 separate guide injections. Removing a nonexistent per-PDP build pass would not solve the cold target.

Implemented:

1. A SHA256 content/environment/runtime keyed, trusted local snapshot cache behind both `npm run build` and the Cloudflare build command. Missing or corrupt cache entries run the complete production pipeline, including structural audits. Failed builds are never cached. The complete public tree and generated source projections are verified before restoration. Unsafe paths, unmanifested files and symlink dependencies are rejected. No secret environment values are written into the cache manifest.
2. Optional persistence through `PR_BUILD_CACHE_DIR`; default `.cache/perfume-build` is Git ignored. Cross-deployment acceleration requires Cloudflare to persist a trusted directory and stable relevant environment identity. Hosted persistence is not configured or verified here. Source/catalog changes conservatively invalidate the whole snapshot, not individual SKUs.
3. Cached in-process manuscript validation within ordered new-only overlays. Every call still rehashes every manuscript and validates changed/missing input; only successful repeated DOM validation is reused. Catalog facts and collision assertions are not removed.
4. Indexed PDP sibling/related selection stops after the required four matches rather than filtering entire category arrays. Exhaustive differential tests compare the selected rows with the retained algorithm across the entire catalog. A guarded read-only article extraction retains DOM fallback; serialization is unchanged.
5. Deployment identity and operational feeds refresh after cache restoration. All output files from the completed cold and warm builds match except the two intentionally refreshed `feed-status.json` and `feed-es-status.json` timestamps; no files were added or removed. All HTML, Spanish lookup shards and sitemap bytes match between those runs.

No production test suite is added to the deployment command. Explicit safety tests remain separate. Historical expected hashes are not repinned: exact reversible boundaries reconstruct the original Worker and the one authorized wrangler build-command edit and reject unrelated configuration/binding changes.

## What remains for a genuinely fast cold build

The dominant cold stages still replay historical editorial passes and repeatedly load/parse lookup data. The requested fully single-process dependency pipeline, shared lookup snapshot across all stages and granular output dependency graph are not implemented. They require explicit stage APIs and dependency-aware invalidation (including each product's related SKU neighborhood), followed by another complete byte-parity run. More parallel workers are not a demonstrated solution in this memory-limited workspace. No prebuilt output bundle is relabeled as a cold build.

## Wave 6 content and exact routes

Pairs 46–50 add ten EN/ES guides, bringing the built inventory to **27,710 canonicals and 954 guides**: **13,855 canonicals and 477 guides per locale**. All ten canonical URLs and exact product, SKU, brand, delivered collection and policy mappings are in [LINKS.md](LINKS.md) and [pairs.json](pairs.json).

| Pair | Topic | Exact SKUs |
| --- | --- | --- |
| 46 | Yves Saint Laurent men's cologne concentration and bottle checks | 538124, 546045, 546767 |
| 47 | Carolina Herrera bottle sizes and edition identity | 536140, 537623, 534193, 414604 |
| 48 | Armaf Club de Nuit line and format checks | 535900, 551416, 569808, 565633 |
| 49 | EDT versus EDP value and sizing | 531619, 542014, 538124, 546045, 416544 |
| 50 | Holiday, Mother's Day and Father's Day gift checklist | 537623, 546767, 535900 |

All referenced SKUs are present and `in_stock` under the retained feed availability rule. Every manuscript has data-guide-slug, Article schema, canonical and reciprocal en/es/x-default alternatives, unique H1, and zero ASCII hyphens in new visible text, descriptions, titles and accessibility attributes. Both searchable guide hubs, manifest, bilingual source sitemaps and deployed shards include the new routes.

Notes are explicitly attributed to retained merchant descriptions, not independently verified. Missing substantive notes remain unverified. No performance, clone, ingredient, authenticity, season, workplace, occasion or recipient preference is certified. Shipping arrival for holidays is not promised. Under $50 includes shipping and tax, not item price alone. US shipping remains $7.95 below $50 and free on eligible orders of $50 or more; eligible returns require unopened purchases within 30 days. Opening for scent testing is not an eligible unopened return. No ounce to milliliter conversions are inferred. No paid spend, Jomashop price superiority or achieved ranking is claimed.

## Reciprocal hubs

**15 new locale hubs receive 27 contextual guide links** into Waves 5–6: Versace EN/ES, Jean Paul Gaultier EN, Paco Rabanne EN/ES, Dolce & Gabbana EN/ES, Yves Saint Laurent EN/ES, Carolina Herrera EN/ES, Dior EN/ES and Giorgio Armani EN/ES. Exact route/pair mappings are in [hub-plan.json](hub-plan.json).

Spanish Jean Paul Gaultier `/es/brand/jean-paul-gaultier` is protected and skipped. Armaf EN `/brand/armaf` and ES `/es/marca/armaf` already surface the Wave 4 section and are retained without duplication. All 218 protected chain paths are excluded before planning. English Dolce & Gabbana uses `/brand/dolce-and-gabbana`; Spanish uses `/es/marca/dolce-gabbana`. Dior uses `/brand/dior` and `/es/marca/dior`. Every new hub is linked reciprocally by its destination manuscripts; no prior article is edited to manufacture reciprocity. Existing 104 hub links and 9,149 PDP guide links are retained.

## Focused validation, retention and network

Focused results: **223/223 catalog**, **21/21 indexing**, **26/26 explicit checks**, **205/205 ranking guards**, **15/15 complete hub response comparisons** and **24/24 local probes**. All 24 external probes were blocked before any HTTP response. Final machine readable counts are in [validation.json](validation.json). Focused catalog, indexing, route/link/copy/schema/retention, build-cache and local Worker checks are separate from deployment. The unrelated historical legacy suite is intentionally not run or repaired. Explicit tests overlap catalog coverage and must not be summed as unique tests.

[build-byte-parity.json](build-byte-parity.json) covers all **944 prior articles**, **12,209 built product HTML files**, **256 built plus 256 source Spanish lookup shards**, **27,700 old serialized sitemap entries**, both exact source sitemap reconstructions, and complete bodies/statuses/redirect chains for all **205 protected pages**. Ranking guards remain **205/205**. [hub-response-parity.json](hub-response-parity.json) compares all 15 enriched hubs: removing only the exact marked addition reconstructs their entire baseline response bodies.

Neither `.github/workflows/update-catalog.yml` nor `.github/workflows/auto-index.yml` is modified or dispatched. Protected CSV, baseline, redirect destinations, authored config, Spanish source route map and robots are unchanged. Wrangler changes only the build command, not bindings, routes or authentication. No updater, feed replay or indexing submission is dispatched. Generated historical report/brand FAQ drift is excluded from publication. Owner worktree and raw index are preserved with isolated archives and an alternate publication index.

External HTTPS status is recorded separately in [external-network-status.json](external-network-status.json). Pre-HTTP network blocks are neither route failures nor successful live checks. Local production-equivalent results are in [local-worker-parity.json](local-worker-parity.json). No hosted deployment, indexing, Search Console observation or fresh ranking is claimed.

## Merge scope approval and automatic CI

The user selected “Accept gap and merge” after reviewing the 491.87 second cold versus 18.33 second warm result. This authorizes the scoped merge, not completion of cold optimization. Automatic GitHub regression CI on commit `4c60b08e4830603959439e3edefdbee0b51c5eb3` failed in ten historical expansion brand/FAQ identity and membership assertions (including Moschino and Bharara Beauty). Check annotations were inspected through the GitHub API because the log-download host was blocked. Those unrelated legacy checks were not edited, weakened, cancelled or bypassed. Focused local release results remain as recorded in validation.json. Only a standard merge is authorized.
