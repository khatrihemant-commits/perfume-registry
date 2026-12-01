# Cycles 61–62 — verified sub-line and commercial intent expansion

## Scope and exact surface

Canonical remains **https://www.perfumeregistry.com**. No Worker, checkout navigation/drawer, payment intent/order, pricing/shipping formula, stock policy, auth, policy, admin or dependency edits. All **23 protected hashes** and the protected Worker fingerprint match; the **entire Worker and checkout source baseline are byte-identical** to merged PR176. The fingerprint is `bd21782262f11ab7c1741cc08899a4065da65c40394a99cc6787fa817a556467`.

- **21 new bilingual canonical collection pairs**, 42 new URLs; **12,057 EN + 12,057 ES = 24,114 sitemap URLs** (previous 24,072 preserved).
- **175 scale collection/directory pairs**, retaining all 154 previous pairs and existing standard/curated/brand/guide owners.
- **11,448 PDPs per language** retain their rich SKU-distinct EN/ES titles/H1s, specification tables and Product price/unit-value/schema parity.
- All PDPs gain factual commercial comparison copy: literal listed size, verified/unspecified packaging, actual listing price and applicable under-$25/$35/$50 bracket. Only eligible single-container formats show $/listed oz. **3,600 distinct PDPs** also link directly to one matching new intent owner.
- PDP startup **88,893 bytes**, well below 220,000. Prepared shard maximum **921,779 bytes**, below 1.5 MB. Aggregate prepared disk bytes 163,209,209 are not startup payload or runtime heap.
- XML bytes: EN **7,367,636**, ES **6,755,287**, below 50 MB and 50,000 URLs each. Robots references need no changes. Reciprocal en/es/x-default and native language paths remain intact.

## Ownership and factual boundaries

Every new hub requires **at least 12 eligible catalog listings**, even though the existing scale namespace permits smaller nonempty cohorts. Afnan 9PM is deferred at five listings; its existing brand/PDP destinations remain available and the unactivated new hub returns real 404. Standard merchandising minimums are unchanged. Exact matching memberships reuse an existing owner instead of generating duplicate routes. Seeds include prior scale/standard/curated hubs and supplied-brand owners. Literal sub-line words require an exact supplied brand; for example Acqua di Gio does not accidentally include Gioia.

These are not programmatic doorway permutations: new cohorts have distinct catalog memberships, complete variant links, specific count/price summaries, and three evidence tables (concentration, literal size and packaging) with exact cohort totals. The CollectionPage mainEntity enumerates the complete visible membership in addition to the existing featured ItemList. Proper names are retained; headings and commercial explanatory copy are native EN/ES. New sub-lines reuse existing brand parents and buying guides rather than cloning broad owners.

| Intent ID | English owner/query | Listings | State |
| --- | --- | ---: | --- |
| 121 | Christian Dior Sauvage — sizes & formats | 19 | active |
| 122 | Giorgio Armani Acqua di Gio — sizes & formats | 28 | active |
| 123 | Yves Saint Laurent Libre — sizes & formats | 13 | active |
| 124 | Jean Paul Gaultier Scandal — sizes & formats | 22 | active |
| 125 | Valentino Born in Roma — sizes & formats | 33 | active |
| 126 | Prada Luna Rossa — sizes & formats | 18 | active |
| 127 | Versace Eros — sizes & formats | 38 | active |
| 128 | Versace Dylan — sizes & formats | 23 | active |
| 129 | Paco Rabanne Invictus — sizes & formats | 21 | active |
| 130 | Paco Rabanne 1 Million — sizes & formats | 19 | active |
| 131 | Carolina Herrera Good Girl — sizes & formats | 30 | active |
| 132 | Viktor & Rolf Spicebomb — sizes & formats | 19 | active |
| 133 | Lattafa Yara — sizes & formats | 13 | active |
| 134 | Rasasi Hawas — sizes & formats | 32 | active |
| 135 | Armaf Odyssey — sizes & formats | 54 | active |
| 136 | Afnan 9PM — sizes & formats | 5 | deferred |
| 137 | Lattafa fragrances under $25 | 26 | active |
| 138 | Armaf fragrances under $35 | 59 | active |
| 139 | Mont Blanc fragrances under $50 | 32 | active |
| 140 | 3.4 oz Eau de Parfum under $50 | 1659 | active |
| 141 | Unboxed fragrance listings under $35 | 178 | active |
| 142 | Fragrances below $10 per listed oz | 2142 | active |

The exact bilingual queries, route paths, predicates and counts are recorded in `docs/seo-cycle-61-62-verification.json` and the build-only `scripts/lib/long-tail-expansion.cjs`. No live warehouse counts, manufacturing-origin, designer/niche taxonomy, scent equivalence, longevity or batch claims are inferred. Gift-set/bundle volume is never added or converted to mL. Missing packaging remains **Unspecified / No especificado**, never assumed retail box.

Value questions such as “mejor precio por onza” are answered as comparison methodology, **not a market-lowest-price claim**. No Jomashop price, superiority, ranking or traffic assertion is made. Authenticity references use existing store policy links. Published policies remain **free US shipping at $50.00+; $7.95 under $50.00; 30-day unopened returns**, with customer-paid return postage as already published.

## Graph and build integration

The existing build-only catalog plan adds the expansion; the existing hub generator, canonical-pair inventory, manifest/Worker route handler and bilingual sitemap pipeline activate it without Worker changes. Home/ES home link the existing scale index; the index links every new collection; collections expose all variant anchors. Existing complete bounded catalog pages preserve a maximum-three-click path to every sitemap URL. Existing sibling and six attribute/parent/guide links are retained; new PDP context links close the intent-to-variant-to-parent loop.

A shallow-clone-safe baseline records the **exact accepted PR176 sorted sitemap hashes/counts and checkout/Worker source hashes**. Tests remove only the explicitly tested additive scale-intent namespace before comparing the full old URL hash. No historical URL is silently removed, and no historical Git object is needed in CI. No existing snapshot protection was weakened.

## Validation and release discipline

During iteration, domain-only tests validated literal membership, duplicate reuse, empty/small-cohort deferral and fact-only commercial copy. Final local checkpoint: **one clean production build PASS**, then **51 scoped tests passed, 0 failed, 0 skipped**, 55,121.187058 ms, run sequentially with no competing sweeps.

The final scoped set covers new intent evidence/schema/routes, all scale paths and sitemap reciprocity/limits, three-click zero-orphan coverage of the sitemap inventory, old standard-hub thresholds, Spanish sitemap inventory, the 23 hashes/Worker/checkout baseline and checkout navigation/method-state tests. New active route pairs are checked as direct local Worker 200s; the deferred route is 404. This is not a fresh exhaustive HTTP crawl of all 24,114 URLs. Existing URL hashes and unchanged route handlers provide additive preservation evidence.

No local full-suite rerun or exhaustive 24k-URL sweep was performed. GitHub's existing PR workflow runs its standard regression safety tier; the **existing workflow_dispatch full_suite=true** gate will additionally run the full suite before merge, sequentially, without adding Actions, workflows, dependencies or raising time limits. GitHub PR/check/merge records provide authoritative remote conclusions and the main merge SHA.

Machine-readable local evidence: `docs/seo-cycle-61-62-verification.json`. No live-site, real-payment, SEO-tool, ranking/revenue or field-CWV certification is claimed.
