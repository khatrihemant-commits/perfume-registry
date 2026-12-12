# Approved guide batches — build/discovery integration for review

**Review only: no deployment, submission, IndexNow POST, or workflow dispatch performed.**

Validated baseline: `e8354da7af8f8f44ba670df411c55130baa0156f` (current main at investigation). Work is proposed from the fixed Arena branch, not committed directly to main. Do not merge/deploy until reviewed.

## Audited scope

- PR217 Cycle138: 50 English/Spanish pairs, 100 exact hash-pinned short decision guides. The merged package explicitly required a manual overlay; it had no build hook and none of its URLs were in either source sitemap.
- PR216 refined fragrance package: exactly the 33 active approved pairs, 66 documents. The existing approved-input ledger, package/manifest checksums, and article checks remain authoritative. Its old build hook supplied assets after sitemap sharding but did not add hub or sitemap entries.
- Total: **83 distinct pairs / 166 pages**. `approved-pairs.json` lists every included path and title. No source-route-map identity collisions, cross-package duplicates, or content overwrites were found. **Zero approved items skipped or conflicting.**
- Refined package held pair IDs **1, 7, 8, 19, 22** remain excluded because the prior publication approval excludes them; this change does not reconsider those holds. No other alleged “100-guide” batch or forum/PAA provenance is inferred or included.

## Implementation

`build.sh` now invokes one narrowly scoped orchestrator after existing article writers/normalizers/audits and before sitemap eligibility checks and shard generation. The orchestrator preflights both existing overlays before writing, retains their collision/symlink/content checks, then applies the approved 66-document asset overlay and the exact 100-document Cycle138 overlay. It extends only the generated EN/ES guide hubs; all 83 added cards participate in existing search and the visible count is 369.

The build appends only the approved URLs to each language's source/build sitemap inputs, with reciprocal en/es/x-default annotations. Non-guide entries and all previously listed URLs are retained. A generated, exact-approved-pairs registration enables the same canonical eligibility inventory used by sitemap purity and sharding; manuscripts alone never enable a route. No authored config, Worker, source Spanish route map, article text, title, schema, policy, robots or cache change is included.

The main **deployed** `public/sitemap.xml` remains a master index covering EN and ES shards; `public/sitemap-es.xml` remains the Spanish-only shard index. Root source `sitemap.xml` is the English urlset input. These are different inventories; do not sum master and Spanish-index counts.

## Exact before/after counts from local clean builds

| Measure | Before | After | Added |
|---|---:|---:|---:|
| EN sitemap guide URLs | 286 | 369 | 83 |
| ES sitemap guide URLs | 286 | 369 | 83 |
| All EN canonical URLs | 13,663 | 13,746 | 83 |
| All ES canonical URLs | 13,663 | 13,746 | 83 |
| Combined unique canonical URLs | 27,326 | 27,492 | 166 |
| Generated guide article files (EN+ES, excluding hubs) | 638 | 738 | 100 |

The article-file increase is 100, not 166: the refined 66 files already existed in the unchanged baseline build. Those 66 become newly hub-linked and sitemap-listed; Cycle138 contributes 100 newly retained files. The baseline files included 319 per language, even though only 286 per language were sitemap-listed.

## Completed validation

- Unchanged baseline full `bash build.sh`: pass.
- Integrated full `bash build.sh`: pass. Final clean rebuild, including hub search changes: pass. This verifies retention on another normal build, not only an in-place overlay.
- Catalog tier: **80/80**. Indexing tier: **17/17**, mocked/local checks only. Additional Cycle88/packaging/XML regressions: **6/6**.
- Exact previously authorized Cycle138 test-boundary transform applied: retains all 574 legacy NAP assertions, all 66 PR216 exact hashes, and adds the disjoint 100 exact Cycle138 hashes. No blanket filename-prefix exemption or pin replacement.
- Historical build comparison reverses only the exact hash-pinned relocation of the approved hook. Unrelated build edits fail closed; old historical expected hashes are not repinned. The broader historical CI suite is not claimed green or rerun in full.
- All **638 preexisting article files byte-identical**, including the refined 66. Only the two generated hubs are intentionally extended.
- **166/166 routes**: local production Worker direct GET and HEAD 200; correct visible title/H1/language, self-canonical, reciprocal en/es hreflang, serving markers, no redirect or noindex. A missing x-default on the existing refined HTML is not treated as an error: en/es reciprocity is required; existing article bytes are preserved. All added sitemap entries have en/es/x-default.
- **392 distinct internal targets** referenced by the added articles: local Worker direct GET 200, no redirects. The baseline contains no removed sitemap URL; every added URL is exactly one approved path. Shipped shards equal the source inventories, without duplicates. Sitemap en/es/default targets checked for every addition.
- Local checks do not certify live transport, deployment, crawler indexing, Search Console counts or external analytics receipt. External references in article bodies are not a live external-link audit.

See `verification.json` for machine-readable counts. Existing dirty root files and raw index are preserved; generated build products/reports/catalog changes are excluded from the review patch.

## Reproduce without deploying

1. Build unchanged baseline source in an isolated directory at the pinned revision.
2. Copy this directory's `capture-baseline.cjs` into the same relative path in that baseline checkout; run `node deliverables/approved-guide-integration/capture-baseline.cjs /external/baseline.json`.
3. Apply the scoped source/test patch to an isolated baseline checkout. Run `bash build.sh`, then `node scripts/run-tests.cjs catalog` and `node scripts/run-tests.cjs indexing`.
4. Run `node deliverables/approved-guide-integration/verify.cjs /external/baseline.json` and the focused Cycle88/packaging/XML tests. Use a fresh baseline build as input, not the integrated output.
5. Review the diff and results before any merge, production deployment, or submission. No deployment/submission configuration is changed by this patch.
