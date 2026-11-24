# Cycle41 — catalog-grounded PDP unit-value density (EN + ES)

## Opportunity selection and scope

Read `SEO_AUTOPILOT_LEDGER.md` and `docs/seo-cycle40-handover.md` first. Prior bilingual chrome, feed/schema/crawler, routing, telemetry and cart work was retained, not reimplemented.

Selected **Track C: PDP value density**, with a narrow factual metric. No normalized unit-value display existed. Catalog audit: all 11,448 sizes use supplied labels; none explicitly specify mL or fluid ounces. Therefore calculating exact $/mL would require an unsupported assumption about volume or nominal manufacturer capacity. Implemented **USD per listed catalog ounce**, explicitly not mL and not a weight/volume assertion.

The comparison-table/value pattern follows the competitor patterns supplied in the brief. **No current Fragrantica/Parfumo/Jomashop/FragranceNet page was retrieved or analyzed in this cycle**; no new competitor measurements or claims are attributed to them. Standing network restrictions were respected. The opportunity is supported by local code/catalog absence, not invented rank or competitor traffic data.

No new note/accord/alternative hubs: catalog copy is not a verified normalized note pyramid or a comparative wear test. No longevity/sillage, similarity, original sealed-box condition, competitor discount, review or identifier claims added. No year/slugs changed simply to appear fresh.

## Implemented behavior

- Eligible exact single-fragrance PDP: compact bilingual semantic `<aside><dl>` showing the unit rate, original item-price/size equation, exclusion of shipping/tax, comparison scope (same fragrance/concentration/condition), and explicit uncertainty about oz versus mL/volume/weight.
- Shared pure helper takes the **already displayed retail price**; it does not own/reapply the price formula. EN/static/ES build callers use the unchanged retail-price authority once; client uses its existing displayed catalog price once.
- Eligibility: decimal positive `size` ending in oz, exactly one matching size in supplied fragrance type, recognized fragrance concentration/format. Reject sets/gifts/multipacks/named multiple containers, refills, compound/fractional/mismatched sizes, non-fragrance formats, invalid prices and implausible sizes. Exclusion is conservative; it does not hide products or alter inventory/orderability.
- Current coverage: **9,910 eligible / 1,538 withheld / 11,448 total**. No fallback guesses or product substitution. An excluded listing retains all prior PDP behavior.
- Product `additionalProperty` adds a visible-copy-aligned `PropertyValue` with a numeric rate and `unitText: USD/catalog oz`; not an Offer price, UnitPriceSpecification, MSRP or schema.org volume claim. Existing Product/Offer/shipping/returns/Breadcrumb owners retained. Missing-photo products remain subject to existing merchant withholding.
- Same helper reused in static EN generation, EN Worker, ES record/schema generation, ES Worker rendering and client render/schema update. Source is embedded by the **existing** presentation generator into Worker/client; **no additional browser JS/CSS request, head script, dependency or workflow**. Pure helper remains separately unit-testable.
- SPA owned-node guard restores removed value blocks and avoids duplicates. Locale/route changes regenerate EN/ES text without replacing purchase buttons or mutating product data.
- Existing bilingual price-index methodology endpoint linked from the block (new links have existing local destinations). Summary/full LLM resources now explain this metric and limits through their existing shared discovery generator.

## URLs and schemas

**New public URLs: none.** Existing EN `/products/{exact-slug}` and ES `/es/productos/{exact-slug}` enriched in place. Existing titles/descriptions, clean canonicals, `en`/`es`/`x-default` alternates, sitemaps, lastmod and indexability rules unchanged. No fabricated freshness timestamp. New PropertyValue is the only schema addition; shipping/return terms and offers are not rewritten by this feature.

## Exact changed source files

