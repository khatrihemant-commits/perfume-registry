# Cycle 72 — live discovery and CTR evidence limits

## PR184 remote gate
Exact head `d1464e5eb1a3e9bf65a49cbeaf32c201a54cb199`: remote regression SUCCESS, including “Run selected safety tier (no npm pretest regeneration)” and deployment isolation. Run: https://github.com/khatrihemant-commits/perfume-registry/actions/runs/46939614847 . Product-CLS SKIPPED; not a field/mobile performance pass. No separately named Safety CI workflow/check was listed. PR184 was marked ready and merged as `377fd9c4c36b53ec40cc55b92ed5484b433d90a1` before the Cycle72 archive was created.

## Public-page extraction observations
Read-only page-extraction fetches were made during this session:
- https://www.perfumeregistry.com/guides — extraction title “Fragrance Buying Guides | PerfumeRegistry”, but returned storefront/Featured Picks/shop content rather than the categorized guide hub. Live parity with the merged hub **not verified**.
- https://www.perfumeregistry.com/es/guias — extraction title “Guías de fragancias | PerfumeRegistry”, with a flat guide-link list and older beginner/date-night titles. Categorized hub/client filter parity **not verified**.

These are extraction observations, not a browser-network capture or an assertion about cache/deployment cause. The page-extraction tool does not expose deployment SHA, cache headers, raw JSON-LD or full layout. Direct sandbox network access is restricted; no authenticated production/deployment API was accessed. A merge is not a deployment certificate. Owner/deployment operator should verify the deployed SHA and repeat real-browser EN/ES hub checks before calling live parity complete. No deployment, cache purge or indexing submission was performed.

## Product snippet / mobile CTR opportunity
The owner supplied **6,195 GSC impressions**, without dates, clicks, query/page split or mobile-device segmentation. No new GSC access or measured CTR result is claimed. Structural schema completeness is an eligibility prerequisite, not evidence that Google will show a rich result or increase CTR. Exact-SKU Offer (not AggregateOffer) is appropriate; product pages must not invent identifiers or ratings to obtain snippets.

Priorities: (1) resolve live hub deployment parity; (2) review hydrated Spanish Versace H1 visibility from the local 390×844 audit (39 routes); (3) source verified product images for the catalog listings excluded by existing merchant policy; (4) obtain real device/query/page GSC segmentation to compare impressions, clicks and CTR over an owner-defined period. Do not infer mobile CTR from the aggregate impression count.

Audit artifacts: `cycle72-product-snippets.json`, `cycle72-mobile.json`, `cycle72-catalog-enrichment.md` and companion JSON. External images/fonts are blocked in the local mobile lab; this is not an image-loading, field-CWV, visual pixel-comparison or Google Rich Results Test certificate. Default filter drawers and horizontally scrollable PDP recommendation carousels can be off-canvas without causing viewport overflow; the report retains those geometry diagnostics rather than confusing them with document overflow.
