# Cycle54 — bounded PDP presentation rebuild

## Status

Implemented on `arena/d0da5aa2-perfume-registry`, based on the verified Cycle53 merge `f9181967`. Fresh build and full lean checkpoint verification passed (337/337). This certifies only the local Cycle54 checkpoint, not completion of Cycles55–57 or production release. No merge or deploy performed.

## Architecture

- `scripts/generate-pdp-depth.cjs` performs catalog-wide selection only at build time. It preserves the existing `PdpComparison` family and eligibility rules, existing retail pricing and existing ounce-value eligibility helper.
- 11,448 records are distributed deterministically across 256 JSON shards in ignored build output `public/assets/pdp-depth`. Each includes the source product, prepared EN/ES factual cues and sibling links, and at most four related products.
- Canonical EN/ES GET/HEAD requests read a bounded shard and return a one-product presentation snapshot through the existing SSR pipeline. A two-entry isolate cache bounds retained shard data. The parser rejects assets over 1,500,000 serialized characters and shards over 256 records. Actual maximum shard size is 590,340 bytes; total build output is 104,081,330 bytes. Generated output is not committed.
- Numeric, retired and unknown product URLs retain the existing historical resolution path, which can still load the catalog. The O(1) claim applies to existing canonical PDP presentation, not the entire Worker or historical aliases.
- Asset failures fail closed rather than silently reverting canonical pages to a full-catalog scan. Internal shard URLs return 404 externally; ASSETS binding access remains available to the Worker.
- Product JSON-LD enrichment preserves the current schema/Offer fields and adds `inLanguage` and eligible `UnitPriceSpecification` values. `catalog oz` is deliberately not a standardized volume/weight code: there is no mL conversion or inference of fluid versus weight ounces.

## Factual cues and protected boundaries

- Packaging is Tester, Unboxed or Retail Box only when explicitly supplied in catalog condition/name/type. Otherwise it is explicitly Unspecified / No especificado. Gift-set membership is not evidence of a retail box.
- Exact supplied concentration/format and size are displayed without conversion. Existing unit eligibility excludes ambiguous quantities and non-fragrance formats.
- Existing active-feed availability is retained in Offers, not represented as a warehouse count or warehouse verification.
- Shipping language reflects the unchanged US policy: free at $50+, $7.95 below. Returns remain unopened, 30 days from delivery, customer-paid return postage. The per-item threshold cue is not represented as the current cart total.
- Brand links use configured matcher membership and existing EN/ES hub route aliases. Sibling links use the existing exact supplied-type-suffix family heuristic; they are not a manufacturer-authoritative ProductGroup or scent-similarity claim.
- Checkout, Stripe creation/confirmation, auth, admin, stock policy, pricing helpers and store policies are untouched. Existing schemas, canonical and bilingual route generation remain in place.

## Initial evidence

- New targeted Cycle54 tests: **4/4 PASS**, including all-record source equality, packaging evidence, actual EN/ES Worker SSR with `/products.json` forbidden, and bounded cache/invalid-asset behavior.
- Initial PDP startup config remains **88,893 bytes**, under **220,000**. Build-generated config must be rechecked at final acceptance.
- Full baseline before this change was **332/332 PASS**. Final Cycle54 build/full lean results will be recorded after completion.

## Release limits

Serialized payload bounds are not a measured 128MB isolate heap certification. No live Core Web Vitals, crawl/indexing, production HTTP or deployment claim is made. Cycles55–57 have not yet been implemented in this rebuilt release.

## Hydration and compatibility fixes

`assets/pdp-depth.js` provides shared evidence-only packaging, shipping-threshold and unit-specification rendering. The presentation generator embeds it in the existing view script, with no new startup request or config growth. Browser product navigation refreshes the factual cues and unit schema, includes the cue node in render-cache ownership, and clears it on product cleanup. A dedicated regression test covers navigation from unspecified packaging to a tester and preserves current cart button behavior through the original render-work tests.

Synthetic asset bindings in catalog-consistency, product-title and retired-product tests now supply the corresponding prepared shard (or an explicitly empty shard for alias fallback). All original assertions remain. The packaging-only build test now stubs the added generator like the other generators. The first complete updated run reached **336/337**, with the sole remaining failure being that missing generator stub; its targeted test now passes. A new fresh build/full lean acceptance run is in progress. Earlier timeouts/intermediate failures are not release acceptance.

Source products without verified photos retain the established no-photo behavior; no image, packaging status or manufacturer facts are invented to fill missing feed evidence. Prepared related choices are bounded existing-catalog alternatives, not scent recommendations.

## Final Cycle54 checkpoint acceptance

- Fresh build **PASS**: `/tmp/cycle54-accepted-build.log`.
- Complete lean suite **337/337 PASS**, zero failures/skips/cancellations, **498,121.93178 ms**: `/tmp/cycle54-accepted-lean.log`.
- The 256 fresh-built shard hashes match the earlier repeated-generation hashes exactly. Shared-helper refactoring did not change generated cue content.
- Startup config **88,893 bytes**, strictly below 220,000. No new browser startup asset request.
- Protected-path byte equality **25 tracked files PASS**. Existing FAQ fact/snapshot/Worker data, robots, headers, redirects and full config preserve baseline bytes. Worker changes are restricted to the prepared presentation lookup, schema enrichment and private-asset guard.
- `git diff --check` **PASS**. Intermediate failed/aborted runs above are superseded by this complete acceptance run. No tests were skipped or assertions removed.
- Cycle54 is ready for its local checkpoint commit. Cycles55,56,57 and the final unified release merge remain unfinished; do not deploy this checkpoint as the completed unified release.
