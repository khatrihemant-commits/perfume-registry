# Cycle77 — approved conversion consent/dispatch remediation

## Approval and scope
Owner explicitly selected **Approve bounded implementation** for `cycle77-conversion-fix-proposal.md`. Baseline: merged PR189 `7ff74ca5dd730f398259b676fd8a9c65f369c7c6`. The original/updated SHA-256 ledger is `cycle77-approval.json`.

Only existing production files changed: `assets/ecommerce.js`, `assets/google-ads-purchase.js`, `assets/pdp-delivery.js`, `build.sh`. New production/build files: `assets/google-consent.js`, `scripts/inject-google-consent.cjs`. Supporting tests/audits/reports are separate. All 23 pinned sources remain unchanged; no Worker/ES adapter, core/payment/gateway, order, auth, admin, Shorts, dependency or config rebaseline.

## Behavior changes
- **Ordered default denial:** build-only injection initializes the queue and sets all four Google Consent Mode v2 fields to denied before existing Google config/loader in tagged public HTML. It is idempotent and skips `_private`, admin and untagged standalone guides. Source checkout templates remain unchanged. Inline default runs before config even when unchanged PDP Worker defers external asset scripts.
- **Explicit shared consent:** Accept updates all four fields to granted and explicitly calls the enhanced adapter's grant API; Essential-only denies and revokes it. Late adapter startup reads the shared state. A versioned saved choice is validated and restored at DOM-ready; missing/corrupt/blocked storage never implies a grant. Current explicit choice can work in memory when storage is blocked. No email/address/client secret is saved by this bridge.
- **Readiness is not a gtag stub:** existing eager shop tag is observed through capture-phase load/error listeners. PDP remains externally blocked until valid grant; saved grants can restore it. One shared loader avoids duplicate scripts; retry after loader error requires another explicit Accept, not a background loop. Non-Google optional PDP pixels still use the original Accept-only startup path.
- **Transient claims:** `Ecommerce.claim` reserves in memory rather than immediately persisting `sent`. Stripe return verification, normalization, cart and payment execution are unchanged. Legacy persisted markers remain honored.
- **Event-level dispatch:** only consented purchase/conversion events wait in a bounded memory queue for tag readiness; no pre-consent conversion backlog is retained. The queue strips caller-supplied user_data and callback closures. Enhanced data is resolved transiently only at conversion invocation with consent. Denial clears pending analytics and releases reservations.
- **Partial-pair/replay handling:** purchase and Ads conversion each have an invocation marker; a whole-transaction `dispatched` marker is written only after both event types have been invoked or previously marked. The two original call orders (PayPal purchase→conversion, Stripe conversion→purchase) are supported. Repeated hooks and persisted replay are suppressed. Storage-blocked sessions use memory dedup.
- **Failure isolation:** a synchronous exception from a potentially accepting tag is ambiguous; the event is not automatically retried. Loader failure before invocation creates no durable dispatched marker. `pr_purchase_ready` remains diagnostic only, never a second conversion.

## Deliberate limits, not guarantees
`script.onload` establishes that the script loaded, not that Google received, attributed or counted an event. Invoking gtag and persisting `invoked`/`dispatched` also do not prove receipt. No server acknowledgement, account check, Google callback-based receipt claim or exactly-once guarantee was introduced. There is no blind post-invocation retry.

Queue bounds: at most 50 transaction records per document, pending events expire after ten minutes when inspected/flushed; no durable pending payload. Navigation/closure before dispatch may still lose pending events. Failing closed at the cap, invalid consent or unusable tag can reduce measurement. Partial-pair markers only retain order ID/event type state; they do not preserve a retry payload. These trade-offs avoid customer-data persistence and duplicate conversion retries, not all possible attribution loss.

A current explicit grant authorizes this site's all-or-essential Google choice; this is **technical wiring, not a legal certification**. Google denial is propagated and no new PII matching is enabled without a grant. Previously dispatched third-party requests cannot be recalled by revocation. Non-Google shop pixels and guide landing-page instrumentation are not expanded by this patch.

## Validation and reversal
Scoped DOM tests cover ordered/idempotent injection, private/untagged exclusions, default denial, grants/revocation, valid/invalid saved choices, blocked storage, absent/failed/ready loaders, both event orders, transient pre-dispatch state, partial replay, duplicate hooks, ambiguous exceptions and bounded state. Existing gateway/Stripe-return verification regression tests remain in the safety suite.

Release Chromium uses only local Worker assets and a no-network mock Google loader. It invokes synthetic analytics hooks—not real capture/confirm calls—and checks consent denial/grant, both event paths, reload replay and revocation in EN/ES shop/PDP at mobile/desktop sizes. Other external/non-GET/HEAD requests are blocked. Results are reported in `cycle77-conversions.json`; this is not Tag Assistant or production receipt evidence.

Reversal: restore the three approved existing analytics assets and build.sh from merged PR189; remove the two new bridge/injection files and rebuild. No Worker exception reversal or pinned hash rebaseline is needed. Retain historical Cycle76 reports rather than rewriting the original findings; the historical test now accepts only the exact approved before/after hash ledger for changed sources.

The 2,613-click/one-recorded-conversion ratio still has no established causal explanation. Owner-authorized Ads/GA4 paid-order reconciliation and actual consent/receipt diagnostics remain outstanding. No real charge, analytics conversion, indexing submission or paid service was executed.
