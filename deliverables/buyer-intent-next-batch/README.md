# Buyer-intent guide integration

## Result

Implemented two new EN/ES guide pairs against merged main `b0c7dba679c2f9f671484ccf7f06a21eddda5f47`. Full clean build, catalog, indexing, new route/link checks and all 205 ranking guards pass. No workflow was modified or dispatched. No deployment or search submission was attempted.

The owner checkout has extensive pre-existing staged/unstaged changes. Implementation and validation used a clean main snapshot at `/tmp/perfume-new-guides`; only the explicit integration files are selected for the branch candidate. Owner files/deletions and raw index were preserved. `integration.patch` is the source patch against merged main, excluding this report's self-reference. Git source changes—not generated public assets—are the publication inputs.

## New URLs

1. `/guides/ck-be-6-6-oz-vs-claiborne-sport-3-4-oz-budget`
2. `/es/guias/ck-be-6-6-oz-frente-claiborne-sport-3-4-oz-presupuesto`
3. `/guides/ck-be-6-6-oz-two-skus-before-checkout`
4. `/es/guias/ck-be-6-6-oz-dos-skus-antes-de-pagar`

Pair 1 compares exact formats, literal sizes and retained delivered-price estimates, not scent equivalence or performance. Pair 2 helps buyers distinguish CK Be SKUs before adding the intended item to the bag. The drafts do not establish current warehouse stock.

Fourteen distinct product/brand/collection/policy links from the approved manuscripts are retained: SKUs 400773, 400390 and 400398; localized Liz Claiborne and Calvin Klein hubs; the delivered-under-$50 collection pair; and localized shipping/returns routes. Article navigation adds language-switch and guide-hub links. Tests follow every internal anchor target through the local production Worker with redirects disabled.

## New-only architecture

- Four immutable HTML manuscripts live in `articles/`, with exact content hashes and paired URLs in `pairs.json`.
- `scripts/integrate-buyer-intent.cjs` validates manuscript hashes, existing canonical/lookup/manifest/protected-route collisions, both hub insertion points and sitemap collisions BEFORE any output write.
- The integrator writes only four new guide HTML assets, the guide manifest, two generated hub additions, its own `assets/buyer-intent-pairs.json`, and two sitemap additions per language. Repeat integration fails closed before writing.
- It NEVER writes `assets/spanish-seo/*.json`, `public/assets/spanish-seo/*.json`, the source route map, old article paths or protected workflows.
- English uses the existing guide manifest/asset handler. The Spanish adapter gains an exact two-path branch that reads only the corresponding standalone HTML assets, checks route identity, fails 503/noindex for missing or mismatched assets, supports GET/HEAD and query noindex, and redirects trailing slashes only on these two new URLs. No broad fallback or old-route reassignment was added.
- `buyer-intent-adapter-boundary.cjs` reverses only the exact added block and requires the entire remaining adapter hash to equal merged main. Mutation tests reject unrelated edits. No previous baseline hash was repinned; historical conversion assertions remain unchanged.
- The approved-batch orchestrator runs the new integrator after the retained buyer-Q&A and delivered-budget integrations. Canonical coverage recognizes only hash-verified materialized new pairs, before sitemap purity checks and sharding.
- Both generated guide hubs receive two searchable inbound cards; no previously published article body is edited for linking.
- Each article has one H1, self canonical, reciprocal en/es/x-default alternates and Article schema matching visible identity. No Product objects or unsupported scent/performance claims are introduced.

## Exact counts

| Inventory | Before | After | Delta |
|---|---:|---:|---:|
| English source sitemap URLset canonicals | 13,797 | 13,799 | +2 |
| Spanish source sitemap URLset canonicals | 13,797 | 13,799 | +2 |
| Combined unique canonicals | 27,594 | 27,598 | +4 |
| Guides per language | 419 | 421 | +2 |
| Guide article files, combined | 838 | 842 | +4 |

Public `sitemap.xml` is an index, not a 13,799-entry English URLset. The four unique public shards are EN1=10,000, EN2=3,799, ES1=10,000, ES2=3,799. `sitemap-es.xml` indexes the same two ES shards; they are not counted again. Tests compare shard membership with source inventories and verify exact removal of just the new entries restores previous source sitemap hashes.

## Validation

| Check | Result |
|---|---|
| Full `bash build.sh` | PASS |
| Catalog tier | 102/102 PASS |
| Indexing tier (local tests only) | 17/17 PASS |
| New guide route/link/schema/retention tests | 6/6 PASS |
| Separate ranking audit | 205/205 PASS; zero modified protected Spanish pages |
| Prior article HTML retention | All 838 byte-identical |
| Built Spanish lookup retention | All 256 byte-identical |
| Workflow, Worker, route-map and protected-source hashes | Unchanged under retained source assertions |
| New article GET/HEAD | All four local production Worker routes 200; HEAD empty |
| Hubs and every new internal anchor target | Direct local 200; no internal redirect targets |
| Raw canonical/hreflang and Article identity | PASS on local Worker HTML |
| Query variants | noindex; no invented canonical variants |
| Missing/mismatched new Spanish assets | fail closed 503; no legacy bucket fetch |

Catalog initially caught its historical sitemap expectation missing the two new-only pairs. It was corrected to enumerate the exact materialized additions; original inventory equality and reciprocal checks remain enabled. Other existing tests update exact guide totals and reverse only the exact two new sitemap entries before asserting old byte hashes.

### Broader regression limitation

The optional full historical regression run was started but stopped; it is NOT reported passing. A separate `cycle76-conversion.test.js` run fails its existing `index.html` pin: actual `03a2f523f7a0e531054512cc7e4a02f76ce04d550ba59fa877a773cb65245163`, expected `b8d481653db05737d2bf84a03150d8b92025b37841a8d73d7635fe8dcbb3e29e`. The unchanged retained main control fails with those exact same values. The assertion and historical pin were NOT changed. This proves the sampled failure predates this integration, not that every unrun historical test is clean.

## Evidence

Local logs under `.git/order-paths/`: `buyer-intent-build.log`, `buyer-intent-catalog-final.log`, `buyer-intent-indexing.log`, `buyer-intent-route-tests.log`, `buyer-intent-ranking.log`, `buyer-intent-conversion-boundary.log`, `buyer-intent-control-conversion.log`, and the incomplete `buyer-intent-full.log`. `before.json` preserves the old sitemap hashes; `validation.json` summarizes this integration. No raw feed datasets or generated public build outputs are publication files.

## Readiness

Ready for scoped source/PR review with the documented pre-existing historical test limitation; not an unqualified all-regression-green or live-release clearance. No PR has been merged, no deployment performed, and no auto-index dispatch made. Both protected workflows and their schedules remain untouched. New-guide live acceptance must follow an authorized deployment; the prior production browser/raw-HTTP acceptance limitations are not resolved by these local tests.
