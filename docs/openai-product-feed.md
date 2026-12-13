# ChatGPT discovery feed on the existing GitHub + Cloudflare site

## What this implements

No second catalog and no XML-to-CSV parsing. Both generators read `products.json`, use `scripts/lib/product-feed.cjs` for common facts, and apply `assets/catalog-policy.js` retail pricing once.

| Purpose | Source/output |
| --- | --- |
| Supplier import | `update_catalog.py`, existing FTP source and credentials |
| Source catalog | `products.json` |
| Shared facts | `scripts/lib/product-feed.cjs` |
| Existing XML | `scripts/sync-feed-prices.cjs` → root `feed.xml` → `public/feed.xml` |
| OpenAI CSV | `scripts/generate-openai-feed.cjs` → `public/feed.csv` |
| Compressed CSV | Same build → `public/feed.csv.gz` |
| Freshness evidence | Same build → `public/feed-status.json` |

`public/` remains ignored by Git. CSV output is rebuilt for every Cloudflare deployment, not committed as an independently maintained catalog.

## Intended public URLs after merge and successful deployment

- Existing XML: **https://www.perfumeregistry.com/feed.xml**
- CSV: **https://www.perfumeregistry.com/feed.csv**
- Gzip: **https://www.perfumeregistry.com/feed.csv.gz**
- Freshness/count/hash information: **https://www.perfumeregistry.com/feed-status.json**

Use the canonical `www` hostname shown above. Do not assume the apex domain or an outer Cloudflare zone route has identical routing without testing it.

The origin Worker handles these routes before SPA/bot rendering, supports GET/HEAD, rejects other methods, sets explicit MIME types and `no-store` browser/CDN policy, and fails with 503 if assets are missing or an HTML fallback is returned. The separately deployed SEO wrapper also passes them to the origin without rewriting them as HTML. If that wrapper is deployed separately in your account, deploy its updated generated candidate as well. Zone-level cache overrides or routes outside this repository must also be checked.

## Fields and actual catalog mappings

The file includes the nine discovery columns plus two explicit US market columns required by the hosted importer:

```text
item_id,title,description,url,brand,seller_name,image_url,availability,price,target_countries,store_country
```

- `item_id`: existing supplier/catalog ID, as a string. Leading zeroes are preserved. IDs are not derived from array positions or reused.
- `title`: exact variant title/name, including the existing size/format.
- `description`: shared factual description policy, stripped of HTML, decoded to plain text and whitespace-normalized.
- `url`: `https://www.perfumeregistry.com/products/` plus the existing slug.
- `brand`: actual catalog brand.
- `seller_name`: `PerfumeRegistry`.
- `target_countries`: CSV cell `US`, explicitly targeting the US market.
- `store_country`: `US`, matching the storefront’s established US business location.
- `image_url`: supplied real product image, never a guessed SKU URL or logo.
- `availability`: explicit source status or boolean; otherwise **`unknown`**, not an invented stock assertion.
- `price`: established retail markup applied to catalog input price, e.g. supplier input 36.99 becomes **49.94 USD**, not 36.99 USD.

CSV uses UTF-8, CRLF records, quoted data cells and doubled embedded quotes. The gzip file decompresses to exactly the same bytes. Unknown optional fields are omitted. If a preorder/backorder is explicitly provided, a future `availability_date` must be supplied and its optional column is included. This is a conservative generator requirement for both delayed-availability statuses.

Current snapshot: **11,010 rows; 309 records excluded for missing/placeholder photos; all 11,010 rows have unknown stock status**. These are build-time counts, not claims that supplier images were all fetched or products are in stock.

## Inventory limitation and how to connect real stock

The current 11,319 source records contain no stock field. The existing importer previously discarded stock information, and no verified supplier stock column or semantics was supplied. Membership in the supplier CSV is not treated as proof of availability.

The new OpenAI export therefore uses the supported `unknown` value. The existing Google XML retains its legacy `in_stock` fallback when no stock evidence exists, to avoid silently changing the entire established Google feed. **That old fallback is not validated inventory.** When an explicit source stock value is supplied, both serializers use it (`pre_order` is spelled `preorder` in Google XML). Do not claim the two feeds currently have confirmed stock parity or that checkout checks live supplier stock.

An explicit opt-in mapping is now available:

1. Obtain the actual supplier CSV header and confirm what its stock column means. Do not infer a header name.
2. In GitHub repository **Settings → Secrets and variables → Actions → Variables**, set:
   - `SUPPLIER_STOCK_COLUMN`: the exact verified header.
   - `SUPPLIER_STOCK_FORMAT`: `quantity` or `boolean`.
