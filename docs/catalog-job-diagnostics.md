# Catalog update test diagnostics

The reported run 43234002706 (commit e6cd8930) failed in the combined build/test step with four test failures. The supplied excerpt contains passing tests and the summary, not the failing assertions. GitHub's check annotations expose only exit code 1. Downloading full logs from this sandbox failed at the GitHub Actions results-receiver host. The user subsequently supplied all four assertion blocks: baseline guide price checks, Afnan brand guide purchase links, citation-guide SKU checks, and Tom Ford purchase links all referenced products absent from the refreshed catalog (including Afnan SKU 538121).

Changes made without disabling tests:

- Sample current feed-eligible products in the feed/price consistency test. Arbitrary first/last supplier records can legitimately have missing photos or invalid brands; they must not be expected in the feed. Whole-catalog eligibility coverage remains in the baseline and feed tests.
- Derive expected invalid-brand exclusions from the current catalog rather than requiring two supplier IDs to remain forever. A stable Unknown-brand fixture independently checks the rejection rule.
- Separate tests from build, cap test concurrency at two workerd-heavy test files, and retain TAP plus JUnit reports as `catalog-test-diagnostics-<run id>` artifacts for seven days. `pipefail` keeps failures fatal and prevents the publish step from running after failed tests.
- Build already regenerates Spanish data before the test step, replacing the old npm pretest hook's duplicate regeneration.

Local verification: all 246 tests passed using the same TAP/JUnit command; JUnit output parses as XML. This verifies the checked-in catalog, not a new authenticated supplier download. After merge, manually run Update Fragrance Catalog and inspect any failing subtests in the diagnostics artifact. Do not claim the scheduled supplier job is fixed until that fresh run succeeds. If it fails, attach the `not ok` entries and assertion blocks (or JUnit report), not only the final summary. Avoid sharing supplier files or credentials.

## Confirmed stale featured SKU fix

`scripts/reconcile-guide-products.cjs` now removes absent IDs from `featuredSkus` arrays in both authored/browser guide sources (`assets/config.js`, `assets/view.js`). It runs before guide translation generation in production builds, before Spanish generation in the supplier workflow, and in npm pretest. The catalog workflow commits the reconciled sources so removed links cannot reappear on the next deploy. It does not delete products, substitute unrelated listings, or change article prose, references or publication dates. An empty catalog is rejected before any guide source is written. If all examples disappear, the article remains but its purchase list can be empty; editorially curated additions require a separate reviewed change.

Tests still require every retained featured SKU to exist and every localized purchase link and displayed price to match. They no longer require a historical fixed count of purchasable examples; article/FAQ counts, source checks and publication-date assertions remain intact. Reconciliation is idempotent and logged, with removed IDs visible in the workflow output.

Validation: production build passed; all 248 tests passed. A second end-to-end simulation removed SKU 538121 and Tom Ford SKU 526215 from the local catalog (and matching translation-cache entries), rebuilt, and ran all four affected test files: 46/46 passed. Both catalogs, authored sources and generated artifacts were restored afterward, followed by a successful rebuild of the original snapshot. This verifies the supplier-removal mechanism, not a successful remote authenticated workflow run. Rerun that workflow after merge to verify the actual supplier snapshot.
