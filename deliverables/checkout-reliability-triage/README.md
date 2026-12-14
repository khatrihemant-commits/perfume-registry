# Checkout reliability and 93-failure triage

## Decision: FIX FIRST for a payment-reliability merge

**All 93 original failures reproduce on untouched main. None of those 93 was introduced by `e846a13d`.** This is evidence that the bounded analytics patch did not cause those failures, not evidence that checkout is production-ready or that the red suite may be ignored.

**Recommendation: do not merge `e846a13d` as a completed checkout/payment reliability fix yet.** First address the concrete legacy payment/transaction-identity issues below and pass authorized staging acceptance. The audit found no new checkout runtime regression from the patch, and its missing-tag / checkout-entry fixes remain useful. The fix-first recommendation is based on demonstrated legacy payment risks and unverified live completion, not on attributing existing failures to this patch.

This follow-up changes **reports and diagnostic fixtures only**. No payment handler, production asset, workflow, test assertion, baseline, guide, URL, redirect or Spanish shard was changed. No live order/payment or provider request was made. No push, PR, merge or deployment was performed.

## 1. Comparison method and scope

- Current remote `main`, fetched at audit start: `4e01bb4cf7f74cd30d18025fae64678ae5fd27d8`, the same base used by `e846a13d62eadb1d3d5de6ae31dc4467ad9dcc2a`.
- Untouched main source archive received its own normal production build: `bash build.sh`, **exit 0**. Normal build-generated source projections were allowed inside that archive; no checkout patch, hash changes or fixture repairs were applied to it.
- Re-ran the **93 original failure records in 59 files** against those main fixtures using exact test-name filters. The file-level `cycle37` failure was run as a whole file. **93 failed again; no timeouts.** This is a targeted baseline reproduction, **not** a second full 1,087-test main run.
- Each original named failure was matched to its main failure, with the **entire available original error excerpt, up to 900 characters**, matching the beginning of the main diagnostic after normalizing checkout archive paths and random temporary directory names. This verifies the observed first failure; it does not prove every later assertion in a failed test would pass.
- The candidate full-run result remains **994 passed / 93 failed / 1,087 total**, exit 1. No assertion was weakened or skipped in that original full run. Exact-name filtering here selects failures for comparison; it is not a replacement green release suite.
- Final candidate checkout source files were hash-checked against `e846a13d`. New focused checks were rerun independently; their results are below.

### Failure breakdown

All rows below are **pre-existing on main**; introduced by `e846a13d`: **0**. Full names, files, reasons, candidate excerpts and reproduced main diagnostics are in [failures-by-file.md](failures-by-file.md) and [failures.json](failures.json).

| Category | Original failures | Meaning / next action without weakening assertions |
|---|---:|---|
| Brand FAQ / availability / hydration projection drift | 27 | Current catalog, generated brand bundles, SSR snapshots and historical expectations disagree. Reconcile generation/input provenance; do not blindly repin FAQ or catalog snapshots. Includes YSL title spelling and differing availability/count projections. |
| Catalog eligibility / retained membership / specification drift | 24 | Historical cohort membership, current linkability, retained references, PDP specification/schema or attribute links disagree. Trace the relevant owner/data projection without changing published guide articles or protected URLs. |
| Protected-source / historical Worker fingerprint drift | 16 | Existing `wrangler.jsonc` or historical `core.js` fingerprints, plus a historical staging Worker fixture, disagree with main. The actual main/candidate protected sources are identical. These are real guard failures, not permission to repin. |
| Guide / sitemap inventory or reciprocal-link drift | 13 | Old guide counts/owner sets and sitemap expectations differ from current corpus; some assertions concern actual reciprocal-link/discovery coverage. Investigate individually; do not dismiss all as harmless stale counts or alter redirect destinations. |
| Editorial / guide presentation or contextual-link contract drift | 5 | Historical guide title, verdict text, footer or contextual edge count differs. Prior guide edits are out of scope; record for an explicitly approved follow-up. |
| Test harness dependency / source-shape mismatch | 5 | Missing extracted helper, missing temporary dependency files, or tests expecting bare build commands after the build adopted `step` wrappers. Repair fixture completeness with the existing assertions intact in a separate change. |
| Incomplete local Worker asset fixtures (503) | 2 | `sage-followup`: fixture returns HTML for `/assets/organic-growth-hubs.json`; `spanish-guide-routing`: directory `/guide-content-es/` is mapped to `.html` rather than `index.html`, causing ENOENT. These are traced local fixture failures, not live HTTP findings. |
| Test runner resource exhaustion | 1 | `cycle37.test.js` aborts with V8 heap OOM/SIGABRT near 1.9 GB on both revisions. No business assertion passed as a result. Investigate memory retention / bound the harness; do not turn it into an exclusion. |
| **Total** | **93** | **93 reproduced on main, 0 newly introduced among the original failure records.** |

