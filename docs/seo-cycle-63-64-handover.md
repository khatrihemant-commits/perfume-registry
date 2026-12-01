# Cycle 63–64 — in progress; missing failed-run source evidence

## Baseline and recovery

Current branch was restored by fast-forward to merged main `5425e475154680a24d9beae1d1812f76f6f3f42b`. The initial checkout was an old shallow commit with 157 modified/untracked paths. That unrelated workspace is preserved in `stash@{0}` (`recovery: pre-cycle63 workspace snapshot`), not applied or dropped.

Before source edits, `scripts/cycle63-64-legacy-urls.json` captured all 24,114 canonical sitemap URLs, their sorted-list SHA-256 and baseline commit. This is a route-inventory snapshot, **not** proof of HTTP availability.

## Translation investigation

Failed update-catalog run: https://github.com/khatrihemant-commits/perfume-registry/actions/runs/46664026533 . GitHub API confirms failure at Translate updated catalog locally and zero retained artifacts. Raw log downloads are blocked by the sandbox's outbound host restrictions. More importantly, the translator did not log rejected source rows or retain them in a failure artifact. The committed products/cache contain 11,448 products, complete=true and no skipped IDs; they cannot identify the skipped entry in the reported 11,450-product FTP refresh. Do not label a guessed product or generic model fallback as the exact regression fix.

Prepared changes add an optional diagnostics output containing only missing product IDs, names, brands, exact description source, source hash and rejection category (blank source versus rejected translation). The existing workflow now places it in the already-uploaded failure diagnostics directory. No new Action, dependency, publication bypass or translation acceptance-rule change. Diagnostics paths cannot overwrite source/cache/overrides. The existing publication assertion is unchanged.

## Validation so far

- Six focused Python translation/checkpoint tests passed, including missing-source diagnostics and empty diagnostics on complete input.
- All 23 protected-file hashes match; entire Worker SHA-256 matches the accepted checkout baseline. After installing the existing locked script dependencies, the AST Worker fingerprint verifier also passed. All 24,114 snapshot URLs retain the https://www.perfumeregistry.com canonical origin.
- `git diff --check` passed.

## Remaining release gates

Need the failed-run skipped product/source description (or a diagnostic rerun of the existing workflow) before implementing and testing the exact safe normalization/translation override. Do not publish a blanket fallback.

Catalog-backed intersection assessment/expansion, one clean build, sequential legacy HTTP 200/301-to-200 audit, three-click/zero-orphan verification, sitemap limit/sharding checks, startup checks, PR, full GitHub regression and merge are **not yet performed for this cycle**. No new entry points, ~66K coverage, zero-404 HTTP result or completed translation fix is claimed. Existing canonical, checkout, shipping, payment, stock and policy source remains unchanged.
