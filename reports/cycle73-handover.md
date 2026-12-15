# Cycle 73 — hydrated brand headings, canonical hub assets and 15 bilingual cohorts

## Merge provenance and isolation
PR185 exact head **1aced6cb8b230ad5801bc7545666ba796d299c28** passed remote regression, including its selected safety tier and deployment-isolation validation: https://github.com/khatrihemant-commits/perfume-registry/actions/runs/46950557817 . Optional product-CLS was skipped, not certified. PR185 was marked ready and merged as **cbc4f81f07d62ad4db23e06a4f8174ec953b0225** before this isolated source archive and temporary index were created.

Original local HEAD remains 8ad88faa8aa8162e7b4dbdf26f96732caaa833f8. Original checkout files and Git index are not used for staging. All 26,063 original hashes and index bytes must remain unchanged; final evidence is reported separately. Original unrelated edits are never included.

## Visible H1 root cause and fix
assets/page-headings.js formerly checked only hidden/inert/aria-hidden and inline display:none. Stylesheet-hidden inactive views could therefore be selected as the primary title, demoting the actually visible brand hero to H2. The shared presentation helper now checks computed display/visibility on every ancestor and observes class/style/inert changes, so class-only SPA view switches resynchronize the heading. A null-heading guard also avoids dereferencing a nonexistent PDP heading in stripped-down templates. No app/core/catalog/checkout/auth code changed.

Regression covers stylesheet-only hidden home views, EN/ES brand titles and repeated class-only view switches. Chromium preflight passed 34 route/viewport combinations at 390×844 and 1440×1000, including /es/marca/versace, with one visible H1 and no viewport overflow. Final built-output results follow below.