### Checkout/analytics-specific interpretation

- The original `checkout-flow` failure is the already-drifted `wrangler.jsonc` hash. Its route/navigation/method behavior checks passed in the original run. It is not evidence of a broken `/checkout` handoff.
- `cycle57` and `cycle76-conversion` fail historical `core.js` hash expectations before certifying their later conditions. Core is unchanged by `e846a13d`; old fingerprint failure must not be confused with a payment amount or purchase-dispatch assertion failure.
- Existing cart handoff, empty/unresolved cart blocking, gateway mounts, Stripe return verification, consent/readiness and durable deduplication checks pass in the focused runs. New checkout coverage also passes.
- Legacy amount and transaction-ID weaknesses are **new findings exposed by this reliability audit**, not newly introduced code. More complete PayPal checkout measurement from `e846a13d` does not make legacy transaction IDs unique or order data authoritative.

## 2. PayPal: concrete provider-free observations

The same probes ran against the unmodified main and candidate handlers. They execute the real core handler, ecommerce normalization and Google adapter with a fake PayPal SDK and local order-storage stand-in. JSDOM does not load external resources; fetch is forbidden. No PayPal order was created. See [payment-main.json](payment-main.json), [payment-candidate.json](payment-candidate.json) and [payment-probe.cjs](payment-probe.cjs).

| Mock scenario | Observed on both revisions | Reliability assessment |
|---|---|---|
| `COMPLETED`, 2 × $20 + $7.95 shipping | One capture call, one saved paid order, one GA4 purchase and one Ads conversion; cart cleared. Payload has a transaction ID, USD, value 47.95 and normalized item `fixture`, quantity 2, price 20. | Happy-path local handler and payload wiring work; not evidence of provider receipt or fulfillment. |
| Second independent browser/session, same day | Both first orders generate the same `PR-<day>-001` transaction ID. | **P1 identity risk.** Browser-local order-count IDs are not globally unique. This undermines order/conversion identity and risks invoice collisions or analytics suppression, depending on provider/backend handling. No live duplicate-invoice rejection was observed. |
| Capture `PENDING` | No purchase/conversion; saved order status `pending`; **completion toast, cart cleared, drawer closed, pending ID removed**. A subsequent approval callback is blocked by the empty cart. | **P1 misleading success and lost frontend recovery context.** Correct purchase suppression alone does not make pending-order UX safe. |
| Capture `DENIED` | No purchase/conversion, but the same success toast/cart clearing occurs; saved order is `pending`. | **P1 false success UX.** A denied response must not look completed. |
| Capture rejects / create rejects | No purchase; cart retained; promise rejects. | Failure does not clear the bag in these probes. Actual SDK `onError` presentation still needs browser acceptance. |
| Concurrent duplicate approvals | Two calls to the fake capture action and two local saved records; only one valid purchase pair in this fixture because the second handler observes an emptied cart. | No frontend in-flight capture lock. Real provider idempotency was not tested, so **do not infer two real charges**, or treat the observed single purchase as adequate payment idempotency. |
| Cart changes from 2 to 3 units after order creation | Created/captured amount is 47.95; saved order and purchase use current cart total **60.00** with 3 units. | **P1 immutable-order reconciliation gap.** Analytics/order items can diverge from the approved purchase. |
| Fake `COMPLETED` capture reports 1.00 USD instead of 47.95 | Handler still saves/emits 47.95. | No frontend captured-amount reconciliation. This proves a missing validation contract, **not** a proven exploit or a live backend defect. Server-authoritative verification is required. |

The date embedded in raw probe IDs is the sandbox runtime clock, not a claimed live order date. All customer/address/item records in these probes are synthetic.

### Purchase deduplication: what is and is not established

For one stable transaction ID, the shared Google adapter emits one purchase/conversion pair and suppresses replay, including reload using durable dispatch markers. The final checkout tests exercise the real gateway dispatcher plus this adapter. Existing consent tests cover blocked/not-ready tags, revocation and partial pair dispatch.

