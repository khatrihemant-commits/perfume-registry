# Cycle 52 — exact-record buyer paths and bounded Worker payload

## Release state and scope

Builds on Cycle50 PR169 (`0928bfaf`) and Cycle51 PR170 (`4bbf65c2`, source `155c84c8`) on the active branch `arena/d0da5aa2-perfume-registry`. **Cycle52 changes are saved source only: uncommitted, unmerged and undeployed.** No merge or deployment authorization is implied by this implementation request. Existing recovery stash remains untouched.

All **141 existing brand identities / 282 EN+ES canonical pages** remain in scope. Preserve older Spanish `/es/marca/` routes, newer `/es/brand/` routes, English aliases, existing MFK alias, original hub objects and sitemap inventory. No new brands or route migrations. Existing Cycle50/51 ten-question Preserve-Merge-Fill output remains unchanged, rather than receiving another generic rewrite.

## Review findings and targeted changes

### 1. Exact-record comparison shortlist

Cycle51 already exposed catalog facts, a five-row snapshot, a stock/value summary, policy terms and direct links. Its product links did not provide a compact view of the differences between the catalog entry-price reference and eligible per-ounce reference.

`scripts/lib/brand-selection-path.cjs` now generates a bounded **Compare exact {Brand} listings** section:

- Prefer at most three existing explicitly confirmed in-stock facts, already ordered by catalog retail price; confirm the selected record again before ordering. This is not a bestseller or scent recommendation.
- Without explicit stock evidence, use the catalog entry-price and eligible per-ounce reference records, **deduplicated by listing ID**. Do not call these in-stock picks.
- Each row links directly to the exact canonical PDP and exposes the supplied title, USD catalog item price, format, size, condition/packaging evidence and availability qualification.
- Shortlist selection is deterministic and bounded to three records; missing, unsafe-title, duplicate, invalid-price and empty choices do not produce fabricated rows.
- Preserve category, concentration guide, size/tester/set checklist and two related-brand links. Related brands share catalog categories; no scent equivalence or brand affiliation is implied.

In the current snapshot, **22 hubs have one distinct reference and 119 have two**, totaling 260 shortlist rows per language. No hub currently has explicit in-stock evidence. Synthetic fixtures cover the three-confirmed-listing branch, inactive/archived exclusions, contradictory statuses, missing evidence, empty data and escaped HTML.

The section is integrated into `brand-catalog-snapshot.cjs` and the existing build hook, not computed by the Worker or added only after hydration. Initial EN Worker and generated Spanish HTML contain it, and client replacement uses the same generated snapshots. Ordinary anchors work without JavaScript. The original snapshot remains a five-row table; no extra FAQ or Product/Offer schema is added.

### 2. Reduce unused edge payload

The EN Worker consumes only `BRAND_FAQS.snapshots[slug].en`. Spanish SSR obtains its HTML from localized SEO shards, while client config legitimately needs both languages. The edge FAQ module previously retained a full second copy of Spanish snapshot HTML that its consumer never used.

`scripts/generate-brand-faq-worker.cjs` now exports **EN-only snapshot entries for the edge module**, preserving the same import/property contract. Browser snapshots and generated Spanish shards remain bilingual. Tests check every edge snapshot against its EN source and explicitly verify that ES snapshot output still exists. Exhaustive ES raw-response tests establish that localized SSR does not depend on the removed copy.

| Artifact | Cycle51 bytes | Cycle52 bytes |
| --- | ---: | ---: |
| Edge FAQ/snapshot module, uncompressed | 1,613,999 | **1,248,921** |
| PDP startup config | 88,893 | **88,893** |
| Full brand-capable browser config | 3,533,825 | 3,776,720 |
| Full EN+ES snapshot JSON | 919,734 | 1,162,629 |

Edge payload is **365,078 bytes smaller (22.6%)**, even after adding the shortlist. Full brand/browser and Spanish payload growth is disclosed rather than presented as a PDP reduction. PDP startup is unchanged, below both the 100KB audit assertion and the **unchanged 220,000-byte ceiling**. The new build-only selection code and HTML are excluded from PDP startup.

### 3. Harden presentation-only stock evidence parsing

`brand-paa.cjs` previously looked up availability labels on an ordinary object. Inherited property names such as `toString` or `constructor` could therefore be mistaken for a supported label in synthetic/future data. The presentation evidence parser now uses an explicit `Map` allowlist for `in_stock`, `out_of_stock`, `pre_order` and `backorder`.

Unsupported labels alone, objects, missing values and string booleans remain unknown; a valid explicit boolean remains usable when no recognized label contradicts it. Conflicting explicit boolean/label evidence remains unknown. This changes **brand-presentation evidence parsing only**, not storefront stock policy, warehouse inventory, pricing or orderability. Current catalog facts and all FAQ answers remain unchanged.

## Factual boundaries and competitive clarity

`products.json` still has **11,448 records and no stock/availability/quantity fields**. The hub matcher unions sum to **8,380 listing memberships**, all with unknown stock evidence, not warehouse quantities or unique fragrances. Zero explicit confirmations is not sold out. Current entry highlights and shortlists are catalog-price references, never invented cheapest-in-stock products.

