# Cycle79 — PDP display cleanup

## Baseline and live check

PR191 regression CI passed, product-cls skipped; marked ready and merged at `6b0e571b2c41a188adf37db77129c2d617f456d6`. Isolated archive and temporary index based on that exact commit; original checkout never switched/reset/staged.

Post-merge live marker still returned PR190 `827d8119d69544cf849c17783be1403d2ff9e295`; EN/ES guide hubs showed 284, not merged source's 286. Spanish Versace fetched with its brand title but generic extracted storefront body. **PR191 live propagation unconfirmed**; no forced deployment. See `cycle79-live-parity.md`.

## Display behavior

- Shared visible-label cleanup drops standalone sentinel text (`Unspecified`, `No especificado`, `Unknown`, `N/A`, empty tokens), removes empty separators and skips exact attributes already contained in earlier text. Does not equate oz/mL, change slugs, rewrite catalog fields, or invent missing facts.
- Prepared EN/ES title/heading identities retain literal product names, real concentration/size/packaging evidence and SKU uniqueness, without appending sentinel fillers or already-present sizes.
- Optional packaging badge is omitted when evidence is missing. `Tester`, `Unboxed` / `Sin caja`, `Gift Set` / `Set de regalo`, and explicit retail-box evidence remain supported. Existing factual specification tables retain their explicit unknown values; they are not represented as verified packaging.
- Static page generator display text and client label assignments use cleaned projections. Product JSON-LD required field construction is not changed.
- Exact owner-approved final Worker hook renders cleaned prepared variant and breadcrumb labels for both languages. No Spanish adapter change needed. Existing bounded shard lookup and cache remain unchanged; no new per-request scan or network request.

Example SKU **564278**: heading `Jacques Bogart One Man Show Body Spray 6.6 oz · SKU 564278` (Spanish SKU label remains localized); pill `Body Spray 6.6 oz`; missing packaging badge omitted. English document title begins `Buy`, Spanish `Comprar`, with the cleaned identity and SKU. See `cycle79-pdp.json` for actual raw/hydrated route evidence at both viewports.

## Approval and boundaries

Owner explicitly approved `cycle79-worker-presentation: approve` before the Worker edit. Exact before/after hook and merged baseline SHA256 are pinned in `scripts/data/cycle79-worker-boundary.json`. Reversal removes only that hook and must reconstruct the entire merged PR191 Worker; tampering fails. Earlier boundary tests compose this exact reversal, not a broader allowlist. See `cycle79-presentation-approval.md`.

## Single build and sequential verification

Scoped pre-build tests: **25/25** unit/identity/earlier-boundary tests and **16** Chromium shared-label fixtures. Chromium is installed under `.git` only; no production dependency or pinned lockfile changes.

Exactly **one uninterrupted clean build**, exit 0. Sequential checks against that build:

| Phase | Result |
| --- | --- |
| Sitemap shards / MIME | 25,004 URLs, 12,502 EN + 12,502 ES, four shards |
| Canonical GETs | All 25,004 direct HTTP200; all baseline canonicals retained; canonical, robots and reciprocal hreflang assertions passed |
| Initial HTML internal links | 4,793,034 anchors; zero public redirect targets, malformed links or error destinations |
| Historical continuity | 210,003 checks, zero failures; 1,426 HTTP200 + 208,577 HTTP301; 4,106 target checks; no added routes |
| Mobile/desktop hydration | 170 route/viewport checks passed |
| PDP-specific raw and hydrated Chromium | 16 checks passed, Jacques Bogart plus catalog-backed Tester/Unboxed/Gift Set cases, both locales and viewports |
| Protected hashes | All 23 unchanged |
| Worker | Exact Cycle79 hook reversal equals merged PR191; all prior approved boundary checks pass |
| Analytics/consent | Approved source files byte-identical |
| PDP startup config | Exactly **88,893 bytes** |

The runner stopped in the final protected phase because historical PR185 Git object `cbc4f81f07d62ad4db23e06a4f8174ec953b0225` was missing in this sandbox. Fetched that exact object and resumed **only final protected/baseline assertions**, without rebuilding, modifying runtime/output, repeating earlier phases, or running audits concurrently. Original setup error preserved in `cycle79-verification.json` as `auditSetupInterruption`; final errors/blockers empty. No assertion weakened or historical waiver extended.

Broader CI-profile results and final original-workspace verification recorded below when complete. No paid indexing, submissions, new workflows, or payment/order/auth/admin/Shorts/stock changes. Local checks are not production parity, field CWV, live payment, tag receipt, rankings or warehouse verification. Recovery stash remains unverified/absent; historical PR181-only waiver is not extended and no restoration claim is made.

## Broader regression results

Full local CI profile: **494/499 passed** on its first run. Five failures reflected the changed display contract/test isolation, not runtime release-audit failures: historical whole-file hashes now include approved Worker/static display edits; a test expected the removed `Packaging: Unspecified` badge; static title fixtures omitted the new shared identity helpers and expected old titles/assignments; and literal catalog casing (`Alfred SUNG` versus brand `Alfred Sung`) was incorrectly treated as a brand mismatch.

Updated tests retain exact historical hashes by reversing only the approved Worker hook and exact static display replacements, assert absence of the empty badge, copy the real helper dependencies into the isolated static-generator fixture, and compare retained brand/packaging labels case-insensitively. Required schema and all protected hash assertions remain in place. Focused final rerun of all affected files plus Cycle79 tests: **24/24 passed** (an intermediate focused run exposed the same historical Worker/casing expectation in subsequent assertions; both corrected). No production/runtime/output edits were made after the successful clean build or audits. The full long profile was not rerun locally; updated remote draft PR CI remains pending.

## Final preservation

Verified all **26,063 original file hashes**, original Git index bytes and original local HEAD unchanged. Source sitemap XML and products.json are byte-identical to merged PR191; 23 protected pins and approved analytics sources retain their hashes. `build.sh` is unchanged. Generated deployment-marker mutation is excluded from the PR. See `cycle79-preservation.json`. Work remains isolated and the release is draft-only; no Cycle79 merge or deployment is requested.
