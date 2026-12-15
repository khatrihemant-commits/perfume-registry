# Cycle87 — comparison and hub parity

## Base and live limitations
PR #199 was verified green (run 47411324710; regression SUCCESS, optional product-cls SKIPPED), marked ready and merged as **3b4a174bf0a082f1fb1be0b0409b7cf5ddc8cb92**. All work uses an isolated archive of that merge and an alternate index.

Postmerge live GET attempts for /guides, /es/guias, /es/marca/versace, /brand/lancome and /.well-known/indexing-deployment.txt all failed with TLS EOF. Deployment propagation is **unverified**, not certified failed; no forced deploy or indexing submission. See cycle87-live-parity.json.

## Exact changes
- Final normalized contextual inventory: **1211 → 1094**, **117 repaired**, across 286 existing bilingual owners. All 22 selected pairs now have zero gaps.
- Generator-stage inventory before final canonical alias normalization: 1222 → 1105. These are separate stages, not competing final totals.
- 117 contextual destinations added to 22 Spanish guide pages; 50 prominent guide/SKU anchors on 14 brand routes (seven bilingual pairs). No new URLs, slugs, cohorts, ranking claims or performance claims.
- Seven canonical hub slugs verified against the catalog/directory: Creed, Parfums de Marly, Yves Saint Laurent, Dior, Chanel, Giorgio Armani and Tom Ford. Guide associations require existing source evidence. Guide and listing are explicitly independent inspection paths, not a claim the guide compares that exact SKU.
- Hero insertion preserves **all prior bytes**, including catalog snapshots; no snapshot-contract exception added.
- Four newly featured SKU pairs (548459, 532708, 565966, 463402) receive visible exact merchant identity paragraphs from the unchanged feed projection. Creed546573, Dior545327 and PDM565548 reuse existing reviewed visible identities. Entire Product objects match the merged-base presentation replay for all 14 bilingual listings. This is an exact prepared-choice counterfactual with unchanged merchant records, not a second clean build; scope is explicit in cycle87-product-schema-parity.json.

### Selected guide pairs (normalized contextual gaps)
| Existing owner | Before | After |
|---|---:|---:|
| giorgio-armani-perfume-questions-and-buying-guide | 6 | 0 |
| parfums-de-marly-perfume-questions-and-buying-guide | 1 | 0 |
| yves-saint-laurent-perfume-questions-and-buying-guide | 6 | 0 |
| tom-ford-perfume-scents-value-and-buying-guide | 6 | 0 |
| dior-perfume-miss-dior-versions-and-buying-guide | 6 | 0 |
| creed-aventus-scent-price-and-buying-guide | 6 | 0 |
| 10-luxury-designer-cologne-clones | 6 | 0 |
| best-gift-set-fragrances-under-75 | 6 | 0 |
| club-de-nuit-intense-man-vs-aventus | 6 | 0 |
| bleu-de-chanel-vs-dior-sauvage | 4 | 0 |
| ysl-y-vs-ysl-libre | 6 | 0 |
| best-creed-aventus-alternatives-under-50 | 6 | 0 |
| sauvage-edp-vs-sauvage-elixir | 6 | 0 |
| bleu-de-chanel-edp-vs-parfum | 6 | 0 |
| tom-ford-vs-creed | 6 | 0 |
| best-tom-ford-gift | 4 | 0 |
| chanel-vs-dior | 6 | 0 |
| best-chanel-gift | 4 | 0 |
| best-dior-gift | 5 | 0 |
| best-creed-gift | 5 | 0 |
| best-yves-saint-laurent-gift | 5 | 0 |
| best-giorgio-armani-gift | 5 | 0 |

### Hub pathways
| Hub | SKU | Existing guide owners |
|---|---|---|
| creed | 546573 | creed-aventus-scent-price-and-buying-guide, club-de-nuit-intense-man-vs-aventus, best-creed-aventus-alternatives-under-50 |
| parfums-de-marly | 565548 | parfums-de-marly-perfume-questions-and-buying-guide |
| yves-saint-laurent | 548459 | yves-saint-laurent-perfume-questions-and-buying-guide, ysl-y-vs-ysl-libre, best-yves-saint-laurent-gift |
| dior | 545327 | dior-perfume-miss-dior-versions-and-buying-guide, sauvage-edp-vs-sauvage-elixir, best-dior-gift |
| chanel | 532708 | bleu-de-chanel-vs-dior-sauvage, bleu-de-chanel-edp-vs-parfum, best-chanel-gift |
| giorgio-armani | 565966 | giorgio-armani-perfume-questions-and-buying-guide, best-giorgio-armani-gift |
| tom-ford | 463402 | tom-ford-perfume-scents-value-and-buying-guide, tom-ford-vs-creed, best-tom-ford-gift |

## Verification (strictly sequential)
1. Before build: scoped source unit tests **3/3** and Chromium component checks **28/28**. Components only; no production fixture/build claimed.
2. **One clean uninterrupted build**, exit0. No replacement build.
3. Canonical GET/hreflang/links: **25,004 direct200**, 12,502 per language, four sitemap shards; **4,794,232 anchors /25,030 unique targets**, zero malformed or public redirect targets. Protected endpoint requests intentionally skipped by link diagnostics.
4. Historical: **210,003 patterns**, zero errors.
5. Mobile/desktop/protection: existing194 route/viewports,16 PDP,44 Cycle81,48 Cycle82,52 Cycle83,34 Cycle84,80 Cycle85,108 Cycle86 and **144 Cycle87 checks** passed. Visible FAQ answers and full Product.name alignment checked.
6. **Separate CI: 531/531**, zero failed/skipped. A fourth Cycle87 built-ledger/negative-contract test is included here after prebuild component tests.
7. Additional sequential Product comparison: **14/14 entire Product objects unchanged**, all final names visible; initial diagnostic hit the default git output buffer, corrected to a bounded40MB read and rerun successfully (no production edits/rebuild).

## Preserved boundaries
- 23 protected pins; entire Worker and Spanish adapter unchanged; approved analytics/consent sources unchanged; config-product.js **88,893 bytes**. No payment, cart/order, auth/admin, Shorts, stock, KV, dependency, workflow, billing or secret changes. No new Worker exception.
- Free US shipping **$50.00+**, **$7.95 below**; unopened30day returns. Concentration is not a wear ranking; batch codes are not authenticity proof. Missing notes remain Not verified / No verificadas. No inferred oz/ml, notes, stock, similarity or longevity.
- 26,063 original file hashes, local HEAD8ad88faa and raw index match the recorded **Cycle87 starting** baseline. Platform recreation meant raw index differed from the retained Cycle85 baseline at turn start; current baseline was recorded without restoring/writing the original index. Historical Cycle85 stat-cache incident/restoration is not erased by this statement. Only the original PR181 absent-stash waiver is referenced, not renewed or extended.
- No paid indexing, services, dependencies or forced deployments. No GSC/Semrush/rank/field-CWV/live-payment/search/deployment certification. 1,094 contextual differences remain for future evidence-matched batches.

## Evidence
cycle87-before-after.json (exact inserted HTML and previous hero HTML); cycle87-normalized-guide-inventory.json (all286 owners before/after); cycle87-verification.json; cycle87-content.json; cycle87-product-schema-parity.json; cycle87-component-preflight.json; cycle87-scoped-unit.log; cycle87-ci.log; cycle87-clean-build.log; cycle87-release.log; cycle87-workspace-preservation.json; cycle87-live-parity.json; cycle87-pr199-merge.json.
