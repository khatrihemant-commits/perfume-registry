# Cycle 50 — preserve-first ten-question brand catalogs

## Release state

Implemented on `arena/d0da5aa2-perfume-registry`, on top of Wave 5 source `c019345143c1bd8146eb9d79687c9a8b0d01ed4d`. **Saved source changes only: not committed, merged, deployed, or production-live-verified.** No merge/deployment authorization was used. This handover supersedes the intermediate four-question Cycle 50 implementation; its original validation does not prove the ten-question expansion.

The recovery stash `Preserve stale base workspace before Cycle50 recovery` remains untouched. Existing locked script dependencies were installed; no dependency, workflow, paid service, or billing changes were introduced.

## Final scope

- **141 unique existing brand identities / 282 canonical EN+ES pages / 1,410 questions per language**. The hub object also retains the existing MFK alias; it is not a new brand. Original hub objects remain pinned against `scripts/data/cycle50-hub-baseline.json`.
- Preserve existing English aliases, older Spanish `/es/marca/` canonicals and newer `/es/brand/` canonicals. No new brand routes or sitemap inventory.
- Ten distinct primary catalog intents: lineup/context, gender, concentrations/formats, sizes, travel/minis or smallest volume, sets or eligible per-ounce value, packaging, catalog price range, verified in-stock entry or explicit unknown status, and authenticity/order terms.
- Existing verified question wording takes precedence over new generic questions. Compound questions are split into distinct intents. Overlapping historical questions are consolidated into a preserved representative; verified supporting facts are retained, not duplicated into additional questions.
- First sentences name the brand and have 40–60 words; there is at most one supporting sentence. Authenticity/order answers total 45–55 words. The historical MFK abbreviation remains in its preserved question, while the answer uses the complete brand name.
- This is **PAA-style**, not a report of a current Google PAA scrape, placement, ranking, or rich-result eligibility.

## Preservation, provenance, and stale-answer corrections

Independent inputs are retained, not regenerated to hide changes:

1. `scripts/data/cycle50-original-faqs.json`: pre-Cycle50 questions/answers.
2. `scripts/data/cycle50-existing-four.json`: intermediate four-question EN/ES implementation.
3. `scripts/data/cycle50-historical-spanish.json`: historical translations, plus explicit translations for the older Calvin Klein material.
4. `scripts/data/cycle50-historical-preservation.cjs`: reviewed historical intent assignments.
5. `docs/seo-cycle-50-preservation-audit.json`: per-question decisions for both inputs and final intent assignments.

Audit totals (English source questions; corresponding Spanish preservation checked):

| Decision | Count |
| --- | ---: |
| Preserve intermediate question, upgrade answer | 143 |
| Split overlapping compound question | 282 |
| Merge intermediate question into preserved historical representative | 139 |
| Preserve historical question, tighten/update answer | 483 |
| Merge overlapping historical intent | 5 |
| Merge or replace historical guardrail topic | 130 |

Thus **626 source question texts per language** survive verbatim; the remaining final questions fill distinct intents. The 130 replacement decisions concern historical preference/ranking/scent/performance, generic guidance, or related topics consolidated into the grounded matrix and existing guide links; inspect the per-question audit rather than treating all old prose as verified product evidence.

Examples of retained bespoke wording include Fragluxe CUBA miniature/body-spray questions, Al Haramain edition/tester questions, Calvin Klein Beauty sizing, Rasasi Entebaa packaging, and Cartier/Hermes independent-retailer questions. The 12 already sourced heritage questions remain as brand-context questions, with current lineup counts/title examples in their supporting sentence. Their historical facts and source URLs remain in `scripts/data/brand-expansion49.json`; **no new history facts were invented or researched for this expansion**.

Preservation does not freeze stale claims. The current catalog no longer identifies a Demeter Pomegranate tester or a separately labeled unboxed Coastal Pour Femme record. Those specific questions are retained, but the answers now disclose the evidence limitation instead of repeating the obsolete assertion. Missing records are not called sold out or discontinued. Merged Fragluxe Lovely One, Rasasi Tobacco Blaze, and Hermes deodorant facts remain in the relevant supporting answers.

## Stock and policy boundaries

`products.json` has **11,448 records and no stock/availability/quantity fields**. Consequently:

- No catalog membership or price is treated as proof of stock.
- All hubs report zero *explicitly confirmed* in-stock records and disclose their unknown records; zero confirmation is **not** a sold-out claim.
- All 141 hubs have a verified **catalog entry price**, not a verified in-stock recommendation.
- No cheapest-in-stock title or in-stock top pick is fabricated. The generator supports explicit stock evidence and tests conflicting/missing states independently; it does not change storefront availability policy.

Owner's existing-guarantee decision remains in effect: publish the existing 100% authenticity guarantee, not unverified US-discounter sourcing, no-expiry, universal condition disclosure, tester-content equivalence, cap/seal, or batch-code claims. US shipping remains free from $50 / $7.95 below; returns remain 30 days from delivery, unopened/original condition, customer-paid return postage. Existing policy links are used.

Checkout, Stripe, pricing formulas, stock policy, auth, admin workflows, catalog records, order integrations, vouchers, emails, webhooks, and scheduled jobs are unchanged. Non-brand schema rules are unchanged; brand FAQPage is explicitly required by this request.

## Facts, snapshot, and links

`scripts/lib/brand-paa.cjs` uses a build-time normalized brand index and exact matcher unions, active/archive filtering, and per-hub ID deduplication. Facts are emitted to `assets/brand-paa-facts.json`:

