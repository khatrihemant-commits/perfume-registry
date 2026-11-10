# Cartier shopping hub: Search Console-informed revision

## User baseline
The supplied screenshots show `/brand/cartier` with 24 impressions, zero clicks and average position 28.8. Visible queries include “cartier perfume” (16 impressions, position 31.4), “cartier fragrances outlet” (3, position 19.3) and “cartie perfume” (1, position 39). The date range is not visible in these screenshots. Page and visible query totals need not match. This is a small sample, not proof of a penalty or a title-only CTR problem.

## Changes
- Registered Cartier in the browser and production origin Worker brand configurations. The checked-in Worker previously returned no supported hub for this slug; this does not establish what older deployed versions served when the impressions were collected.
- English title: **Cartier Perfume & Cologne: Compare Fragrances | PerfumeRegistry**. Spanish title: **Perfumes y colonias Cartier: compara fragancias | PerfumeRegistry**.
- Added shopping guidance on edition names, concentrations, bottle sizes, packaging conditions and value. Kept the hub focused on shopping; linked the existing detailed Cartier editorial guide for manufacturer-attributed scent comparisons, rather than copying that article or inventing tests.
- Addressed the outlet query through a clear disclosure that PerfumeRegistry is a separate retailer, not Cartier’s official website or an outlet operated by Cartier. No official affiliation, fixed discounts, unverifiable savings, bestsellers, ratings or performance claims introduced.
- Did not insert the “cartie perfume” misspelling.
- Added five original FAQ pairs, fully translated, with matching visible and structured answers. CollectionPage/ItemList metadata lists the 21 actual Cartier catalog records, not unrelated brands.
- Both routes link every Cartier listing in initial HTML: `/brand/cartier` and `/es/marca/cartier`. The client brand hero and metadata preserve the authored English copy after hydration. Spanish content is generated from the same authored hub with required translations and localized internal links.
- Added visible reciprocal language links; existing adapter supplies reciprocal hreflang and self-canonicals. Route conversion already supports brand slugs through its general fallback.
- Added the hub to the sitemap and the existing site-wide brand directory, which now contains 25 canonical brands. Updated the existing Cartier guide’s return link to point to this new supported hub.
- Kept edge hub configuration and FAQs reproducible from `assets/config.js`; the build regenerates them. Restored unrelated supplier feed, date normalization and Spanish catalog churn after build validation. Committed only changed Cartier Spanish shard records.

## Validation
- Full test suite: **216/216 passed** after content/route/schema changes.
- Production build passed; merchant-schema audit has zero errors across 33,957 Product records. Existing 927 supplier-placeholder warnings remain, unrelated to this revision.
- Focused regression tests cover English and Spanish HTTP 200, HEAD response parity, language/canonical/hreflang, single H1 in the visible collection, all 21 exact product links, CollectionPage counts, FAQ parity, outlet disclosure and English client hydration.
- Existing directory/FAQ tests updated to reflect one additional real brand, not weakened to accept missing hubs. The older Hermes guide test still disallows unsupported Hermes hub links; Cartier now has a real destination.

## After deployment
Confirm these two exact routes and their rendered titles on the deployed origin. Use Search Console live URL inspection, then request indexing once if appropriate. Compare page-filtered 28-day periods after recrawl; observe longer if impressions stay sparse. Evaluate clicks, impressions, CTR and position together and separate country/device/query changes. Position near 29 means relevance and visibility deserve attention alongside snippet copy. Neither this change nor passing schema checks guarantees rankings, clicks or rich results. Deployment, Google recrawl and Search Console results have not been verified.

## Brand discovery follow-up
Added an explicit English/Spanish Cartier route pair and regenerated browser routes. The homepage brand pills now retain popular brands and include every registered hub, so a smaller brand like Cartier is not hidden by the former top-16 cutoff. Updated Cartier metadata in both legacy edge sources and regenerated the Spanish/staging wrappers. Existing shared directories on authored entry pages and generated product/guide pages include Cartier; catalog-derived brand filters already include Cartier. A new regression test checks the directory, route pair and edge indexes. Updated the isolated packaging test fixture for the newly added edge-data generation build step. Latest full suite: **217/217 pass**; production build passes. Merge must be followed by a successful production deployment before the live URL can serve this revision.
