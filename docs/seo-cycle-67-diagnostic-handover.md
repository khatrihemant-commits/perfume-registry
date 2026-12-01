# Cycle 67 — Search Console bucket diagnostic and safe cleanup

## Scope and evidentiary limit

Base: `776666310a06fd4049af331e68a1105ab4066f61` (PR179), on the fixed session branch. Preserves the previously uncommitted Cycle66 follow-up tooling/evidence and locked recovery stash. No checkout of another branch, protected baseline rewrite, catalog expansion, deployment or Search Console mutation.

User-reported 11/26/26 snapshot: **101 Server error (5xx), 172 Not found (404), 1,476 Page with redirect**. URL exports and last-crawled dates were not provided. These are historical Search Console classifications, not evidence that the same counts currently fail, and not counts this repository audit can reconcile by guessing URLs. Direct live HTTPS remains unavailable from this workspace (Cycle66 explicit live attempt failed before HTTP); page-fetch text cannot certify status/headers. No claim is made that these buckets are cleared, that any specific item caused the snapshot counts, or that Google has recrawled a fix.

## Reproduced findings and safe fixes

### Internal redirect links

A bounded initial-HTML scan of home/shop/brand/guide and representative discovery pages found 5,493 anchor occurrences, 1,417 unique internal targets. Two unique noncanonical targets returned local301 then direct200:

- `/brand/dolce-gabbana` → `/brand/dolce-and-gabbana` (27 references in the prescan).
- `/brand/montblanc` → `/brand/mont-blanc` (16 references in the prescan).

`lib/brand-directory.cjs` derived legacy configuration keys from the canonical sitemap, then incorrectly reused those configuration keys as English tile hrefs. It now retains `slug` for immutable configuration access and exposes `canonicalSlug` solely for final English hrefs. Spanish hrefs, labels, hub membership, canonicals, historical redirects and product data remain unchanged. The build injects this corrected directory into public authored pages. Regression checks require the two final hrefs and unchanged Spanish routes.

**Residual, not concealed:** the full sweep found104 unique remaining redirect targets (not just the two sampled above). Runtime brand pills come from `assets/storefront-ui.js`, whose source is mirrored into the Worker. Their alias hrefs are a separate remaining source. This patch deliberately leaves that module and Worker byte-identical rather than silently changing an unrelated Worker boundary/fingerprint. Full post-build link diagnostics below quantify remaining aliases; removing those runtime references needs a separately approved presentation/Worker-mirror change. The exhaustive sweep also identified100 Spanish brand aliases from prepared PDP brand cues (`scripts/generate-pdp-depth.cjs` constructs `/es/marca/` rather than consulting the canonical route map), plus `/es/` in PDP presentation. These generator/presentation references were discovered during the exhaustive post-build audit and are **not fixed in this one-build patch**. A follow-up should resolve canonical paths in the generator and audit affected PDP markup without changing slugs. Existing aliases remain functional single-hop redirects, not broken URLs. This is a partial safe cleanup, not completion of all internal redirect removal.

### False monitoring404 expectations

`audit-crawl-availability.cjs` still expected404 for two historical identities restored in Cycle65. Corrected the monitoring contract to expect:

- Calvin Klein Obsession historical gift-set slug → `/products/archived-sku-446330`.
- Hermès Caleche historical unboxed slug → `/products/archived-sku-501787`.

The monitor requires exact301 Location, follows only that exact expected target with manual redirect handling, and requires direct200, noindex, canonical identity and archive marker, no Product/Offer or add-to-cart control, and an empty HEAD body. Transient failures remain recorded, not retried away. This is a **monitoring bug**, not proof of a live site404 root cause.

The unverified `/products/boucheron-miss-boucheron-eau-de-parfum-spray-unboxed-3-4-oz` remains404; no fabricated archive or replacement identity was created. This is one intentional404 in the existing reported-destination fixture, **not** an explanation of all172 Search Console URLs.

## 5xx source review and failure taxonomy

No commerce/admin/order/scheduled-YouTube handler was changed or actively exercised by this public-route diagnostic. Those private/integration 5xx statuses must not be equated with Google-indexable page failures. Worker source review found these public dependencies:

| Public path family / handler | Dependency and intentional failure behavior | Diagnostic meaning |
| --- | --- | --- |
| PDPs / `getPreparedPdp`, `getCachedCatalog`, `handleRetiredProductURL` | Missing/unparseable/oversized/wrong-version PDP shard or unavailable catalog/alias registry fails closed503. `publicPageError` adds no-store, noindex, Retry-After60. | Do not mask a real dependency outage with fake stock/product200. Four injected missing/malformed/transport cases were tested in EN and ES. |
| Brand SSR / `getBrandPageArtifact` | Missing/invalid/oversized artifact/schema or absent catalog yields503. Cache bounds retained. | Existing catalog-failure tests require uncached503 and recovery after valid data returns. |
| EN guides / guide manifest + guide-content HTML | Invalid/missing manifest or content/identity marker yields no-store503/noindex; unknown registered-shape slug404. | Requires deployed asset response and Worker request logs to tie a historical5xx to a cause. |
| ES SSR / `handleSpanishSEO` and generated locale assets | Bounded generated locale/shard lookup; unavailable dependencies fail closed, known routes verified with production Worker. | No Unicode/slug rewriting or language-pair changes. |
| Attribute hubs / `handleCatalogAttributeHub` | Manifest, min-SKU gate, key/count and HTML marker checked; missing/invalid artifacts or caught exceptions503, unknown path404. | No relaxing minimumSKU or including thin/ambiguous pages. |
| Curated hubs / `handleCuratedCollection` | Manifest/HTML/marker/size checks; caught dependency exceptions503/no-store/noindex. | Presentation bridge failures can return the original response rather than inventing content. |
| Feeds/robots/link assets/AI directory | Missing or wrong-MIME build assets produce503; normal valid responses must not be SPA fallback HTML. | Sitemap XML/loc inventory is strictly checked by the Cycle66 parser and HTTP audit. |
| Missing `env.ASSETS` | Explicit503. Some raw asset fetches outside guarded helpers can throw on infrastructure failure. | A possible infrastructure failure surface, **not a reproduced current valid-page bug or attribution of the101**; requires logs. |

