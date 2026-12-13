# Pairs 16–20, hub growth and indexing release report

## Release state

This is a validated local candidate for a new PR, not a deployed release. Pairs 11–15 are already merged in PR #241 at `cf5ae7326d38b013eb748ae1de75fdcd0c0906d7`. The new candidate must not be merged while regression failures remain. No skip marker, admin override, workflow weakening or force push is authorized or used.

## Hub work prepared

The new standalone `assets/organic-growth-hubs.json` and scoped Worker presentation layer enrich **39 eligible locale hubs**: 17 brand hubs plus three collection hubs, in both languages except protected Spanish Valentino. Each gets targeted title, description and H1, a catalog comparison introduction, exact active SKU links, a small ItemList of those examples, a contextually relevant new guide, a delivered budget collection and shipping/returns link. Existing canonical/hreflang, catalog grids, FAQs and other schema are retained.

Brands: Givenchy, Prada, French Avenue, Khadlaj, Arabiyat Prestige, Guerlain/Shalimar, Yves Saint Laurent/Libre Intense, Parfums de Marly/Althair, Lancome, Marc Jacobs, Tom Ford, Valentino (EN only), Chanel/No. 5, Cacharel, Juliette Has a Gun, Kenneth Cole and Jeanne Arthes. Collections: men's cologne, women's perfume and the general perfume/cologne shop, with existing localized destinations.

All seven requested contextual discovery brands are included. The verified identity is **Jeanne Arthes**, not Joanne Arthes. Existing Spanish canonical routing differs by brand: older hubs such as Givenchy use `/es/marca/`, while other hubs use `/es/brand/`. New links follow the existing direct destination rather than adding redirect hops or changing old redirects.

**Protected overlap preserved:** `/es/brand/valentino` is entirely excluded from the enrichment allowlist, including enrichment asset requests. The full 205-page ranking audit passes. No protected page is repinned or excluded from that audit.

Chanel No. 5: exact SKUs 532550 and 532566 keep their distinct listed sizes and existing product canonicals. No alias registry entry authorizes an invented short family redirect; no speculative canonical consolidation was made. This is not a claim that every externally reported canonical conflict has been resolved.

`hub-map.json` contains every eligible path, full copy and exact link destination. `KEYWORD-FRAMEWORK.md` provides the repeatable fragrance-only brand, family, comparison, literal size, packaging, delivered budget, gifting and parecidos a research framework. The user supplied 229K+ cluster size and ranking observations are not independently verified volume or performance claims.

## Worker and GSC handling

The local exact legacy language fix is included: GET/HEAD `/de/products/<identity>` and `/fr/products/<identity>` return 301 only for an active exact catalog slug, SKU or registered alias, directly to its English product canonical. Legacy query parameters are omitted from that canonical destination. Unknown identities return 404; catalog/alias failures and unsafe product slugs return 503. Archives are not promoted to buyable products. Existing standard EN/ES handler logic and redirect configuration are preserved.

Tests cover the supplied Lattafa Ser Al Malik and Hermes Terre d'Hermes families by exact active SKUs 565499 and 425072, EN destination 200, GET/HEAD, literal/numeric identities, aliases, missing identities, archive rejection, unsafe slugs and infrastructure outages. Eligible hub asset failures, malformed data and missing records also return 503, not fabricated 404. Existing standard product URL tests run with the new cases.

The supplied GSC counts are cohorts for investigation, not observed reductions. No live Search Console validation, submission, deployment or indexing success is claimed. Existing sitemap purity/indexability audits pass locally; no blanket removal or redirect of legitimate missing, archived or noindex routes is used to manipulate counts.

## Pairs 16–20

The ten new standalone manuscripts have one `data-guide-slug` each, unique canonicals, reciprocal en/es/x-default alternates, matching Article schema and separate new-only Spanish routing. The guide manifest, both searchable guide hubs and bilingual sitemap shards include the additions. Human-readable guide text, titles, descriptions and accessibility labels have zero ASCII hyphens.

