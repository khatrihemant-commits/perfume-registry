# SEO recommendations 1–5: implementation and verification

Foundation: PR #93 merge `3d2da5b13b162c0441fc5d21f6336e3821a3c036`; fetched main before implementation. No other branch switched/created. Training permissions, support contacts, checkout/admin behavior and historical product snapshots are unchanged.

## 1. AI resources route

Removed `/ai /ai.html 200`. The public `/ai` is now an explicit origin-Worker route. Build packages the authored page at `public/_private/ai/index.html`; the Worker fetches the directory index internally with a trailing slash and returns the HTML directly. Public requests to `/_private/` remain blocked. `/ai.html` and `/ai/` permanently redirect to `/ai`; GET/HEAD agree, unsupported methods return 405 and missing/redirecting internal assets produce 503 rather than a loop.

The old source combined a rewrite to an HTML file with Cloudflare extension normalization. The new implementation avoids this conflict by construction; do not claim the exact live redirect chain is confirmed solely from this source analysis. Real production chain diagnostics are added below.

Removed unsupported Spanish AI-page hreflang because there is no canonical `/es/ai` record. The public AI page remains English; the bilingual guide/product routes remain unchanged. Build/output audits and packaging fixtures now validate the internal AI asset rather than expecting a public ai.html file.

## 2. Metadata and response-layer consistency

Origin home/shop/guides/about/FAQ/privacy/terms/tracking/wishlist descriptions are descriptive copy, not the title reused as a description. Product metadata uses the actual name/size and shopping facts, not arbitrary supplier truncation and appended ellipses. Product OG type is `product` in the raw origin response; collection type remains website.

Updated standalone SEO candidate delegates managed public routes to the current origin for **both** ordinary and bot-token requests. This avoids a second legacy renderer replacing the origin title/schema/description or reintroducing generic article/product fallbacks. Existing final identity normalization remains. Delegated HTML carries **`X-PR-SEO-Routing: origin-public-v1`** alongside **`X-PR-SEO-Identity: nj-08830-v1`**. French and unmigrated interactive/private dispatch are not broadly rewritten; staging remains isolated and retains its existing candidate behavior.

Updated the real dual-Worker integration fixture to model this chain: SEO wrapper → origin Worker → raw assets. The guide test now verifies the origin's actual standalone guide, rather than requiring a legacy bot-only article override.

## 3. Product discovery and aliases

Added `/catalog/page/1` directory, linked from initial `/shop` HTML. It displays 24 real catalog products per page, with names, sizes, prices and plain product/previous/next links. No JavaScript is required. All records can be reached by following pagination; pages use self-canonicals and CollectionPage/ItemList (not duplicated merchant Product declarations). Out-of-range/malformed page URLs return real 404; missing catalog returns 503; query variants remain noindex. No thousands of generated source pages or snapshot rewrites are committed.

Existing product sitemaps remain a separate discovery path. Directory pagination pages are deliberately not all added to sitemaps; pagination inclusion is not required to expose their product links. The directory is an English alternate browse interface, not a replacement for the interactive EN/ES shop.

Verified origin brand aliases use real 301 redirects for Montblanc and Dolce & Gabbana. The updated SEO wrapper delegates these too, preserving origin alias/canonical decisions.

## 4. Representative schema/data and measurement

Added `audit-seo-endpoints.cjs`: read-only GET/HEAD redirect chains with finite hop/loop protection for AI aliases, home, shop, brand aliases and one product, using ordinary/Googlebot/OAI-SearchBot tokens. Tokens are **not** authenticated crawler visits. Records chains and final endpoints, applies raw metadata/schema/identity checks, verifies GET/HEAD status/headers and expected aliases. No credentials/private routes are requested.

Expanded existing public AI audit with canonical brand destinations and directory, Product brand/image/Offer checks, numeric USD pricing/availability shape and visible `#pdPrice` vs Offer consistency. Results are emitted as Checks API annotations as well as files, avoiding reliance on external artifact download hosts. All diagnostics run even if an earlier live step fails, preserving evidence rather than skipping subsequent checks.

