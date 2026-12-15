# Cycle 51 — buyer paths, catalog extraction and Worker stability

## Release and recovery state

Cycle50 completed and merged through PR169 (`0928bfafcd518970b161922d1c262cf28248c7bf`), source `930e7310`. Cycle51 builds on that source on `arena/d0da5aa2-perfume-registry`. The owner authorized merging Cycle51; this document records **pre-merge source evidence**, not production deployment. Consult the Cycle51 pull request for the final merge state.

At merge preparation the checkout had unexpectedly reverted to base `8ad88faa`, with stale commerce/admin/workflow edits and none of the Cycle51 files. Preserved that entire tracked/untracked state in stash `Preserve stale checkout before Cycle51 merge recovery`, fetched the same remote branch and fast-forwarded to `930e7310`, then restored the Cycle51 implementation from the preceding session's code. Did not apply the stale stash or include unrelated protected-file edits. Reinstalled only existing locked script dependencies with `npm ci`; no dependency changes. Recovered generated artifact sizes match the preceding implementation exactly; the recovered source was independently rebuilt and retested before merge.

No paid services, billing changes, external dependencies or new Actions workflows were added. No deployment or access-control bypass is authorized or performed by this work.

## Scope and competitive intent

Preserve all **141 brand identities / 282 EN+ES canonical pages**, including older Spanish `/es/marca/` canonicals, newer `/es/brand/` canonicals, English aliases and the existing MFK alias. No new brand scaffolding, route migration, sitemap inventory or invented 500-product selection.

The improvement is a shorter factual research-to-selection path: snapshot → stock/value evidence → exact product → categories/guides/related catalog brands → order terms. No competitor prices, price leadership, measured conversion increase, sales ranking, top-500 ranking, Google PAA placement or rich-result eligibility is claimed.

Cycle50 already supplied the five-row snapshot, ten-question FAQ/schema contract, internal navigation and preindexed catalog. Cycle51 adds the missing standalone **In-stock & value summary**, hardens its evidence labels, and extends tests rather than rewriting the FAQs again.

## Buyer-facing changes

Every initial EN/ES Worker response and client brand rerender includes one summary inside the precomputed snapshot:

- Confirmed in-stock, confirmed out-of-stock, other supplied availability, and unknown counts. Unknown is not sold out; catalog records are not live warehouse quantities.
- Exact lowest-priced explicitly in-stock listing **with a usable catalog price** when evidence permits, otherwise a qualified catalog entry price and actual PDP link.
- Supplied entry format, size, condition and packaging labels. Missing condition is explicitly not supplied; a label does not establish a cap, seal or retail box.
- Brand-wide explicitly boxed/tester/unboxed/set counts and missing-condition count, with overlap disclosure.
- Existing-rule lowest eligible catalog price per listed ounce and its PDP link, clearly not a stock guarantee, excluding shipping/tax. No ml conversions or sums of mixed set components.
- One compact authenticity/order-terms panel with native policy links, rather than inserting the same boilerplate into every FAQ answer.

The existing five-row table remains total listings, explicit stock/unknown count, concentrations/formats, separate supplied oz/ml ranges and catalog price range. Relevant categories, concentration guide, size/tester/set checklist, selected PDPs and two related brands remain crawlable links. Related brands share catalog categories, not claimed scent similarity.

### Factual limits

`products.json` contains **11,448 records and no stock/availability/quantity fields**. Across brand matcher unions there are **8,380 listing memberships**, all with unknown stock evidence, not warehouse units or unique fragrances. No current cheapest-in-stock product is invented; all 141 entry highlights are catalog prices. Synthetic fixtures exercise actual `in_stock:true`, false and missing evidence without mutating the catalog or stock policy.

The earlier owner decision to use the existing authenticity guarantee only remains in force. There is no verified basis for US-discounter sourcing, no-expired-stock, universal condition disclosure, tester-content equivalence, seal/cap or batch-code claims, so those claims are omitted. Existing terms remain the 100% authenticity guarantee, free US shipping from $50 / $7.95 below, and returns within 30 days of delivery for unopened items in original condition with customer-paid return postage. No new notes, wear-time/sillage, clone comparisons, founder/history facts or rankings were introduced.

## Preserve-Merge-Fill, SSR and schema

SHA-256 checks pin all 141 merged Cycle50 English and Spanish sets: **2,820 Q&A pairs remain byte-for-byte unchanged**, including reviewed question preservation, translations, brand-naming 40–60-word opening statements and at most one supporting sentence. The existing 45–55-word authenticity/order-answer constraint remains covered.

Each canonical raw response retains **one FAQPage with ten Question/acceptedAnswer pairs equal to the visible Q&As**. No Product/Offer schema is added by the summary. The summary uses semantic sections/headings and ordinary anchors alongside the existing table; non-brand schema behavior is unchanged. Existing client snapshot replacement, navigation cleanup and asynchronous Spanish duplicate-FAQ prevention remain covered.

