# Wave 7: Pairs 51–55

## Scope

Ten new bilingual high intent guides follow the user supplied Semrush gap topic brief: Dior concentration and line identity, Giorgio Armani bottle sizing, Burberry women’s line and format, Coach versus Jimmy Choo delivered budget checks, and tester versus sealed retail packaging. No paid acquisition, new keyword volume measurement, competitor price advantage or ranking outcome is claimed. Exact URLs, SKU identities, brand destinations, collections and policies are in `LINKS.md` and `pairs.json`.

This release does not refactor cold builds. The previously accepted cold architecture gap remains outside scope. Both production invocations used the unchanged `npm run build` engine with no test suites. New inputs required a complete build; the subsequent matching invocation verified warm cache reuse. The current machine recorded 541.72 seconds for the new input population and 27.14 seconds for the verified warm invocation. These are local engine measurements, not hosted timings or a claim of an invariant 18.33 second runtime. `warm-build-parity.json` records identities and full output comparison. Only `feed-status.json` and `feed-es-status.json` changed their operational timestamps; zero files were added or removed between cold and warm output. Cache code, cache configuration and Cloudflare bindings are unchanged.

## Editorial and catalog decisions

* Eau Sauvage EDT and EDP are distinct offers; Eau Sauvage is not silently shortened to Sauvage. Fahrenheit is a separate line, not a quality tier.
* Acqua Di Gio and Emporio Armani size comparisons stay within each line and concentration. No ounce to milliliter conversion is inferred.
* Weekend, Brit and Brit Sheer are separate Burberry listing identities. Merchant notes are explicitly attributed; absent notes are not manufactured or borrowed across editions.
* The value guide shows item plus US shipping arithmetic and explicitly reserves tax. Coach EDP 1 oz $39.99 plus $7.95 = $47.94 before tax; Coach Floral 1 oz $35.99 plus shipping = $43.94; Illicit 1.3 oz $34.99 plus shipping = $42.94. Jimmy Choo EDP 2 oz $46.99 plus shipping = $54.94 and is an explicit budget counterexample. Current checkout totals, tax and availability must be rechecked. No every bottle under $50 promise is made.
* Tester is a catalog packaging label. A non tester title does not establish a factory seal, cap or box. The guide makes no authenticity, formula equivalence, strength or prior use inference. Confirm packaging before purchase; scent testing is not an eligible unopened return.
* Catalog names, SKU and labeled quantities are distinguished from advice. Every new manuscript carries one `data-guide-slug`, reciprocal `en`, `es`, `x-default`, self canonical and Article schema. Visible copy, titles, descriptions and accessibility labels have zero ASCII hyphens. Merchant wording is not independent wear testing, ingredient certification, or approval for a setting or season.
* US shipping remains $7.95 below $50 and free at eligible $50 orders; eligible unopened returns remain 30 days. The guide does not extend returns to opened scent testing.

## Additive routing and hub links

A new `integrate-roadmap-fiftyfive.cjs` overlay writes only the ten independent article assets, one new route manifest, additional guide hub cards and new sitemap entries. Its collision checks run before writes. Spanish routes use a separate allowlisted adapter block; missing or mismatched new assets return temporary 503/noindex without fetching legacy buckets. The former adapter is reconstructed byte exactly by a pinned reversible addition, with no repin. Prior overlay sitemap byte assertions remove only the exact five new entries per locale. Inventory assertion changes are exactly five new canonical pairs, not weaker tolerances.

Six eligible hubs receive eight new contextual links:

| Locale hub | Linked pair |
| --- | --- |
| `/brand/burberry` | 53 |
| `/es/marca/burberry` | 53 |
| `/brand/coach` | 54 |
| `/es/brand/coach` | 54 |
| `/brand/jimmy-choo` | 54, 55 |
| `/es/brand/jimmy-choo` | 54, 55 |

Dior and Giorgio Armani already have sections in both locales from Wave 6; their whole responses are retained unchanged, not duplicated. The Worker addition is limited to the exact six route keys and GET HTML 200 responses without query parameters. All 218 protected chain paths are excluded. Spanish Valentino and Spanish Jean Paul Gaultier remain protected. `hub-plan.json` enumerates exclusions; `hub-response-parity.json` compares complete responses outside each exact new marked block, plus the four wholly unchanged Dior and Armani responses. The former Worker is reconstructed byte exactly, preserving historical pins.

The prior 131 contextual hub links and 9,149 PDP guide links across 4,416 nonprotected PDPs are retained; Wave 7 adds eight contextual links for a total of 139 across 53 hubs. No new PDP guide selection or PDP injection changes are made.

## Inventory and evidence

Expected combined inventory is 27,720 canonicals and 964 guides, split into 13,860 canonicals and 482 guides per locale. The exact before and after production comparison is in `build-byte-parity.json`. It checks all 954 prior article assets, 12,209 product HTML assets, 256 built and 256 source Spanish lookup shards, 27,710 prior serialized sitemap entries, exact source sitemap reconstruction, and 205 complete protected response chains including bodies, statuses and redirect destinations.

`main-source-pins.json` additionally verifies the 256 committed source Spanish shards, protected CSV and both prohibited workflow files against main. Neither `.github/workflows/update-catalog.yml` nor `.github/workflows/auto-index.yml` is modified or dispatched. No catalog updater, feed replay, indexing submission, robots change, unrelated config change, baseline weakening, legacy FAQ repair or cold refactoring is included. Production build still contains zero test suites; validation is explicit.

Focused catalog, indexing, new route/link/copy/schema/retention and local GET/HEAD checks are recorded in `validation.json`, `ranking-protection.json` and the parity files. The unrelated historical legacy drift tier is intentionally not run locally or repaired. Automatic PR CI is not suppressed; its outcome must be distinguished from focused validation.

## Network and deployment limits

All ten external HTTPS attempts ended before an origin HTTP status was observed, with TLS/SSL EOF errors. This is documented in `external-network-status.json` and is neither a 404 failure nor a live pass. Local Worker GET/HEAD and redirect checks cover exact links without implying hosted deployment, search indexing or ranking. No live deployment assertion is made.

## Publication

Work was prepared in isolated main archives using an alternate Git index. Owner worktree files and the raw index are preserved. Only the current Arena branch may be published; no force push, admin merge, auto merge or skip CI is authorized. PR and merge details will be reported after standard merge.

## Final focused results

Catalog: **234/234**. Indexing: **21/21**. Explicit route, copy, schema, retention, hub and policy checks: **22/22** (overlap with catalog, not summed). Ranking guards: **205/205** with zero modified protected pages. Sixty exact destinations pass direct local GET and HEAD 200 checks. All six hub responses are identical outside their exact marked additions; both locales for Dior and Giorgio Armani retain wholly identical responses. The byte parity report passes all 954 prior articles, 12,209 product HTML files, 256 built plus 256 source shards, 27,710 prior sitemap entries, both source sitemap reconstructions and all 205 full protected response chains. Final inventory is 27,720 canonicals and 964 guides.

One first focused catalog run identified the Spanish sitemap test’s missing enumeration of the new overlay; its exact new five pairs were added to the existing enumeration, with no baseline or tolerance change. The entire catalog tier was then rerun and passed 234/234. No unrelated historical suite was run locally.
