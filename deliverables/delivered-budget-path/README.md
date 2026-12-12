# Delivered-budget buying pathway

## Shipped scope

**1 English + 1 Spanish new collection, 0 new guides, 2 updated guide hubs.** One bilingual rendering template, an integer-cent shipping estimator and a build-only catalog selector. This deliberately reuses the existing editorial inventory instead of producing another overlapping guide batch.

New canonical URLs:
- `/discover/curated-delivered-under-50`
- `/es/descubrir/curated-delivered-under-50`

Updated entry points only: `/guides` and `/es/guias`, each gains one clearly labeled budget-pathway aside outside the existing searchable guide cards. Their titles, H1s, 419 cards and search behavior are retained. No existing article body or outbound link is edited. No paid ads, paid data/tool subscription, supplier refresh, external order request, tracking integration or campaign change.

The query angle is **perfume under $50 with standard US shipping, before applicable tax**. This is a buyer-intent hypothesis supported by the existing delivery-budget Q&A—not verified search volume, a measured low-competition opportunity, a proven Jomashop gap or a traffic/order forecast. No new PAA/Reddit/Quora sourcing claim is made.

## Concrete order pathway

Guide hub → new bilingual budget collection → exact current product page → existing bag/checkout. Each of 12 cards shows item price, standard US shipping and a **single-item pre-tax estimate** separately, with a product CTA and a canonical brand-hub link. A broader under-$50 *item-price* collection and shipping/returns are linked separately so the two budgets are not confused.

Six examples per delivered-price band: below $35, and $35–$49.99, before tax. At most two per brand; stable descending item-price/SKU selection, not bestsellers or scent recommendations. Candidates use the existing catalog eligibility, retail-price and consistent single-bottle oz-size rules. Tester/unboxed/miniature/sample/refill labels are excluded. Exact SKU selection and calculations are in `verification.json`.

Catalog eligibility is **not a live physical-stock guarantee**. Product details and the checkout total must be reconfirmed. No change is made to product orderability, cart, payment, shipping charges or checkout execution. Applicable tax can push the final charge above $50. Multiple-item orders and other destinations are outside the estimate. The copy does not promise delivery dates, sealed packaging, scent notes, authenticity certification, longevity, savings versus competitors or opened-product trial returns. Notes are explicitly not verified. No oz-to-mL inference.

## Exact inventories

| Inventory | Before | After | Delta |
|---|---:|---:|---:|
| `sitemap.xml` source URLs | 13,796 | 13,797 | +1 |
| `sitemap-es.xml` source URLs | 13,796 | 13,797 | +1 |
| EN guide article URLs | 419 | 419 | 0 |
| ES guide article URLs | 419 | 419 | 0 |
| Guide routes including each hub | 420 each | 420 each | 0 |
| Combined bilingual sitemap canonicals | 27,592 | 27,594 | +2 |
| EN/ES canonical pairs | 13,796 | 13,797 | +1 |

Each source sitemap is an exact one-line append: removing the one new entry restores its pre-task SHA-256. No previous URL removal, duplicates or parameterized indexable inventory. Reciprocal `en`, `es`, `x-default` and clean self-canonicals. Deployed sitemap indexes use language shards of 10,000 + 3,797 URLs each.

## Preservation and build order

A clean unmodified build at base `1e40527198cc15c3454a6f17369d82745af58a53` was used as the control. `retention.json` records the control's 838 old article hashes, 256 built Spanish lookup shard hashes, and protected source file hashes. This is a new comparison ledger, not a replacement for any existing ranking/content pins.

- **205/205 PR #234 ranking URLs/chains/destinations pass the unchanged guard.** All older article winners retain their bytes too; no claim is made to know the current ranking of every URL absent from the supplied evidence.
- All **838 previous EN/ES article files are byte-identical**, including the approved 83 pairs, the 100-page buyer Q&A batch and PR #234's Spanish aside.
- All **256 built `/assets/spanish-seo/*.json` files are byte-identical to the control**. Their tracked source files have zero diff from base. No Spanish lookup additions or aliases.
- Both workflow YAMLs, Worker, route map, authored config, ranking baseline/policy and existing pins are unchanged. Existing redirects/canonicals/hreflang are not rewritten.

The normal approved-batch hook runs the new integration in its own Node process after the prior Q&A integration and before purity/ranking audits and sitemap sharding. The existing bounded curated-collection manifest/renderer serves the two new pages; there is **no Worker routing change**. Existing curated entries and pages remain intact. The canonical inventory accepts the new pair only after validating its materialized hashes and manifest record. Collision preflight finishes before writes. A second integration refuses to overwrite existing assets.

## Validation

- Unmodified control full build: **PASS**.
- Final clean `bash build.sh`: **PASS**, including the existing merchant/feed checks and **205/205 ranking checks**.
- Catalog tier: **96/96 PASS** (includes six new tests).
- Indexing tier: **17/17 PASS**.
- `node scripts/audit-delivered-budget.cjs`: **PASS**; reproduces `verification.json`.
- Both new routes: direct local production-Worker **GET and HEAD 200**, correct canonical/alternates/language and 12 visible cards. Query variants remain noindex.
- **54 unique internal anchor targets:** direct local Worker GET 200, no redirects.
- Both built sitemap indexes plus four shards: local GET 200.
- Integer-cent tests cover $42.04 + $7.95 = $49.99; $42.05 + $7.95 = $50.00 excluded; $50 merchandise shipping tier; invalid inputs; non-orderable candidates; collision refusal.
- Existing strict sitemap tests include this one explicit validated non-guide pair; old byte-preservation assertions remain. Guide counts and document pins are not relaxed/rebased.

These are local tests, not proof of live production, actual warehouse inventory, successful payment, browser-layout behavior, indexation, competitor advantage or incremental orders. Full historical `ci` tier is not newly certified; the previously documented Cycle112 source-count drift is not altered or rebaselined. No exhaustive live-site crawl or external orders API test.

## Publication, deployment and indexing

Publication uses the fixed session branch and a PR into `main`, with **`[skip ci]` on source and merge commits**. No workflow dispatch or deployment is initiated. Existing owner dirty files and the raw index are preserved separately from the publication index.

To go live:
1. Deliberately deploy the **merged main revision** through the existing Cloudflare Workers build/deploy integration (`wrangler.jsonc` already runs `bash build.sh`). Alternatively, separately authorize a non-`[skip ci]` deployment trigger. No YAML change is required. This task does not claim a live deployment.
2. Verify `https://www.perfumeregistry.com/.well-known/indexing-deployment.txt` returns HTTP 200 with the exact deployed Git SHA, not just a successful Wrangler version ID. Verify both new URLs, their product targets, both sitemap indexes and shards on the canonical live domain.
3. `auto-index.yml` is left untouched and **not manually triggered**. Its pre-existing daily schedule is 08:47 UTC; Google sitemap jobs consume the deployed sitemap indexes. A schedule is not assistant dispatch and is not a guarantee of successful submission or indexing. An immediate manual run would require explicit authorization lifting the current no-trigger restriction. Optional IndexNow remains opt-in and is not requested here.
4. After deployment, compare the two new pages' GSC impressions/clicks and existing consented product-view → add-to-cart → checkout → paid-order evidence. Do not equate a CTA click or client-side purchase event with a verified paid order. No new tracking or external order enforcement is introduced.

Report publication commit/PR and post-publication workflow checks in the PR comment and execution response. Existing scheduled workflows may run independently; this task does not disable or promise to stop them.