Each manuscript separates exact catalog identity and literal quantity from advice; profiles in merchant descriptions are explicitly attributed to the merchant rather than independent testing. Notes are labeled Not verified / No verificadas. There are no guaranteed scent, setting, season, performance, ranking or price claims. Delivered cost includes shipping and tax, and the eligible unopened 30 day return window is not represented as permission for opened scent testing.

| Pair | English route | Spanish route | Exact SKUs |
| --- | --- | --- | --- |
| 16 | `/guides/starter-perfume-bottle-delivered-budget-check` | `/es/guias/primer-frasco-perfume-presupuesto-con-envio` | 401731, 402022 |
| 17 | `/guides/perfume-oz-ml-literal-size-check` | `/es/guias/perfume-oz-ml-comprobar-tamano-literal` | 562386, 567571 |
| 18 | `/guides/perfume-order-shipping-unopened-return-check` | `/es/guias/pedido-perfume-envio-devolucion-sin-abrir` | 403262, 467671 |
| 19 | `/guides/standard-vs-tester-perfume-packaging-sku-check` | `/es/guias/perfume-estandar-frente-tester-revisar-embalaje` | 400520, 500529 |
| 20 | `/guides/birthday-holiday-perfume-gift-format-check` | `/es/guias/regalo-perfume-cumpleanos-fiestas-revisar-formato` | 561667, 567870 |

All URLs are under `https://www.perfumeregistry.com`. `LINKS.md` and `pairs.json` map every product, localized brand, delivered budget collection and policy destination. All destinations in the guide and enrichment link maps are checked for direct local 200 responses without redirects.

## Completed local validation

| Check | Result |
| --- | --- |
| Complete production build | PASS |
| Full catalog tier after final boundary composition | 147/147 PASS |
| Full indexing tier, including existing and new retired URL tests | 21/21 PASS |
| New guide, hub, route/link/copy/schema/retention and outage suite | 15/15 PASS |
| PR #234 ranking guard | 205/205 PASS; no modified protected pages |
| Prior guide article retention | 884/884 byte identical |
| Built Spanish lookup shards | 256/256 byte identical |
| Source Spanish lookup shards | 256/256 byte identical |
| Canonical inventory | 13,825 EN + 13,825 ES = 27,650 unique URLs |
| Guide inventory | 447 EN + 447 ES = 894 articles |

Initial validation caught incorrect assumed Spanish brand paths and historic Worker hash assertions that required exact authorized-delta composition. Those were corrected without changing old redirect destinations or expected baseline hashes. A fresh production build and the final full catalog tier were then run. Source, adapter and sitemap boundaries continue rejecting unrelated changes.

## Regression release blocker

The broader CI safety tier is being run separately; it is not green. Known failures include existing brand snapshot/catalog projection assertions and the unchanged historical conversion index.html assertion. Full diagnostics are retained in the local evidence directory; final counts and hosted PR status will be recorded in `release-status.json` and `validation.json`.

The protected historical conversion test expects index.html SHA256 `b8d481653db05737d2bf84a03150d8b92025b37841a8d73d7635fe8dcbb3e29e`, but the unchanged index.html on main and in this candidate hashes to `03a2f523f7a0e531054512cc7e4a02f76ce04d550ba59fa877a773cb65245163`. The test file itself is byte identical to main. This is an independently established inherited blocker, not grounds to repin, waive or skip the assertion. Other broad CI failures must not be labeled fixed or harmless without investigation.

## Guardrails

`guardrails.json` records unchanged hashes for both protected workflows, protected CSV/ranking baseline, existing redirects, Spanish route map, robots, index.html and the historical conversion test. Neither protected workflow was dispatched. Existing articles and both forms of Spanish lookup shards retain exact hashes. The Worker delta is limited to the authorized legacy language handling and eligible hub discovery; there is no unrelated routing, CONTACTS_DB, cache policy or catalog change. Historical expected source hashes are retained behind a full-byte exact authorized-delta reverser, not new baseline values.

Work was built in an isolated source tree. The owner's dirty checkout was not staged wholesale, reset or cleaned, and the raw Git index remains byte identical to its saved copy. Source publication uses an explicit alternate-index file allowlist. No live deploy or Google acceptance is implied by any local result.
