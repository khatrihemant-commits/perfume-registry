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

## Exact translation fix and successful rerun

User supplied the diagnostic for product **545577**, Lancome La Vie Est Belle L'eclat L'eau de Toilette Spray 1.7 oz. Verified the exact source SHA-256 `2d24dfd2c676de9969d251c40e2d872ccf6e2a99387389fe804ac324c76473a7`. Added a reviewed Spanish translation to the existing source-hash overrides, preserving the year 2017, brand and literal proper name. The incomplete trailing fragment is not expanded into invented copy. No generic fallback or validator change.

Seven focused Python tests pass. The exact regression asserts complete=true, zero skipped and no model call. Changed-source, missing-year, missing-brand and whitespace override cases remain rejected.

Commit `0b11569ef` was pushed and existing update-catalog run **46683804556** completed **SUCCESS**, job 3m56s: translation, build, catalog regression, post-build route samples and publication steps passed. The refreshed cache had **11,450 saved / 11,450 products**, complete=true, skipped=[]. This proves the exact production-flow translation regression is fixed; it does not certify all legacy URLs.

## Separate catalog-refresh conflict; preservation takes precedence

The bot published commit `cec85a0ca` on this branch. Inspection found **389 previous product slugs absent** from its new catalog, a modified protected `assets/config.js`, and 25,944 changed generated/data paths. A successful update-catalog check is therefore not evidence of compliance with this cycle's stricter legacy preservation and protected-file requirements.

Commit `8c75e9658` reverses that bot snapshot without rewriting history, retaining the diagnostic and exact translation-fix commits. Its tree is identical to `0b11569ef`. The refreshed data remains recoverable from bot commit `cec85a0ca`; it has not been merged to main. Accepted baseline catalog and all legacy slugs remain intact. No old SKU was falsely marked live/in-stock, silently dropped or redirected to a merely similar product.

Before integrating the refreshed inventory, a retirement/preservation design is needed for those 389 missing SKUs that also respects the locked Worker fingerprint, stock policy and canonical-200 requirement. Do not silently combine obsolete stock rows with the active supplier feed.

## Remaining release gates

Catalog-backed intersection assessment/expansion, one clean build, sequential legacy HTTP 200/301-to-200 audit, three-click/zero-orphan verification, sitemap limit/sharding checks, startup checks, PR, full GitHub regression and merge are **not yet performed for this cycle**. No new entry points, ~66K coverage, zero-404 HTTP result or completed translation fix is claimed. Existing canonical, checkout, shipping, payment, stock and policy source remains unchanged.