The existing snapshot continues to expose listing count, explicit stock/unknown count, concentrations/formats, independent supplied oz/ml ranges and retail-price range. Existing summary exposes boxed/tester/unboxed/set and missing-condition counts; labels can overlap. Retail Box is recognized only from supplied wording, never assumed for an unlabeled record. A label does not establish a cap, seal, contents or physical condition before checking the selected item.

The earlier owner-approved existing-guarantee-only decision remains in effect. We retain the 100% authenticity guarantee but do **not** invent established US-discounter sourcing, no-expired-stock, universal condition disclosure, tester-content equivalence or batch verification. Shipping remains free to the US from $50 / $7.95 below; returns remain within 30 days of delivery for unopened original-condition items, with customer-paid return postage. Existing concise order terms and policy links remain intact, without inserting boilerplate into each FAQ slot.

No new notes, wear times, sillage, founder/history facts, dupe/clone comparisons, sales rankings, competitor price advantages, conversion lifts or search/PAA/rich-result placements were claimed. Competitive differentiation here means clearer, exact-record purchase choices and transparent evidence gaps, not unsupported comparisons with other retailers.

## SSR, schema and indexing

Existing exhaustive checks cover all **282 raw canonical EN/ES responses** for:

- Ten nonduplicate visible Q&As with one FAQPage matching Question/acceptedAnswer text 1:1.
- One five-row snapshot, one stock/value summary and one bounded shortlist with crawlable PDP links.
- Category/guide/related-brand/policy links, correct canonicals and reciprocal hreflang.
- Local canonical `index,follow,max-image-preview:large`; existing query and empty-brand handling remains unchanged.

Cycle51 SHA-256 tests continue pinning the complete merged EN/ES FAQ text. Cycle50 word-limit, prohibited-claim, preservation, client-rerender and asynchronous Spanish schema-race tests remain intact. No non-brand schema policy changes.

### Production evidence limit

A production text fetch of `https://www.perfumeregistry.com/brand/chanel` succeeded with title `Chanel fragrances | Sizes & Formats`, but the extraction exposes neither raw robots meta nor HTTP headers. A direct `curl -I --max-time 15` again failed with `SSL_ERROR_SYSCALL` (`/tmp/cycle52-live-error.log`). This does not confirm deployed Cycle50/51 content or production robots.

**Production directives on all hubs remain unconfirmed, not passed.** No deployment or network-access safeguard was bypassed. After an authorized deployment, audit actual GET/HEAD responses for both old/new route families and all canonical hubs, inspect robots meta and any X-Robots-Tag, verify one FAQPage/table/summary/shortlist and follow the live links. Local Miniflare/jsdom evidence is not production indexing evidence.

## Worker and system boundaries

Per-brand aggregates remain build-precomputed with O(1) lookup by slug. The new shortlist is bounded build-time work. Existing catalog index initializes once per immutable snapshot and reuses cached per-hub arrays; the inherited all-hub warm-cache test and full-scan aggregate comparison remain enabled. Product rendering remains O(matched listings), and output serialization remains O(output length).

Reducing static edge payload and testing cache behavior does **not** certify production CPU, 128 MB isolate memory, TTFB, conversion performance or browser layout. These require actual deployment metrics; no such measurement is claimed.

Checkout, Stripe intent creation/confirmation, pricing formulas, stock policy, auth, store policies, every `admin.html` workflow, catalog records, orders/backends, vouchers, emails, webhooks and scheduled jobs are untouched. No external dependencies, paid services, new GitHub Actions workflows or billing changes. No secrets added or printed.

## Validation

- Fresh `bash build.sh`: **PASS** (`/tmp/cycle52-build.log`).
- Four new targeted tests: **4/4 PASS** (`/tmp/cycle52-target.log`).
- Edge generator `--check` and `git diff --check`: **PASS**.
- Fresh full lean `node scripts/run-tests.cjs ci`: **324/324 PASS across 70 files**, zero failures/skips/cancellations, 423608.190271 ms (`/tmp/cycle52-lean.log`). All prior 320 cases retained plus four Cycle52 regressions.
- Repeated generation left config, facts, snapshots, edge module and PDP-config SHA-256 hashes unchanged (`/tmp/cycle52-hashes.txt`). Final edge generator, diff and protected-path checks PASS. Catalog facts and sitemap files are byte-identical to HEAD.

New tests cover all 282 localized shortlists against actual records, confirmed/contradictory/inactive/archived/empty/escaping fixtures, strict stock label allowlisting, EN-only edge export completeness and size reduction, and unchanged PDP guardrails. Existing all-hub raw SSR tests additionally assert unique bounded shortlist rows and ordinary PDP anchors. All prior tests remain; the 60-second per-file timeout was not increased and no tests were disabled or skipped.

## Handover checklist

1. Review exact-record row wording and unknown-stock qualification on representative old/new EN/ES hubs.
2. Review fresh full-suite and deterministic generation evidence before any commit/PR.
3. Obtain explicit merge/deploy authorization; this implementation request does not provide it.
4. After an authorized release, verify real production robots, link destinations and runtime metrics before making live performance/indexing claims.