## Guide-hub asset wiring
- /guides now requests the canonical directory index **/guide-content/** rather than /guide-content/index.html.
- /es/guias requests **/guide-content-es/** rather than /guide-content-es/index. Spanish non-hub article lookups are unchanged.
- Both directories contain generated index.html assets; categorized cards, local search scripts/styles, self-canonical and language metadata remain attached.
- Existing fail-closed marker/canonical/MIME checks remain in place: missing or wrong SPA-fallback HTML must return 503, not a stale storefront with HTTP200. Regression simulates normalization redirects for noncanonical index URLs and verifies that hub requests use the directory paths.

Exact before/after lookup strings and SHA-256 hashes are in scripts/data/cycle73-guide-assets.json. Reversing those two narrowly scoped guide-hub presentation lookups must restore the entire Worker and Spanish adapter byte-for-byte to merged PR185; all older Worker boundary checks still apply. No routing/commerce/admin/Shorts logic changes, and no protected _redirects/config changes. This avoids dependence on index.html URL normalization but is **not a live deployment certificate**. No deployment or cache purge was performed; repeat live parity checks on the deployed SHA when authorized.

## Fifteen approved cohorts, reverified rather than reselected
Every exact Cycle72 proposal was pinned in scripts/data/cycle73-candidates.json, then independently matched to current eligible catalog brand, case-normalized gender, concentration label and literal size fields. Full complete legacy guide references and full brand/shop/collection memberships are retained for all 12,477 baseline language-pair owners, not only featured cards; new siblings are added sequentially. Historical Cycle68–71 qualification stays frozen to its publication baseline, excluding only the explicit new route namespace from reclassification. Canonical preservation is independently checked against merged PR185.

Each current SKU set matches the original approved Cycle72 SKU IDs exactly. All 15 still clear ≥12 unique eligible SKUs and strict maximum Jaccard <0.80 against all 24,954 baseline canonicals (12,477 pair owners), plus preceding admitted siblings. Full SKU identities, scores and nearest owners: reports/cycle73-cohorts.json. Scores are identical to Cycle72; no forced admission, invented demand or altered thresholds.

| English canonical | Spanish canonical | Unique SKUs | Max Jaccard |
|---|---|---:|---:|
| https://www.perfumeregistry.com/discover/verified-lattafa-edp-women-3-4-oz | https://www.perfumeregistry.com/es/descubrir/verificado-lattafa-edp-mujer-3-4-oz | 150 | 0.59139785 |
| https://www.perfumeregistry.com/discover/verified-lattafa-edp-men-3-4-oz | https://www.perfumeregistry.com/es/descubrir/verificado-lattafa-edp-hombre-3-4-oz | 128 | 0.68707483 |
| https://www.perfumeregistry.com/discover/verified-armaf-edp-men-3-4-oz | https://www.perfumeregistry.com/es/descubrir/verificado-armaf-edp-hombre-3-4-oz | 95 | 0.58823529 |
| https://www.perfumeregistry.com/discover/verified-armaf-edp-women-3-4-oz | https://www.perfumeregistry.com/es/descubrir/verificado-armaf-edp-mujer-3-4-oz | 76 | 0.58510638 |
| https://www.perfumeregistry.com/discover/verified-risala-edp-men-3-4-oz | https://www.perfumeregistry.com/es/descubrir/verificado-risala-edp-hombre-3-4-oz | 60 | 0.61855670 |
| https://www.perfumeregistry.com/discover/verified-afnan-edp-women-3-4-oz | https://www.perfumeregistry.com/es/descubrir/verificado-afnan-edp-mujer-3-4-oz | 51 | 0.54838710 |
| https://www.perfumeregistry.com/discover/verified-maison-alhambra-edp-men-3-4-oz | https://www.perfumeregistry.com/es/descubrir/verificado-maison-alhambra-edp-hombre-3-4-oz | 51 | 0.78333333 |
| https://www.perfumeregistry.com/discover/verified-afnan-edp-men-3-4-oz | https://www.perfumeregistry.com/es/descubrir/verificado-afnan-edp-hombre-3-4-oz | 49 | 0.68518519 |
| https://www.perfumeregistry.com/discover/verified-fragrance-world-edp-women-3-4-oz | https://www.perfumeregistry.com/es/descubrir/verificado-fragrance-world-edp-mujer-3-4-oz | 37 | 0.60655738 |
| https://www.perfumeregistry.com/discover/verified-fragluxe-edt-men-3-3-oz | https://www.perfumeregistry.com/es/descubrir/verificado-fragluxe-edt-hombre-3-3-oz | 36 | 0.54545455 |
| https://www.perfumeregistry.com/discover/verified-dumont-paris-edp-women-3-4-oz | https://www.perfumeregistry.com/es/descubrir/verificado-dumont-paris-edp-mujer-3-4-oz | 35 | 0.43750000 |
| https://www.perfumeregistry.com/discover/verified-khalis-edp-men-3-4-oz | https://www.perfumeregistry.com/es/descubrir/verificado-khalis-edp-hombre-3-4-oz | 35 | 0.46052632 |
| https://www.perfumeregistry.com/discover/verified-xerjoff-edp-women-3-4-oz | https://www.perfumeregistry.com/es/descubrir/verificado-xerjoff-edp-mujer-3-4-oz | 34 | 0.79069767 |
| https://www.perfumeregistry.com/discover/verified-paris-corner-edp-women-3-4-oz | https://www.perfumeregistry.com/es/descubrir/verificado-paris-corner-edp-mujer-3-4-oz | 33 | 0.78571429 |
| https://www.perfumeregistry.com/discover/verified-michael-malul-edp-men-3-4-oz | https://www.perfumeregistry.com/es/descubrir/verificado-michael-malul-edp-hombre-3-4-oz | 31 | 0.60784314 |

All 30 pages have full localized selection/method/shipping copy, self-canonical www URLs, reciprocal en/es/x-default, bounded featured catalog cards plus complete SKU membership links, CollectionPage/ItemList schema, directory parent → subslice → sibling navigation and discovery from the catalog index. Literal product/brand names and supplied oz units remain unchanged.

Factual limits: notes remain “Not verified / No verificadas”; no oz↔ml conversion, concentration-derived longevity/projection ranking, scent equivalence, authenticity/warehouse claims, or inferred packaging. Feed listing eligibility is not real-time physical inventory verification. Free US shipping at $50.00+; $7.95 under $50.00. A single under-$50 item does not meet the threshold by itself. Returns: 30 days, unopened. No payment, order, pricing, shipping policy or stock logic changed.

## Build and sequential verification
Scoped prebuild checks: 21/21 PASS; earlier focused checks 16/16 PASS. Initial fixture-only failures (missing temporary data directory and borrowed PDP config fixture) were fixed without weakening contracts. Real Chromium preflight is separate from a clean build: borrowed Cycle72 fixtures were read-only, then their symlink was removed before the one clean Cycle73 build.

One uninterrupted clean build completed successfully, no retry: **24,984 canonical URLs = 12,492 EN + 12,492 ES**, four shards of **10,000 + 2,492 per language**. Build output assets/sitemap-manifest.json matches the generated shard counts. Source root XML remains the existing build input convention; deployed indexes/shards live under public/ and are regenerated, not committed as a new data dump.

Final audit results are populated below only after the single sequential pass: sitemap/XML/MIME/canonical GETs and zero internal redirects → historical patterns → Chromium mobile/desktop headings and overflow → protected files/Worker/PDP. No concurrent verification runs.

Historical recovery stash remains absent, not restored/certified preserved. Only the prior owner-approved PR181 sandbox-absent stash gate waiver is carried forward: https://github.com/khatrihemant-commits/perfume-registry/pull/181#issuecomment-7349697030 .

Draft Cycle73 PR only. No Cycle73 merge, deployment, indexing submission, paid API/service, project dependency/workflow, secret, field CWV, live-payment, measured CTR/ranking/citation win or live parity certification.

## Final sequential results — PASS
1. **Sitemap/XML/MIME/canonical phase:** 24,984 URLs, all direct HTTP200, self-canonical and reciprocal en/es/x-default. Four shards: EN 10,000 + 2,492; ES 10,000 + 2,492. All 24,954 merged canonical URLs retained. All 4,777,719 initial-HTML internal anchors inspected: zero malformed targets and zero remaining redirect/error targets. Utility routes remain intentionally separate from sitemap canonicals.
2. **Historical phase:** 209,963 patterns = 209,903 preserved + 60 new slash/case variants for the 30 canonical additions. Statuses: 1,426 HTTP200 + 208,537 HTTP301. All 4,106 final target checks passed; zero failures.
3. **Hydration/layout phase:** 94 real Chromium route/viewport combinations, **all PASS**. 390×844 mobile and 1440×1000 desktop; new cohorts, guide hubs/strike pages, PDPs and EN/ES brand hubs sampled. /es/marca/versace has exactly one visible H1 within #brandHeroWrap at both sizes, as do the tested brand siblings. Document overflow: zero. Guide keyword filters work in both languages; comparison tables scroll internally rather than widening the viewport. Final audit uses shipped built assets, not preflight overrides. External network/image/font requests are blocked; no field CWV/CLS or screenshot-perfect claim.
4. **Protected phase:** all 23 pinned hashes match. Worker and Spanish adapter match merged PR185 byte-for-byte after reversing only the two exact guide-hub directory lookup edits; older Worker/automation boundaries also pass. PDP startup remains 88,893 bytes. Checkout/payment/order/auth/admin/Shorts behavior and protected robots/config/_redirects/dependencies unchanged.

Full sequential machine evidence: reports/cycle73-verification.json; Chromium evidence: reports/cycle73-mobile.json; built EN/ES guide-asset identities: reports/cycle73-guide-assets.json; qualification/memberships: reports/cycle73-cohorts.json.

Postbuild regression subset: **61/61 PASS**, no skips/cancellations, covering all 30 new cohort renders, fail-closed guide asset lookup fixtures, historical canonical preservation, sitemap parser, source qualification and page-heading/navigation checks. Additional guide schema/rendered/backlink regression results are recorded below. No test timeout was raised, no acceptance assertion was removed to force a pass, and no second clean build was run.

All new cohort routes are code/build deliverables in this draft, not a claim of live publication. Cycle73 remote CI remains pending until reported on the new exact PR head.

Additional guide schema/rendered/backlink regression: **8/8 PASS**, no skips/cancellations. Final preservation: **26,063 original files**, zero hash changes; original Git index byte-identical and local HEAD unchanged. Evidence: reports/cycle73-preservation.json.
