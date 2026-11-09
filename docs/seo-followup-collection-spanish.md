# Collection, Spanish content and technical follow-up

## Changes
- The remaining /shop assertion came from the client collection intro in assets/app-v2.js, not the product renderer fixed previously. Removed blanket authorized-distributor/factory-sealed/batch-verification assertions from collection intros and the corresponding static category copy/schema. Ratings and their provenance remain unchanged (outside this request).
- Spanish product description fallback is now explicitly language-aware. New packaging, authenticity FAQ and storage answers have exact-text Spanish overrides; the authentic-product question handles both current and legacy by-brand syntax. Corrected remaining selected Spanish guide titles. This is not certification of every translation.
- Factual description pilot for Obsession EDT 6.7 oz, Obsession Body Spray 5.4 oz and Cuba Touch EDP 3.3 oz uses existing product name/type/size and edition-comparison guidance. No invented notes, wear tests, provenance or reviews. Complete other supplier descriptions are retained. Image alt generation now uses actual name/type/size instead of repeating brands or guessing concentration from gender. Feed description generation uses the same English description policy, XML-escaped.
- Sitemaps omit non-guide lastmod until reliable per-URL timestamps exist; authored guide metadata is retained. The catalog updater no longer stamps every URL with the run date. Build normalization applies to both language sitemaps.
- Build installs locked nested dependencies when jsdom is absent, including dev build tooling. Clean checkout dependency-install path was exercised successfully, addressing the production build failure seen after PR #98.
- Public consistency audit now flags truncated initial product descriptions and English fallback guidance on Spanish product routes, with request timeouts. Existing price/schema/canonical/hreflang/XML checks retained. CI adds one English product lab run per device alongside existing Spanish runs; these use placeholder images and blocked third parties, not field CWV or INP.

## Validation and release
Final full suite: **196/196 tests passed**. Full production build passed, including a clean nested-dependency install; identity and AI policy audits zero errors. Generated public sitemaps have zero non-guide lastmod entries. Added regression tests for collection copy, actual-product alt labels, localized fallback, current FAQ syntax and sitemap date idempotence.

Spanish SEO snapshots regenerate during npm pretest/build; historical committed shards are not rewritten in this patch. Standalone tests against those snapshots require regeneration first. Origin deployment required; standalone SEO wrapper unchanged. No deployment/merge, live repair, browser-lab timings or ranking/citation gains are claimed here.

Google Rich Results, Search Console URL Inspection, verified Googlebot access and PageSpeed/CrUX field measurements still require external production verification. Read-only CI checks are not substitutes for those tools. After deployment rerun public diagnostics and review both rendered Spanish copy and raw schema/canonical/alternate links.
