# Generated catalog separation repair

## Scope

Separate current catalog projections from protected authored config and static Worker source. No continuity pins, URL-history rules, routing policy, cache policy, robots, or Product schema objects are repinned or exempted.

- `apply-cycle18-brands.cjs`, the first config mutator in the existing build, initializes ignored `.generated/catalog-config.js` from the pinned authored source. Subsequent catalog mutators/readers use that projection. Rebuild initialization discards stale generated data; source drift and symlinks fail closed.
- Current brand/category and SEO data are emitted as two imported ESM assets. The static SEO factory remains unchanged. The bounded, hash-checked reversal ledger restores the exact former Worker source for historical boundary checks; it is not a blanket Worker exemption.
- Local string-script test/audit harnesses inline the same modules because they lack a module resolver. Production uses normal ESM imports.
- Update Catalog stages the two generated assets instead of the protected authored config. Its final strict guard remains unchanged and enabled.

## Local validation

Baseline: 11,448 records; full build, strict continuity check, catalog 70/70, local post-build audit (25,004 canonical sitemap URLs; seven sampled routes).

Synthetic: 11,449 records; SKU 425075 price increased by $7 wholesale and marked missing/unavailable/nonorderable, plus active SKU 999900001. An exact-source-description synthetic Spanish cache fixture was supplied; no translation gate was relaxed. Full build and all final workflow generation, legacy identity normalization, identifier normalization and exact support-email sed steps pass. The final strict guard reports complete=true and empty protected_changes, removed_or_renamed and removed_urls. Catalog 70/70 and local sampled post-build audit pass (25,008 synthetic canonical URLs).

Focused protection/SSR/harness suite: 70/70. Indexing tier: 15/15. Python continuity/planner/retention tests: 27/27. These are separate suites, not a single combined coverage count.

The price projection check observes $26.98 in pinned source versus $37.48 in generated config for the synthetic change. A separately authored citation-guide page deliberately does not render this snapshot table; its lack of the snapshot price is not stale-price evidence.

## Broader CI limitations — not a green-suite claim

`node scripts/run-tests.cjs ci`: 583/588 passed. Four assertion failures reproduce using unchanged parent-revision source against the same built baseline assets:

1. catalog-scale: Layton Exclusif attribute-link count is 2, below the existing minimum 4.
2. cycle57: historical assets/core.js hash mismatch.
3. cycle76-conversion: same historical assets/core.js hash mismatch.
4. cycle77-rendered: historical build.sh hash mismatch.

No assertions or historical hashes were weakened. The fifth failure, cycle37, was a Node heap abort; rerun with `NODE_OPTIONS=--max-old-space-size=8192 node --test --test-concurrency=1 scripts/test/cycle37.test.js` passes 3/3. This rerun is not proof that the default CI command is green.

An additional Spanish-guide-routing harness run passes 21/22 tests across five module-harness files, with a 503 instead of 200. The unchanged-parent version also fails Spanish-guide routing (at a different request). This observation does not establish route-wide runtime health and is not repaired in this scoped change.

## Publication and readiness boundary

Source/test/data-module changes only: no synthetic products, translations, generated product HTML, build reports, or ignored config projection are published. Root dirty files and raw index are preserved. Publication uses skip-ci; no manual Actions dispatch, supplier fetch, external order, or indexing request is authorized by these tests.

The actual 12,205-row supplier feed is unavailable. No actual-feed replay, live deployment, complete route census, indexing acceptance, or external orders-API enforcement is certified. The JSON audits are explicitly local and sampled.
