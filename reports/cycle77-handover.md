# Cycle77 — approved consent bridge and tag-ready conversion dedup

## PR189 merge and isolated baseline
PR189 head **1a4d8de03a9516a458f939e9ecdd10f600afbede** passed remote regression run [47016910250](https://github.com/khatrihemant-commits/perfume-registry/actions/runs/47016910250); product-cls skipped. Marked ready and merged as **7ff74ca5dd730f398259b676fd8a9c65f369c7c6**. Cycle77 archive/temp index and commit-tree parent use that merge. No original checkout/reset/index/HEAD changes.

## Live production parity: observed propagation, bounded claims
Initial post-merge retrievals showed PR188 marker, 24,996 declared URLs and 282-guide hubs. A later actual HTTPS recheck advanced to:
- Public marker **7ff74ca5dd730f398259b676fd8a9c65f369c7c6**, exactly merged PR189.
- Live manifest **25,000 URLs**, four shards: EN **10,000 + 2,500**, ES **10,000 + 2,500**, matching baseline declared byte sizes.
- `/guides` and `/es/guias`: **284 guides**, including both Cycle76 comparisons.
- Master sitemap extraction references all four shards; Spanish index references its two shards.

**Marker, manifest counts and hub inventory now agree with PR189 live, without forced deployment.** This is not a fresh raw-XML enumeration or exhaustive live GET of all 25,000 URLs. `/es/marca/versace` still extracts storefront/catalog body despite its brand title; **actual production-browser hydrated brand H1 remains unverified**. Local browser results are not production evidence. See `cycle77-live-parity.md`. Cycle77's unmerged fix is not claimed deployed.

## Explicit approval, minimal reversible production scope
Before edits, the owner selected **Approve bounded implementation** for the opened proposal with exact baseline hashes and test plan. See `cycle77-conversion-fix-proposal.md` and `cycle77-approval.json`.

Only existing production files changed:
1. `assets/ecommerce.js`: transient purchase reservation; dispatch/release bookkeeping only. Existing normalization, Stripe verification, cart/payment behavior retained.
2. `assets/google-ads-purchase.js`: consent/readiness-aware purchase/conversion dispatch and per-event replay state; bounded transient pending queue, enhanced-data default denial maintained.
3. `assets/pdp-delivery.js`: uses shared consent/loader ownership, retains explicit consent-gated PDP optional tags and restores only a valid saved grant.
4. `build.sh`: one build-output injection step before validation.

New files: `assets/google-consent.js` and `scripts/inject-google-consent.cjs`; supporting tests/reports/audits only. **No pinned-file hash exception used: all 23 remain exact.** Worker and Spanish adapter entirely unchanged, as are index.html, core.js, checkout-gateways.js, app-v2.js, source PDP generator, all order/payment/auth/admin/Shorts code and dependencies. No tag ID/label, shipping, pricing, CSP, redirect or PDP config change.

Correction to the original task premise: inspected shop setup did **not** already have explicit Consent Mode defaults. The approved build-only bootstrap now sets analytics_storage, ad_storage, ad_user_data and ad_personalization to denied **before** existing Google config/loader. Tagged public shells only; private/admin/untagged standalone guides excluded.

## Remediation behavior and limits
- Explicit Accept updates shared consent and calls the enhanced adapter grant API, including late adapter initialization. Essential-only denies/revokes it and discards pending analytics. Valid saved choices restore at DOM-ready; corrupt/missing/blocked storage never infers consent. No raw customer data saved by the bridge.
- Shop retains eager Google loading under default denial; PDP external loading remains gated behind explicit/valid saved grant. gtag queue-stub presence is not tag readiness. Loader failures create no durable dispatch marker and only another explicit Accept retries the pre-dispatch load.
- `claim` no longer permanently marks a purchase before the tag is ready. Purchase and Ads conversion track invocation separately, supporting both existing gateway call orders and partially completed pairs/reload replay. Legacy markers retained; blocked storage uses memory dedup.
- Pending consented events are in memory only, capped at **50 transactions/document** and **10 minutes** when checked/flushed; caller user_data/callback closures are not retained. Pre-consent events are not queued for later grant. No blind post-invocation retry after ambiguous tag errors.
- `invoked`/`dispatched` markers mean client invocation, **not Google receipt, attribution or count**. No callback/timeout is treated as acknowledgement. Navigation before dispatch may still lose pending events; fail-closed caps/consent/loader restrictions can reduce measurement. No exactly-once guarantee or server upload fallback.
- No real charges, payment captures/confirms, real conversions, Google endpoint calls, customer-data access, Ads/GA4 account changes, paid indexing or submissions. The reported 2,613 clicks/one conversion still has no established causal explanation. Legal consent adequacy is not certified.

Full implementation notes/remaining limits/reversal: `cycle77-conversion-fix.md`. Restore the three analytics assets and build.sh from merged PR189 and remove the two new bridge/injection files to reverse; no Worker boundary/hash rebaseline needed. Historical Cycle76 reports remain immutable; its source-hash regression test now recognizes only the exact approved before/after ledger, retaining strict checks for all other sources.

## Single clean build and strict sequential release verification
**One uninterrupted clean build PASS**, never repeated. A single release audit then passed in order:
1. **25,000 canonical GETs all direct HTTP200**, all prior 25,000 retained; 12,500 EN + 12,500 ES; four published shards **10,000 + 2,500 per language**, reciprocal hreflang, no canonical/noindex failures. **4,780,748 internal anchors**, zero malformed or remaining public internal redirect/error targets.
2. **209,995 historical patterns**, all prior preserved with no added URLs/variants; **1,426 HTTP200 + 208,569 HTTP301**, **4,106 final-target checks**, zero failures.
3. **158 Chromium route/viewport checks** at 390×844 and 1440×1000: PASS, one visible H1/no viewport overflow, including local Spanish Versace. Then **8 additional mocked conversion-browser scenarios** (EN/ES shop/PDP × mobile/desktop): default denial before config, PDP no eager tag, denial suppresses purchase, grant permits one purchase+conversion per gateway hook, duplicates/reload replay suppressed, revocation suppresses new conversion. Google loader fulfilled with an inert local mock; all other external/non-GET/HEAD requests blocked. No payment execution.
4. **23 protected hashes PASS**, exact approved historical Worker reversals PASS, **entire Worker and Spanish adapter byte-identical to merged PR189**, PDP startup config **88,893 bytes unchanged**.

Reports: `cycle77-verification.json`, `cycle77-mobile.json`, `cycle77-conversions.json`. Existing historical git object was available before the build/audit; no interrupted/resumed phase.

Scoped prebuild checks passed, including the six new consent/dispatch tests and affected old fixtures. After release phases: **489/489 CI-profile tests PASS**, **28/28 additional guide/discovery tests PASS**. Supplemental expiry/callback assertions were then added to the same six unit tests and **6/6 PASS** again, with no production edits/rebuild/release-phase repeats. Historical fixture expectations were updated to explicitly model grants/readiness and transient-vs-dispatched markers; consent and duplicate assertions were strengthened, not bypassed.

## Original workspace and delivery
All **26,063 original file hashes**, local HEAD **8ad88faa8aa8162e7b4dbdf26f96732caaa833f8**, original index bytes and all 23 pinned source hashes reverified unchanged after verification; see `cycle77-preservation.json`. No unrelated original edits staged/committed; only isolated source/temp-index tree delivered on the fixed active branch.

Recovery stash remains absent. Historical waiver was PR181-only, not renewed, and no stash restoration/preservation is claimed. No field CWV, payment, Google receipt/rankings/CTR or exhaustive-live-crawl certification.

**Draft PR only.** Outstanding: remote CI for this new head, review of the approved analytics diff, owner-authorized production Tag Assistant/GA4/Ads receipt and consent/account reconciliation, actual production-browser hydrated Versace H1, and (if required) a full raw live shard enumeration. Do not merge Cycle77 without review and green remote CI.
