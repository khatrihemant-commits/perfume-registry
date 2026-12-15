# Cycle78 merchant readiness — retained-data inspection

Read-only inspection of 11,448 retained catalog records. No catalog, image, brand, feed eligibility or schema corrections were made. Full per-SKU evidence is in `cycle78-merchant-readiness.json`.

- 206 imageless records in each language are the same 206 SKUs, not 412 independent products. Every image field is `https://img.fragrancex.com/images/noimage_n1.gif`.
- No secondary image or brand fields exist in the retained records. `ai-catalog.json` is a resource manifest, not a second product source. No retained `outgoingfeed_new.csv` snapshot was found; raw supplier secondary fields were **not** inspected.
- Importer `update_catalog.py` consumes supplier `BRAND`, `IMAGE`, and `DESCRIPTION`/short description. Verified corrections must originate from exact-SKU supplier evidence, not a title guess.
- SKU 453519: Statue Of Liberty Cologne Spray 1.7 oz; literal Unknown brand; supplier SID `statlibw`; existing photo `statlibw.jpg`. Actual brand remains unverified.
- SKU 467995: Harem Plus EDP Spray 2 oz; literal Unknown brand; supplier SID `harem2oz`; existing photo `harem2oz.jpg`. Actual brand remains unverified.
- Imageless SKU 570123 shares a product name with photographed 570122, but gender/category and supplier SIDs differ (`frafw33edu` versus `frafm33edo`). Do **not** copy the other SKU's photo.

## Exact remediation required

For each of the 206 listed SKUs, obtain a supplier-confirmed image matching that exact SKU/SID, edition, size and packaging. Verify that it is a real product photo, not the placeholder or a different variant. For 453519 and 467995, obtain an authoritative manufacturer/brand identity tied to the exact supplier SID; retain Unknown until verified. Make any future import correction only after that evidence is reviewed, then rerun bilingual feed/schema membership and exact-PDP checks. No fabrication or cross-SKU substitution is permissible.

Cycle75's audited feeds contained 11,240 items per language, excluding these 208 distinct blocked SKUs. The authorized Cycle78 replacement clean build passed its feed/schema gates. Both generated language feeds again contain 11,240 items, with all 208 blocked SKU IDs absent; retained catalog SHA and per-SKU evidence are recorded in the JSON report. No Merchant Center submission or paid service was used.
