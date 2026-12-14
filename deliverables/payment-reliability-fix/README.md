# Checkout/payment reliability fixes

## Result and release status

Implemented the targeted storefront fixes on top of `41b162da` / `e846a13d`, without reverting the checkout analytics work. Provider-free tests cover the five requested risk areas. **Production build passed; 205/205 Spanish ranking guards passed; focused tests passed 32/32 + 6/6 + 4/4.**

**Not yet merge/deploy-ready:** the existing protected-source hash assertions correctly fail for the changed payment handlers, and no baseline was repinned. Backend/distributed guarantees and provider behavior still require owner-authorized staging verification. This report does not waive the prior 93 main failures, certify live funds/order processing, or claim an absolute mathematical UUID uniqueness guarantee.

No live payment, external orders API change, workflow dispatch, push, merge, deployment or indexing submission was performed. Owner worktree edits and the raw Git index were preserved by using an isolated archive and an explicit alternate publication index.

## 1. Code changes

### Shared durable order coordinator — `assets/core.js`

A readable `PAYMENT RELIABILITY BEGIN/END` section provides `window.PaymentReliability`. Outside that section, only the existing `generateOrderId`, `saveOrder`, and `renderPayPalButtons` implementations changed. A restoration check proves the remainder of core is byte-identical to `41b162da`.

- **Identity:** `generateOrderId` now uses `crypto.randomUUID()` with a `PR-` prefix. There is no clock, browser-local order count or insecure random fallback. Missing secure randomness fails closed. The journal refuses an already-present local ID. Tests observe zero collisions among 2,000 generated IDs plus independent session/tab contexts, including two concurrent first-order creations sharing storage. UUIDs make collisions negligible, not mathematically impossible; strict global uniqueness still requires a unique backend order-ID constraint.
- **Immutable snapshot:** at payment creation, SKU, literal product facts, unit price, quantity, subtotal, shipping, discount, total and USD currency are copied, reconciled in integer cents, deep-frozen and persisted. Neither order records nor purchase events are reconstructed from a later bag state.
- **Durable journal:** order/provider identity, state and non-customer snapshot are stored under `pr_payment_v2:`; provider lookup uses `pr_payment_provider_v2:`. The journal contains no client secret, card data or customer contact/address data. Customer data remains in the existing local order record and order-save request, not the journal.
- **Concurrency:** Web Locks serialize callbacks for a given order across same-origin tabs. Before capture or save is invoked, its reservation is journaled. Missing Web Locks or durable storage fails closed rather than silently falling back to unsafe in-memory locking.
- **Ambiguous outcomes:** a timed-out/rejected capture is not captured again. Recovery requires read-only provider lookup. A possibly accepted order-save request is never blindly posted again. Unresolved confirming/capturing/pending/review/verified states block starting another payment in that browser until reconciled.
- **Save semantics:** a verified order is stored locally once, and the existing `/api/orders` request is invoked at most once per journaled order. A successful HTTP/JSON response with `ok: true`, `success: true`, or a matching returned `orderId` is required; explicit errors and mismatched returned order IDs are rejected. Acknowledgement is required before completing the UI and emitting purchase. Missing/ambiguous persistence produces an explicit “payment received / confirmation pending / do not pay again” state, not a second charge or duplicate save.
- **Bag mutation:** only purchased snapshot quantities are deducted after verified payment and acknowledged order save. Additional units and other SKUs added during authorization remain. A cart-write ambiguity keeps the order unresolved instead of allowing a new charge against an uncleared bag.

### PayPal handler — `assets/core.js: renderPayPalButtons`

1. `createOrder` validates purchase eligibility, creates the immutable snapshot, and sends its UUID as both invoice and custom ID. The returned PayPal order ID is bound to that snapshot.
2. `onApprove` resolves that provider/order binding and enters the per-order lock. Concurrent or refreshed callbacks cannot invoke capture twice for that order.
3. A completed response must match the bound PayPal order ID, contain one expected purchase unit and capture, have a capture ID, match USD and the snapshot amount, and match the invoice ID when present. Multiple/partial/ambiguous capture shapes are held for review rather than guessed.
4. `PENDING` retains the bag and pending context, shows an honest pending message and emits no purchase. A later callback uses `actions.order.get()` to verify the result, not another capture.
5. `DENIED` / failed results retain the bag, show a non-success message and emit no purchase. SDK cancellation/error likewise cannot clear the bag or show completion.
6. Only verified completion plus acknowledged save can run finalization and the existing normalized purchase adapter. Replays return the journaled completed result, without a second capture, save, quantity deduction or purchase pair.

