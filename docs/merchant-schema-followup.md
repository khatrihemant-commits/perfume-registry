# Merchant listings and rendered-page follow-up

## Implemented
- Inactive SPA sections are hidden, aria-hidden and inert; server-selected English/Spanish sections remove those attributes. This is accessibility/rendered-state hygiene, not removal of inactive markup from HTML.
- Removed the inactive product shell's blanket factory-sealed promise and added whole-string Spanish UI translations.
- Expanded the factual four-product pilot with body-spray versus fragrance and tester/gift-packaging comparisons. No invented notes, longevity, identifiers or manufacturer claims.
- Added recursive offline Product schema completeness checks to the build and CI, a downloadable CI findings report, and the existing live catalog consistency checker. All nested Products are checked, not just the first entity.

## Local validation
- `npm test --prefix scripts`: 200/200 pass.
- `bash build.sh`: pass; 11,777 HTML files, 33,957 Product records across generated English pages and Spanish data, zero completeness errors.
- `node scripts/audit-route-rendering.cjs`: pass (local Worker/jsdom route checks, not Google rendering).
- Schema audit reports 927 placeholder-image occurrences, representing 309 catalog products repeated across output surfaces. This is an unresolved supplier-data gap, not 927 distinct products.
- Spanish shards are regenerated during builds rather than committing large generated-data churn.

## What the screenshot does and does not establish
Current generated Product entities include image, description, brand, shippingDetails and hasMerchantReturnPolicy. The screenshot alone cannot identify which URLs or historical entities generated the 402/406 reports. Request 2–3 affected URLs and last crawl dates; compare their actual Google-tested HTML after deployment before starting Search Console validation.

No GTIN/UPC/EAN/MPN exists in the supplied catalog. Preserve real brand values; do not fabricate identifiers. Obtain genuine photos for placeholder products from the supplier. A syntactically valid image URL is not proof of crawlability, correct photography or Merchant eligibility.

## Post-deployment evidence still required
1. Test the affected URLs in Google Rich Results Test and Search Console live URL inspection (both languages if reported).
2. Verify every reported Product entity and offer, not only the primary schema block; compare last-crawled dates with deployment.
3. Start Search Console Validate Fix only after those checks pass and allow recrawling. Local passing audits cannot clear Google's report.
4. Record mobile/desktop PageSpeed lab results and Search Console/CrUX field Core Web Vitals. No field-performance, indexing, ranking or AI-citation improvement is claimed here.

The new checker validates selected completeness rules, not every Google policy, external image response or supported-schema requirement.

## Supplied Search Console examples
The follow-up screenshots identify `/brand/chanel` (Coco Mademoiselle 1.7 oz) and `/shop/unisex-fragrances` (4711 variants), with duplicate item rows and a displayed crawl date of November 8, 2026. Duplicate rows are a clue, not proof of the exact generating code. These are collection URLs, so the correct schema is a deduplicated ItemList of product-detail links, not merchant Products with invented fields on the collection page. The existing collection injector already implements that correction. Added explicit Chanel deduplication regression coverage and both exact URLs to the local raw/hydrated route audit. Both return HTTP 200 and contain zero Product entities before and after hydration in this local build. Existing unisex collection regression coverage also passes. Google must recrawl the deployed collection markup to retire historical Product items; no Google validation result is claimed.