| File | Change |
| --- | --- |
| `assets/product-unit-value.js` | Pure conservative parser, value math, bilingual markup and PropertyValue |
| `assets/view.js` | Generated helper bundle, one owned block on client render, client schema addition |
| `_worker.js` | Generated helper, EN SSR value display and schema addition |
| `scripts/generate-product-pages.js` | Static EN display/schema using existing numeric retail price |
| `scripts/generate-spanish-seo.js` | ES generated display/schema record fields |
| `scripts/seo-ssr/spanish-seo-adapter.js` | ES SSR block insertion/removal |
| `scripts/generate-seo-presentation.cjs` | Embed authoritative helper in existing Worker/client assets |
| `scripts/lib/llms-discovery.cjs` | Factual unit-metric explanation |
| `llms.txt`, `llms-full.txt` | Regenerated explanation only |
| `scripts/test/cycle41.test.js` | Six local regression tests described below |
| `scripts/test/product-title.test.js` | Copy helper into existing isolated generator fixture |
| `scripts/run-tests.cjs` | Include Cycle41 tests in existing lean job, not a new CI job |
| `SEO_AUTOPILOT_LEDGER.md`, this handover, `docs/seo-cycle-41-local-evidence.json` | Audit, coverage, result and next-step evidence |

Unrelated build churn in committed Spanish shards and deployment marker restored. `bash build.sh` regenerates all ES records with the new fields before deployment; never deploy source shards alone or bypass the build. No large generated dataset checked in.

## Verification

- Final `bash build.sh` **PASS**, `/tmp/c41-build-final-pass.log`.
- Lean `node scripts/run-tests.cjs ci`: **171/171 PASS**, **37 files**, **90,849 ms**, zero failed/skipped, `/tmp/c41-lean-final-pass.log`. Existing payment-hash, cart, availability, pricing and auth regressions passed in that tier.
- Six added regressions cover strict parser exclusions/exact math/no mutation; all 11,448 static PDPs and visible/schema parity; all 11,448 Spanish product records and unchanged offer price; EN/ES metadata uniqueness; eight representative Worker PDP responses incl excluded products; clean canonical/three hreflang tags/no new noindex; existing policy schema; exact new link destinations; source embedding parity; SPA hydration/rerender/language switching/control identity.
- Initial complete run caught an isolated product-title generator fixture missing the new pure dependency; fixed fixture rather than adding a production fallback. A legacy prefix assertion also caught generated-helper placement; helper moved after existing title fallback inside its owner so fallback and prefix contract remain intact. Final tier passes.
- Largest generated Spanish shard **889,516 bytes**; full LLM size recorded in compact evidence JSON. No new 25MB-class asset; no new runtime catalog fetch. These are local bytes, not hosted quota/deployment evidence.
- No production HTTP, payment API, telemetry submission, live browser/CWV/real-device measurement, crawler/rank/citation or Merchant acceptance test was run. The link/response assertions cover this feature's new links/representative responses, not an exhaustive HTTP sweep of every existing site link. Do not equate static checks with a measured zero-CLS score.

## Safety / delivery boundary

Checkout, Stripe intent/confirm/capture, cart calculation, discount/retail-price functions, supplier stock/availability, auth, and store shipping/return policies are untouched. No paid API/service, dependency, workflow, job or runner added. Account paid Actions cap must remain $0; repository code cannot enforce billing settings. No hosted rerun/paid workaround requested. Changes are local to the active Arena branch; this cycle's instruction did not explicitly request a new push/PR/merge, so none was performed. No deployment claim.

## Highest-priority next step for Cycle42

Create a **reviewed source-provenance model** for note pyramids/accords on a small set of exact manufacturer editions/SKUs (source URL, retrieval/review date, top/heart/base claims, locale and uncertainty), before publishing any note hubs or “similar scent”/alternative claims. Distinguish manufacturer claims from independent tests; absence of evidence must remain unknown. Only then assess whether enough verified catalog matches support substantive bilingual hubs. Do not infer notes from fragrance names, concentration, scraped reviews or brand identity. Retain the present conservative unit-size policy until manufacturer nominal mL capacities are verified; don't convert oz to exact mL by default.
