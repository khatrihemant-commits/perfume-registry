# Cycle 49 second expansion — preflight only

Status: implemented in source after owner selected **defer the seven empty brands**. Created 12 new brand identities / 24 EN+ES URLs; skipped 6 existing identities; deferred 7 absent-catalog brands. Build and local full lean suite pass; not committed, merged, deployed or live-verified for this expansion.

Source snapshot: `7441a5e9`. Reviewed assets/config.js, products.json, scripts/spanish-route-map.json, sitemap.xml, scripts/add-guides-to-sitemap.js, scripts/sitemap-canonical-coverage.cjs, scripts/lib/brand-directory.cjs, and the priority-brand-pages / cycles22-25 regression assertions. Existing baseline: 67 unique brand hubs.

Requested: 25 identities; skip 6 existing identities; 19 potential additions (12 catalog-backed, 7 empty). Approved scope creates the 12 catalog-backed identities, for **79 unique hubs**; no empty-brand routes were added. Counts below are normalized listing records, not unique fragrances or warehouse stock.

| Requested slug | Matching catalog records | Disposition |
|---|---:|---|
| alexandre-j | 14 | New catalog-backed candidate |
| penhaligons | 3 | New catalog-backed candidate |
| acqua-di-parma | 14 | New catalog-backed candidate |
| frederic-malle | 11 | New catalog-backed candidate |
| kilian-paris | 31 | Skip existing identity: /brand/kilian |
| roja-parfums | 28 | New catalog-backed candidate |
| clive-christian | 9 | New catalog-backed candidate |
| nishane | 24 | New catalog-backed candidate |
| ds-and-durga | 6 | New catalog-backed candidate |
| fulton-and-roark | 0 | New candidate; no matching catalog listings |
| boy-smells | 0 | New candidate; no matching catalog listings |
| heretic | 0 | New candidate; no matching catalog listings |
| ellis-brooklyn | 0 | New candidate; no matching catalog listings |
| phlur | 0 | New candidate; no matching catalog listings |
| dedcool | 0 | New candidate; no matching catalog listings |
| xinu | 0 | New candidate; no matching catalog listings |
| givenchy | 65 | Skip existing identity: /brand/givenchy |
| oscar-de-la-renta | 36 | New catalog-backed candidate |
| jacques-bogart | 10 | New catalog-backed candidate |
| hermes | 126 | Skip existing identity: /brand/hermes |
| gucci | 64 | Skip existing identity: /brand/gucci |
| maison-margiela | 39 | New catalog-backed candidate |
| montblanc | 68 | Skip existing identity: /brand/mont-blanc |
| bvlgari | 50 | Skip existing identity: /brand/bvlgari |
| narciso-rodriguez | 37 | New catalog-backed candidate |

## Implemented guardrails and validation

- Do not overwrite the six existing brands or create an alternate Kilian Paris identity. Preserve the first 25-brand rollout and its regression coverage.
- Owner explicitly chose to defer Fulton & Roark, Boy Smells, Heretic, Ellis Brooklyn, Phlur, DedCool and Xinú. No configuration or sitemap entries were created for them.
- Reviewed concise heritage facts are recorded with their source URLs and review date in `scripts/data/brand-expansion49.json`. No notes, performance, comparison or ranking claims were authored. Supplied sizes/formats plus owner-confirmed authenticity/shipping/returns remain the other Q&A sources.
- Extended the deterministic existing generator rather than adding a build dependency. Collision guards reject duplicate identities, existing-brand overwrites and conflicting canonical translations. Compact string-interned row reconstruction retains all runtime non-editorial values and stays below the unchanged startup byte guardrail.
- New EN/ES cards expose exact supplied gender, size, type, price, eligible per-ounce value, explicit condition/packaging where labeled, and catalog-qualified availability. Missing condition is stated as not supplied rather than assumed. Supplied gender is labeled as such even where a listing title/category uses another gender term.
- SHA-256 fixtures pin all 68 existing config keys (67 unique identities plus MFK alias), including hub values and FAQs. All remain unchanged. Prior 25-brand tests retain their 25-brand invariants; aggregate inventory assertions change to 79 only.
- Four new regressions cover baseline/dedup/deferred identities and own-brand Q&A, every new EN/ES GET/HEAD plus ES alias and exact product facts/metadata/schema/DOM, sitemap/AI registration, and EN/ES client re-render for every new brand. No FAQPage or unapproved Review/AggregateRating added.
- Fresh `bash build.sh`: PASS (`/tmp/exp49-final-build.log`, session-local). Full lean `node scripts/run-tests.cjs ci`: **294/294 PASS across 62 files**, preserving all prior 290 tests (`/tmp/exp49-final-lean.log`, 250561.942135 ms). Targeted expansion suite: 4/4 PASS. `git diff --check`: PASS.
- New pages contain 231 catalog listing records (not unique-fragrance or warehouse quantities). Canonical sitemaps contain 11,813 EN / 11,812 ES URLs, with 79 unique brand hubs. PDP config is 219,826 bytes against the unchanged 220,000-byte limit; only 174 bytes of remaining headroom, so future expansion needs further value-preserving compaction.
- Commerce/payment/auth/stock/admin/policy/catalog input and integration boundaries remain untouched; no dependency or workflow additions. Source/local Worker evidence only: no deployment, live HTTP, search indexing, traffic or pixel-level browser certification.
