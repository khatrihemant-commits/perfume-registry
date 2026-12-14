# Wave 9: snippet clarity, hub authority and URL continuity

## Scope and measurement limits

The five tracked terms and the #48 Lancome position, 58.6 GSC average position and zero click 24 hour context were supplied by the user. This release implements snippet and internal authority changes; it does not claim a measured CTR or ranking improvement. A short zero click window does not establish that a snippet change will earn clicks. No fresh Semrush or GSC export, paid acquisition, competitor price scrape or search submission was performed.

Both English cologne queries map to the existing `/shop/mens-cologne` category and Spanish `/es/tienda/colonias-para-hombre`. Creating another competing cologne owner would undermine stability, so no extra category URL is introduced.

## URL continuity contract

All 27,730 previous canonical entries and reciprocal alternates must remain byte exact after removing only the five new entries per locale. All 974 prior article assets, all 12,209 product HTML assets, both 256 Spanish shard sets, current SKU to slug owners and the complete compiled historical alias map are retained. The prior Worker is reconstructable byte exactly outside the eight explicit presentation additions. Existing redirect handlers, historical ownership, ambiguous path handling, removed SKU archives and canonical destinations are not rewritten.

A new production structural audit fails closed on loss or mutation of recorded canonical entries, existing SKU slugs, historical alias ownership, stable Spanish mappings or brand routing identities. It is not a mechanism to repin a changed slug. Brand route keys, matchers and Spanish canonical identities are pinned separately from display headings, titles and descriptions. Display label rename simulations retain the exact SKU owners and compiled historical aliases and preserve brand route identities. A display label edit does not authorize slugification into a new route; an intentional identity change requires separate continuity work before the guard will allow publication.

`url-contract.json` and `url-stability.json` describe the inventory and checks. This is a continuity guarantee for this release over all repository recorded owners and aliases, not proof of unknown historical URLs, an external Semrush/GSC URL list that was not supplied, or every conceivable future edit. No arbitrary unknown URL can honestly be certified. Runtime probes supplement exhaustive map comparison; they are not falsely described as individual HTTP probes for every historical URL. Protected and ranked Spanish response chains receive full body/status/location comparison, and all eight planned tracked category/brand owners are checked locally with unchanged canonicals.

## Eight explicitly planned hub additions

The allowlist is exactly:

* `/shop/mens-cologne` and `/es/tienda/colonias-para-hombre`
* `/brand/lancome` and `/es/marca/lancome`
* `/brand/chanel` and `/es/marca/chanel`
* `/brand/marc-jacobs` and `/es/brand/marc-jacobs`

These eight already enriched hubs are the explicit exceptions permitted by this cycle. Their old guide sections, headings, canonicals and alternates remain. Only a distinct marked authority block and the planned title/meta description replacements are added. All remaining 51 of the 59 enriched hub responses must remain wholly unchanged; the eight planned responses must reconstruct the complete main response after reversing those exact additions and head replacements. All 218 protected chain paths are excluded, including Spanish Valentino and Spanish Jean Paul Gaultier protections.

Each new block contains a line and bottle format comparison table, exact SKU identifiers and labeled sizes, total catalog record and explicitly available record counts, buying advice distinct from facts, example ItemList schema, shipping and unopened return details, relevant new guide links, the existing men's category and all seven requested designer men's brand hubs. Counts include size and packaging variants, not unique fragrances or warehouse units. ItemList describes the displayed active examples, not the entire inventory or a popularity ranking. Existing schema, metadata identity and original guide sections are not removed.

The new twelve guide links retain the prior 151 contextual links, giving 163 contextual guide links across the same 59 hubs. Designer and category cross links are additional navigation links, not silently included in that guide link count. Existing 9,149 PDP guide links across 4,416 PDPs are retained unchanged.

Snippet titles clarify the target category or brand, size and concentration comparison. Descriptions explicitly surface free US shipping at $50, $7.95 below and eligible unopened returns within 30 days. These are implemented clarity improvements, not a measured CTR lift. No season, setting, similarity, strength or longevity certification is implied.

## Pairs 61–65

All ten independent manuscripts have one `data-guide-slug`, self canonical, reciprocal `en`, `es`, `x-default`, Article schema, indexable metadata, searchable guide hub cards and bilingual sitemap entries. Every human visible new title, description, body and accessibility label has zero ASCII hyphens; machine URLs and structured identifiers retain their syntax. Exact URL, active SKU, localized brand, category, collection and policy mappings are in `LINKS.md` and `pairs.json`.

