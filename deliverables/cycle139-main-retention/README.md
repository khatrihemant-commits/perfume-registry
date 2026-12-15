# Cycle139 — main guide retention and sitemap reconciliation

## Scope and release boundary

This cycle reconciles approved source changes through the known Cycle138 package. It does not deploy, run Search engine submissions, send IndexNow/Google requests, change scheduling, or claim every numbered historical cycle has a standalone implementation. Publication uses the fixed Arena branch and reviewed PR merges into main, not a direct main push. Both protected workflow files remain byte-identical to baseline `e8354da7`.

## PR and history audit

- **PR232 merged** as `6420c1a9de28e27c68e22c9b92ad518da28eb00f`: normal-build integration of PR217 Cycle138 (50 EN/ES pairs) and PR216 refined package (33 approved EN/ES pairs), hub search, sitemap eligibility and generation order. Source-only patch was reviewed/tested before this merge authorization.
- PR217 and PR216 were already merged. Cycle138 source and all 100 hash-pinned documents are now automatically assembled on every normal build; the earlier manual-only release limit is superseded by PR232. The refined 66 article files are retained unchanged and newly discoverable. Held refined pair IDs 1,7,8,19,22 remain excluded. No approved item conflicts or is skipped.
- Merged PR records include sequential cycle groups through Cycles132–136 in PR215, then Cycle138 in PR217. The separate set of 100 documents alleged earlier remains unidentified; it is not silently treated as an approved batch. **No separately named Cycle137 implementation/package was found.** A numbering gap is not proof of lost code, and this cycle does not invent a Cycle137 completion claim.
- All remote branch names returned by the paginated GitHub API are recorded in `branches.txt`; merged cycle/guide/sitemap PR records from the latest 200 merged PRs are in `merged-cycle-prs.json`. This is a branch/PR inventory, not an assertion that every unpublished draft on every branch has been approved or exhaustively content-reviewed.
- Other open PRs **74,18,1** report GitHub merge state CONFLICTING. They remain open/unmerged, with exact scope reasons in `blocked-prs.json`. PR1 includes auto-index.yml changes; PR18 changes protected Worker/config/schema; PR74 changes Wrangler/runtime-variable management. None is an approved Cycle138 guide batch. Do not blanket-merge legacy security/config patches; separate reconciliation/security review is needed. No secret values were read or included in this audit.

## Sitemap publication

This follow-up commits only the two verified source sitemap inputs plus this cycle's evidence. Each sitemap diff is **83 added entries, zero deletions**. Generation already occurs after catalog assembly, with the approved overlays applied before final sitemap eligibility checks/sharding. No manual post-build overlay is required.

| Measure | Before | After | Added |
|---|---:|---:|---:|
| English source sitemap.xml | 13,663 | 13,746 | 83 |
| Spanish source sitemap-es.xml | 13,663 | 13,746 | 83 |
| English guide URLs | 286 | 369 | 83 |
| Spanish guide URLs | 286 | 369 | 83 |
| Combined unique canonicals | 27,326 | 27,492 | 166 |
| Distinct product identities | 12,209 | 12,209 | 0 |

The deployed-output `public/sitemap.xml` remains a **master sitemap index covering both languages**; `public/sitemap-es.xml` remains a Spanish-only index. Do not confuse the English root source urlset with the deployed master index or add overlapping master/ES-index counts together.

## Completed verification and limits

PR232 evidence was reconfirmed against its merged source: baseline full build and repeated integrated clean builds pass; catalog80/80, indexing17/17, additional cohort/packaging/XML6/6. All 166 added routes return direct local production Worker GET/HEAD200 with visible matching titles, language, canonical and reciprocal EN/ES tags; 392 distinct internal link targets return direct local200. New sitemap entries have correct en/es/default alternates, shipped shards have exact coverage, no duplicates or prior URLs removed, and all 638 preexisting article files remain byte-identical. Details and reproducible scripts remain in `deliverables/approved-guide-integration/`.

A fresh cycle/legacy compatibility run passes **37/38 tests**. The sole failure is the unchanged Cycle112 historical definition's **40 source pages expected vs 42 computed**, while the 7 focus pairs and 60 edges remain. The extra source pages are `/brand/hugo-boss` and `/es/marca/hugo-boss`; newly generated Cycle80 evidence associates them with an already-linked exact product in the format checklist. No Cycle112 assertion, ledger, product link or historical count is loosened in this cycle. An unchanged-source e8354da7 control using its checked-in reports with the same built public assets passes that assertion. This isolates report-generation/historical-cohort drift, not a new guide-route failure; it is not proof an unchanged-source fresh rebuild is fully green. This discrepancy remains flagged, and the complete historical CI suite is **not** certified green.

The passing compatibility checks include exhaustive numeric ID redirect handler checks for the 12,209-record catalog (three accepted path prefixes, **36,627 mappings**), sampled actual Worker numeric/retired/slash/query/host redirects, archive and ambiguous-history behavior, and exact Cycle96 redirect/boundary checks. This is not a complete live301 census. `_worker.js`, `_redirects`, and product URL history are byte-identical to the pre-cycle main baseline; no alias is removed or repinned.

## Workflow protection

`preservation.json` records exact SHA256 equality before/after for **update-catalog.yml and auto-index.yml**, plus routing/history files. Thus workflow_dispatch inputs, schedules, secrets references, runner setup, job outputs and opt-in behavior are unchanged by this cycle. Indexing tests pass17/17 locally; no manual Actions runs or external submission requests were initiated. Skip-ci merge messages also deliberately avoid automatic Cloudflare deployment; a future authorized operator must explicitly deploy the reviewed revision before relying on exact-revision IndexNow gating.

No live response census, crawl/indexation guarantee, deployment certification, or blanket certification of all historical cycles is claimed. Existing dirty root files/raw index are preserved via isolated validation and alternate publication indexes. Generated products, catalog JSON, translations and unrelated build reports are not included in this follow-up.
