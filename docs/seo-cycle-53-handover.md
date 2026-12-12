# Cycle 53 — verified brand decisions and prebuilt entity graphs

## Release state

Work on `arena/d0da5aa2-perfume-registry`, following Cycle52 PR171 (merge `7943ebae691db50cb1521d78b1cb13646811d9e8`, source `ee72d36a`). The production indexing-deployment marker returned that exact Cycle52 merge SHA during this cycle. Cycle53 remains local source: **not merged or deployed; no merge/deploy authorization used**. The recovery stash is untouched.

## Scope and evidence

All 141 brand identities / 282 EN+ES canonical pages retain their routes, aliases, ten-question FAQs and catalog links. Spanish canonical paths use the existing bilingual route map (including `/es/marca/`); `/es/brand/` aliases are preserved rather than migrated. Seven previously deferred empty brands remain deferred.

The current catalog has 11,448 records and 8,380 hub memberships, but no explicit supplier stock fields qualifying any hub record for the new verified picks. Consequently `bestUnitValueSku`, `lowestInStockSku` and `freeShippingEligibleSku` are **null**, the verified main ItemLists are empty, and visible decision blocks explicitly say they are not verifiable. Catalog listings, comparison paths and packaging examples remain available, clearly not verified-stock recommendations. Do not populate picks from inferred feed activity.

The pre-existing owner-authorized PDP/card listing-availability policy is unchanged. It may label active-feed listings in stock; that is not new supplier evidence and is deliberately not reused for the verified brand picks. No warehouse stock, universal availability, US sourcing, expiry, batch, performance, scent, similarity or historical claims were added.

## Implementation

- Build-time catalog indexing computes prices using the unchanged retail policy, explicit stock, unit-value eligibility, exact formats/packaging, travel labels or sizes at most 1 oz / 30 ml, and three named decision SKU fields. Full-scan reference tests cover all hubs; synthetic fixtures exercise positive and excluded cases.
- Snapshot quick-shop blocks show exact supported formats and packaging counts with representative catalog links. Unverified format links are labeled as such. Existing preserved questions/answers and preservation audit remain intact.
- Localized entity graphs contain CollectionPage, BreadcrumbList, verified ItemList, separately labeled catalog-links ItemList and one FAQPage matching ten visible FAQs. No hub Product/Offer markup. The main collection points only to verified in-stock picks, not the unverified catalog list.
- SPA hydration uses build-prepared localized route graphs, pruning obsolete route schemas without replacing verified stock with all supplied catalog records. The Spanish async SEO path avoids reintroducing duplicate route schemas. Language switching retains en/es/x-default.
- Build emits per-brand `public/assets/brand-pages/<slug>.json` artifacts containing initial hero/schema and pre-rendered localized storefront views. These are build output, not committed datasets. The Worker uses asset-backed bounded caching; brand requests no longer fetch/filter the product catalog. Missing, malformed or incompatible artifacts fail closed with 503, not generic indexable SPA content.
- Warm lookup is O(1) in catalog size. Cold parsing, HTML rewriting and output transfer still cost CPU proportional to artifact/response size. No literal zero-CPU, production heap or p95 certification is claimed. Cache limits: four entries / four million retained serialized characters; each artifact limited to two million characters at runtime and two million bytes at build. Parsed object overhead and concurrent cold requests are additional memory, not measured heap.
- Schema is serialized at build time for initial EN brand responses. The edge FAQ module no longer retains snapshot HTML. The lean PDP module remains unchanged below its 220,000-byte ceiling.
- Sitewide Organization/OnlineStore metadata receives ShippingService tiers (US $7.95 below $50 / free $50+) and finite 30-day US returns by mail, unopened/original condition, customer postage. Uses the valid documented `ReturnFeesCustomerResponsibility` enum, not invalid `ReturnCustomerResponsibility`. Actual published policies and checkout rules are unchanged. PDP initial EN/ES category metadata is supplied from the catalog; existing SKU/price/currency/condition/availability remain governed by existing policy.
- Explicit Claude-SearchBot robots group joins existing permissive search/retrieval agents. Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot and PerplexityBot are tested against all brand paths plus representative PDP/sitemap paths. No llms.txt feature or content work was undertaken; normal build generators remain unchanged.

## Verification

Fresh build passed. The first lean run passed 331/332; the remaining historical verified-note fixture injected only request-time catalog data, which no longer feeds prebuilt brand SSR. The fixture now also supplies the equivalent synthetic brand artifact, preserving note-count and grid assertions; targeted verified-note tests pass 4/4. Final full lean rerun: **332/332 PASS across 71 files**, zero failures, skips or cancellations, 451325.305178 ms (`/tmp/cycle53-full-lean-final.log`). All prior 324 cases retained, plus eight Cycle53 tests. All 282 canonical initial renders passed their extended checks. Earlier exhaustive initial-render checks passed all 282 localized canonical pages. Regression coverage was preserved: the Cycle52 source-string assertion now checks artifact-backed snapshots instead of insisting on the superseded runtime architecture.

Pinned FAQ hashes remain unchanged:

- EN `e4af9389696ed9af0d7212f87600753922952e0ec868e69041324bf1cf98c72c`
- ES `d1edbaa39bdf7149143566330df5bc16f216f71466f176260ca7e467023d1933`

## Production limitations and post-release checklist

The production Cycle52 deployment marker and permissive robots text were fetched. This is **not** an all-hub raw production HTML/header audit. Source/local Worker emulation cannot establish CDN/WAF behavior for named real-world crawlers, indexing, Google rich-result certification, or production CPU/heap limits. After authorized deployment: confirm the new marker, fetch raw EN/ES hub/PDP/sitemap responses with each named crawler UA, inspect status/redirects/X-Robots-Tag/meta/canonicals/alternates/initial graph/FAQ parity, and run the existing live audit tooling. Do not infer availability or successful indexing from a fetch extractor.

Protected checkout/Stripe creation and confirmation, pricing formulas, stock policy, authentication, admin, actual store policies, Worker/KV/order/voucher/email/webhook/scheduled integrations and separate RangOutlet order service remain unchanged. No dependencies, paid services, workflows, credentials or billing changes.

## Build and repeatability measurements

Fresh build PASS. Build emitted 141 route artifacts, largest **344,244 bytes**, total **17,191,356 bytes**, kept in ignored public build output. Edge FAQ module **694,268 bytes**; lean PDP module **88,893 bytes** unchanged. Repeating FAQ/snapshot/route-graph, edge module and brand artifact generators preserved SHA256 hashes across **146 files**. `generate-brand-faq-worker.cjs --check` and `git diff --check` passed.

Policy references reviewed: [Google shipping policy](https://developers.google.com/search/docs/appearance/structured-data/shipping-policy) and [Google return policy](https://developers.google.com/search/docs/appearance/structured-data/return-policy). Shipping ranges are USD cent-denominated; do not change operational policy to match schema.

Final protected-path comparison confirmed catalog, admin, pricing/stock policy and dependency files byte-identical to HEAD. Final edge freshness and diff checks passed; no sitemap or llms source changes remain. No external deployment or indexing mutation was performed.