Existing browser CLS lab now also records diagnostic LCP timings and publishes compact lab annotations. Its fixture blocks third parties and uses placeholder images; **not PageSpeed/CrUX, not field CWV, and no measured INP claim**. Browser/CLS CI remains the isolated measurement path; field data requires Search Console/CrUX/PageSpeed evidence. Do not turn missing measurements into a fabricated score or a pass.

## 5. Selected factual content improvements

Added authored buying advice for men's, women's, unisex and gift-set categories, focused on comparing concentration, size, set contents and tester/unboxed conditions. Added a pilot buying note for the previously investigated Cuba Touch EDP 3.3 oz listing, without invented scent notes, hands-on testing, bestseller status or lasting-hours promises. These are scoped improvements, not a claim that supplier descriptions across the entire catalog have been rewritten.

Advice is route-scoped. SPA view changes remove advice belonging to the previous route so one fragrance/category cannot inherit another's note. The interactive storefront, catalog records, prices, shipping/return policies and existing product data are not mass-rewritten.

## Validation and release requirements

- **183/183 tests passed**, including six new targeted tests covering AI route/GET/HEAD/aliases/private gate, distinct metadata/product schema, all 50 fixture products across directory pages, SEO-origin delegation, loop detection and alias/category copy.
- Full build passed: **11,338 active products, 221 guides/language; 12,083 publishable text files**, zero identity errors and zero AI-resource policy audit errors.
- Packaging fixtures simulate the old `.html` auto-redirect behavior and require internal directory serving. Unit/workerd tests are not a claim of complete Cloudflare production behavior.
- Post-approval deployment order: **origin build first**, then separately deploy the updated **`SEO-SSR-spanish.js`** to the existing SEO Worker (not `_worker.js` and never `SEO-SSR-staging.js`). The manual SEO service does not automatically update on a repository merge.
- Then run public diagnostics and verify `/ai` direct 200, alias chains, actual metadata/JSON-LD, directory page boundaries and rendering on representative EN/ES pages. Run Search Console live URL/Rich Results tests separately where access is available.
- No merge, deployment, Google validation, verified bot access or SEO-score improvement claimed here.

## Fresh pre-deployment evidence and CI lab

PR #94: https://github.com/khatrihemant-commits/perfume-registry/pull/94 (implementation `e3e20d62`). GitHub regression and browser/CLS jobs passed in run `42540535613`.

Raw public diagnostics run `42540535628` confirmed **`/ai` returns 307 with `Location: /ai`**, a direct self-loop, for ordinary, Googlebot-token and OAI-SearchBot requests. `/ai.html` and `/ai/` first redirect to that looping endpoint. Initial preserved responses: `docs/seo-endpoint-before.json`; first annotations were subject to GitHub per-step annotation limits, so these are not the complete audit. Grouped summary annotations now preserve all results in subsequent runs. The live job remains failing until these changes are deployed; that is not a pass for production.

Measured isolated lab fixture (same Spanish Cuba Touch route, three runs/device):

| Device | CLS (all three runs) | Diagnostic LCP range |
|---|---:|---:|
| Mobile | 0.01604 | 556–812 ms |
| Desktop | 0.03575 | 596–612 ms |

Evidence: `docs/seo-product-lab.json`. These are placeholder-image, blocked-third-party lab measurements, not live LCP/CrUX or field INP. Browser and admin/login/heading checks passed in that same CI workflow. No claim that these timings represent customers' devices or that scores/rankings improved.

Follow-up live run `42540866432` returned passing resource-audit checks for the sampled ordinary/Googlebot-token shop/category/brand-alias/product routes, robots, sitemaps, and AI text/catalog feeds. `/ai` remained a 307 failure and the new `/catalog/page/1` was 404 (not yet deployed). Full resource results: `docs/ai-resources-before.json`. Endpoint summaries are emitted in small batches to avoid the 4 KB annotation-message limit as well as annotation-count limits.

Catalog page 1 also links every directory page explicitly, reducing dependence on a crawler following hundreds of sequential next links. Final full local suite after this adjustment: **183/183 passed**, full production build passed, identity/AI-policy audits zero errors.