That does **not** establish payment-capture idempotency, globally unique transaction IDs, server-side completion, webhook/email delivery, or Google receipt. A deduplicator keyed to a reused ID can suppress a legitimate later order. The correct fix is a stable, authoritative, unique order identity and captured order snapshot—not weakening deduplication or generating a fresh ID on refresh.

## 3. Why a test order was not placed / other blockers

There is no verified live-network root cause for a failed customer order in the supplied evidence. The earlier audit deliberately stopped before real payment: the frontend contains live Stripe/PayPal configuration, no authorized isolated payment/order sandbox was supplied, and this environment cannot access the live provider/orders origins. We did not submit a test card to live credentials or mutate the external orders Worker.

The missing Google wiring fixed by `e846a13d` explains missing checkout telemetry, **not** by itself an inability to create an order. Local handoff and mocked success now reach payment confirmation and a purchase event.

New Stripe probes exercise actual handler clicks after gateway initialization, with fake Elements, fake intent creation and fake confirmation. See [stripe-candidate.json](stripe-candidate.json), [stripe-main.json](stripe-main.json), [stripe-probe.cjs](stripe-probe.cjs).

| Condition | Observed on both main/candidate |
|---|---|
| Populated resolved cart, valid synthetic email/address, mocked `succeeded` | Intent request total 47.95; confirm called once; one paid order and one purchase/conversion pair; bag cleared. |
| Mocked `processing` with no error | **Button stays disabled at “Authorizing Card...”**, cart retained, no purchase and no explicit pending-resolution UI. This is another legacy pending-state reliability gap. |
| Mocked decline | No purchase; bag retained; error shown; submit re-enabled. |
| Missing email | No confirm call, no purchase; validation message; bag retained. |
| Mock backend 503 or network/CORS rejection | No confirm call, no purchase; bag retained; submit disabled with “Use PayPal Below”. Checkout's PayPal panel is actually selected by radio, so the fallback instruction is misleading. These are simulated failure modes, not observed deployed endpoint failures. |
| Empty/unresolved saved cart | Existing tests confirm no gateway initialization, no checkout-entry event and no false order success. Catalog hydration is required before purchasing. |

Unverified external dependencies include deployed orders API CORS/origin policy, authoritative price/stock checks, Stripe account/intent configuration, PayPal merchant configuration, invoice acceptance, webhook settlement, order persistence and customer notifications. The Stripe address element also permits CA while advertised flat-rate shipping is US-specific; staging must confirm backend destination enforcement without inventing a Canadian flat rate.

## 4. Exact fix-first work and acceptance gate

### P1: targeted payment/identity corrections

1. **Authoritative unique order identity.** Allocate a globally unique order ID before either provider flow and persist it through create, approval, pending, redirect, verification, save and telemetry. Bind it to provider order/intent/capture ID. Never regenerate an ID merely because a callback retried or the page refreshed. Coordinate with the external orders API owner; do not change that service without authorization.
2. **Immutable order snapshot and verified capture.** Freeze SKU/quantity, server-validated prices, shipping/discount/currency and expected amount when payment starts. Reconcile completed provider status, order/capture identity, currency and captured amount against that snapshot. Do not build a paid order or purchase payload from the mutable current bag. Require server-authoritative completion/order persistence, not browser-supplied status or a confirmation URL alone. Preserve the existing purchase value basis unless a separately reviewed analytics contract changes it.
3. **Correct pending/denied state machine.** Only verified completed payment may receive the completion UI and purchase event. Pending/processing must retain durable recovery context and show an honest “processing / awaiting confirmation” state, without a second confirm/capture. Denied/error must show a non-success state and retain recoverable bag/order data. Clear only the purchased snapshot at the correct state, so items added during payment are not silently removed. Handle Stripe processing explicitly too.
4. **Capture/save idempotency.** Add an approval in-flight guard and authoritative idempotent capture/order-save handling keyed to the same order/provider identity. Test double approval, reconnect, webhook retry, back navigation and refresh. The single-Google-event guard is not a substitute for payment/order idempotency.

These are changes to currently protected payment behavior. This audit has **not** made them and has **not** repinned a protected hash. Propose a narrow reviewed implementation and seek explicit approval for any necessary protected-baseline/boundary change; do not work around the guard by monkey-patching the gateway in production.

### P2 / release follow-ups

