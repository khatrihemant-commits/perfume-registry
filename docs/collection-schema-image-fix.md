# Collection-page missing-image merchant entries

## Report and confirmed source cause

User screenshot: Search Console → Merchant listings → Missing field "image", showing `/shop/unisex-fragrances`, duplicate 4711 entries, 200 affected rows, last crawled Nov 7, 2026.

`assets/collection-schema.js` embedded the same first 100 nested Product/Offer objects twice: once inside CollectionPage.mainEntity and again inside a top-level ItemList. Neither Product copy included `image`. This explains the source-level 100 × 2 duplication pattern. All 11,341 current catalog records have a nonempty image field; the missing field was omitted from collection JSON-LD, not proof that the storefront lacked bottle images. Remote image accessibility was not independently checked.

## Repair

Collection/brand/category pages now expose CollectionPage + one identified ItemList of product links, names and actual catalog images. CollectionPage.mainEntity references that list by @id rather than embedding another full copy. Collection pages no longer declare the listed items as individual merchant Product/Offer entities. Full Product/Offer markup remains on individual product pages, including image and offer data; those implementations are unchanged.

- No products, prices, cards or images were removed from the storefront.
- Images are taken from actual HTTP(S) catalog URLs; no logo, invented bottle image, unsafe URL or synthetic image fallback is added.
- Duplicate product slugs are excluded; missing slugs do not become invented product URLs.
- numberOfItems describes the listed, deduplicated subset (up to 100), not an unrelated full catalog total.
- Shared product-name formatting avoids `4711 4711` prefix duplication.
- Spanish route lookup and collection/product URLs use the existing language mappings.

This corrects the collection semantics instead of merely adding image to duplicated merchant Product entities on a category page. It does not remove individual product pages from eligibility or guarantee Google's rich-result display.

## Validation

- Five new jsdom regression tests: single referenced list/no Product duplicates, real 4711 images/name formatting, missing/unsafe image and duplicate handling, Spanish URLs, repeated rendering/navigation cleanup.
- Full suite: **153/153 passed**.
- Full build passed: 11,341 product pages, zero skipped; 221 guides per language; existing product-image/offer tests remain green.
- `git diff --check` passed. No live deployment or Google validation completed for this change.

## After approved merge/deployment

1. Verify the new `assets/collection-schema.js` is served (public JS can remain browser-cached up to one hour with revalidation).
2. Inspect `/shop/unisex-fragrances` rendered JSON-LD: one ItemList, each real listing image retained, no duplicate collection Product/Offer entities.
3. Inspect a corresponding 4711 product detail URL: confirm its real Product image/Offer remain present and the image can be fetched publicly.
4. In Search Console use the affected collection URL's **Test live URL**, then **Validate fix** on the Missing field "image" issue after deployment is confirmed. Also test a representative individual product URL.
5. Allow Google to recrawl/reprocess. Old invalid merchant items on collection pages may disappear from that report rather than become new merchant listings on the category URL. The current screenshot is historical crawl evidence, not a live test of this patch.

No direct Search Console connector is supported in this session. Search Console validation has not been started or certified here, and no clearing/indexing/rich-result timeline is promised.

## Static declaration follow-up — arena/335f27c8-perfume-registry

User's subsequent live-test HTML revealed a second, independent source in the shared `index.html` shell: `ldStaticProductSchema`, declaring “Authentic Designer Fragrances Collection” as a Product with synthetic collection SKU/MPN and a hardcoded AggregateOffer. Removed that entire block, leaving `ldDynamic` and genuine product-page generation/rendering untouched. No ratings/reviews were added to silence optional warnings.

The previous injector-only test fixture did not include this shared-shell block. Two new regressions inspect complete authored root/shop shells and the actual unisex shell plus collection injector. They reject static Product/AggregateOffer declarations and the collection identifier while retaining the genuine dynamic schema slot. The authoring template's literal `{{JSONLD_BLOCK}}` placeholder is explicitly excluded from JSON parsing, not from identifier scanning.

Validation: **155/155 tests passed**, full build passed, and a recursive search of `public/` found no `ldStaticProductSchema` or `PR-COLLECTION-01`. Genuine product schema tests remain green. No production deployment, new Google live test, or Search Console clearance is claimed for this follow-up; re-test after the approved release is deployed.