`getCachedCatalog` coalesces concurrent loads and catches network/JSON errors; it intentionally rejects nonarrays. Supplier/build guards, rather than runtime fabrication, must prevent malformed records from publishing. Existing tests cover retry recovery, invalid catalog JSON/shape, missing brand data and exact identity. New tests cover malformed percent-encoding/Unicode unknown paths (400/404, not uncaught5xx), canonical alias query preservation, and fail-closed PDP dependencies. No observed valid-route500 bug justified a Worker change.

## Verification

**Invariant gate PASS; redirect cleanup and Search Console reconciliation INCOMPLETE.** Ran12 initial scoped tests and1 directory-injection test, then exactly **one** clean `bash build.sh`,2 built-directory tests, and the sequential sitemap → canonical/internal-link → historical → protected audit. Final selected tests (diagnostic/crawl/sitemap/CI budget): **17pass,0fail**. No full local test suite or competing heavy sweep was run. Build generated the same **88,893-byte** PDP startup config.

- Sitemap phase: both indexes and four shards direct200/application/xml, exact24858 inventory (12429EN/12429ES), no noindex, no mixed index/urlset entries, valid reciprocal language links. No sitemap loc points to a redirect or archive/assist page.
- Canonical phase: **24858 sequential GETs,24858direct200,0errors**, exact self canonical and reciprocal hreflang, no header/meta noindex.
- Navigation phase: **4,716,664 anchor occurrences**, **24,988 unique internal targets**, all24858 canonical targets present; remaining safe targets: **25direct200 utilities**, **104single301→direct200**, **0internal404**, **0internal5xx**. One protected checkout target was intentionally not requested by this extra link diagnostic (23,201 references). No claim of hydrated-DOM coverage or graph-depth certification.
- Remaining redirect groups: **3English brand aliases /23,217references** (Dolce23206, Montblanc6, MFK5), **100Spanish brand aliases /4,165references**, **1Spanish home slash /11,448references**. Total38,830 remaining alias-link occurrences. All104 have same-origin direct200 targets and no second Location. These are **not** the1476 Search Console URLs and do not prove their historical causes.
- Historical phase: **209711patterns**, **1426direct200 +208285single301**, **0errors**, **4106additionaldestinationHEAD200checks**. Query-preserving slash/case/numeric/query-ID regressions also pass.
- Final protection: **23hashes PASS**, full Worker byte-identical to776666310a, both source sitemap files byte-identical, stash `7e00ea338812076e2b404dca6687cfb8f9c3917f` unchanged. Checkout/shipping/payment/order/admin/pricing/stock sources unchanged. Generated deployment-marker source diff restored.

Evidence: `docs/seo-cycle-67-verification.json` (invariantGatePassed=true, cleanupComplete=false), `docs/seo-cycle-67-remaining-redirects.json` (all104 targets with reference counts and up to3 source URLs), and ignored `.cache/cycle67-*` logs. Existing Cycle66 evidence is retained separately. New tests are included in the existing safety-test profile; no workflow/dependency/secrets changes.

A **draft PR** is appropriate for review of the safe generator/monitor corrections and diagnostic tooling; do not merge this as a claim that all Search Console issues or internal redirects are resolved. GSC exports/live logs remain required for bucket attribution, and generator/runtime link cleanup remains an explicit follow-up.

## Reproduction and next evidence needed

```sh
# Scoped; does not invoke npm pretest regeneration or a full local suite.
node --test --test-concurrency=1 scripts/test/cycle67-diagnostics.test.js scripts/test/crawl-availability.test.js
# After the single release build, sequential comprehensive audit:
node scripts/audit-cycle66-followup.cjs --links --out=.cache/cycle67-release
# Live only on a direct-network machine, never concurrent with another sweep:
node scripts/audit-cycle66-followup.cjs --live --links --out=.cache/cycle67-live
```

The initial-HTML link inventory covers canonical response HTML including navigation/parent/sibling links. It excludes scripts/comments, external hosts, fragment-only anchors and mutation/private endpoints; it is not a hydrated-DOM or external-backlink crawl. Known canonical hrefs reuse the complete directGET200 evidence; other safe targets receive sequential HEAD with manual redirects and one same-origin destination check. Remaining aliases are reported, not automatically deleted. Query utilities are distinguished from indexable canonical inventory.

For each Search Console bucket, provide the URL export with last-crawled dates, exact spelling/query/host, and any live URL Inspection results. For5xx, correlate Worker/Cloudflare logs by URL/time, status, CF-Ray and asset/deployment version; keep query secrets, customer/order data and credentials out of exports. A Page with redirect signal is expected for intentional legacy/apex/HTTP/slash redirects and does not itself require removal. Only replace internal references where the final canonical identity is established. Do not submit unverified404s as invented pages or promise Google will remove historical report entries on deployment.
