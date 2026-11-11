# Broken summer guide and original Afnan 9PM product pilot

## Scope
Addressed the two priority issues identified in the user-supplied public SEO review, without rebuilding brand pages or claiming that actual sales data identifies these SKUs as bestsellers. The original 9PM EDP listings are the audited-product pilot, not a catalog-wide rewrite.

## Broken guide links
- The footer linked `/guides/best-summer-colognes`, which was not an authored guide slug. A fresh public page fetch returned “Guide not found”; it did not expose an HTTP status. Direct live HTTP requests from the sandbox failed during TLS negotiation, so production status verification remains separate.
- Updated the authored footer link to the existing, relevant `/guides/top-10-long-lasting-summer-colognes-men` article.
- Added permanent redirects in the origin Worker and `_redirects`, before wildcard SPA rewrites, from the obsolete English slug to that existing English article. Both known legacy Spanish path forms redirect to `/es/guias/10-colonias-duraderas-de-verano-para-hombre`.
- GET and HEAD, with and without trailing slash, are covered. Destination pages return HTTP 200 under the local production Worker and retain their respective language/canonical identities.
- The target article's editorial content and legacy review status were not refreshed as part of this link repair. It is a relevant existing destination, not a newly reviewed summer ranking.

## Product pilot
Exact records only:
- SKU 560304: original Afnan 9PM EDP, 3.4 oz.
- SKU 568063: original Afnan 9PM EDP, 5.07 oz.

`assets/catalog-policy.js` now supplies reviewed bilingual product copy for those exact ID/slug combinations. The browser, static HTML generator, Spanish SEO generation and production Worker use matching descriptions. A regression test checks that the Worker's reviewed function matches the shared policy. Original supplier descriptions remain unchanged in `products.json` and in the supplier-translation cache for provenance; the editorial layer takes precedence only for these two listings.

The descriptions explain format, actual listed size, distinction from Elixir Intense/gift sets, manufacturer-described notes, catalog gender-label differences and packaging/checkout considerations. No longevity ranges, ingredient analyses, personal testing, ratings, stock promises, sealed-box assumptions or guaranteed compliments are invented. Prices and the established pricing policy are unchanged. SKU 568438 (Elixir Intense) and other flankers do not inherit the original 9PM description.

## Source and limits
Official Afnan regional product page: https://my.afnan.com/products/9-pm

Used the explicitly labeled perfume note list: bergamot/lavandin/cinnamon/apple; muguet/orange blossom; patchouli/amber/vanilla/tonka bean. The page's surrounding promotional prose uses inconsistent pear/mint wording, so that prose was not silently combined with the explicit list. The source calls the profile spicy/fruity and presents Pour Homme in 100 ml. The new copy attributes these claims, explains our existing unisex catalog label, and explicitly distinguishes the reference's 100 ml bottle from the actual 3.4 oz or 5.07 oz item purchased. It does not use the manufacturer's boutique price, claims of safety, promotional performance language or returns policy as our own.

Both product pages include a clickable manufacturer source citation in initial English/Spanish HTML. Client-side rendering replaces rather than duplicates the citation and removes it when navigating to an unrelated item. Visible description and Product JSON-LD description agree.

## Validation
- Production build passed; merchant-schema audit has zero errors across 33,957 Product records. Existing supplier-image warnings remain (927).
- **225/225 tests pass**, including retired guide redirects/destinations, footer link repair, exact-ID scope, bilingual note attribution, source citations, unchanged Elixir copy/pricing and visible/schema parity for all four product language editions.
- Four actual mobile Chromium checks passed after client hydration: both sizes in English and Spanish, one source citation per page, preserved reviewed copy and no horizontal document overflow. These ran against the local production Worker/built assets with external requests blocked, not against deployed production.
- Local redirect behavior was verified through workerd tests. An attempted intercepted-browser redirect check could not follow the network redirect in the isolated browser harness; no claim of live browser redirect verification is made.
- Logs/results are outside Git: `/home/user/guide-9pm-final-tests.log`, `/home/user/guide-9pm-final-build.log`, `/home/user/guide-9pm-browser-results.json`.
- Restored unrelated generated feed, sitemap, deployment marker and Spanish product-record churn after build validation. Retained only the two reviewed products' changed Spanish records and aliases.

After deployment, verify the old guide URL's HTTP 301 and final HTTP 200, the footer destination, both product sizes/languages and the visible source links. Then test live Product markup and consult Search Console/Merchant Center; passing local tests does not establish indexing, rankings, rich results or sales gains.
