# Baseline audit remediation

Date: November 7, 2026. Branch: `arena/842d4f51-perfume-registry`.

## Changes

- Guide price displays in English and Spanish now use the established retail pricing function rather than supplier prices. All 128 featured price occurrences across 34 English guide records and their Spanish partners are regression tested, including the markup threshold.
- Two shared broken links now point to reviewed guidance. Retired addresses redirect with 301 responses in the Worker and static redirect configuration, with GET/HEAD checks.
- Removed the audited direct-sourcing, authorized-distributor, batch-verification and verified-longevity promises from production shells and the reusable template. Equivalent qualified Spanish wording is supplied.
- Product descriptions identify the exact name, brand, format, volume and relevant tester/unboxed/set/body-spray/refill condition. Identity-only and truncated copy is replaced with factual listing guidance. Substantive supplier copy is retained and labeled as not independently verified. Original reviewed 9PM manufacturer-sourced descriptions remain exact-variant overrides. No reviews, fragrance notes, wear results or bestsellers were invented.
- 309 records lacking genuine photos remain browsable with explicit photo-unavailable states but are excluded from the merchant feed and Product merchant markup. English generation, edge responses, Spanish SSR and browser injectors follow the same policy. Hydrated photo navigation and failure states no longer guess photo URLs from numeric SKUs.
- One feed generator produces 11,010 photo-eligible items with retail prices and consistent descriptions. Removed the unsupported blanket `identifier_exists=false` assertion. Only supplied GTIN/MPN fields may be forwarded; missing identifiers remain unknown.
- 183 unreviewed English guide records and their Spanish partners now serve transparent withdrawal notices rather than unsupported recommendations or inconsistent numbered lists. URLs remain accessible, with `noindex,follow`, no Article/FAQ claim markup, and exclusion from sitemaps, AI indexes and guide/homepage discovery. The 38 reviewed guide records remain published. Browser and generated content share the withdrawal policy.
- Removed five stale featured-SKU references without substituting unrelated variants.

## Editorial and data limitations

Withdrawal is containment, not a claim that 183 articles have been researched and rewritten. Before republication, replace the old source prose, check references and exact variants, update the reviewed set and withdrawal policy together, translate the revised article, and test both routes and discovery eligibility. Unreviewed source prose remains in source/history for that editorial work but runtime overrides prevent its publication as recommendations.

Real product photography is still needed for the 309 excluded records. Once actual catalog photos are supplied, rebuilding restores eligibility. No substitute package imagery was fabricated. Real manufacturer identifiers and authenticated Merchant Center/Search Console diagnostics are still needed; no Google approval, indexing, ranking or conversion outcome is asserted.

## Verification on the restored checkout

- Build passed: 11,777 HTML files, 33,030 eligible Product schema occurrences, zero schema errors/warnings.
- The audit explicitly accounts for 618 withheld Spanish source-schema records: two route-key copies for each of 309 photo-ineligible listings. Another 309 static English Product blocks are withheld. Thus the original 927 placeholder occurrences are not misreported as 927 new photographs or silently accepted as eligible.
- **232 tests passed**, including seven new broad remediation regressions and hydrated photo navigation/error-state checks.
- 442 bilingual guide canonical/language/sitemap route checks passed, including exclusion of withdrawn pages from sitemaps.
- Local production Worker link sweep: 125 sampled responses, 8,083 unique internal paths inventoried, zero broken destinations. All rendered bilingual guide anchors plus sampled shared shells/categories/brands/products were included. Recognized catalog product paths were checked against catalog existence, not individually fetched over production HTTP.
- `git diff --check` passed.

Evidence logs are outside Git under `/home/user/audits`: `restored-build.log`, `restored-tests.log`, and `restored-link-results.json`. Validation uses workerd/Miniflare and jsdom; it is not a real-browser layout audit, full live production crawl, Google account inspection or payment test.