### Stripe handler — `assets/checkout-gateways.js`

- Each intent creation is bound to a fresh UUID and frozen snapshot; the returned intent ID is taken from the client-secret prefix and bound before confirmation. The secret itself is not journaled.
- The gateway does not rebuild Elements/intent state in response to cart updates while an authorization/status recovery is active.
- Required email/address errors and a verified `requires_payment_method` result restore an enabled retry button.
- `processing`, ambiguous SDK/transport errors and the 30-second confirmation deadline expose an enabled **Check payment status** button. It calls `retrievePaymentIntent`, never `confirmPayment` again. A pending journal-write error cannot strand the button at Authorizing Card.
- Canceled intents offer an explicit restart; verified completion shows **Order confirmed**, not an indefinitely disabled Authorizing Card state.
- Success requires the bound intent ID, `status: succeeded`, USD, and both `amount` and `amount_received` equal to the frozen snapshot in cents. A mismatch cannot save, clear the bag or emit purchase.
- The verified completion path uses the common save/finalize journal, so a save ambiguity remains read-only and does not enable a second confirmation.
- The existing payment-intent request, Elements configuration and actual `confirmPayment` argument block remain byte-identical under the existing Cycle40 assertions. The original argument block is used by the real `authorize` helper, not retained as dead code or a test-only marker.

### Redirect recovery — `assets/ecommerce.js`

The existing return binding, age/intent/amount checks and secret cleanup remain. When the coordinator is available, verified Stripe return recovery now settles the persisted snapshot through `completeStripe` before the existing purchase dispatcher runs. It does not confirm/capture again. Reload recovery is tested with the same order ID, one save and one Google purchase/conversion pair.

Legacy sessions created before this journal existed do not receive a fabricated snapshot. An unbound legacy return fails closed and needs authoritative support/backend reconciliation; it must not be recaptured to manufacture a context.

## 2. `e846a13d` analytics remains intact

The following are byte-identical to the prior commit: checkout page bootstrap, checkout HTML generator, shop index, Google consent bridge and Google purchase/Ads adapter. The ecommerce normalization, `begin_checkout` entry deduplication, purchase reservation/dispatched markers and view-item behavior are unchanged. The only ecommerce helper addition is routing an already-verified Stripe return through snapshot settlement before dispatch.

- Checkout still initializes GA4 `G-JDKC89837Y` / Ads `AW-734504524` with the existing consent behavior.
- Populated checkout entry still owns `begin_checkout`; card/PayPal submissions do not duplicate it on that document.
- PayPal continues through `window.trackEvent('purchase', ...)`; Stripe continues through `fireMultiPixelPurchase`. Both retain the shared consent/readiness and durable Google deduplication adapter.
- The same stable UUID is used as `transaction_id`, with USD, normalized snapshot items, explicit USD on the saved order, and the verified existing order-total value basis, including shipping. This change does not silently redefine revenue accounting.
- No purchase is emitted for pending/denied/mismatched or ambiguously saved orders. No event is added to an intent request, button click or confirmation URL alone.
- A tag invocation is not proof of GA4/Ads receipt. Consent refusal is not bypassed, and a denied purchase is not replayed merely because consent is later granted.

## 3. Provider-free verification of the five risk areas

All provider methods and order-save requests in the tests are local fakes. No provider SDK, live credentials, real orders endpoint or real customer data is used.

| Risk | Verification and result |
|---|---|
| 1. Transaction ID collision | 2,000 generated IDs, a separate session, and concurrent first-order creation in separate tabs sharing storage: **zero observed collisions**. Disabling `crypto.randomUUID` prevents order creation; there is no timestamp/counter fallback. |
| 2. Mutable cart / capture mismatch | Begin with 2 × $20 + $7.95 shipping; change bag to 3 units and add another SKU before approval. Paid order and purchase remain **$47.95 / quantity 2**; the extra original unit and added SKU remain in the bag. Incorrect amount, currency and provider identity are rejected with no save/purchase/clear. |
| 3. PayPal pending / denied | Both keep quantity 2, pending context and no purchase/conversion or success UI. A pending-to-completed recovery performs one original capture plus read-only lookup, one save and one purchase pair. |
| 4. Concurrent / replayed capture and save | Concurrent approval in the same tab and another tab, followed by replay: **one capture, one save, one Google purchase/conversion pair**. Capture ambiguity is recovered with lookup, not recapture. An ambiguous order-save attempt is not posted again. |
| 5. Stripe processing/error/completion state | Processing, SDK error, transport error and confirmation timeout all expose enabled read-only status recovery. Status success completes the frozen snapshot without another confirmation. Validation/decline permits retry without purchase. Wrong intent/currency/received amount cannot complete. Verified return refresh produces no second confirm/save/purchase. Save ambiguity remains read-only. |

