# All 93 original failure records

Each row reproduced on untouched main after a successful independent production build. Classification: **pre-existing**, **not introduced by e846a13d**. The same named test fails with its entire original recorded error excerpt matching (up to 900 characters; paths/temp names normalized); this classifies the observed first failure, not all later assertions. One record is a file-level OOM, not a failed business assertion.

## `all-brand-layout.test.js` (2)

### 1. en brand batch 3 retains exact catalog lists, ten FAQs and reciprocal routes
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: YSL rendered title does not contain the historical Yves Saint Laurent spelling expected by this test.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The input did not match the regular expression /Yves Saint Laurent/. Input: 'YSL perfume and Libre Intense | Sizes and formats' `

### 2. es brand batch 3 retains exact catalog lists, ten FAQs and reciprocal routes
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: YSL rendered title does not contain the historical Yves Saint Laurent spelling expected by this test.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The input did not match the regular expression /Yves Saint Laurent/. Input: 'Perfumes YSL y Libre Intense | Tamanos y formatos' `

## `baseline-remediation.test.js` (1)

### 3. restored legacy guides have bilingual bodies and retain original URLs
- Category: Editorial / guide presentation or contextual-link contract drift.
- Reason: Legacy guide indexability assertion expects index,follow in generated HTML; observed HTML fails that contract.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The input did not match the regular expression /index,follow/. Input: '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lattafa vs. Armaf: Middle Eastern Fragrance Houses Compared</title><meta name="description" c`

## `brand-expansion18.test.js` (3)

