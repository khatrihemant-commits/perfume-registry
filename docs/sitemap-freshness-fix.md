# Sitemap freshness and language separation

## Scope

Fix step 1 of the SEO-report follow-up only: prevent rebuild-based lastmod dates and separate English/Spanish sitemap locations. No product/article URLs, redirects, content, stock assertions or indexing directives were changed.

## Generator changes

- English guide entries use the guide's existing explicit modifiedDate, not the current build date.
- Spanish guide entries use the same shared guide editorial metadata. This is not independently measured translation revision history; authored metadata must remain accurate when either language is edited.
- Missing, invalid or impossible dates are omitted. No fallback to build time or publication date is used. Existing authored dates are not independently verified by this patch.
- Final normalization replaces stale dates using metadata rather than trusting any existing lastmod on an arbitrary guide-looking URL.
- Product, brand and other pages omit lastmod until reliable per-URL modification metadata exists. Brand generation no longer stamps the build date even before normalization.
- Spanish sitemap generation emits only Spanish locations. English alternate URLs remain inside reciprocal hreflang links, which is intentional and valid.
- Existing English canonical coverage remains intact. Removal of duplicated English locations from the Spanish sitemap is not removal of those pages from the site or the English sitemap.

## Local validation

- Production build passed, including bilingual route/coverage checks.
- All 262 tests passed.
- Repeating sync-guide-translations, add-guides-to-sitemap, generate-spanish-seo and normalize-sitemap-dates yielded byte-identical sitemap SHA-256 checksums.
- English sitemap: 11,674 locations, all on www.perfumeregistry.com and outside /es; 221 authored guide lastmod values.
- Spanish sitemap: 11,670 locations, all on www.perfumeregistry.com under /es; 221 authored guide lastmod values.
- Tests verify no duplicate locations, metadata dates, invalid-date omission, same-host/language separation, reciprocal alternates, complete catalog and canonical-pair coverage.

Counts reflect this checkout, not a newly measured live catalog. This follow-up is local only until separately approved for merge/deployment. Existing sitemap URLs and robots.txt declarations are unchanged; no Search Console submissions were performed. Deprecated priority/changefreq cleanup and other report recommendations are outside this step.