Additional tests cover missing Web Locks, blocked storage, deep-frozen snapshots, safe retention of added bag contents, and preserving one-time behavior when order-save acknowledgement is uncertain.

## 4. Build/test/guard results

| Check | Result |
|---|---|
| Production `bash build.sh` in isolated candidate | **Exit 0**. Three final source assets were refreshed into `public/assets` after late handler hardening, then byte-checked against source and tested. No other generated output was published. |
| New payment reliability tests | **18/18 passed** as part of the focused run. |
| New payment + existing checkout analytics/consent/CI registry | **32/32 passed**. New tests are registered in the existing CI test profile; no workflow edit. |
| Existing focused Stripe analytics/verification/processing contract tests | **6/6 passed**, including unchanged request/Elements/confirm-argument hash assertions. |
| Existing cart/checkout/Stripe mount/handoff tests | **4/4 passed**. The old test bootstrap gained a Web Locks browser-API fixture only; every existing assertion is byte-unchanged. |
| Local rendered Spanish ranking guards | **205/205 passed**, no modified protected Spanish pages. |
| Unchanged protected source files | **26 unchanged**, including forbidden workflows, Worker, protected CSV and ranking baseline, redirects, app, policy, config and backend integration files. Core/gateway are the two explicitly changed handler sources; see evidence hashes. |
| Content parity | **492 guide articles plus index per language, 12,209 product HTML files, 256 built + 256 source Spanish shards: byte-identical** to the preceding accepted build. |
| Existing protected-source test samples | **0/3 passed, exit 1**, because pinned core/gateway hashes no longer describe the fixed handlers. Assertions and pins remain unchanged. |
| Full regression suite | **Not rerun in this change.** Prior 994/93 result and the 93-on-main triage remain historical evidence, not a claimed new full-suite count. New handler hash differences are additional release-review work, not silently reclassified as the old wrangler mismatch. |

Logs and source/content restoration checks are in [evidence/](evidence/). The modified `cycle57` file is proven to equal its previous bytes after removing only the added Web Locks fixture; no test expression or expected value was changed.

## 5. Remaining guarantees and acceptance requirements

These are explicit boundaries, not claims that the browser can replace a payment backend:

1. **Absolute/global uniqueness:** enforce a unique order ID in the orders backend. UUIDs and the local collision check provide strong browser isolation and zero observed collisions, not an absolute distributed constraint.
2. **Cross-device/provider idempotency:** the journal/Web Locks guarantee same-origin browser coordination for a known order. They cannot deduplicate separate devices, provider/webhook retries or a separately running backend. The private orders API must enforce the same unique order/provider capture identity and provider idempotency contract. It was not changed or called here.
3. **Ambiguous server saves and older sessions:** without an authorized read-only authoritative order lookup, the safe behavior is to retain context, block another payment and direct the customer to support. The patch deliberately does not blindly retry an ambiguous save, re-confirm payment, or guess that fulfillment succeeded. A future server status/resume endpoint is needed for fully automatic recovery and legacy-journal migration.
4. **Browser prerequisites:** checkout now requires secure-context UUID generation, Web Locks and working durable local storage. Unsupported/restricted environments fail before payment rather than using an unsafe cross-tab fallback. Verify the supported browser matrix in staging.
5. **Protected-baseline approval:** core and gateway fixes necessarily differ from pinned source hashes. Obtain explicit review/approval for a narrow protected-boundary update before merge; **no baseline update, assertion weakening, exception or workflow bypass was made here**. The earlier unrelated main failures still need their own bounded resolution.
6. **Authorized staging:** confirm the external orders service accepts the UUID format and new bound order contract; validate CORS, actual provider responses, acknowledgement semantics, US destination/shipping rules, webhook/order persistence and notifications. Use Stripe test mode and PayPal sandbox with isolated fulfillment. Check GA4 DebugView/Ads diagnostics under explicit consent, then refresh/replay the same completed order and create a distinct order in another session. Require one actual order/capture and one analytics pair per unique order. Do not submit sandbox cards against the live publishable key.

**Merge recommendation:** hold for reviewed protected-baseline approval and backend/staging acceptance. The confirmed frontend failure modes are corrected and tested; this is not a live-payment certification or a distributed exactly-once guarantee.
