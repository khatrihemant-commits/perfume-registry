# Cycle81 Semrush quick wins

Base: merged PR193 `65f448c5c752541a57f63a39b293b383d4937790`. GitHub run47190471698 completed success before ready/merge. No forced deploy.

## Evidence and scope
Dec3,2026 US Semrush metrics below are supplied by the user, not independently verified API results. No ranking/field-CWV/live-commerce/indexing/deployment certification; no paid services or new submissions.

| Query | Position | Volume | KD | Priority |
|---|---:|---:|---:|---|
| bright crystal absolu |6|1000|36|High|
| layton batch code |13|110|5|Medium|
| scentora 327 |15|140|9|Medium|
| lancome idole peach n roses eau de parfum |13|140|21|Medium|
| meryam / maryam fragrance |13|50|6|Low|

## Approved deviations and boundaries
User approved current Layton `/products/parfums-de-marly-layton-royal-essence` SKU537553 EDP4.2oz and Althair `/products/parfums-de-marly-althair` SKU565548 EDP4.2oz instead of unrecorded supplied slugs. The supplied Layton .17oz string is not evidence of this current listing's size. Detour Noir Exclusif source belongs to archived SKU573396 and is deferred, without inferred replacement.

A separate explicit approval permits only four women's-category product links and one Scentora comparison link from unisex, plus client/Spanish parity. Scentora remains a women's listing, explicitly labeled for comparison on unisex. Exact Worker before/after fragment is in scripts/data/cycle81-worker-category-boundary.json; old hashes/pins remain asserted after exact reversal. No routing, commerce, catalog membership or config changes.

## Exact before/after
See cycle81-before-after.json for bilingual identity/title strings, catalog descriptions and complete new section HTML. Before: no Cycle81 quickwin section. Shared PDP cues/shards render the same new content raw and hydrated. Absolu leads title/H1 and compares exact original Bright Crystal EDT1oz; Peach ’N Roses retains full name and compares exact original Idole EDP3.4oz. Missing notes stay Not verified / No verificadas, not inferred from product names. Maryam includes the Meryam search spelling without inventing another product. Layton discusses inspection locations, explicitly unverified unit location/code, and what a code cannot authenticate. No batch numbers, wear ranking, longevity or fabricated occasion suitability.

Source links: Flowerbomb→Absolu, Althair→Layton, Good Girl Jasmine Absolute→Peach ’N Roses, beginner-men guide→Layton; category placements per exact approval. Archived Maryam source placement deferred. All destinations must pass the fresh direct-200 audit.

## Live parity
Post-merge fetches of /guides, /es/guias, /es/marca/versace and /.well-known/indexing-deployment.txt failed TLS EOF. Original raw HTTP logs lost at approval pause; this is a transcription of observed failures. Propagation/marker unverified. No forced deployment.

## First build and replacement approval
The first clean build succeeded;25004canonical GETs all200,210003history checks zero errors, existing mobile/desktop and16PDP checks passed. New quickwin audit caught Spanish hydration restoring old title from Spanish SEO shard. Pipeline stopped; subsequent phases and CI profile did not run. Owner explicitly approved one replacement clean build for the narrow four-SKU generated Spanish title-record fix. No assertions weakened. Exact observed mismatch is transcribed in cycle81-first-run-observations.json.

Approval pause reset sandbox and removed all .git/cycle81 temporary source/raw evidence. Reconstructed isolated source from merge65f448c5, retained this limitation rather than claiming raw evidence preservation. Original root HEAD/index untouched; fresh resumed baseline contains26063original files. Reconstructed scoped tests18/18passed; Chromium fixtures32/32passed. Fresh replacement build/release results pending.

## Fresh replacement release results
- Exactly one owner-approved replacement clean build completed successfully. No further build. Initial replacement audit preflight stopped because older baseline Git objects were absent after sandbox reset; fetched referenced commits and reran audits against the same built output, without rebuilding.
- Four sitemap shards:25004canonicals=12502per language, all GET200 with canonical/hreflang verification.
- 4793812initial HTML anchors,25030unique internal targets; zero malformed or redirecting public destinations. Protected checkout endpoint deliberately not requested.
- 210003historical checks, zero failures.
- Existing mobile/desktop hydration194checks; existing PDP raw/hydrated16checks; new quickwin raw/hydrated44checks including all requested non-deferred placements, bilingual categories and guide. All pass.
- 23protected pins, exact Worker reversals, merged-baseline adapter/analytics/catalog/sitemaps unchanged, PDP startup88893bytes.
- Initial postbuild CI506/507: one stale exact source-expression assertion. Updated only that assertion to include the four-SKU override before unchanged fallback, retaining executable fallback behavior checks. Focused retest8/8; final complete CI profile507/507. No assertion weakening or rebuild.
- Preservation:26063original files unchanged vs resumed baseline, HEAD/index unchanged. See cycle81-preservation.json for reset limitations and exact merged-baseline comparisons.

Fresh raw evidence: cycle81-verification.json, cycle81-mobile.json, cycle81-pdp.json, cycle81-quickwins.json, cycle81-coverage.json, cycle81-replacement-build.log, cycle81-replacement-audit.log, cycle81-postbuild-tests-final.log. The fresh replacement evidence is not a reconstruction.
