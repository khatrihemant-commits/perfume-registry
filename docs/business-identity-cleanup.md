# Business identity consistency

## Public identity

Use the contact identity already established in the main storefront, not an independently verified legal registration:

- **PerfumeRegistry**
- **25 Hillcrest Ave, Iselin, NJ 08830, US**
- Display phone **(732) 630-7166**; schema **+1-732-630-7166**; link **tel:+17326307166**
- **support@perfumeregistry.com**

Do not infer LLC status or a registered legal name. Existing retailer `legalName` declarations were removed/replaced with display `name`. Hannah Khatri, her contact email, support email and exact “24/7 Email Support” wording remain unchanged. This change does not review or endorse unrelated existing marketing, rating or review claims.

## Coverage and maintenance

`scripts/lib/business-identity.cjs` holds the canonical identity used by the product generator and normalization/audit scripts. Authored shared-shell HTML, category pages, Spanish translation input/dictionary and retained SEO renderer Organization/Store declarations were cleaned. Generated Spanish/staging renderers were refreshed from their source.

The build regenerates current product pages into `public/products`; it does **not** copy the repository's historical `products/` directory. After all HTML generation, `normalize-business-identity.cjs public` repairs legacy footer microdata, phone links and recursive retailer JSON-LD. It deliberately does not globally replace city names such as New York, which can be real fragrance names or manufacturer locations.

Then `audit-business-identity.cjs public` independently scans all publishable HTML, JS, MJS, JSON, XML, text and CSS for placeholder street/company/phone identity. It also rejects malformed JSON-LD and inconsistent retailer name/address/phone/email in HTML. Both `build.sh` and regression CI run this output audit. The check is not a general SEO/schema validator or a live translation/browser audit.

### Historical product snapshots — explicitly deferred

The tracked root `products/` directory contains more than 24,000 generated snapshots (approximately 393 MB), including over 12,000 retired files with placeholder identities. Those archived files were **not** mass-rewritten in this PR and must not be deployed directly. They are excluded from the production product build. The existing catalog-update workflow now normalizes **all** root product HTML, including retired snapshots, after its product generator runs; that subsequent maintenance run will commit their repairs. To repair a separate archive/export manually, run:

```sh
node scripts/normalize-business-identity.cjs products
node scripts/audit-business-identity.cjs products
```

Do not substitute an archive export for the guarded `public/` build. New identity sources must be updated alongside the canonical helper; the final output audit prevents known placeholders returning through translations or copied assets.

## Validation

Latest-main foundation: catalog update `08299cd7870b58e45414e9920ef204356fdc0e28`, fast-forwarded on the fixed Arena branch before final validation.

- `npm test --prefix scripts`: **163/163 passed**.
- `bash build.sh`: passed; **11,338** active product pages, zero skipped; **221** guides per language.
- Final HTML normalization: **11,796** HTML files inspected.
- Independent identity audit: **12,083** publishable text files, **zero errors**.
- Regression tests cover a real legacy product snapshot, authored categories, unchanged fragrance data/manufacturer identity, recursive Organization/contact-point repair, phone hrefs, scoped microdata, idempotence, nested translation/JS placeholders, malformed JSON-LD and wrong ZIP, plus support-contact preservation.
- Updated isolated generator/build tests to include the new runtime dependency and packaging steps.
- `git diff --check`: passed. Build deployment marker restored; unrelated sitemap ordering not committed.

These are local build/test results. No merge, deployment, live rendered footer check, legal-identity verification or Google/Search Console validation is established here. After deployment, inspect English and Spanish contact/footer views, legacy category URLs and current product pages, verify telephone links and JSON-LD against the identity above, and confirm archived snapshots are not served by any alternate hosting path.
