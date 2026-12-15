# Cycle75 — Product snippets, imageless SKUs and Merchant eligibility

## Denominator and method
Read-only audit of every local production Worker canonical product GET in both languages, alongside the built EN/ES Merchant XML feeds. See `cycle75-product-snippets.json` and `cycle75-verification.json`. The single clean build also executes the repository's feed/schema gates. No catalog, feed policy, commerce logic, Worker or PDP startup configuration was changed for this audit.

Catalog denominator: **11,448 records per language = 11,242 with real photo URLs + 206 imageless**. Photo presence means a non-placeholder URL accepted by existing `productImage`; this audit does not fetch supplier images or prove remote image accessibility.

## Public Product JSON-LD
- **11,242 image-present EN + 11,242 image-present ES public responses checked**, exactly one Product node each.
- All have catalog-matching image, literal brand and SKU; offers include positive USD price, recognized availability, shippingDetails and hasMerchantReturnPolicy. Existing completeness validator reports no missing-property errors or placeholder warnings for these nodes.
- Shipping rate is $7.95 for a single listing below $50 and $0.00 at $50+, consistent with the order-threshold policy. Returns policy retains the 30-day return window and customer-paid return postage.
- **206 imageless EN + 206 imageless ES public responses checked: zero Product nodes emitted.** EN generator explicitly withholds merchant markup until a real photo is supplied; Spanish records carry `merchantEligible:false`, and the unchanged adapter withholds their public Product JSON-LD. Internal Spanish source schemas are not public merchant eligibility claims.
- Imageless pages retain useful content and no fabricated product photo. No logo or generic placeholder was promoted to a Product image.

## Semantic brand limitation: do not confuse presence with verification
Image-present SKUs **453519** and **467995** retain literal brand **Unknown**. Their Product property is populated but actual brand identity is **not verified**. This report certifies property presence and literal catalog agreement, not that Unknown is a merchant-acceptable brand. No identity was invented to meet a numeric target. Existing Merchant feed brand validation excludes both.

## Merchant feeds
Both built language XML feeds contain **11,240 items**, excluding **206 imageless + 2 unknown-brand** records each. Membership was checked record-by-record against existing real-photo and valid-brand predicates. Feed generation retains these exclusions; nothing was submitted to Merchant Center or any indexing service. Existing CSV/gzip feed generation uses the same normalization/brand/photo eligibility controls and the clean-build feed audit gates remain in place.

## Sitemap eligibility
All **11,448 product canonical URLs per language**, including all 206 imageless and both unknown-brand records, remain sitemap-eligible and returned direct 200 in the exhaustive canonical GET phase. Sitemap inclusion is not a promise of Product rich-result or Merchant eligibility. Removing photos does not silently delete established canonical PDPs.

## Boundaries
`public/assets/config-product.js` remains **88,893 bytes**, and all 23 protected hashes plus historical approved Worker reversals passed. The entire Worker remains byte-identical to merged PR187. No new notes, concentration-derived performance, converted volumes, stock quantities or authentication claims were created. These are local structured-data completeness checks, **not Google Rich Results validation, live deployment verification, image crawling, warehouse verification, or guaranteed rich-result display**.