### 4. 18-brand batch has no duplicate identities and preserves all 79 pre-existing hub/FAQ identities
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly deep-equal: + actual - expected { + catalogContext: 'The Donna Karan catalog contains 52 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.', + catalogContextEs: 'El catálogo Donna K`

### 5. All 18 expansion brand pages resolve EN/ES GET/HEAD with exact listings, Q&A ownership, native resources and canonical schema/metadata
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The expression evaluated to a falsy value: assert.ok(faq.textContent.includes(a)) `

### 6. All 18 expansion brands retain exact catalog membership, ten own-brand FAQs and labeled facts after EN/ES client re-render
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- bharara-beauty 50 !== 52 `

## `brand-expansion49.test.js` (3)

### 7. Expansion preflight creates 12, skips 6, defers 7 and preserves every pre-existing hub and FAQ
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly deep-equal: + actual - expected ... Skipped lines [ [ 'What is the heritage of Alexandre. J?', + 'For Alexandre. J, the brand is a French fragrance brand launched in 2012, and always consult the specific product page before ordering to check the selected edition and`

### 8. All 12 expansion brand pages resolve EN/ES GET/HEAD with exact listings, Q&A ownership, native resources and canonical schema/metadata
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The expression evaluated to a falsy value: assert.ok(faq.textContent.includes(a)) `

### 9. All 12 expansion brands retain exact catalog membership, ten own-brand FAQs and labeled facts after EN/ES client re-render
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- alexandre-j 13 !== 14 `

## `brand-wave4.test.js` (3)

### 10. Wave 4 batch has no duplicate identities and preserves all 97 pre-existing hub/FAQ identities
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly deep-equal: + actual - expected { + catalogContext: 'The Moschino catalog contains 44 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.', + catalogContextEs: 'El catálogo Moschino c`

### 11. All 19 expansion brand pages resolve EN/ES GET/HEAD with exact listings, Q&A ownership, native resources and canonical schema/metadata
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The expression evaluated to a falsy value: assert.ok(faq.textContent.includes(a)) `

### 12. All 19 expansion brands retain exact catalog membership, ten own-brand FAQs and labeled facts after EN/ES client re-render
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- moschino 46 !== 50 `

## `brand-wave5.test.js` (3)

### 13. Wave 5 batch has no duplicate identities and preserves all 116 pre-existing hub/FAQ identities
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly deep-equal: + actual - expected ... Skipped lines [ [ 'What Azha fragrances and collections are available on PerfumeRegistry?', + 'The Azha catalog contains 57 listings, with 0 explicitly confirmed in stock and 57 lacking explicit availability evidence; these totals`

### 14. All 25 expansion brand pages resolve EN/ES GET/HEAD with exact listings, Q&A ownership, native resources and canonical schema/metadata
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The expression evaluated to a falsy value: assert.ok(faq.textContent.includes(a)) `

### 15. All 25 expansion brands retain exact catalog membership, ten own-brand FAQs and labeled facts after EN/ES client re-render
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- azha 55 !== 57 `

## `catalog-continuity-guard.test.js` (2)

### 16. supplier continuity guard rejects removal, rename, duplicate identity and protected-source drift
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: wrangler.jsonc SHA-256 is 1c939f88… instead of pinned f5a3cbd5… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- EE.. ====================================================================== ERROR: test_approved_purchase_sources_still_reject_drift (test_catalog_continuity_guard.Continuity.test_approved_purchase_sources_still_reject_drift) ---------------------------------------------------------------------- `

### 17. accepted 24114 immutable canonical sitemap URLs and 23 protected source hashes are restored
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: wrangler.jsonc SHA-256 is 1c939f88… instead of pinned f5a3cbd5… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- wrangler.jsonc + actual - expected + '1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b' - 'f5a3cbd54a2b3f3e9cac92d3d5e7420ca81a5375b5d775f1db0989e6cc72192a' `

## `catalog-scale.test.js` (4)

### 18. prepared EN/ES PDP tables agree with rendered Product offer and unit schema without loading full catalog
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Visible Packaging specification row has no matching name/value entry in Product.additionalProperty.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `'Packaging'`

### 19. all prepared SKU identities and specification projections are fresh, unique, bounded and attribute-linked
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Clarins Eau Extraordinaire projection exposes 2 attribute links; the test requires 4 through 6.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `'clarins-eau-extraordinaire-treatment-fragrance-spray-3-3-oz 2'`

### 20. EN/ES sitemaps have exact canonical coverage, reciprocal self/en/es/default links and XML size limits
- Category: Guide / sitemap inventory or reciprocal-link drift.
- Reason: Expected reciprocal/canonical sitemap coverage is absent for the cited 4711 Floral Collection Rose URL.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `'/products/4711-floral-collection-rose-eau-de-cologne-spray-unisex-3-4-oz'`

### 21. every sitemap URL has a crawlable home-directory-collection path in at most three clicks
- Category: Guide / sitemap inventory or reciprocal-link drift.
- Reason: Three-click discovery traversal does not reach the cited Lattafa Yara guide URL.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `'/guides/lattafa-yara-scent-profile-and-authenticity-guide'`

## `checkout-flow.test.js` (1)

### 22. bag-only presentation suppresses gateway surfaces and protected payment/pricing/auth/policy source hashes remain exact
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: wrangler.jsonc SHA-256 is 1c939f88… instead of pinned f5a3cbd5… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- wrangler.jsonc + actual - expected + '1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b' - 'f5a3cbd54a2b3f3e9cac92d3d5e7420ca81a5375b5d775f1db0989e6cc72192a' `

## `consolidated-retained-reference.test.js` (2)

### 23. reported SKU569551 stock drift retains exact bilingual links and labels only unavailable references
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Retained-reference simulation expects no remaining notice/link mismatch (0), but observes 1.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 1 !== 0 `

### 24. every fixed consolidated reference tolerates coherent stock omission and exact-ID return removes notices
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Retained-reference simulation expects no remaining notice/link mismatch (0), but observes 1.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 1 !== 0 `

## `creed-guide.test.js` (1)

### 25. Creed Spanish content preserves fragrance names and links to Spanish shopping and policy pages
- Category: Editorial / guide presentation or contextual-link contract drift.
- Reason: Spanish Creed editorial title differs from the historical title expectation.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: + actual - expected + 'Creed Aventus: compara ediciones, tamaños y precios' - 'Perfumes Creed: aroma de Aventus, precio, duración y cómo elegir' `

## `current-collection.test.js` (6)

### 26. reported 145/146 drift is audited historically and displayed using current prices
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Historical collection count/membership expectations differ: several tests observe 998 rather than 598.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 998 !== 598 `

### 27. valid price return restores current qualification without changing published ownership
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Historical collection count/membership expectations differ: several tests observe 998 rather than 598.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 998 !== 598 `

### 28. ordinary supplier out-of-stock remains a truthful unavailable listing, never purchase eligible
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Historical collection count/membership expectations differ: several tests observe 998 rather than 598.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 998 !== 598 `

### 29. image, brand and gender changes cannot falsely qualify through historical facts
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Historical collection count/membership expectations differ: several tests observe 998 rather than 598.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 998 !== 598 `

### 30. zero-current-match page retains references without Infinity or false matching schema
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Historical collection count/membership expectations differ: several tests observe 998 rather than 598.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 998 !== 598 `

### 31. all unchanged baseline pages have exactly the same current qualifying membership
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Historical collection count/membership expectations differ: several tests observe 998 rather than 598.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- scale-fragrances-under-35 + actual - expected ... Skipped lines [ { brand: 'Calvin Klein', catalog_status: 'active_feed', category: 'mens', ... category: 'womens', - cost: 17.19, - desc: 'Launched by the design house of Perry Ellis in 1994, Perry Ellis 360 is classified as a sharp, aquatic fragra`

## `cycle11.test.js` (2)

### 32. revised guides preserve publication evidence and contain bilingual verdict and exact bottle shortlist
- Category: Editorial / guide presentation or contextual-link contract drift.
- Reason: Guide verdict/shortlist copy differs from the test expectation; the isolated optional-video test separately lacks a required helper.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The input did not match the regular expression /Best Overall/. Input: '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Versace Eros EDT vs EDP vs Parfum: compare bottles and prices | PerfumeRegistry</title><meta `

### 33. optional video disabled path makes no KV calls; KV timeout and errors leave HTML response usable
- Category: Test harness dependency / source-shape mismatch.
- Reason: Extracted decorator fixture does not provide withProductOrderClarity, causing ReferenceError before its video fallback assertions.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `'withProductOrderClarity is not defined'`

## `cycle37.test.js` (1)

### 34. scripts/test/cycle37.test.js
- Category: Test runner resource exhaustion.
- Reason: V8 heap exhaustion near 1.9 GB aborts the test file with SIGABRT; not a payment assertion or a successful test run.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `'test failed'`

## `cycle47.test.js` (1)

### 35. Cycle47 every new guide/hub matches visible products to ItemList, breadcrumbs, language pairs and sitemaps without unaligned or unapproved FAQPage
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Selected historical guide/hub product is absent or no longer linkable under current catalog policy.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The expression evaluated to a falsy value: assert.ok(p&&linkable(p)) `

## `cycle48.test.js` (1)

### 36. Cycle48 local release traversal verifies guide/hub direct links, HEAD, Organization and priority Product/feed parity
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Release traversal requires a product that is absent or no longer linkable under current catalog policy.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The expression evaluated to a falsy value: assert.ok(p&&linkable(p)) `

## `cycle50-ssr-en.test.js` (1)

### 37. Cycle50 every catalog-backed EN hub renders 10 exact raw SSR Q&As, one matching FAQPage, indexable robots, native policy links and unchanged canonical pairs
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: EN SSR catalog snapshot HTML differs from the current brand snapshot generator.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: + actual - expected + '<section data-brand-catalog-snapshot="" data-no-translation="" aria-label="4711 catalog snapshot"><h2>4711 catalog snapshot</h2><div style="overflow:auto"><table><caption>Listing facts, not warehouse quantities.</caption><tbody><tr><th `

## `cycle50-ssr-es.test.js` (1)

### 38. Cycle50 every catalog-backed ES hub renders 10 exact raw SSR Q&As, one matching FAQPage, indexable robots, native policy links and unchanged canonical pairs
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: ES SSR catalog snapshot HTML differs from the current brand snapshot generator.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: + actual - expected + '<section data-brand-catalog-snapshot="" data-no-translation="" aria-label="Resumen del catálogo 4711"><h2>Resumen del catálogo 4711</h2><div style="overflow:auto"><table><caption>Datos de las fichas; no son cantidades de almacén.</capti`

## `cycle50.test.js` (3)

### 39. Cycle50 all 141 hub identities stay unchanged; ten deterministic EN/ES Q&As use independently checked catalog counts, prices, units and labels
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Brand FAQ/availability aggregates or hydrated text differ from independently computed current-catalog expectations.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly deep-equal: + actual - expected ... Skipped lines [ [ 'What 4711 fragrances and collections are available on PerfumeRegistry?', + 'The 4711 catalog contains 47 listings, with 0 explicitly confirmed in stock and 47 lacking explicit availability evidence; these totals`

### 40. Cycle50 full-config EN/ES client re-render keeps exact visible/FAQPage parity for all 141 identities and removes stale SSR FAQ nodes
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Brand FAQ/availability aggregates or hydrated text differ from independently computed current-catalog expectations.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- 4711 + actual - expected ... Skipped lines [ [ 'What 4711 fragrances and collections are available on PerfumeRegistry?', + 'The 4711 catalog contains 47 listings, with 0 explicitly confirmed in stock and 47 lacking explicit availability evidence; these totals describe catalog records rather than `

### 41. Cycle50 stock, travel, sets, concentrations and unit-value aggregates use explicit independent evidence
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Brand FAQ/availability aggregates or hydrated text differ from independently computed current-catalog expectations.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 45 !== 48 `

## `cycle51.test.js` (1)

### 42. Cycle51 pre-indexed aggregates and value selections equal full exact-match catalog scans for all hubs
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: 4711 availability aggregate observes 45 rather than the test expectation 48.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- current catalog has no stock fields, not sold-out evidence 45 !== 48 `

## `cycle52.test.js` (1)

### 43. Cycle52 every localized shortlist links unique actual brand records with exact price, size and condition evidence
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Current listing displays explicitly out-of-stock evidence where the test expects availability unverified.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The input did not match the regular expression /availability unverified/. Input: 'Jo Malone Wild Bluebell Cologne Spray (Unisex unboxed) 1 oz$83.69 USD · Cologne Spray (Unisex unboxed) 1 oz · 1 oz · unboxed · explicitly out of stock' `

## `cycle53.test.js` (1)

### 44. Cycle53 prebuilt artifacts and named decision SKUs match full active catalog scans with no fabricated stock
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Prebuilt 4711 snapshot bytes differ from fresh projection.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `'4711 snapshot bytes'`

## `cycle57.test.js` (1)

### 45. Cycle57 payment handlers, cart math, auth and order integrations remain byte-identical to accepted Cycle56
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: assets/core.js SHA-256 is d3fafc83… instead of historical 2640bd30… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- assets/core.js + actual - expected + 'd3fafc83d7a9825c977238c16c55a333c0fe0354ccc55a0a1a532b6129021e1c' - '2640bd3087f7b572e689da645ce526ec57d7f22f06bdea0aaf794c4206536faa' `

## `cycle58.test.js` (4)

### 46. Cycle58 full storefront split preserves non-editorial globals and every brand identity with bounded startup
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Source/bundle brand hydration or historical sitemap inventory differs from pinned expectations; hash-specific failures are classified separately.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: + actual - expected + '{"4711":{"name":"4711","matchers":["4711"],"priorityRollout":true,"spanishPath":"/es/brand/4711","color":"#293b35","heading":"4711 Fragrances","tagline":"Compare 4711 catalog sizes and formats","metaTitle":"4711 Fragrances | Sizes & For`

### 47. Cycle58 every per-brand hydration bundle retains exact FAQ translations, graphs and snapshots
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Source/bundle brand hydration or historical sitemap inventory differs from pinned expectations; hash-specific failures are classified separately.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- 4711 + actual - expected + '[["What 4711 fragrances and collections are available on PerfumeRegistry?","The 4711 catalog contains 48 listings, with 0 explicitly confirmed in stock and 45 lacking explicit availability evidence; these totals describe catalog records rather than unique fragrances or`

### 48. Cycle58 protected commerce/auth/admin/policy/dependency source hashes are unchanged
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: wrangler.jsonc SHA-256 is 1c939f88… instead of pinned f5a3cbd5… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- wrangler.jsonc + actual - expected + '1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b' - 'f5a3cbd54a2b3f3e9cac92d3d5e7420ca81a5375b5d775f1db0989e6cc72192a' `

### 49. Cycle58 all pre-cycle canonical URLs are preserved exactly, without slug or inventory churn
- Category: Guide / sitemap inventory or reciprocal-link drift.
- Reason: Source/bundle brand hydration or historical sitemap inventory differs from pinned expectations; hash-specific failures are classified separately.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- sitemap.xml 12851 !== 11883 `

## `cycle61-62.test.js` (2)

### 50. Cycle61–62 exact evidence tables, membership schema and native bilingual parents match catalog data
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Historical membership/count assertion differs (24 vs 26 or 13404 vs 12036), before any checkout runtime assertion.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 24 !== 26 `

### 51. Cycle61–62 preserves every previously merged sitemap URL and the checkout/protected baseline
- Category: Guide / sitemap inventory or reciprocal-link drift.
- Reason: Historical membership/count assertion differs (24 vs 26 or 13404 vs 12036), before any checkout runtime assertion.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 13404 !== 12036 `

## `cycle65-66.test.js` (1)

### 52. deployed master index and language shards preserve exact source inventory and reciprocal alternates
- Category: Guide / sitemap inventory or reciprocal-link drift.
- Reason: A sitemap entry is missing the exact reciprocal hreflang target expected by the parser.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The expression evaluated to a falsy value: assert.ok(node.includes('hreflang="'+lang+'" href="'+base+target+'"')) `

## `cycle66-followup.test.js` (1)

### 53. strict deployed XML parser validates 25004 reciprocal language URLs and rejects mixed index/shard elements
- Category: Guide / sitemap inventory or reciprocal-link drift.
- Reason: Strict historical sitemap validator fails against the currently built sitemap corpus.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Traceback (most recent call last): File "/home/user/perfume-registry/.git/checkout-audit/candidate/scripts/validate-cycle66-sitemaps.py", line 48, in <module> print(json.dumps(validate(sys.argv[1]))) ^^^^^^^^^^^^^^^^^^^^^ File "/home/user/perfume-registry/.git/checkout-audit/candidate/scripts/val`

## `cycle68.test.js` (1)

### 54. 23 protected files and exact approved Worker reversal remain byte-identical
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: wrangler.jsonc SHA-256 is 1c939f88… instead of pinned f5a3cbd5… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- wrangler.jsonc + actual - expected + '1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b' - 'f5a3cbd54a2b3f3e9cac92d3d5e7420ca81a5375b5d775f1db0989e6cc72192a' `

## `cycle69-rendered.test.js` (1)

### 55. Cycle69 full built bilingual cohorts preserve exact membership, schema, parents and sibling discovery
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Rendered Lattafa cohort membership differs from the expected exact set.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly deep-equal: + actual - expected ... Skipped lines [ 'lattafa-adeeb-eau-de-parfum-spray-unisex-2-7-oz', 'lattafa-ajwad-eau-de-parfum-spray-2-03-oz', 'lattafa-ajwad-pink-to-pink-eau-de-parfum-spray-unisex-2-oz', 'lattafa-al-haan-eau-de-parfum-spray-unisex-3-4-oz', ...`

## `cycle70-rendered.test.js` (1)

### 56. Cycle70 full built bilingual cohorts preserve exact membership, schema, parents and sibling discovery
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Rendered Armaf cohort membership differs from the expected exact set.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly deep-equal: + actual - expected ... Skipped lines [ 'armaf-art-duparfum', 'armaf-artistic-perfumery-ar-eau-de-parfum-spray-3-4-oz', 'armaf-artistic-perfumery-cr-eau-de-parfum-spray-3-4-oz', 'armaf-artistic-perfumery-gis-01-eau-de-parfum-spray-3-4-oz', ... 'armaf-ody`

## `cycle71-cohorts.test.js` (1)

### 57. new cohort screen preserves all prior pair owners and rejects exact 0.80 overlap and missing tin evidence
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Historical cohort contains at least one product that fails current linkability eligibility.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The expression evaluated to a falsy value: assert.ok(h.items.every(require('../lib/catalog-link-priority.cjs').linkable)) `

## `cycle71-rendered.test.js` (1)

### 58. built categorized guide hubs and all contextual backlinks are complete direct paths
- Category: Guide / sitemap inventory or reciprocal-link drift.
- Reason: Historical categorized-guide count expects 286; current corpus has 492 per language.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 492 !== 286 `

## `cycle71.test.js` (1)

### 59. exact owner-approved hub exception reverses to merged Worker; other protected boundaries still pass
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: wrangler.jsonc SHA-256 is 1c939f88… instead of pinned f5a3cbd5… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- wrangler.jsonc + actual - expected + '1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b' - 'f5a3cbd54a2b3f3e9cac92d3d5e7420ca81a5375b5d775f1db0989e6cc72192a' `

## `cycle72.test.js` (1)

### 60. all protected files keep baseline hashes and startup payload remains pinned
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: wrangler.jsonc SHA-256 is 1c939f88… instead of pinned f5a3cbd5… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- wrangler.jsonc + actual - expected + '1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b' - 'f5a3cbd54a2b3f3e9cac92d3d5e7420ca81a5375b5d775f1db0989e6cc72192a' `

## `cycle73-rendered.test.js` (1)

### 61. guide hub asset routing uses canonical directory indexes and fails closed instead of serving stale SPA fallback
- Category: Guide / sitemap inventory or reciprocal-link drift.
- Reason: Historical guide asset count expects 286; current corpus has 492 per language.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 492 !== 286 `

## `cycle74.test.js` (1)

### 62. all protected sources keep pinned hashes
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: wrangler.jsonc SHA-256 is 1c939f88… instead of pinned f5a3cbd5… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- wrangler.jsonc + actual - expected + '1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b' - 'f5a3cbd54a2b3f3e9cac92d3d5e7420ca81a5375b5d775f1db0989e6cc72192a' `

## `cycle75.test.js` (1)

### 63. all protected sources keep pinned hashes
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: wrangler.jsonc SHA-256 is 1c939f88… instead of pinned f5a3cbd5… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- wrangler.jsonc + actual - expected + '1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b' - 'f5a3cbd54a2b3f3e9cac92d3d5e7420ca81a5375b5d775f1db0989e6cc72192a' `

## `cycle76-conversion.test.js` (1)

### 64. read-only conversion audit records exact source hashes and both language checkout adapters without claiming receipt
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: assets/core.js SHA-256 is d3fafc83… instead of historical 2640bd30… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- assets/core.js + actual - expected + 'd3fafc83d7a9825c977238c16c55a333c0fe0354ccc55a0a1a532b6129021e1c' - '2640bd3087f7b572e689da645ce526ec57d7f22f06bdea0aaf794c4206536faa' `

## `cycle76.test.js` (1)

### 65. all protected sources keep pinned hashes
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: wrangler.jsonc SHA-256 is 1c939f88… instead of pinned f5a3cbd5… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- wrangler.jsonc + actual - expected + '1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b' - 'f5a3cbd54a2b3f3e9cac92d3d5e7420ca81a5375b5d775f1db0989e6cc72192a' `

## `cycle77-rendered.test.js` (1)

### 66. all pinned 23 hashes remain exact and approved source hashes match the bounded change ledger
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: wrangler.jsonc SHA-256 is 1c939f88… instead of pinned f5a3cbd5… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- wrangler.jsonc + actual - expected + '1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b' - 'f5a3cbd54a2b3f3e9cac92d3d5e7420ca81a5375b5d775f1db0989e6cc72192a' `

## `cycle78.test.js` (1)

### 67. all protected sources keep pinned hashes
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: wrangler.jsonc SHA-256 is 1c939f88… instead of pinned f5a3cbd5… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- wrangler.jsonc + actual - expected + '1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b' - 'f5a3cbd54a2b3f3e9cac92d3d5e7420ca81a5375b5d775f1db0989e6cc72192a' `

## `cycle79.test.js` (1)

### 68. approved Worker edit reverses to merged baseline hash; altered hooks fail
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: wrangler.jsonc SHA-256 is 1c939f88… instead of pinned f5a3cbd5… on both main and candidate.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- wrangler.jsonc + actual - expected + '1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b' - 'f5a3cbd54a2b3f3e9cac92d3d5e7420ca81a5375b5d775f1db0989e6cc72192a' `

## `cycle84-hub-depth.test.js` (1)

### 69. Cycle84 286-owner parity ledger repairs29missingSpanish destinations without new owners, schemas or aliases
- Category: Guide / sitemap inventory or reciprocal-link drift.
- Reason: Historical sitemap inventory expects 25004; current inventory is 27740.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 27740 !== 25004 `

## `cycle87-retained-reference.test.js` (1)

### 70. current references preserve original presentation; exact-ID supplier return removes unavailable notice
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Exact-ID return simulation retains an unavailable/reference condition where the test expects false.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: true !== false `

## `cycle88-parity.test.js` (1)

### 71. Cycle88 final built parity and all574canonical guide contacts, with exact133stageinsertions
- Category: Editorial / guide presentation or contextual-link contract drift.
- Reason: Built guide fixture does not contain the one verified footer contact required by the historical test.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Exactly one verified guide footer contact 0 !== 1 `

## `cycles-112-116.test.js` (1)

### 72. Cycle112 seven bilingual Q&A owner pairs retain60unique canonical navigation edges without forced comparison links
- Category: Editorial / guide presentation or contextual-link contract drift.
- Reason: Contextual navigation assertion observes 42 edges rather than the expected 40.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 42 !== 40 `

## `guide-library.test.js` (1)

### 73. all English guide routes have full HTML, truthful review status and matching Article/FAQ schema
- Category: Guide / sitemap inventory or reciprocal-link drift.
- Reason: Current published guide route corpus differs from the loader/test exact owner inventory.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly deep-equal: + actual - expected ... Skipped lines [ '10-luxury-designer-cologne-clones', - '4711-6-8-oz-vs-joop-2-5-oz-buying-budget', - 'accord-chart-not-formula-percentages', - 'acqua-di-gio-and-armani-code-travel-sizes-guide', 'admire-perfume-without-wanting-to-w`

## `guide-sitemaps.test.js` (2)

### 74. sitemap.xml contains every canonical en guide exactly once with reciprocal alternates
- Category: Guide / sitemap inventory or reciprocal-link drift.
- Reason: Sitemap guide URLs differ from the test exact canonical guide-owner set.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly deep-equal: + actual - expected ... Skipped lines [ 'https://www.perfumeregistry.com/guides/10-luxury-designer-cologne-clones', + 'https://www.perfumeregistry.com/guides/4711-6-8-oz-vs-joop-2-5-oz-buying-budget', + 'https://www.perfumeregistry.com/guides/accord-char`

### 75. sitemap-es.xml contains every canonical es guide exactly once with reciprocal alternates
- Category: Guide / sitemap inventory or reciprocal-link drift.
- Reason: Sitemap guide URLs differ from the test exact canonical guide-owner set.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly deep-equal: + actual - expected ... Skipped lines [ 'https://www.perfumeregistry.com/es/guias/10-alternativas-a-colonias-de-lujo', 'https://www.perfumeregistry.com/es/guias/10-colonias-duraderas-de-verano-para-hombre', 'https://www.perfumeregistry.com/es/guias/10-fr`

## `indexnow-publication.test.js` (1)

### 76. configured verification file is explicitly wired into build, without wildcard text copying
- Category: Test harness dependency / source-shape mismatch.
- Reason: Test expects a bare node publish-indexnow command; build now invokes it through the step wrapper.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The input did not match the regular expression /^node scripts\/publish-indexnow-key\.cjs$/m. Input: '#!/bin/bash\n' + 'set -euo pipefail\n' + 'source scripts/lib/build-steps.sh\n' + '# Install the nested build dependency on clean Cloudflare checkouts too.\n' + 'if ! node -e "require('./scripts/no`

## `long-tail-expansion.test.js` (1)

### 77. Cycle61–62 expansion activates only substantial literal catalog predicates without duplicate memberships
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Current substantial/linkable cohort screen returns 19 rather than the expected 22.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 19 !== 22 `

## `priority-brand-pages.test.js` (3)

### 78. Priority rollout has exactly 25 reviewed brands, 141 total unique hubs and ten strictly catalog/policy-backed bilingual Q&As per addition
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly deep-equal: + actual - expected { + catalogContext: 'The Xerjoff catalog contains 106 listings, including size and packaging variants. This is a catalog snapshot, not a count of unique fragrances or a warehouse quantity.', + catalogContextEs: 'El catálogo Xerjoff co`

### 79. All 25 priority brand pages resolve EN/ES GET/HEAD with exact listings, Q&A ownership, native resources and canonical schema/metadata
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The expression evaluated to a falsy value: assert.ok(faq.textContent.includes(a)) `

### 80. Priority brand SPA re-render preserves factual cards, availability, resources and punctuation-safe exact matching without touching price values
- Category: Brand FAQ / availability / hydration projection drift.
- Reason: Pinned source hash differs from unchanged main; see exact expected and actual hash in the reproduced diagnostic.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 67 !== 80 `

## `published-membership.test.js` (1)

### 81. publication boundary restores exact baseline page memberships, not purchase eligibility
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Publication membership assertion observes 998 rather than the expected historical 598.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 998 !== 598 `

## `published-owner-growth.test.js` (5)

### 82. 751 additions retain historical cohorts and get separate bilingual navigation owners
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Historical cohort/translation inventory assumptions differ (998/598, 1006/606 or 762/1).
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 1006 !== 606 `

### 83. 579 omissions stay unavailable without losing historical owners
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Historical cohort/translation inventory assumptions differ (998/598, 1006/606 or 762/1).
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 998 !== 598 `

### 84. exact-ID returns and combined additions+omissions+returns preserve current identity
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Historical cohort/translation inventory assumptions differ (998/598, 1006/606 or 762/1).
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 998 !== 598 `

### 85. legitimate price updates keep historical membership while unauthorized membership edits fail
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Historical cohort/translation inventory assumptions differ (998/598, 1006/606 or 762/1).
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 998 !== 598 `

### 86. regenerated translation PDP records for additions do not inflate the historical inventory
- Category: Catalog eligibility / retained membership / specification drift.
- Reason: Historical cohort/translation inventory assumptions differ (998/598, 1006/606 or 762/1).
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- node:assert:150 throw new AssertionError(obj); ^ AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: 762 !== 1 at [eval]:7:27 at runScriptInThisContext (node:internal/vm:209:10) at node:internal/process/execution:446:12 at [eval]-wrapper:6:24 at runScriptInContext (node:internal`

## `restoration.test.js` (2)

### 87. restored guide discovery and FAQ data cannot silently shrink
- Category: Guide / sitemap inventory or reciprocal-link drift.
- Reason: Historical guide count or build-command source-pattern expectation differs from current main.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 492 !== 286 `

### 88. identity corrections live in generators and reproducible Worker sources
- Category: Test harness dependency / source-shape mismatch.
- Reason: Historical guide count or build-command source-pattern expectation differs from current main.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- The input did not match the regular expression /node scripts\/add-guides-to-sitemap.js/. Input: '#!/bin/bash\n' + 'set -euo pipefail\n' + 'source scripts/lib/build-steps.sh\n' + '# Install the nested build dependency on clean Cloudflare checkouts too.\n' + 'if ! node -e "require('./scripts/node_m`

## `sage-followup.test.js` (1)

### 89. public routes retain canonical/alternates and do not emit quiz or collection Product markup
- Category: Incomplete local Worker asset fixtures (503).
- Reason: ASSETS trace shows /assets/organic-growth-hubs.json is answered with index.html (text/html); the brand route fails closed with local 503, not live HTTP.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- /brand/chanel 503 !== 200 `

## `sitemap-namespace.test.js` (1)

### 90. Python append → purity audit → actual shard generator → deployed reader loses no new URLs or alternates
- Category: Test harness dependency / source-shape mismatch.
- Reason: Temporary script fixture omits scripts/lib/generated-sitemap-fast-path.cjs, now required by sitemap-urlset.cjs; child process throws MODULE_NOT_FOUND.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Command failed: /usr/local/bin/node /tmp/sitemap-namespace-XJ87Jg/scripts/generate-sitemap-shards.cjs node:internal/modules/cjs/loader:1433 throw err; ^ Error: Cannot find module './generated-sitemap-fast-path.cjs' Require stack: - /tmp/sitemap-namespace-XJ87Jg/scripts/lib/sitemap-urlset.cjs - /t`

## `spanish-build.test.js` (1)

### 91. production asset packaging includes discovery files, excludes admin and fails missing required files
- Category: Test harness dependency / source-shape mismatch.
- Reason: Temporary build fixture omits scripts/lib/build-steps.sh, so bash exits before asset packaging.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- build.sh: line 3: scripts/lib/build-steps.sh: No such file or directory 1 !== 0 `

## `spanish-guide-routing.test.js` (1)

### 92. all generated Spanish articles survive real Worker GET/HEAD without SPA hydration; broken assets fail closed
- Category: Incomplete local Worker asset fixtures (503).
- Reason: The /es/guias directory fetches /guide-content-es/; the test fixture maps its empty basename to .html instead of index.html and throws ENOENT, producing local 503.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: 503 !== 200 `

## `spanish-workerd.test.js` (1)

### 93. checked-in complete Worker candidate is reproducible with the supplied guide pilot
- Category: Protected-source / historical Worker fingerprint drift.
- Reason: Historical complete staging Worker fixture no longer equals a freshly assembled current Worker.
- Main comparison: reproduced, same primary error; introduced by candidate: **no**.
- Observed excerpt: `|- Expected values to be strictly equal: + actual - expected ... Skipped lines '/**\n' + ' * PerfumeRegistry Cloudflare Pages Worker (v10.1 Master Technical SEO Lock)\n' + ' * Domain: www.perfumeregistry.com\n' + ' *\n' + ' * TARGET SCORE: 98-100/100 Googlebot 2.1 & Headless Chromium Engine\n' + ...`
