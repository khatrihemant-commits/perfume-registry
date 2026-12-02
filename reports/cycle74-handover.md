# Cycle74 handover

## Baseline and live limits
PR186 merged **2201e308fb538aa7cf0fe5241e52c83ae9ccd70a** after corrected head cd0cd8e2 passed remote regression run [46968009763](https://github.com/khatrihemant-commits/perfume-registry/actions/runs/46968009763); product-cls skipped. Cycle74 archive/temp index starts at that merge. Original local HEAD stays 8ad88faa8aa8162e7b4dbdf26f96732caaa833f8. All **26,063 original file hashes** and original index bytes were reverified unchanged after release audits. No checkout/reset/staging of original edits.

Live guide hubs now show categorized 276-guide presentations; the deployment marker still identifies PR185 cbc4f81f, not PR186. Spanish Versace extraction does not establish hydrated H1 parity. **No forced deployment and no full live-parity claim.** See cycle74-live-parity.md.

## Upstream findings
See **cycle74-upstream-attributes.md/json**. Raw supplier CSV/unabridged description/spec snapshot unavailable; no FTP or credential access performed. Normalizer keeps literal TYPE/Size but truncates DESCRIPTION near 220 characters; unmapped columns/remainder would be omitted, actual lost upstream coverage unknown. Among 11,448 retained records: 1,372 prose note-label mentions, 2 accord-colon mentions, 5,143 ellipsis-truncated descriptions, zero structured notes/accords and zero explicit mL tokens in retained relevant fields. These are not verified note pyramids. No catalog enrichment, unit inference or supplier-data rewrite.

## Guide coverage
Seven existing authenticity owners upgraded for **Creed, Dior, Versace, Carolina Herrera, Burberry, Paco Rabanne and Afnan**. Added missing **Maison Alhambra authenticity** and **Maison Alhambra vs Afnan exact catalog comparison** owners with EN/ES pages. Each of nine articles has 12 distinct eligible catalog items, visible facts-only comparison, direct buyer Q&A, standalone Article headline matching H1, ItemList and FAQPage. New-owner maximum Jaccard overlap 0.09524 and 0.33334 against 12,492 existing language-pair owners (plus the first new owner for the second check). Comparison selects six listings per house. Frozen prior guide-owner memberships preserve existing cohorts.

All four rendered 2024/2025 references in the active library were reviewed: retained URL continuity, first-publication history and two explicitly dated historical Reddit sources. They are not current-year recommendations and were intentionally retained. Upgraded/new titles and modification dates use 2026. Source-date history was not rewritten. House priorities came from the owner, not invented Ads/GSC volumes.

Missing notes remain **Not verified / No verificadas**. Literal sizes/format only; no performance ranking by concentration, converted mL, authenticity assurance or warehouse claims. Shipping remains free US at $50.00+, $7.95 below; no single under-$50 item qualifies by itself. No new production dependencies/workflows, paid indexing, submission, billing or secret changes.

## Strict sequential local release results
One uninterrupted clean build: **PASS**, never repeated. Then, in order:
1. **4 XML shards**, EN 10,000 + 2,494; ES 10,000 + 2,494. **24,988 canonical GETs all 200**, all 24,984 prior canonicals retained; reciprocal EN/ES/x-default, no canonical redirects/noindex errors. **4,778,410 internal anchors**, zero malformed links or remaining internal redirects/errors.
2. **209,971 historical patterns**, all prior 209,963 retained plus eight additive slash/case forms: 1,426 HTTP200 + 208,545 HTTP301; 4,106 final-target checks; **zero failures**.
3. **130 Chromium route/viewport checks** at 390×844 and 1440×1000: PASS, one visible H1 and no viewport overflow, including all 18 upgraded/new guide routes and Spanish Versace. **23 protected hashes PASS**, approved historical Worker-boundary reversals PASS, **entire Worker byte-identical to PR186 merge**, **PDP startup 88,893 bytes** unchanged.

Then **65/65 postbuild regression tests PASS** (including affected cardinalities, new rendered/schema/contextual tests and prior boundary tests). Earlier scoped tests: 19/19 PASS. A separate overly broad prebuild test invocation reached built-asset tests before public existed and failed on absent assets; no assertions were weakened; those files passed after the single build. See local logs under .git/cycle74-*; tracked verification/browser/coverage/upstream/contextual reports accompany this handover.

The recovery stash is absent. The historical owner waiver applied only to PR181; Cycle74 does not extend it or certify stash restoration/preservation. Local build/tests are not live deployment, field CWV, checkout/payment, indexing, ranking, CTR, supplier-authenticity or warehouse certification.

**Delivery: draft PR only. Do not merge Cycle74 without subsequent review and green remote CI.**