1. La Vie Est Belle EDP and Idole EDP: full line identity and the exact 1.7 oz and 3.4 oz quantities, without treating extensions as interchangeable.
2. Bleu de Chanel and Allure Homme Sport: **neither requested line exists in the current catalog snapshot**. This guide is explicitly a verification checklist, not an invented stock, size, price or concentration comparison. Egoiste and Coco are clearly labeled separate active examples, never substitute offers. Missing notes and product records are not fabricated. This is a catalog evidence limitation, not a claim that the requested lines are sold out everywhere.
3. Daisy, Daisy Eau So Fresh and Daisy Love: distinct EDT SKU identities and exact sizes, with merchant wording distinguished from independent note evidence.
4. Cologne, EDC and EDT: broad search terminology versus supplied labels, retaining the exact Baldessarini Eau De Cologne Concentree identity and making no standard percentage or guaranteed strength inference.
5. Cologne for men starter checklist: merchant attributed fresh, woody and spicy browsing cues across exact Voyage, Obsession and Egoiste examples, not a ranking or setting recommendation.

`catalog-evidence.json` preserves the actual merchant descriptions and current listing facts used. Under $50 coverage always considers shipping and applicable tax; higher priced examples are not represented as budget offers. Opening for scent testing does not qualify as an unopened return.

## Build, validation and exclusions

The verified Wave 8 production/warm output is reused as the main baseline, with provenance recorded separately. New Wave 9 inputs use the existing production engine and existing reusable cache storage; no cache or cold architecture refactor is included. A matching repeat invocation verifies warm reuse where available. Production runs zero test suites; the new URL continuity check is a structural build guard and all focused test suites are invoked explicitly.

Evidence covers catalog, indexing, route/link/copy/schema/retention, label rename invariance, exact response parity, historical alias continuity and 205/205 PR #234 ranking guards. The unrelated historical drift suite and billing blocked jobs are neither repaired nor dispatched. Source shard and prohibited workflow pins are additionally compared against main. Neither `.github/workflows/update-catalog.yml` nor `.github/workflows/auto-index.yml` is changed or dispatched. No updater, feed replay, unrelated routing, robots, authored config or contact database changes are included.

Expected final inventory is 27,740 canonicals and 984 guides, or 13,870 canonicals and 492 guides per locale. Existing sitemap entry bytes and response chains must remain unchanged outside the explicit nonprotected presentation scope. Owner files and the raw Git index are preserved through isolated main archives and a separate publication index.

## Network and publication limits

External HTTPS attempts are documented separately. TLS/SSL EOF before HTTP is not a 404, an origin status or a live pass. Local Worker checks do not imply hosted deployment, indexing or ranking. Standard merge is authorized after focused validation. No skip CI, force push, admin bypass or auto merge is used; automatic GitHub checks are reported separately, without waiting on or modifying unrelated legacy or billing blocked jobs.

The matching production repeat verified **27.88 seconds** with `cacheHit: true`. No public files were added or removed between runs; only two feed status timestamps changed. Initial new inputs required population through the unchanged engine and existing cache storage. `warm-build-parity.json` records both runs without a cold optimization claim. Exact snippet titles, descriptions and catalog counts are readable in `SNIPPETS.md`.

## Audit methodology notes

The reused baseline includes 28 hash verified source projections from the original Wave 8 build cache as well as its public output. In particular, an archived prebuild FAQ module is not the same as the previously built production FAQ module. This projection replay is confined to the isolated baseline; no FAQ source, protected workflow or legacy expectation is published or repaired. Provenance and projection hashes are in `baseline-provenance.json`.

Two focused compatibility checks were updated narrowly for this planned scope: the eight exact new metadata expectations are used only on their allowlisted hub routes, with the other existing expectations retained; the PDP no extra assets check now ends at its explicit PDP end marker rather than incorrectly scanning unrelated later hub schema scripts. The PDP selector, data, network restrictions and exact historical Worker reconstruction remain asserted. No blanket assertion or baseline hash is weakened.

## Final focused results

Catalog **258/258**, indexing **21/21**, explicit route/link/copy/schema/retention/authority/policy checks **24/24** (overlap catalog, not summed), ranking guards **205/205** with zero modified protected pages. All **72** exact destinations pass direct local GET and HEAD 200; brand canonicals remain self referencing. All **59** enriched hub responses pass complete comparison: **8** only have their explicit block and title/description changes, **51** are wholly unchanged. **118** runtime historical/alias chains remain identical, supplementing exhaustive comparison of **24,886** recorded historical slug owners and **12,209** current SKU owners. Display label rename simulations preserve URL owners, historical resolution and brand registry identities. No claim is made about unknown URL histories or an external ranked URL export that was not provided.

Exact production parity passes all **974** prior articles, **12,209** product HTML files, **256 built + 256 source** Spanish shards, **27,730** previous serialized sitemap entries, both source sitemap reconstructions and **205** complete protected response chains. Final inventory is **27,740 canonicals / 984 guides**, or **13,870 / 492 per locale**. No catalog SKU, canonical owner or valid redirect destination was repinned.
