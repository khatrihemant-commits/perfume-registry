# Cycle 69 — five bilingual literal-catalog cohorts

## Provenance and release status

Based on merged PR181 commit `afc76c1ee92118f3c015a0c2dd26a34b936a6ec6` (tested PR181 head `152272ae62f362f14460e460d261d220b1f8afbf`). PR181 merged after the owner explicitly waived ONLY the sandbox-absent stash gate: https://github.com/khatrihemant-commits/perfume-registry/pull/181#issuecomment-7349697030 . Stash `7e00ea338812076e2b404dca6687cfb8f9c3917f` remains unavailable; no restoration or preservation certification is made.

Cycle69 is for a **draft PR only**, not merge, production deployment, live payment certification, ranking or indexing submission. The fixed Arena branch is reused with a commit parented to merged main, using an isolated archived source and temporary index; the original checkout HEAD/index and unrelated files are not staged or changed.

## New URLs

All paths below use canonical origin `https://www.perfumeregistry.com`.

| EN path | ES path | Unique eligible SKUs | Maximum Jaccard |
|---|---|---:|---:|
| /discover/scale-cycle69-afnan-men-under-50 | /es/descubrir/scale-cycle69-afnan-hombre-menos-50 | 42 | 0.482759 |
| /discover/scale-cycle69-lattafa-women-under-50 | /es/descubrir/scale-cycle69-lattafa-mujer-menos-50 | 146 | 0.548872 |
| /discover/scale-cycle69-extrait-3-4-oz-under-100 | /es/descubrir/scale-cycle69-extrait-3-4-oz-menos-100 | 143 | 0.288934 |
| /discover/scale-cycle69-elixir-3-4-oz-under-100 | /es/descubrir/scale-cycle69-elixir-3-4-oz-menos-100 | 33 | 0.226190 |
| /discover/scale-cycle69-gift-sets-under-50 | /es/descubrir/scale-cycle69-sets-regalo-menos-50 | 30 | 0.389610 |

Qualification compares all 12,446 baseline language-pair canonical owners, full known brand/shop/collection memberships, and preceding new cohorts. Every cohort clears the >=12 unique eligible SKU gate and Jaccard <0.8; the JSON cohort artifact includes exact SKU IDs and nearest owners. No inferred 3.4 oz/100 ml conversion, wear-time or concentration ranking, component sizes, scent notes, or warehouse certification. Elixir is a literal name/format label. Under-$50 items alone do not meet free shipping: US shipping remains free at $50+, otherwise $7.95; returns policy remains unchanged (30 days, unopened).

Each page supplies English/Spanish rendered explanatory copy, self-canonical www URLs, reciprocal en/es/x-default, parent hub → subslice → sibling links, and eligible product cards. All ten routes enter source sitemaps and the generated public manifest/shards through existing generators.

## Single build and sequential verification

Exactly one uninterrupted clean local `bash build.sh` completed successfully. No second local build was run. Following the build, the release audit ran sequentially: XML/MIME → canonical GET/internal/hreflang → historical variants → protected hashes/Worker/PDP.

- XML sitemap inventory: **24,902** canonical URLs, **12,451 EN + 12,451 ES**; all **24,892** prior canonicals preserved and exactly ten added.
- Four generated shards: EN 10,000 + 2,451; ES 10,000 + 2,451. Both indexes and all shards return 200 with valid XML/MIME.
- Canonical GET: **24,902 direct 200**, self-canonical and reciprocal hreflang checks pass.
- Public initial-HTML internal anchors: **4,746,890**, zero redirect targets; protected checkout endpoint deliberately not requested. This is not a hydrated-DOM/browser audit.
- Historical/variant routes: **209,799**, preserving 209,779 previous patterns plus twenty new variants: **1,426 direct 200 + 208,373 single-hop 301**, zero errors.
- All **23 protected hashes** pass; entire Worker byte-identical to merged PR181. Commerce/auth/admin/Shorts unchanged. No dependency/config/workflow/robots/redirect changes.
- PDP startup **88,893 bytes**. This is a bounded artifact/startup check, not heap or field-CWV certification.
- Scoped edit-time tests: **10/10 pass**. Post-build rendered and compatibility suite (Cycle69, Cycle68, Cycle61/62, Cycle65/66, Cycle66 follow-up, catalog scale, bilingual guide/content and Spanish build tests): **56/56 pass**, sequential test concurrency=1. CI-budget tests after the test-runner registration: **3/3 pass**.

Evidence: `docs/seo-cycle-69-verification.json` and `docs/seo-cycle-69-cohorts.json`. Local build/audit/test logs retained under repository `.git/cycle69-*.log`; not release assets. Generated public assets and deployment marker are intentionally not source changes; CI regenerates them for its own commit SHA.

No new paid services, indexing APIs/submissions, workflows, dependencies, billing or secrets. No claim of production crawl, Semrush/GSC results, browser CLS, live payments, or deployment certification.
