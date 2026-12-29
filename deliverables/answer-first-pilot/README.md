# Five page answer first pilot

## Review request

Review only, do not merge or deploy. Exactly five locale specific pages are changed. The owner explicitly approved the finished copy for all five pages and then authorized removal of their pending review notices. Merge and deployment remain unauthorized.

* `BEFORE-AND-AFTER.md`: complete readable before and after text for each page.
* `INVESTIGATION.md`: source ownership trace, official source ledger, limitations and open questions.
* `TEMPLATES-AND-JOBS.md`: measured shared template patterns and proposed workflow pause instructions. No schedule or workflow state changed.
* `validation.json`, `browser.json`, `unit-tests.tap`: reproducible local evidence.

## Results

Clean HEAD full build and isolated pilot full build both exited 0 with BUILD_CONCURRENCY=1 and NODE_OPTIONS=--max-old-space-size=1536. The candidate used only these pilot sources, not unrelated dirty owner sources or Worker edits.

Focused tests passed 3/3. Local Worker comparison passed five pages, preserving route identity, canonical, hreflang, dates. 981 nonpilot HTML files and 202 nonpilot protected observations were unchanged. All 256 lookup shards were compared: nine records changed, representing aliases of just the three approved Spanish route identities. No other lookup owners changed.

Local Chromium passed ten checks: five routes with JavaScript on and off, including reload, visible direct answer, absence of main price tables, language navigation and back navigation. Requests were intercepted through the local clean HEAD Worker, with no live origin or commerce interactions. Browser tooling requires optional playwright-core and @sparticuz/chromium; they are not production dependencies.

The separate protected baseline commit updates only the three Spanish pilot observations among the existing 205. The two English pages have no entries in that Spanish baseline. Its historical baselineCommit remains unchanged, and all other entries and guards remain intact. This is not a recertification of existing unrelated historical mismatches.

## Remaining decisions

Confirm the reported December 13, 2026 date, which is later than this session date of November 7, 2026. Supply a GSC export and inspection evidence to investigate the reported collapse; templating is only a hypothesis. Confirm authorized seller guidance by market and any official bottle verification process with the brand. No universal Armaf verifier or bottle authentication is claimed. No independent wear testing was done. BOSS notes have weaker indexed official excerpt evidence, distinguished in the source ledger.

No indexing recovery, ranking change or live deployment is demonstrated or promised. No merge, deploy, cache purge, submission, payment, ad change or workflow dispatch was performed.

## Approval follow up

After the original full builds, the owner approved the before and after copy and explicitly authorized removing notices from exactly the five pilot pages. The finalizer was rerun on the isolated built candidate; focused tests, the complete local Worker comparison and ten browser checks passed again. A new full build was not run for this notice only follow up. The renderer removes the inherited pending notices and its own proposal notice, while retaining bylines, source limitations and commerce disclosures. Nonpilot inputs remain byte identical. The before and after document and evidence now reflect the approved output.

## Subsequent CI repair request

See `CI-REPAIR-STATUS.md`. The exact build hook boundary issue is fixed and nine focused tests pass, but the complete regression job remains blocked by pilot content retention integration and separately reproduced upstream catalog and count failures. Do not infer merge readiness from the earlier local pilot checks.
