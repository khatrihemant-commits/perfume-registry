# PR #242 release repair and gated roadmap status

## Provenance of index.html

The old SHA256 is `b8d481653db05737d2bf84a03150d8b92025b37841a8d73d7635fe8dcbb3e29e`; current main and PR #242 have `03a2f523f7a0e531054512cc7e4a02f76ce04d550ba59fa877a773cb65245163`.

The transition occurred in **catalog-bot commit `384005a3ba1c2e4dcaf2586b92fb5d61992ae69b`**, parent `4a2d13eae4c6396b352bea168449bd2b4e73a451`. Git ancestry confirms it is a first-parent main commit. GitHub reports no associated PR for that commit: it was an automation push, **not a PR merge**. Its index diff refreshes catalog category counts, featured products/prices and brand counts; it does not edit checkout/conversion adapter code.

GitHub's pre-existing successful [Update Fragrance Catalog run 48186832413](https://github.com/khatrihemant-commits/perfume-registry/actions/runs/48186832413) was dispatched by `khatrihemant-commits` at the exact parent commit. The parent workflow configures catalog-bot with the matching author identity, commit message and push command. This supports the authorized repository automation provenance. That workflow was only read during this repair, never changed or dispatched.

`index-provenance.json` contains the exact hashes, parent, ancestry facts and workflow metadata. The current user explicitly authorized refreshing this one stale index expectation.

## Repairs applied

1. Updated only the legacy conversion test's **index.html expectation** to the verified released hash. The historical audit report itself remains untouched. All other conversion/source expectations and security assertions remain in force.
2. Preserved the earlier source-retention hash assertions through an exact authorization reverser: it checks the complete new test hash, reverses only the one authorized assertion replacement and verifies the complete original test hash. Any unrelated test change still fails. No old guide, lookup shard or protected-page baseline is repinned.
3. Fixed a PR #242 presentation regression: organic discovery now sits inside the visible shop/brand wrap instead of appending a second related-collection navigation container to main. The pre-existing one-container assertion remains unchanged and passes; Spanish content stays within its visible view rather than requiring a CSS visibility override.
4. Updated narrow fake asset services in route-rendering and SEO recommendation tests to serve the new production organic hub asset. Missing/malformed asset outage tests still require 503; no production outage is hidden with a 404 or fallback success.
5. Updated the exact eligible men's collection H1 assertion to the already approved hub copy. It still compares the exact expected heading and checks substantive metadata, rather than accepting arbitrary or missing content.

The exact Worker source authorization ledger was regenerated for the bounded placement correction. It reconstructs the entire earlier Worker and retains historical expected hashes.

## Hosted failures inspected

PR #242's original hosted `regression` check failed. Its production build step passed, the selected safety tier failed and deployment-isolation validation was skipped after that failure. `product-cls` was intentionally skipped for the PR event. The GitHub API supplied ten failure annotations covering brand expansion and Wave 4/5 FAQ/catalog freshness contracts, plus one action-runtime deprecation warning. Full hosted log archive retrieval failed because its download redirects to a host unavailable to this sandbox; API check annotations and job-step results were retrieved successfully. This was not a GitHub authentication failure.

The same four brand suites were run against the preserved pre-PR #242 main build: **18 tests, 6 pass, 12 fail**. All source inputs checked for those failures (products, brand config, rollout generator and the four test files) match current main byte for byte. `baseline-comparison.json` records that comparison. Those hosted brand failures are inherited; they are not repaired by waiving FAQ parity or repinning frozen identities.

## Full regression evidence and remaining blockers

The **complete 216-file local regression profile** was run after the authorized index expectation update: **973 tests, 887 pass, 86 fail**, exit 1. `full-regression-failures.json` retains all failing subtest names and bounded diagnostics. Full raw logs are retained separately as evidence rather than a large Git artifact. This run preceded the fixture, navigation-placement and exact retention-boundary corrections listed above; its total is not represented as a final post-correction total.

The focused PR regression recheck after those corrections passed **24/24** across hub growth, route rendering, SEO recommendations, search metadata and storefront UI. Fresh production build/catalog/indexing/route/ranking results are recorded in validation.json when finished. The final full 216-file profile has not been rerun after those corrections; a green full regression result is not claimed.

Importantly, correcting the index expectation exposes the next inherited conversion mismatch: **assets/core.js**, expected `2640bd3087f7b572e689da645ce526ec57d7f22f06bdea0aaf794c4206536faa`, actual `d3fafc83d7a9825c977238c16c55a333c0fe0354ccc55a0a1a532b6129021e1c`. The candidate's core.js equals main. The historical conversion source inventory also differs for checkout-gateways and the Spanish adapter; those need their own audited provenance/authorization boundaries. None of these remaining expectations is blindly refreshed. Broad failures also include catalog/FAQ projections and legacy guide inventory contracts. Not every failure has been independently reproduced on main, so they are not all labeled inherited or harmless.

## Release gate and deferred work

PR #242 must remain open while regression is red. There is **no PR #242 merge commit SHA**, no force merge and no skip marker. PR #241 remains merged at `cf5ae7326d38b013eb748ae1de75fdcd0c0906d7`.

The user explicitly gated Pairs 21–25 and product conversion changes on PR #242 first being merged. That prerequisite is unmet. Accordingly:

- Pairs 21–25 are **not drafted or integrated**; no ten new URLs or link mappings are fabricated.
- Product-page unspecified cleanup and the new shipping/returns reassurance layer are **not implemented** in this repair.
- Existing product policies and Product JSON-LD are not represented as having been changed or certified.

## Protections

Neither protected workflow was modified or dispatched. All 205 protected Spanish pages, including Spanish Valentino, remain covered by the unchanged ranking audit. Existing redirects and canonical Spanish brand routing remain unchanged. Existing guides and 256 built plus 256 source Spanish lookup shards are retained. No false 404, authentication/payment change, catalog replay, live indexing submission or deployment is used to make tests appear green.

The dirty owner checkout was not staged, reset or cleaned. Source changes use the isolated candidate and explicit alternate-index publication; the raw owner index remains byte identical to its saved copy. Only the legacy index.html hash assertion has the current user's explicit expectation-update authorization. Other guards are not waived.

## Final post-correction targeted validation

A fresh complete production build passed. Final catalog tier: **148/148**. Indexing: **21/21**. Extended route/link/copy/schema/retention/PR-regression recheck: **35/35**. Ranking protection: **205/205**, with zero modified protected pages. All 884 prior published articles, all 256 built Spanish lookup shards and all 256 source lookup shards remain byte identical. The separate full 216-file regression result remains the earlier 887/973 result; these green targeted results do not waive its outstanding failures. See validation.json.
