# Wave 5: Pairs 41–45

Base main: PR 246, `3fec87e3e188f5d37228433a0a01af5ca3a656f2`.

Ten new bilingual guides address Versace everyday comparison, Jean Paul Gaultier versus Paco Rabanne bottle labels, fresh/blue/woody designer cologne research, travel/mini/full size formats, and gift set versus single bottle delivered cost. Search intent is organic planning against commercial retailer queries, not an achieved ranking, price superiority or sales claim. No advertising or paid spend is used.

## Content and routes

All ten canonical routes and exact catalog SKU, product, brand, delivered under $50 collection and policy mappings are in LINKS.md and pairs.json. Each manuscript has a unique data-guide-slug, Article schema, reciprocal en/es/x-default links and zero ASCII hyphens in visible copy, title, description or accessibility attributes. Gift set size `--` is retained as raw mapping data, not printed as a volume: visible copy enumerates the exact listed contents instead.

Facts are catalog identity, format, quantity and set contents. Scent descriptions are attributed to the retained merchant description, not independent tests, verified ingredients or a guarantee across concentrations. Missing substantive notes remain unverified. Advice does not certify season, workplace, airline compliance, authenticity, performance, clone similarity or recipient preference. No ounce to milliliter conversion or sum of body product volumes as perfume volume is inferred. Under $50 refers to delivered cost, not item price alone. US shipping is $7.95 below $50 and free on eligible orders of $50 or more; eligible returns require unopened purchases within 30 days. Opening for scent testing is not an eligible unopened return.

## Deterministic PDP discovery

`pdp-guide-data.json` derives guide identities, exact SKU references and canonical brand references only from pinned Wave 1–5 manuscripts, Pairs 21–45. `pdp-plan.json` records exhaustive eligibility and a hash of the eligible path set. The same pure selector is embedded byte for byte into the Worker and tested across every catalog product in both locales. Exact SKU matches precede brand matches, ordered by descending pair number, with deduplication and a maximum of three links. These are research links, not scent substitutes or product endorsements.

There are 4,416 eligible canonical PDPs: 2,213 EN and 2,203 ES, supplying 9,149 contextual links. All 218 protected chain paths are excluded before catalog lookup. The protected set includes 181 Spanish product paths, of which 161 are present in the current catalog; ten would otherwise match the guide map. All remain unchanged. Brand spelling variants follow the existing canonical hub matchers, not substring matching. Nonmatching brands receive no block.

The server rendered block appears within the existing product view. It uses the existing cached catalog and adds no asset request, client script, external fetch, persisted cache, per-product build writer or rewrite of source product HTML. Existing CRO reassurance is retained. Non-GET, query, non-HTML, non-200, missing catalog/product and protected cases add nothing and never manufacture a 404. Worker additions are exact, reversible and pinned without changing historical expectations. Old Wave 4 hub sections and their 104 links remain intact.

## Validation scope

Final results are in REPORT.md and validation.json. Byte comparisons cover all 934 prior articles, all 12,209 built product HTML files, both 256-shard Spanish lookup sets, all old sitemap entry bytes, and complete protected Worker response chains. Enriched PDP response samples cover every referenced exact SKU and each actual matching catalog brand, retaining full prior body bytes after removing only the exact marked addition. This is not a claim that all 4,416 responses were individually fetched; their eligibility is exhaustively checked by the identical selector.

Neither protected workflow is modified or dispatched. Owner worktree and raw index are preserved via isolated archives and an alternate publication index. The unrelated historical legacy tier is not run or refactored. External network failures are documented separately and do not count as route failures or successful live checks. No hosted deployment, indexing or current search rank is claimed. The existing build speedup is retained; no new performance benchmark is claimed.