- 8,380 matched listing memberships summed across hubs, not warehouse quantities or unique fragrances.
- Exact gender and concentration/format counts; supplied format labels are not assumed oil percentages. Generic Perfume Spray is not relabeled Parfum.
- Independent positive simple oz/ml ranges and common supplied size labels; no unit conversion or addition of mixed set components.
- Travel grouping requires an explicit travel/mini/roll-on label or a simple volume at most 1 listed oz / 30 ml. **92 hubs** have such records; others get their smallest comparable supplied volume.
- **29 hubs** have explicit set labels. Other hubs receive their lowest eligible per-ounce listing using the unchanged `ProductUnitValue.facts` eligibility/calculation, not an improvised conversion. All 141 hubs have at least one unit-eligible record; the set-free branch applies to 112.
- Explicit tester/unboxed/boxed counts plus missing condition-label count; labels can overlap and are not promises of physical packaging or contents.
- Existing retail-price min/max, lowest catalog entry, explicit-stock subset, safe actual title examples, and eligible unit-value minimum.

`scripts/lib/brand-catalog-snapshot.cjs` precomputes `assets/brand-paa-snapshots.json`. Each brand has one compact five-row snapshot table: total listings, explicitly confirmed stock/unknown count, concentrations/formats, supplied size ranges, and catalog price range. The table is followed by a qualified catalog entry-price highlight, real PDP links, relevant category links, concentration and size/tester/set guides, and two related-brand links selected by shared catalog categories. Related brands are **not** claimed scent alternatives.

## SSR/client/schema and runtime architecture

- Build order: existing hub generators → Cycle50 facts/preservation/FAQ/snapshot generation → edge FAQ module / Spanish SEO records / existing PDP-config split.
- EN Worker reads a precomputed snapshot by hub key; Spanish initial HTML contains the localized precomputed snapshot. Neither requires browser rendering for the ten Q&As, table, entry highlight, or links.
- Browser config exposes Spanish FAQs and EN/ES snapshots as non-enumerable FAQ properties; the edge module keeps the existing single import contract and a non-enumerable snapshot property.
- Each raw canonical response contains exactly **one FAQPage** with Question/acceptedAnswer text equal to visible Q&A text. No new Product/Offer schema is added by the snapshot.
- Client rendering replaces stale SSR FAQ/snapshot nodes, owns `ldBrandFaq`, and clears brand content/schema on navigation away. Asynchronous Spanish metadata omits its FAQPage when the client-owned FAQ exists, preserving the other schema nodes.
- Worker catalog lookup builds normalized brand buckets once per immutable cached catalog snapshot, caches per-hub matcher results, and reuses warm arrays in O(1). Aggregate arithmetic and related-brand selection are build-time work. Rendering product cards remains O(matched listings); this is **not production CPU/memory certification**.
- PDP startup still uses the existing route-scoped lean config: **88,893 bytes**, below the unchanged **220,000-byte** ceiling and the audit's 100KB assertion. Full brand FAQ/snapshot prose is excluded from PDP startup. Full brand config is approximately 3.10 MB; edge FAQ+snapshot module approximately 1.18 MB uncompressed. No claim is made that these full brand-only payloads are PDP payloads.

## Validation and evidence limits

- Fresh `bash build.sh`: **PASS**, `/tmp/cycle50-ten-build.log`.
- Exhaustive targeted Cycle50 checks: **7/7 PASS**, `/tmp/cycle50-ten-target-final.log`: all 282 raw canonical SSR responses, all 282 client rerenders, visible/schema parity, one snapshot with exact generated values and links, preservation/intent uniqueness, catalog arithmetic, guarded stock states, heritage preservation, word limits, async Spanish schema race, warm index identity, and PDP startup ceiling.
- Full final lean `node scripts/run-tests.cjs ci`: **315/315 PASS across 68 files**, zero failures/skips/cancellations, 426762.342126 ms; `/tmp/cycle50-ten-lean-final.log`. This preserves all prior 313 cases and adds two preservation/aggregate regressions. The previous 313-test pass applied only to the four-question implementation and is not substituted for this result.
- Repeat generation left SHA-256 hashes unchanged for full config, facts, snapshots and PDP config; `/tmp/cycle50-ten-hashes.txt`. Edge generator `--check` and `git diff --check` pass. No protected commerce/admin/policy, package/lockfile or workflow files appear in the changed-path audit.
- EN/ES SSR tests remain split to honor the unchanged 60-second per-file timeout; tests were not disabled or skipped and the timeout was not raised.
- Local source/build Worker responses show `index,follow,max-image-preview:large` on canonical nonempty brand hubs; query/facet noindex remains intact. Empty-brand fixture behavior from the earlier local check remains noindex in meta/header.
- **Production robots, deployment, indexing, browser performance, and Cloudflare CPU/memory limits were not independently live-verified.** No deployment was attempted. Sitemaps remain 11,875 EN / 11,874 ES canonical entries.

### Release checklist

1. Review the preservation audit and rendered examples, especially stale-answer corrections and unknown-stock qualification.
2. Review source diff and final lean-test result; keep the recovery stash separate.
3. Obtain explicit commit/PR/merge/deploy authorization as applicable; none is implied here.
4. After an authorized deployment, GET and HEAD representative old/new EN/ES canonicals, verify actual meta/header robots and one FAQPage, then check PDP/checkout/admin smoke tests and real runtime metrics before making production claims.