## Implementation and runtime boundaries

- `scripts/lib/brand-value-summary.cjs`: build-only localized summary, entry-status labels and condition presentation; catalog text is HTML-escaped through the shared renderer.
- `scripts/lib/brand-catalog-snapshot.cjs`: incorporates the summary into existing precomputed EN/ES HTML, shared by Worker, generated Spanish SEO records and client rendering.
- `scripts/lib/brand-paa.cjs`: adds supplied condition and packaging evidence to selected-product facts without changing pricing, stock or unit-eligibility rules.
- Existing build hook regenerates facts, snapshots, browser/edge brand data and Spanish shards; no new runtime service, catalog fetch or request-time aggregate scan.
- `scripts/test/cycle51.test.js`: five new regressions added to the existing lean tier. Exhaustive EN/ES SSR tests also require summary, stock/packaging evidence, unit-value and policy links and ten unique questions.

Arithmetic, minima, packaging and sibling selection remain **build-time work**. Per-slug summary HTML is a direct precomputed lookup. Existing Worker catalog buckets initialize once per immutable snapshot; warm hub lookups reuse arrays. Tests exercise all 141 real hubs × 100 repeated lookups with **one catalog-index traversal**, no full-array request filter and identical returned-array references.

Matched product rendering remains O(matched listings), and serialization remains O(output length). This is not zero CPU or certification of a production 128 MB isolate memory ceiling.

### Fresh-build payloads

| Artifact | Bytes | Scope |
| --- | ---: | --- |
| `public/assets/config-product.js` | **88,893** | PDP startup, unchanged |
| `assets/config.js` | 3,533,825 | Full brand-capable config, not PDP startup |
| `assets/brand-faqs-worker.mjs` | 1,613,999 | Static edge FAQ/snapshot module, uncompressed |
| `assets/brand-paa-facts.json` | 347,598 | Generated facts |
| `assets/brand-paa-snapshots.json` | 919,734 | Precomputed EN/ES HTML |

PDP startup stays below the 100KB audit assertion and **unchanged 220,000-byte ceiling**. Neither summary code nor generated HTML enters PDP startup. Brand payload growth is disclosed, not confused with PDP size. Local tests establish lookup behavior, not production heap, CPU, TTFB or browser-performance certification.

## Production robots evidence and release limits

Exhaustive local SSR tests require `index,follow,max-image-preview:large` for all 282 catalog-backed canonical pages, with correct canonical/hreflang and unchanged query/empty-brand handling.

In the implementation session, a production page-text fetch of `https://www.perfumeregistry.com/brand/chanel` returned title `Chanel fragrances | Sizes & Formats`, but did not expose raw robots meta or HTTP headers or establish Cycle50 deployment. Direct `curl -I --max-time 20` failed with `SSL_ERROR_SYSCALL`. **Production robots therefore remain unconfirmed**, not passed. No network or deployment safeguard was bypassed.

After an authorized deployment, check raw GET/HEAD responses for old/new EN/ES canonical route families, robots meta and X-Robots-Tag, one FAQPage, one table/summary, live internal links and actual runtime metrics. Do not describe local Miniflare/jsdom coverage as production indexing evidence.

## Validation

The original implementation reported fresh build plus 320/320 lean passes. Because the workspace subsequently reverted, merge preparation does not rely on that prior result alone:

- Recovered-source fresh `bash build.sh`: **PASS** (`/tmp/cycle51-recovery-build.log`).
- Recovered targeted Cycle51 tests: **5/5 PASS** (`/tmp/cycle51-recovery-target.log`).
- Recovered fresh full lean suite: **320/320 PASS across 69 files**, zero failures/skips/cancellations, 431284.650197 ms (`/tmp/cycle51-recovery-lean.log`). All prior 315 cases retained plus five Cycle51 regressions.
- Repeated generation left config, facts, snapshot and PDP-config SHA-256 hashes unchanged (`/tmp/cycle51-recovery-hashes.txt`). Final edge generator and diff checks PASS. Protected-file comparison and changed-path audit show no commerce/admin/policy/catalog/dependency/workflow changes.

The five new tests cover byte-identical FAQ preservation, full-scan/index agreement for all hubs, all 282 localized summaries/links, explicit/unknown/out-of-stock/empty/HTML-escaping edge cases, warm-cache reuse and PDP startup. All prior tests remain in the tier; the 60-second per-file timeout is unchanged, no tests skipped or disabled.

Checkout, Stripe creation/confirmation, pricing formulas, stock policy, auth, store policies, all `admin.html` workflows, catalog records, orders/backends, vouchers, emails, webhooks and scheduled jobs are untouched by the Cycle51 diff. Recovery stash remains separate. No production deployment has been verified.
