# Buyer Q&A batch: 50 EN + 50 ES guides

## Exact scope

- **100 new articles = 50 English + 50 Spanish = 50 reciprocal bilingual pairs.** Not 100 pairs.
- Base: `dbd1e03e661437a40d06fa6cee4da909b77c4ae1` (PR #234).
- Full URL/title/source list: [new-guides.csv](new-guides.csv).
- Manuscripts: `scripts/data/buyer-qa-2026.json` plus the 50 independently written bilingual purchase scenarios in `scripts/data/buyer-qa-examples.json`.
- Each page has a direct answer, a specific decision section, an applied purchasing scenario, visible follow-up Q&A, and product/brand/collection/catalog/policy links. Article schema matches the visible title/language/canonical. No Product schema or unsupported FAQ-rich-result promise is added.
- Spanish is edited for readers, not presented as observed Spanish search-query evidence. This batch does not establish Jomashop's Spanish weakness, demand volumes, traffic gains or future rankings.

## Sources and editorial selection

The user explicitly approved **labeled third-party PAA evidence**, rather than requiring direct Google panel captures. `scripts/data/buyer-qa-sources.json` records question URLs, observed evidence and limits. The third-party PAA listing inspires the clean-smelling/subtle distinction. Reddit supplies authenticity, batch premium, comparison, unit-value, tester/gifting and blind-purchase discussions; Quora supplies code, longevity, weather and note questions. These are discovery sources, not verification of their answers.

All questions are editorial adaptations of those buyer intents, not claims that each exact title appeared in PAA/Reddit/Quora. Search-result excerpts are explicitly distinguished from full-thread access. Publisher date labels are not treated as validated freshness evidence. No forum performance numbers, similarity percentages, product notes or authenticity verdicts are adopted. The articles disclose the question inspiration on-page.

`editorial-map.json` maps all 50 pairs to source IDs and three related prior titles. Title-token similarity is only a discovery heuristic, not a semantic uniqueness or non-cannibalization guarantee. Broad authenticity, batch-code, gifting, clone, office and longevity guides already exist; the new articles address narrower purchasing decisions rather than replace them. Ten more overlapping candidate topics are held in `held-topics.json` and are **not integrated**. Existing guides receive no article-body edits or new outbound links. Only the two guide hubs gain cards.

Product links are eligible catalog examples resolved from actual canonical records. Collection links follow the relevant format/house/budget topic. Brand links follow the linked listing. They are not claimed scent matches or authenticity/performance endorsements. Where product notes are not verified, the article says so. No ounces-to-mL inference or invented cost-per-spray figures are used. Current price and availability remain on the catalog listings, not frozen into this batch.

## Before / after inventories

| Inventory | Before | After | Added |
|---|---:|---:|---:|
| `sitemap.xml` source URL set | 13,746 | 13,796 | 50 |
| `sitemap-es.xml` source URL set | 13,746 | 13,796 | 50 |
| English guide article URLs in sitemap | 369 | 419 | 50 |
| Spanish guide article URLs in sitemap | 369 | 419 | 50 |
| Guide URLs including each language's hub | 370 each | 420 each | 50 each |
| Combined sitemap canonical URLs | 27,492 | 27,592 | 100 |
| Reciprocal canonical EN/ES pairs | 13,746 | 13,796 | 50 |
| Built article files, both languages | 738 | 838 | 100 |

These are indexable bilingual inventory counts, not a census of every historical/nonindexable/redirect route. All previous sitemap entry bytes remain identical: stripping the 50 new entries from each rebuilt source file restores its pre-batch SHA-256. No duplicate URLs or prior URL removal. Deployed public sitemap indexes point to language shards of 10,000 + 3,796 URLs each; root source files remain URL-set build inputs.

## Build integration and protection

The existing normal production hook `integrate-approved-guide-batches.cjs` finishes the approved packages and PR #234 aside, then invokes `integrate-buyer-qa.cjs` in an isolated Node process. This keeps the new-only integration below the default heap limit; an initial same-process attempt ran out of heap, and was replaced rather than raising production heap assumptions. The final clean production build succeeds with the normal environment.

The new integration preflights all 50 identities, article paths, manifest entries, Spanish lookup keys/destinations, protected chains and sitemap entries before writing. It appends new lookup records while checking every existing record remains equal. A data-fingerprinted marker makes new canonical pairs eligible only after materialization. Hubs are extended inside the existing searchable card group. Sitemap append happens before the existing purity/ranking audits and language sharding. `build.sh`, Worker, routing maps and authored config are not edited; no manual post-build overlay is needed.

- All **205 PR #234 export URLs**, their existing chains and destinations pass the unchanged rendered ranking guard.
- All **738 pre-existing built article files are byte-identical**, including all 83 previously approved pairs / 166 articles and `/es/guias/revisar-perfumes-parecidos-antes-de-comprar-otro` with its PR #234 aside.
- Other existing article winners also retain their bytes. No existing product/brand/FAQ content, source redirect, slug, title, H1, canonical or hreflang is changed by this patch. New inbound links are not edits to target pages.
- Both ranking baseline/policy files, existing Cycle138 pins and broad winner-family guards are unchanged. No rebaseline, exemption or stale merchant-data restore.
- `update-catalog.yml` and `auto-index.yml` are byte-for-byte unchanged. No workflow dispatch, supplier refresh, external order API, search submission or deployment is performed.

## Final validation

- Clean `bash build.sh`: **PASS**, including **205/205** protected ranking checks and existing merchant/feed audits.
- `node scripts/run-tests.cjs catalog`: **90/90 PASS**, including the six new Q&A tests.
- `node scripts/run-tests.cjs indexing`: **17/17 PASS**.
- `node scripts/audit-buyer-qa.cjs`: **PASS**; reproduces `verification.json`, `editorial-map.json`, `internal-link-targets.json`.
- All **100 new routes**: local production Worker **GET and HEAD 200**, clean canonicals, reciprocal `en`/`es`/`x-default`, correct language, no redirects/noindex and no client scripts replacing article HTML.
- All **266 unique internal anchor targets** across those articles: direct local Worker **GET 200**, no redirects.
- Both built sitemap indexes and all four language shards: local **GET 200**.
- Both hubs: **419 unique searchable cards**, 50 new each; previous approved cards retained and search behavior tested.
- Existing strict guide count assertions updated from 369 to 419; exact Cycle138 document pins, zero-write repeat-integration assertions, collision checks and all other assertions remain enforced.

## Publication / skipped work

Publish through the fixed session branch and a PR into `main`, with **`[skip ci]` on source and merge commits**. A live Cloudflare Workers deployment is **left for a separate deliberate non-`[skip ci]` trigger**; no live deployment is claimed here. Post-publication Actions counts are checked separately.

No full historical `ci` tier certification is claimed. Prior Cycle112 historical source-count drift is not changed or rebaselined. No live 27,592-URL HTTP crawl, browser-layout audit, production-origin availability guarantee, indexation/submission run, competitor-gap study, search-volume report or ranking/traffic uplift verification. Local HTTP and inventory evidence must not be relabeled as live evidence.
