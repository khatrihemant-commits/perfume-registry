# PR #254 complete failure triage

## Verdict

Feature attribution: GO for review. All identified PR regressions are resolved.

Merge now: NO GO. The complete suite still has100 baseline failures and hosted CI is blocked by account billing or spending limits. Review readiness does not mean green CI or permission to merge. Nothing was merged or deployed.

## Classification of the original100 failures

* A: 1 PR introduced assertion regression, fixed.
* B: 99 failures reproduced on exact main baseline `313d5cb8490779eb6398fc69105afc1c133a445a`.
* Unclassified: 0.
* Unresolved A: 0.

Every original inventory item has a class, original error, paired main error, final PR error and assertion site in `triage/classification.json`. The compact table is `triage/classification.csv`. Final PR assertion locations match main after accounting for column shifts caused by the reviewed expression insertion. All99 original B error excerpts also match their baseline reproductions.

The A item is original inventory63, the conversion audit. PR #254 adds two gender script tags to the shell, changing its exact historical hash. The correction validates the exact new shell hash and reverses only those two anchored insertions before checking the original hash. Unrelated source mutations are rejected. No historical pin was updated.

After that correction, this same test reaches an independent existing main failure: `assets/core.js` differs from its old conversion audit pin. Therefore the final suite has100 B failures, not99: the99 original B failures plus the previously masked main core pin failure in the corrected A test. This is not a new unresolved PR failure.

B means preexisting on main, not necessarily harmless or purely a stale assertion. The group includes catalog and title expectations, old route or sitemap inventories, historical source pins, legacy test fixture problems and other existing failures. No unrelated assertion or payment validation was changed to hide these failures.

## Narrow fix and preservation

The new `scripts/data/product-gender-source-boundary.json` records exact before and after hashes and reversible operations for the shell insertions and the one conversion test expression. Its helper accepts only the exact approved source or exact restored baseline. `release-conversion-boundary.cjs` first restores that approved expression, then applies its existing historical authorization unchanged. This keeps the hub growth and roadmap preservation consumers passing without changing any historical hashes.

A new regression test validates restoration of both files and rejection of appended or altered source. The earlier checkout Wrangler correction remains intact.

No additional Worker change was made during triage. The existing PR Worker manifest and `scripts/lib/wave9-worker-boundary.cjs` remain intact. Exact Worker restoration and rejection of unknown mutations pass. No payment validation, restricted workflow, protected Spanish URL, redirect definition, catalog or lookup shard baseline was edited.

## Final verification

| Check | Result |
| --- | --- |
| Main and PR clean builds | Both PASS with BUILD_CONCURRENCY=1 and a1536 MB heap |
| Original focused cases | 69/69 PASS |
| New exact source boundary test | 1/1 PASS |
| Additional hub and roadmap boundary consumer tests | 29/29 PASS |
| Expanded focused run | 99/99 PASS, no skips or cancellations |
| Final complete PR run | 239 files, 1115 tests, 1015 passed,100 failed,0 skipped,0 cancelled |
| Final failures absent from main | 0 |
| Final failure assertion sites differing from main | 0 |
| Protected Spanish ranking pages | 205/205 PASS |
| Source lookup shards | 256/256 unchanged |
| Built lookup shards | 256/256 match existing retention baseline |
| English sitemap URLs and guides | 13870 and492 |
| Spanish sitemap URLs and guides | 13870 and492 |
| Reciprocal sitemap entries | 27740 verified |
| Exact Worker restoration and mutation rejection | PASS |
| Owner tracked file fingerprints and raw Git index | Unchanged |

The complete main run covered238 files, with1105 reported tests,100 failures and1 cancellation. During the concurrent comparison, the unchanged60 second all brand file timeout fired. Both main and PR brand files were then rerun in isolation with an explicit180 second command invocation: each completed in under60 seconds, with5 passes and the same2 YSL title failures, without cancellation. These paired reruns supply the missing main Spanish assertion evidence. No runner or timeout configuration was edited. The final serial PR complete run used the original60 second runner and had no cancellations.

The final clean build contains the unchanged gender application code. Subsequent edits are limited to exact source preservation helpers, their ledger and tests; no application rebuild dependency was changed. The complete final serial suite and subsequent guards ran on those corrected sources.

## Evidence

`triage/summary.json` holds exact counts. The classification JSON and CSV account for all100 original failures. Main and final PR full TAP logs are compressed alongside the clean build logs, isolated brand reruns, focused output, guards, response samples and Worker restoration receipt. The intermediate PR log is retained for transparency and is not the final result.

The two restricted workflows were neither modified nor dispatched. Owner changes were never staged or reset. Source updates were published with an alternate release index on the existing Arena branch only.