3. `quantity` accepts finite nonnegative whole numbers (0 means out of stock). `boolean` accepts true/false, 1/0 and yes/no strings. Empty values become unknown. Unrecognized values, invalid formats or missing configured columns fail the import before replacing the catalog.
4. Run **Update Fragrance Catalog** manually. The import now preserves the mapped result as `availability` in each product object.
5. Verify the output and site behavior before calling the integration inventory-synchronized. The storefront/checkout's existing stock behavior is not replaced by this feed feature; adding live stock enforcement there is separate work.

For another supplier status vocabulary or preorder dates, add and test the exact documented mapping rather than guessing its meaning. No FTP credentials belong in chat or this CSV.

## Build and refresh pipeline

```bash
npm ci --prefix scripts
bash build.sh
node --test --test-concurrency=4 scripts/test/*.test.js
```

To regenerate just the CSV from the current source snapshot:

```bash
node scripts/generate-openai-feed.cjs
```

The existing catalog workflow is scheduled every six hours (`0 */6 * * *`, Cycle30). After a successful supplier import and translation, it now builds both feeds and the production fixtures before testing. Its catalog commit no longer contains `[skip ci]`, so that marker does not suppress downstream automation. Cloudflare's configured build runs `bash build.sh`, which generates the CSV and gzip files again from the same committed products as XML.

This is snapshot synchronization, not a real-time inventory API. A schedule cannot fetch stock fields it has not been configured to read. Failed imports, translations, tests, workflow commits, Cloudflare builds or outer routing rules can leave the last successful snapshot online. Monitor those steps; no refresh interval or ingestion outcome is guaranteed by this code.

## Connecting to OpenAI: verify the actual integration first

Official references checked for this implementation:

- Stable discovery schema: https://developers.openai.com/commerce/specs/file-upload/products
- File delivery guide: https://developers.openai.com/commerce/specs/file-upload/overview

The stable discovery schema documents nine required fields and explicitly supports unknown availability. The current delivery overview describes **SFTP push**, full snapshots with stable filenames, supported `csv.gz`, and a recommended at-least-daily cadence. It does **not** establish that any arbitrary public feed URL will be polled automatically.

- If your actual authorized import screen explicitly accepts a hosted URL for this schema, enter the CSV or gzip URL it requests and confirm successful ingestion and refresh behavior there.
- If OpenAI provisions SFTP, deliver `feed.csv.gz` to the provisioned location using the stable filename and its onboarding instructions. An automated SFTP upload is **not** included here because no provisioned destination/integration has been supplied. Hosting on Cloudflare is not itself an SFTP submission.
- Start with a small sample if required by onboarding, then verify the full snapshot in that interface.
- Ads feeds have additional requirements. Checkout requires a separately enabled integration. This file does not register the merchant, enable checkout, guarantee product discovery, or establish Ads eligibility.

Omitting a product from a later snapshot may not remove it immediately from OpenAI. The current delivery guide describes retention for up to 14 days and an explicit eligibility flag for faster search ineligibility. Follow your integration's removal instructions if items have previously been ingested.

## Cross-format verification

Every production build now runs `scripts/audit-product-feeds.cjs` against the exact three generated files. It checks XML/CSV row counts, unique and identical IDs, titles, descriptions, URLs, brands, images and retail prices, plus exact gzip/CSV equivalence. It reports unknown stock and the XML legacy fallback explicitly rather than claiming confirmed inventory parity.

```bash
# Built files
node scripts/audit-product-feeds.cjs
# Actual local production Worker responses: GET/HEAD, MIME and no-store headers
node scripts/audit-product-feeds.cjs --worker
# After deployment, from a network that can reach the public origin
node scripts/audit-product-feeds.cjs --origin https://www.perfumeregistry.com
```

Latest local verification: **11,010 matching products**, all three GET and HEAD responses return 200, MIME types are `application/xml`, `text/csv` and `application/gzip`, gzip decompresses to the exact CSV bytes, and **242 tests pass**. This is local verification, not a claim that the new feeds have already been deployed or ingested by OpenAI.

## Post-deployment checks

```bash
curl -fsS -D /tmp/feed-headers.txt https://www.perfumeregistry.com/feed.csv -o /tmp/feed.csv
curl -fsS https://www.perfumeregistry.com/feed.csv.gz -o /tmp/feed.csv.gz
curl -fsS https://www.perfumeregistry.com/feed-status.json
curl -I https://www.perfumeregistry.com/feed.csv
```

Confirm status 200, CSV (not HTML), matching GET/HEAD MIME headers, `Cache-Control: no-store`, expected row count and unique IDs, correct retail prices, and no blank required fields. Decompress gzip and compare with CSV bytes. Check the source/CSV hashes and `generatedAt` in `feed-status.json` against the deployment you intended to publish. The generator timestamp is build time, **not supplier inventory observation time**.

