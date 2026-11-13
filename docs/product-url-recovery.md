# Historical product URL recovery

## Finding

Old supplier titles and catalog row-order collision suffixes changed public product slugs. Google may still link to those formerly submitted URLs. Matching by a similar name, brand or photo is not sufficient to prove that concentration, size and packaging are the same variant.

Six historical products.json snapshots were retrieved read-only from GitHub. Their commit IDs are recorded in scripts/data/product-url-history.json. Full old catalogs are not added to Git: only slug-to-SKU ownership and provenance are retained. This is a historical reconciliation, not a crawl of every URL in Google's index.

Against this checkout's 11,414-product catalog:

| Historical URLs absent from the active slug set | Count | Action |
| --- | ---: | --- |
| One known SKU owner, still in catalog | 10,379 | 301 to that exact SKU's current slug |
| Conflicting historical SKU owners | 628 | No automatic redirect |
| Single known owner, product absent | 1,362 | Keep real 404, not an unrelated product/homepage |

There are also 84 active slugs with conflicting historical ownership; the existing active URL wins and is not rewritten. The compiler reports 712 ambiguous history keys in total (628 retired plus 84 active). These require manual variant-level review rather than bulk reassignment.

The specific Risala URL from the screenshot is confirmed historically as SKU 574338; its current slug is risala-zenith-ayla-eau-de-parfum-spray-3-4-oz.

## Runtime behavior

- Builds compile public/assets/product-url-aliases.json from the ownership ledger.
- The Worker checks the current catalog first. For a missing slug, it uses only a unique historical SKU match and resolves that SKU's current slug directly, avoiding chains.
- English and Spanish URLs retain their language. Old /es/products/ paths normalize to /es/productos/. Apex links redirect to the canonical www hostname.
- Tracking queries and trailing slashes do not prevent alias lookup; redirect targets are clean canonical URLs without the tracking query.
- Missing target SKU remains 404; unavailable catalog/alias assets return 503 rather than falsely claiming a permanent removal. Arbitrary unknown products still return 404 with a healthy alias asset.
- Active URLs are never rewritten based on a historical alias. Invalid target slugs fail closed.

## Preventing new breakage

The supplier importer now preserves the existing public slug for each stable SKU even when supplier titles or row order change. Reserved historical URLs cannot be assigned to a different new SKU. Before replacing products.json, the updater merges previous/current ownership into the history ledger; the catalog workflow commits that ledger. Duplicate identities and empty snapshots fail instead of silently overwriting URL ownership.

Absent products may still legitimately become 404. This does not label products in stock, restore removed products, or guarantee Google recrawls immediately. Do not automatically redirect discontinued listings to a homepage or merely similar variant.

## Validation

- Production build passed.
- All 255 tests passed, including identity preservation, alias ambiguity, missing products, unsafe slugs, tracked GET/HEAD requests and both languages.
- All 10,379 recoverable aliases independently match a unique historical SKU and have a generated English product HTML destination. Spanish destinations use the same IDs and localized route policy; live coverage of all Spanish destinations was not performed.
- Twenty historical aliases sampled across the map passed both-language GET/HEAD Worker checks (80 redirect requests), in addition to the Risala-specific tests.
- Actual pandas importer integration with reordered rows and changed titles preserved both original fixture URLs. This was synthetic supplier input; no supplier secrets or live FTP were used.
- Python compilation and git diff --check passed.

## Remaining verification and required input

Changes are local, not merged or deployed. After deployment, inspect representative raw live 301 responses and final same-language 200/canonicals, then monitor Search Console's Page indexing report. Google-indexed URLs not represented in these snapshots may still be missing.

Export Search Console's Not found (404) examples with URL and last-crawl date, and provide any Merchant Center landing-page diagnostics. Reconcile those exact URLs against this ledger before claiming complete coverage. Historical ambiguity and true discontinuations require review, not guessed redirects. Google controls recrawl timing; a sitemap submission does not instantly replace old indexed URLs.

A detailed retired-URL inventory was generated separately as product-url-recovery.csv; it includes old URL, SKU, current URL and classification. It is audit output, not a source catalog or deployment asset.

## Search Console screenshot: ten specific examples

Checked the ten URLs transcribed from the user's Page indexing screenshot against exact historical SKU records and the local production Worker with this unmerged fix. GET and HEAD agree for every example. All four redirect destinations return 200 without another redirect.

| Example | Historical SKU | Local outcome |
| --- | --- | --- |
| Nasma Jawaher, duplicated-brand old slug | 571322 | 301 to nasma-jawaher-eau-de-parfum-spray-3-3-oz, then 200 |
| Al Haramain Salsabeel 0.41 oz suffix -2 | 572142 | 301 to al-haramain-salsabeel-concentrated-perfume-oil-unboxed-0-41-oz, then 200 |
| Tommy Girl 6.7 oz old by-brand slug | 539259 | 301 to tommy-hilfiger-tommy-girl-eau-de-toilette-spray-6-7-oz, then 200 |
| Arabian Crest Yaar tester 3.4 oz | 571673 | 404; SKU absent from current catalog |
| Assala Prime Fakhama tester 3.3 oz | 571036 | 404; SKU absent from current catalog |
| Dana Love's Baby Soft Whisper Soft Body Mist 2.5 oz | 573112 | Existing exact URL returns 200 |
| Perry Ellis 360 Purple Body Mist tester 8 oz | 561804 | 404; SKU absent from current catalog |
| 4711 Refreshing Lagoons of Laos 3.4 oz | 573590 | 301 to 4711-acqua-colonia-refreshing-lagoons-of-laos-cologne-intense-spray-3-4-oz, then 200 |
| Burberry Her Parfum 1 oz | 573505 | Existing exact URL returns 200 |
| Antonio Banderas Blue Seduction deodorant 5.1 oz | 557332 | 404; SKU absent from current catalog |

Do not redirect missing testers to sealed/retail variants or deodorant to a perfume with the same name. Supplier absence does not prove permanent discontinuation, so it does not justify automatic 410 responses either. The two current URLs may reflect old crawl results or a different deployed snapshot; local 200 is not a live verification. After successful deployment use URL Inspection's live test on the six active/recovered URLs. Genuine removals may legitimately remain in the Not found report until Google revisits them; zero reported 404s is not a correctness requirement.
