# Spanish ranking-content protection — narrow protection-first change

## Evidence and exact scope

Input: supplied `Pages.csv` (SHA256 in `scripts/data/spanish-ranking-protected.json`) and Filters.csv: **Web (text-based), Last 28 days**. No absolute export date range is supplied. There are 1,000 exported rows, including 410 Spanish `/es/` rows: **205 average position <=20** and **205 average position >20**. Zero-click rows are included. This capped export is not a site-wide complete ranking inventory; missing URLs are unknown, never presumed unranked. Queries.csv is not joined to Pages.csv: separate exports do not establish query-to-page attribution.

`protected-pages.csv` lists every protected top20 export URL with its actual page-level average position, clicks and impressions. Breakdown: 171 product URLs,29 guide URLs,4 `/es/brand/` URLs,1 FAQ URL. The Armaf authenticity URL is explicitly protected at average **7.57**, not claimed #1 from this export. One row has average **1.00**: `/es/productos/marvel-captain-marvel-eau-de-parfum-spray-3-4-oz`. These averages do not prove a constant current #1 or top20 position for every query/location/device.

## Protection rule

- All205 exported top20 URLs are denied editorial optimization. Existing redirect destinations are denied as well, even if their exact URL is absent from the export. Existing broader protected-family rules remain in force and are not relaxed.
- The baseline is an explicit, once-captured LOCAL production-Worker rendering of main `6d87d72e` using the previously validated normal-build artifact. It is not a live fetch, a restoration of old HTML, or an automatic rebaseline command.
- `audit-spanish-ranking-protection.cjs` checks existing redirect chains, status/location, titles, H1s, core headings/text/link targets, canonicals and hreflang against that baseline. Both source and destination of each alias are guarded. An unexpected change fails closed with the affected URL; no automatic hash acceptance, old-page restoration or guard bypass occurs.
- The existing sitemap-purity CLI calls this guard during normal production builds, after article writers and before sitemap sharding. The catalog and CI test tiers also include ranking protection. No workflow YAML or build.sh edit is required.
- Merchant facts are explicitly not frozen: PDP price/availability/related-product/verified-cue/unit-value/mobile-buy controls, catalog price/unit-value elements and currency amounts are outside the editorial body fingerprint. Existing merchant/catalog/continuity tests remain responsible for those facts. Product titles/H1s/canonicals/headings and descriptive core copy remain protected. Other structural recommendation changes can still require review; a legitimate inventory-driven mismatch must be investigated, never fixed by restoring stale stock or prices. No Product schema is modified.
- The body projection omits scripts/styles/templates/form controls; it checks the PDP core rather than hidden unrelated storefront views. Guide cores and existing core anchor targets are checked. This is not a byte-for-byte whole-response pin, final browser-DOM proof, or a mechanism to guarantee future rankings.

## Preserved aliases — do not rewrite existing winning URLs

The205 export rows have **189 direct local200** responses and **16 existing redirect chains**, all ending in local200 at202distinct destinations. Those chains are preserved, not converted into new direct URLs. `preserved-aliases.json` enumerates all16, including established translated guide aliases and unavailable-product archive destinations. Some archived destinations are intentionally unavailable/noindex; a200 endpoint is not proof that it belongs in a sitemap or is currently indexed. This change does not reactivate products or submit archive URLs.

## Every Spanish content page modified (one)

`https://www.perfumeregistry.com/es/guias/revisar-perfumes-parecidos-antes-de-comprar-otro`

Evidence: average position **21.9**,10impressions,0clicks in the supplied export. It is outside the top20 protection union and existing broad winner-family holds. Added one short Spanish aside inviting edition/size/presentation comparison, explicitly saying similar descriptions do not prove aroma equivalence. Links go only to `/es/tienda` and `/es/envios-y-devoluciones`, both validated direct local200. Title, H1, existing paragraphs, canonical and hreflang are not rewritten. No unverified fragrance performance, note, medical, authenticity or availability claim is introduced.

The normal-build orchestrator appends this block to the exact generated Spanish article only; no English counterpart or other Spanish article is edited. Of638preexisting article files, **637remain byte-identical** and the only changed file is `public/guide-content-es/audit-similar-perfumes-before-buying-another.html`. Existing100Cycle138 article hashes remain exact. The205 protected ranking signatures are unchanged.

`review-opportunities.json` lists all205 observed outside-top20 rows for later review, not automatic approval. Some are still held by older protected-family rules. No sweeping edit to low-impression or unreported pages is performed.

## Verification

- Fresh full `bash build.sh`: pass with205/205 ranking checks, zero protected signature drift.
- Catalog tier **84/84**; indexing tier **17/17**. Final focused ranking tests **4/4** also cover mutation rejection and allowing current price changes without freezing facts.
- Both source sitemap SHA256 values unchanged;13,746URLs per language,27,492combined. Normal sitemap-purity/sharding checks pass without duplicates. Both built sitemap indexes return direct local200. This is not an exhaustive live27kURL status census.
- Workflow files `.github/workflows/update-catalog.yml` and `.github/workflows/auto-index.yml` remain byte-identical, so existing inputs, schedules, secret references, runner setup and submission behavior remain unchanged. Their local indexing contracts pass; no workflow is manually dispatched.
- No production deployment, GSC/IndexNow submission, supplier fetch or orders-API call was performed. Skip-ci publication deliberately prevents automatic deployment; source protection is not proof that the new guard is deployed live.

## Reproduce / failure handling

In an isolated current-source checkout run `bash build.sh`, `node scripts/run-tests.cjs catalog`, and `node scripts/run-tests.cjs indexing`. To check the built ranking projections directly run `node scripts/audit-spanish-ranking-protection.cjs`. Unit fixtures prove title/H1/body/headings/canonical/language/redirect mutations fail. The committed baseline must not be regenerated automatically when a check fails. Diagnose intended vs accidental changes and obtain explicit review before any new baseline; do not alter the protected ranking copy to chase an optimization score.

The preexisting broader Cycle112 historical source-count discrepancy remains outside this scoped change; this report is not a fully-green complete historical-CI certification. Dirty root files and raw index are preserved through isolated worktree validation and alternate-index publication.
