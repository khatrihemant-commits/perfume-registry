# Price, product-content and validation improvements

## Scope
Addresses review priorities 1, 2, 4 and 5. Ratings provenance (priority 3) is not changed or certified.

### Pricing
The browser previously applied the established retail rule (supplier USD price ×1.50 below $30; ×1.35 otherwise), while directory pages, origin Product offers, Spanish SEO records, llms-full and Merchant feed used supplier prices. This change preserves that storefront rule, not a new price increase. Examples: $33.99 → $45.89; $11.99 → $17.98. Raw products.json remains supplier input; consumers must not apply the rule twice. The browser helper mutates only its loaded catalog, as before; cart/checkout retain the resulting retail prices. Existing promotions remain separate.

assets/catalog-policy.js is shared by browser/build generators. The edge Worker has the same small pure functions inline to preserve the existing isolated-worker harness; cross-context fixture tests check the pricing result. Python feed generation uses the same rule and the build synchronizer derives feed prices from source product IDs rather than already-marked-up feed prices. Missing feed/catalog IDs fail the build. Removed the old static-generator assumption that integer USD prices above $1,000 were cents.

Builds and npm test regenerate Spanish SEO records from validated translations and current pricing. Large historical committed shards are not rewritten in this patch; deployment builds refresh all public shards. Run npm test (not isolated tests against stale committed shards) for the source-generation contract. The catalog maintenance workflow still refreshes and persists these snapshots normally.

### Claims and content
Removed product rendering's guessed scent pyramid and fixed longevity/projection hours. Its old notes helper now returns unknown/variable rather than brand/category-inferred claims. Removed blanket factory-sealed, authorized-distributor and batch-verification assertions from product FAQs, schema and relevant shell copy. Actual tester/unboxed disclosure and shipping/unopened-return terms retained. Descriptions ending in an ellipsis receive factual name/size/condition guidance rather than invented completion. Complete supplier text is retained, not claimed to be independently verified.

Client product titles are no longer cut mid-word at 60 characters. Several high-visibility Spanish guide gift/tester titles now have explicit translation overrides. This is not a human editorial review of every Spanish article or a wholesale rewrite of all product content.

### Verification
192/192 tests passed on regenerated records; full production build passed with zero identity/AI-policy audit errors. Additional tests compare retail calculations across browser and edge, raw price/Offer parity, sampled Spanish schemas, feed and bilingual catalogs, and invalid/truncated input handling. Existing browser/CLS CI continues to run; no new live Core Web Vitals or INP numbers claimed.

scripts/audit-catalog-consistency.cjs is read-only. It compares three directory products with English/Spanish initial prices, Product JSON-LD, canonical/hreflang links, llms-full, feed and parsed sitemap XML. Integrated into public HTTP CI with retained JSON evidence. It may correctly fail against pre-deployment production; UA strings are not verified Googlebot identities. The parsed-schema checks are not Google's Rich Results Test.

## Release and external checks
Origin deploy required; no new standalone SEO-wrapper code. Confirm current SEO service still delegates managed public routes to origin. Re-run public HTTP checks after deploy. Use Google Rich Results Test on representative retail/tester/unboxed products, Search Console URL Inspection for canonical/hreflang/indexability evidence, and PageSpeed Insights/CrUX for real performance. Search Console/Google account tools and field metrics were not available to validate here. No score/ranking/citation gain or live repair is asserted before deployment.