- Make Stripe backend/SDK fallback actionable: “Choose PayPal” with a direct working method switch, or a retry with preserved bag; do not imply a hidden payment panel is below the button.
- Preserve US shipping $7.95 under $50 / free at $50+, 30-day unopened returns, existing tag initialization and view_cart/page_view behavior.
- Repair incomplete test fixtures with the current dependencies/asset directory mapping and helper injection, leaving assertions intact. Investigate cycle37 memory use without exclusions. Reconcile the other baseline failures in a separately bounded effort with approval for any historical-boundary change. **No automatic green-baseline refresh.**

### Safe mocked/staging completion checklist

1. Use a private staging storefront with an isolated orders backend and **Stripe test-mode / PayPal sandbox configuration only**. Store test secrets in service secret storage, never chat or Git. Ensure staging cannot capture live funds or trigger real fulfillment/email. Do not add a test bypass to production or run sandbox cards against a live publishable key.
2. Confirm staging origins/CORS, catalog hydration, saved SKU/quantity handoff and actual provider SDK loading. Capture redacted request status/error evidence for `/api/create-payment-intent`, PayPal create/capture and durable order lookup. Never log client secrets, card data or raw customer data.
3. Before payment, bind an immutable two-unit fixture to a server order. Verify $40 merchandise + $7.95 US shipping = $47.95; separately verify exactly $50 qualifies for free shipping. Confirm required address/email and backend destination restrictions.
4. Exercise completed, declined, pending/processing, provider failure, redirect/3DS, cancellation, storage restrictions, cart edits during authorization, duplicate approval and reload. Server/provider evidence must show one completed order/capture and correct persisted items/amount before a purchase is accepted. Pending or failed results must produce no purchase and no completion toast.
5. With explicit measurement consent and a loaded Google tag, confirm **one** `purchase` to GA4 `G-JDKC89837Y` and **one** Ads conversion to `AW-734504524/teDYCPeB-ZMdEMzMnt4C`: same unique `transaction_id`, agreed verified `value`, `currency: USD`, nonempty normalized `items` with SKU/unit price/quantity. Check GA4 DebugView and Ads diagnostics; a `dataLayer` entry or adapter invocation alone is not receipt.
6. Refresh and return to confirmation, invoke the same verified callback again and deliver duplicate webhooks: no second capture/save/purchase pair. Then place a distinct order in a different session: it must receive a **different** transaction ID and its own purchase. Check consent refusal/revocation, blocked loader and partial-dispatch recovery without replaying a previously denied purchase.
7. Re-run build, focused commerce/consent/payment tests, unchanged protected-source/content checks and 205 ranking guards. Resolve red-suite release policy explicitly; this audit does not waive the 93 failures.

## 5. Validation evidence

| Check | Result |
|---|---|
| Candidate production build from prior `e846a13d` work | **Passed, exit 0**; original log retained in evidence. Checkout-only late generator/bootstrap outputs had been regenerated before final tests. This follow-up does not change production code. |
| Independent untouched-main production build this follow-up | **Passed, exit 0**. |
| Exact original-failure comparison on main | **93/93 reproduced**, 59 files, no timeout; not a new full main suite run. |
| Candidate new checkout/consent/registry tests | **14/14 passed**, rerun this follow-up. Includes real purchase dispatcher + Google adapter refresh dedup and checkout tag/entry/layout coverage. |
| Candidate existing focused Stripe telemetry/verification tests | **6/6 passed**, rerun. |
| Candidate existing cart/checkout gateway-handoff tests | **4/4 passed**, rerun. |
| Spanish ranking guards, candidate | **205/205 passed**, rerun. |
| Spanish ranking guards, independently built main | **205/205 passed**. |
| Provider-free probes | 9 PayPal + 6 Stripe scenarios on **each** revision; observations checked. These expose unsafe legacy behavior and must not be presented as 30 successful real orders. |
| Main vs candidate protected source parity | **28 files unchanged**, including both forbidden workflows, active Worker, protected CSV/ranking baseline, core/app/gateway and policy/backend integration files. |
| Main vs candidate content parity after independent builds | **492 guide articles + index per language**, **12,209 product HTML files**, **256 built + 256 source Spanish shards**, all identical. |
| Owner raw Git index | Unchanged from follow-up start; existing owner worktree edits not staged or overwritten. |

Evidence files are in [evidence/](evidence/). The 93-row JSON retains truncated diagnostics rather than the multi-megabyte assertion dumps; full raw logs remain in the isolated audit workspace. No live HTTP, conversion lift, Google receipt or successful charge is claimed.
