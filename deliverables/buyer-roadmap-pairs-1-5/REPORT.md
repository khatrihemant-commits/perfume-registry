# Pairs 1–5 integrated and validated locally

## Status

Five new EN/ES buyer comparison pairs are integrated against main e556df3b196774fbe546aae97977db862b564669. This batch has not been pushed, merged or deployed, and no workflow was dispatched. Counts below describe the local candidate, not current production or a changed remote main.

Implementation and the full build ran in an isolated main source tree because the owner checkout has extensive pre-existing dirty changes and older branch/index contents. Publication uses an explicit source file list and alternate index; the owner files and raw index are preserved, not reset or staged wholesale. A scoped integration.patch accompanies the deliverable for review against that main revision.

## All ten new URLs

All paths are under https://www.perfumeregistry.com.

| Pair | English | Spanish | Exact SKU choices |
|---|---|---|---|
| 1 | /guides/ck-one-vs-ck-be | /es/guias/ck-one-frente-a-ck-be | CK One 400520; CK Be 400389 |
| 2 | /guides/cool-water-vs-nautica-voyage | /es/guias/cool-water-frente-a-nautica-voyage | Cool Water 402092; Nautica Voyage 425075 |
| 3 | /guides/joop-homme-vs-4711 | /es/guias/joop-homme-frente-a-4711 | Joop Homme Le Parfum 574454; 4711 Cologne Spray 566957 |
| 4 | /guides/tommy-girl-vs-amor-amor | /es/guias/tommy-girl-frente-a-amor-amor | Tommy Girl 402023; Amor Amor 412560 |
| 5 | /guides/splendor-vs-arden-beauty | /es/guias/splendor-frente-a-arden-beauty | Splendor 401731; Arden Beauty 417067 |

LINKS.md provides every exact English/Spanish product, brand hub, budget collection and policy route for each guide. pairs.json is the machine readable map and pins every manuscript hash. Every mapped destination passed direct local Worker 200 checks.

The Joop article clearly compares Le Parfum 4.2 oz, not Joop EDT. Tommy Girl and Amor Amor use two 3.4 oz EDT bottles. Splendor uses Arden Beauty 1.7 oz, not the previously published 3.3 oz comparison. Existing size specific pages remain unchanged. Broader topic overlap is acknowledged in ROADMAP.md; exact route uniqueness is not a claim of zero semantic overlap.

## Final local inventories

| Inventory | Before EN | After EN | Before ES | After ES | Combined after |
|---|---:|---:|---:|---:|---:|
| Canonicals | 13,805 | 13,810 | 13,805 | 13,810 | 27,620 |
| Guide articles | 427 | 432 | 427 | 432 | 864 |

The public master and Spanish sitemap indexes reference four unique shards: EN 10,000 + 3,810 and ES 10,000 + 3,810. Repeated Spanish index references are not counted twice. Tests verify exact unique shard/source inventory membership and restore previous source sitemap bytes by removing only the five enumerated new entries per language.

## Copy and technical integration

All ten manuscripts include data-guide-slug before build, one H1, self canonical, reciprocal en/es/x-default, matching Article schema and direct SKU/brand/collection/policy links. Both generated searchable hubs gain five cards. The separate roadmap-five asset and route overlay makes no prior article or legacy bucket writes. Missing/mismatched Spanish assets fail closed; query URLs receive noindex, and GET/HEAD are checked.

Visible human readable body text, titles, descriptions and accessible labels contain zero ASCII hyphens in all ten guides. Machine URLs and attributes retain valid hyphens. Copy does not promise scent similarity, wear time, current stock, current item prices, competitor price superiority or search ranking advantage. Shipping arithmetic is explicitly an example, not a product price quote. Return text is limited to eligible unopened purchases under the policy.

## Final validation: one pass

| Check | Result |
|---|---|
| Full clean final-source build | PASS |
| Catalog | 116/116 PASS |
| Indexing | 17/17 PASS |
| New roadmap route/link/schema/retention/copy suite | 7/7 PASS |
| Separate local PR #234 ranking audit | 205/205 PASS; zero modified protected pages |
| Previous guide article retention | 854/854 byte identical |
| Built Spanish lookup retention | 256/256 byte identical |
| Source Spanish lookup retention | 256/256 byte identical |
| Visible ASCII hyphens in each new guide | Zero |

No post-build manuscript correction or rebuild was needed. validation.json records counts and scope; retention.json contains all old article/shard hashes and 264 protected source hashes. The complete historical regression tier was not run; its historical index.html conversion assertion was not changed or waived. No hosted CI, production revision, all-route live rendering, supplier inventory, checkout completion or search indexing acceptance is claimed.

## Guardrails

Both protected workflow files, all existing source lookup shards, Worker, source Spanish route map, protected CSV, ranking data and historical conversion test are unchanged from main. The retained local rendered ranking guard covers all 205 protected Spanish pages and their observed redirect chains. No existing article body, redirect destination, source lookup baseline or historical pin is overwritten.

The adapter restoration chain permits only the exact new pinned block before enforcing the complete previous adapter hash. Prior sitemap byte guards remove precisely these new entries before applying old hashes. Explicit inventory count increases do not bypass protected content assertions or repin old baselines.

## Organic growth next steps

This is the first five pairs, not all 25. The remaining twenty are reserved for separate catalog and topic review. ROADMAP.md defines the scope, overlap review and existing analytics evaluation plan. No paid activity, speculative traffic estimate or new tracking was added. A separately requested release and verified deployment are needed before evaluating real organic outcomes.
