# CI repair status: partial, merge still blocked

## Fixed in this update

The approved two line finalizer hook changed `build.sh`, but the historical build performance adapter did not account for that exact addition. The new adapter removes only that exact, unique hook and then requires the complete remaining file to match an existing historical endpoint. It does not update any historical pin. Altered commands, duplicated hooks and unrelated edits still fail.

The pilot unit checks and new mutation rejection check now run in the normal CI and catalog tiers through a `.test.js` entry point. No existing test was removed or skipped. No workflow was changed.

Focused tests: 9 passed, 0 failed. Two selected build boundary checks also passed against the isolated GitHub merge source. The clean current main build and isolated merge candidate build both exited 0 with concurrency 1 and a 1536 MB heap. This is not a passing full CI result.

## Still unresolved

The complete regression job is not repaired. Do not merge based on the focused result.

1. **Pilot content retention integration:** newer main introduced `historical-guide-retention.cjs`. It rejects the approved Carolina Herrera versus YSL output because it still expects the historical article. The correct next change is an exact five route retention adapter, with immutable predecessor evidence and negative mutation tests, integrated into that newer guard and the corresponding Spanish alias checks. The build hook repair alone does not address it.
2. **Upstream catalog proof:** on clean main `770ee80be293cf462ac7f20cc981a2357c25f89c`, both tests in `catalog-integration-retention.test.js` fail without the pilot. The proof expects an older integrated catalog and index, while the current catalog refresh has changed both. The historical proof must be distinguished from current deterministic projections; simply repinning the current values would hide the problem.
3. **Upstream guide count:** on that same clean main build, Cycle88 checks all contacts successfully, then fails because 594 historical/contact checked outputs exist where the test expects 574. Main has subsequently published ten additional bilingual daily guides. The guide count contract needs to account explicitly for those queued publications while retaining contact checks.
4. **Upstream Spanish lookup retention:** its module rejects the current catalog before record checks run. A broader draft exposed additional interactions with catalog prices, brand overlays and daily guide aliases. That draft was not shipped: it was not a complete, memory bounded repair. All 256 shard guards remain enabled and their existing pins remain unchanged in this update.

The original failed run is https://github.com/khatrihemant-commits/perfume-registry/actions/runs/52535050118 . Its annotations, not a successful log download, supplied the initial failure details. The full job has not been rerun locally after this bounded fix. A new push may trigger the normal PR check; no manual Actions dispatch is authorized or performed.

## Scope preservation

No merge, deployment, Worker edit, catalog edit, protected baseline refresh, workflow edit, test removal or global guard bypass is included. Unrelated dirty owner files remain excluded. Main was inspected through isolated archives; it was not merged into the session branch. The finished copy approval and notice removal for the five pages remain in force.