Local validation includes CSV quoting round trips, an independent Python `csv` parser check, all-catalog field/price/image parity, conditional stock/date checks, gzip equivalence, unavailable-photo exclusions, supplier mapping failures, real local Worker GET/HEAD/405/503 behavior, and the existing regression suite. Public reachability of all external images and successful OpenAI ingestion remain deployment/onboarding checks.

## Hosted-import rejection: target_countries

The first exported CSV omitted `target_countries`. The user’s hosted-import UI reported all 11,010 rows rejected for that field, despite the original local discovery-schema tests passing. The nine-field-only validation was insufficient for this importer.

The corrected export always includes `target_countries=US` and `store_country=US`. It follows the single-country **CSV** spelling shown in OpenAI’s published example (https://developers.openai.com/ads/product-feeds); the logical JSON/API representation of a country list is a different encoding. Adding market columns does not enable Ads, checkout, or additional countries.

Both generation and the independent byte-level audit now reject missing, blank, lowercase, malformed or unsupported market values for this US-only feed. All 11,010 corrected rows have been checked with an independent Python CSV parser; CSV and gzip agree and XML product facts/prices remain unchanged. The feed status file identifies this revision as `feedProfile: us-hosted-csv-v2`, `targetCountries: ["US"]`, and `storeCountry: US`.

After merging and successfully deploying this fix, confirm that `/feed-status.json` reports that profile, and that the CSV header includes both country columns. Then refresh/reprocess the existing hosted URL in the product-feed interface, or upload the corrected file if file upload is available there. Code, local tests and a successful download do not prove importer acceptance; confirm that the platform processes the corrected snapshot and clears the reported field error. Other importer requirements may only become visible on that retry.

## Brand validation follow-up

The hosted importer subsequently reported only two rows rejected for `brand`. This checkout contains exactly two photo-eligible records with the placeholder brand `Unknown`: `453519` (Statue Of Liberty) and `467995` (Harem Plus). The screenshot does not expose row IDs and reports 10,991 uploaded rows, so it is not proof that the deployed snapshot matches this checkout.

Until a genuine brand is verified, these records are excluded from XML, CSV and gzip consistently, without changing their storefront records or inventing identities. Blank and common placeholder brands are also excluded; serialization and the independent audit reject placeholder brands that reach exported rows. `feed-status.json` lists the excluded IDs under `excludedInvalidBrand` for diagnosis. Brands that are real names are not inferred from titles or supplier URL slugs.

This checkout now generates 11,008 matching products (309 missing-photo exclusions and two invalid-brand exclusions). Build passed, 243 tests passed, and reprocessing after successful deployment is still required to confirm platform acceptance. The existing country columns remain unchanged.

## Separate Spanish exports

Each build also generates `/feed-es.csv`, `/feed-es.csv.gz` and `/feed-es-status.json`. Spanish is a language variant for the same US/USD market, not a Spain-market offer. IDs, brand names, prices, images, stock values and exclusion rules match English. Titles use the existing conservative product-type translator, preserving fragrance names, sizes and brands. Descriptions use reviewed Spanish copy where available, otherwise Spanish factual identity/variant templates without untranslated supplier prose or unreviewed translation caches. Links point to existing `/es/productos/` routes.

The build audits the actual Spanish CSV/gzip bytes against English for matching IDs, prices, markets and other invariant fields, and exact gzip equivalence. Worker tests cover GET/HEAD/MIME/no-store and unsupported-method handling for the separate Spanish routes. Local full suite: 244 tests pass.

Do not submit both language feeds to the same importer without confirming its locale/feed identity rules: the shared IDs could overwrite offers or be treated as duplicates. No import acceptance or automatic language selection is implied. Deploy first and verify the `language: es` status response before registering a separate Spanish feed.

## Pinterest Warning 157: missing Google product category

Pinterest accepted the XML feed but warned on all 11,008 items because `g:google_product_category` was absent. The XML generator now emits one numeric US Google taxonomy category per eligible item. Mapping lives in `scripts/lib/google-product-category.cjs` and uses product type, not brand names or promotional descriptions.

Perfumes, colognes and fragrance mists use 479; deodorants use 484; identifiable lotions/moisturizers use 2592. Mixed sets, washing/shaving products, accessories and ambiguous types conservatively use the Personal Care parent 2915. Home fragrance uses Home & Garden 536, and explicit pet fragrance uses 503733. Broad parents intentionally avoid invented leaf classifications; future reviewed mappings can refine them. Reference: https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt .

Every build's XML audit rejects missing/unsupported category IDs. Local build and 246 tests passed; an independent XML parse verified one category on every one of the 11,008 exported items. This change does not alter prices, availability, condition or the already processed ChatGPT CSV schemas.

After successful merge/deployment, refresh the existing Pinterest XML data source and check its next ingestion. Warning clearance requires Pinterest reprocessing; the local fix does not establish that the live feed has changed. Confirm that Pinterest is configured to consume `/feed.xml`, not a different snapshot or CSV.
