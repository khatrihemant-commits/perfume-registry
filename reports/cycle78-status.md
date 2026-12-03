# Cycle78 — blocked before release verification

PR190 regression CI passed (run 47027532355), was marked ready, and merged at `827d8119d69544cf849c17783be1403d2ff9e295`.

Post-merge live HTTP extraction: `/guides` and `/es/guias` each show 284 guides. `/es/marca/versace` has the brand document title but extracted generic storefront body; hydrated live H1 remains unverified. Public deployment marker still returns `7ff74ca5dd730f398259b676fd8a9c65f369c7c6`, so PR190 propagation is not certified. No forced deployment.

Implemented in isolated `.git/cycle78-source`: two bilingual comparison owners, route mappings, catalog-grounded 12-row comparison tables, contextual navigation, and read-only merchant evidence. All 284 existing guide owners screened; new pairs each select six eligible exact SKUs per house. Maximum owner Jaccard for each is 0.3157894736842105, below 0.8. Literal table brand remains Mont Blanc; editorial title uses requested Montblanc. No office performance or concentration/wear ranking is asserted.

Scoped tests: 19/19 passed before build. The one requested clean build was attempted exactly once and failed in `generate-cycle78-strike-links.cjs`: brand paths are not present in the static Spanish guide-route map. Added the same explicit `/es/marca/{brand}` fallback used by existing navigation; corrected Spanish brand bucket lookup. These corrections are NOT release-verified.

## Authorized replacement and release results

The owner explicitly approved one replacement clean build after the lookup fix. That replacement `bash build.sh` completed successfully, uninterrupted; no further build was run. Both the failed initial attempt and authorized replacement are documented here; outer logs are `.git/cycle78-build.log` and `.git/cycle78-replacement-build.log`.

Release audits were run strictly sequentially on that one replacement output:

1. Sitemap XML/MIME and reciprocal language inventory: **25,004**, **12,502 per language**.
2. Canonical GETs: **25,004 direct HTTP 200**, zero errors, all **25,000 baseline canonicals** retained; canonical/hreflang assertions passed.
3. Initial HTML links: **4,781,586 anchors**, zero public redirect targets or malformed internal links; interactive query utilities separately classified.
4. Historical continuity: **210,003**, zero errors; **1,426 HTTP 200 + 208,577 HTTP 301**, 4,106 target checks. Preserves 209,995 baseline patterns plus eight new slash/case variants.
5. Mobile/desktop hydrated browser checks: **166 route/viewport checks passed**.
6. Mock consent/conversion checks: **8 passed**. Synthetic local tag dispatch only, not Google receipt or real payment certification.
7. All **23 protected file hashes**, exact approved Worker boundary/restoration, entire Worker and Spanish adapter unchanged from PR190, approved analytics sources byte-identical, PDP config **88,893 bytes**.

The audit runner initially stopped before browser launch because `CYCLE72_CHROMIUM_MODULE` was missing from its environment. No browser check ran at that point. Set the existing temporary Chromium module/library paths and resumed only the remaining phases, sequentially, without rebuilding or repeating the completed canonical/history phases. `resume-cycle78-audit.cjs` asserts the saved phase and expected setup error, preserves that interruption under `auditRunnerSetupInterruption`, and does not weaken any release assertions.

Rendered/discovery/continuity regression selection: **35/35 passed**. The pre-build scoped selection was **19/19 passed**. Full local CI-profile result is appended below when complete. No protected runtime, payment, order, auth, admin or Shorts source modifications; no production dependencies, new workflow, paid service or indexing submission.

The 206 imageless records and two Unknown-brand records remain excluded from each merchant feed; **11,240 items per language**. See merchant-readiness Markdown and complete per-SKU JSON. No verified correction was available from retained secondary fields, and raw supplier CSV was absent.

Original checkout remains isolated; final preservation results and draft PR are recorded below. Historical PR181-only absent-stash waiver is not extended; no stash restoration/preservation is claimed. These are local technical checks, not live deployment, rankings, field CWV, warehouse stock or payment certification.

## Final preservation and regression results

All **26,063 original file hashes**, original index bytes, and original local HEAD verified unchanged (`cycle78-preservation.json`). The generated local deployment-marker change is excluded; deployment remains managed by the existing release process.

Full local CI profile: **494/495 passed** initially. The sole failure was Cycle77's historical whole-file `build.sh` hash after adding the two Cycle78 navigation generator invocations. The test now asserts those exact two lines occur once, reverses only them, and requires the result to match the original approved Cycle77 hash; it retains all 23 protected pins and all approved analytics file hashes unchanged. Focused Cycle77 rendered retest: **2/2 passed**. No build/output/runtime edits were needed for this test adjustment. The entire long CI profile was not rerun; remote draft PR CI remains authoritative for that complete updated profile.
