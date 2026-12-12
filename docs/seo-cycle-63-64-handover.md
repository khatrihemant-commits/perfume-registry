# Cycle 63–64 — translation repair release; accepted catalog frozen

## Release scope

Per the final release instruction, ship the diagnostics and exact translation fix on the accepted Cycle61–62 catalog. Do not integrate the supplier refresh or force a ~66K expansion as part of this release. Existing www canonicals, 24,114 sitemap URLs, checkout/payment/shipping/stock/auth/policies/admin, all 23 protected hashes and the Worker fingerprint remain locked. No new dependencies, Actions or workflows.

## Exact translation regression

Failed update-catalog run 46664026533 retained no artifacts. Commit `6c054d997` added optional missing-row diagnostics to the existing failure artifact directory and snapshotted all **24,114** legacy sitemap URLs before source edits (`scripts/cycle63-64-legacy-urls.json`, including sorted-list SHA-256 and baseline main commit `5425e475154680a24d9beae1d1812f76f6f3f42b`). Diagnostic run 46682086850 identified SKU **545577**, Lancome La Vie Est Belle L'eclat L'eau de Toilette Spray 1.7 oz.

Verified the supplied source SHA-256 `2d24dfd2c676de9969d251c40e2d872ccf6e2a99387389fe804ac324c76473a7`. Commit `0b11569ef` added a reviewed Spanish translation to the existing exact-source override map, preserving 2017, Lancome Paris and La Vie Est Belle L’Eclat. The incomplete trailing fragment is not expanded into invented copy. No source normalization, blanket fallback or validation relaxation.

Seven focused Python tests pass. The exact case asserts complete=true, zero skipped, source-hash identity, preserved names/year and no model call. Changed source, missing year, missing brand and whitespace override cases remain rejected. A Node test wrapper includes this Python regression in the existing full GitHub suite. Diagnostics retain only missing source rows, reject destructive output paths, and do not approve translations. The publication assertion remains unchanged.

## Successful workflow and excluded bot snapshot

Existing update-catalog run **46683804556 SUCCESS**, job 3m56s: translation, build, catalog tests, route samples and publication steps passed. Refreshed cache was **11,450 saved /11,450 products**, complete=true, skipped=[].

Bot commit `cec85a0ca` also omitted **389 previous product slugs** from its catalog, modified protected `assets/config.js`, and rewrote 25,944 generated/data paths. Commit `8c75e9658` reverses that snapshot without rewriting history; its tree equals `0b11569ef`. No unverified old SKU was marked live/in-stock or redirected to a similar product. New supplier data is recoverable from the bot commit but is not shipped. Future scheduled refreshes are not claimed to enforce this release's protected-hash/legacy-URL freeze; that retirement design remains separate work.

## Local release verification

One clean production build PASS. Seven Python tests and 11 scoped Node tests passed, zero failures/skips. Scoped Node coverage includes Cycle61–62 schema/routes and exact old inventory, protected hashes/Worker/checkout baseline, checkout routing and CI cost limits. A full local test suite was not run.

The explicit release audit (`scripts/audit-cycle63-legacy.cjs`) uses the local production Worker and built assets, one GET at a time. All **24,114 baseline URLs returned direct HTTP 200**. Its first metadata pass used an overly strict literal canonical-link substring and produced 11,601 false positives where an existing `id` attribute intervenes. The corrected attribute parser rechecks just those URLs; the final report records both the complete status sweep and metadata recheck transparently in `docs/seo-cycle-63-64-legacy-verification.json`. Do not mistake local fixture verification for live production/deployment certification.

PDP startup remains **88,893 <220,000 bytes**; 256 prepared shards, maximum **921,779 bytes**. Catalog remains 11,448 accepted products. Sitemaps remain **12,057 EN +12,057 ES =24,114 URLs**, 7,367,636 /6,755,287 bytes, safely below 45,000 URLs/50 MB per file; no sharding change needed. Existing reciprocal language routing and canonical identity retained. No ~66K expansion, field CWV, rankings or payment/deployment certification claimed.

## Preservation and remote release gate

The unrelated initial 157-path workspace remains untouched in recovery stash object `dea8f7ce466f70b7bcb303287d856519e70386f2`. Full Worker and protected commerce source must match baseline; reverify hashes/fingerprint before push. Documentation and machine-readable evidence are committed. GitHub's existing full_suite=true workflow dispatch is the required full regression gate before merge, followed by the authoritative PR merge record. No merge is authorized on failing checks.
