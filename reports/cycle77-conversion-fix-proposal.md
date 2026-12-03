# Cycle77 — approval request, not an implemented change

Baseline inspected: PR189 head `1a4d8de03a9516a458f939e9ecdd10f600afbede`. Remote regression run 47016910250 subsequently passed; product-cls skipped. PR189 was marked ready and merged as `7ff74ca5dd730f398259b676fd8a9c65f369c7c6`. Cycle77 isolated archive/temp index uses that merge, and all four listed baseline hashes were reverified identical. No Cycle77 production edits yet. Any expanded file scope requires renewed review.

## Important correction to the premise
The inspected shop Google initialization has eager gtag loading, but **does not contain explicit Google Consent Mode defaults**. Cycle76 reported this correctly. The fix must establish default denial before configuration, not assume defaults already exist. Existing PDP Accept-only external loading remains intact; this proposal does not enable eager PDP tags.

## Exact proposed production file scope and original SHA-256

| File | Current SHA-256 | Allowed change |
|---|---|---|
| `assets/ecommerce.js` | `b84d82d2c310ccda63c9ab70049213ba45afb97baad697fad7bc11ce0038834a` | Replace only purchase `claim` bookkeeping with in-memory reservation + dispatch-state APIs. Retain old persisted dedup markers, payload normalization, funnel behavior, and Stripe return verification unchanged. |
| `assets/google-ads-purchase.js` | `3da2f763c67bb974c5912a364e5512e9e5a5f7f6c4d18f7cb83c678e84dc6648` | Extend only analytics event dispatch: coordinate existing purchase/conversion transaction pair with consent/tag readiness; defer pre-dispatch events in bounded, transient memory; mark dispatched only after ready tag invocation, not on claim. Keep destination IDs, transaction IDs, default-deny enhanced data and diagnostic-not-conversion semantics. |
| `assets/pdp-delivery.js` | `01ae2e02dbaae8d297a771e8643413d32374e8ccedee679114332c981fa22b8c` | Replace independent Google-loader startup with shared idempotent consent/readiness bridge; retain Accept-only optional-pixel startup; restore only explicitly saved grant, support denial/revocation, prevent duplicate scripts/listeners. No load/scroll/timer grant. |
| `build.sh` | `ad8c09e8dd2cf4c5adce458c59aa3f07c5ca287cda0de4aec33caf597c10a322` | Add one build-only injection step after HTML generation and before final validation. No dependency/workflow/config changes. |
| New `assets/google-consent.js` | New file | Shared Google-only lifecycle: four Consent Mode v2 fields default denied; explicit Accept grant / Essential-only denial; safely restore a versioned saved choice, fail closed on invalid/missing storage; call enhanced adapter grant/revoke explicitly; readiness notification and single-loader ownership. No customer data storage. |
| New `scripts/inject-google-consent.cjs` | New file | Idempotently inject an inline **default-denied bootstrap before Google config/loader**, plus bridge script into built public tagged storefront HTML only. Inline default executes before configuration even though unchanged PDP Worker defers external asset scripts. Do not change source checkout templates, admin/private pages, untagged standalone guides or Worker. Rebuild from baseline removes injection. |

This authorizes the listed analytics changes even though the three analytics assets are not members of the pinned 23-file manifest. **All 23 pinned hashes remain unchanged**, including core.js, checkout-gateways.js, app-v2.js, catalog config and all order workers. No edits to index.html, generated PDP source template, payment/capture/confirmation code, shipping/pricing, auth, admin, Shorts, Worker/ES adapter, CSP/redirects, production dependencies, tag IDs/labels, or PDP startup config. Built public HTML changes are generated artifacts, not a new checkout implementation.

## Proposed behavior-level diff

1. Bootstrap: before current `gtag('js'...)` / config statements, initialize the queue and issue `gtag('consent','default', {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})`. Do not add granted defaults, wait timers that imply consent, customer PII, or tags to standalone guides.
2. Bridge: Accept explicitly updates all four fields and calls `GoogleAdsPurchase.setConsent` (including late adapter initialization). Essential-only updates denial and clears transient enhanced data/pending consent-dependent events. A saved choice is versioned and validated; if storage is blocked the current explicit choice may work in memory but is not inferred on reload. This is technical wiring, not legal-consent certification.
3. Loading: shop may keep its existing eager Google loader under default denial; PDP external Google remains blocked until explicit or valid saved grant. Track loader ready/error separately from presence of a gtag queue stub. Repeated Accept cannot duplicate scripts. A blocked tag must not create a permanent sent/dispatched marker.
4. Dedup: change `claim(orderId)` from immediate persistent `sent` to a transient reservation. Existing Stripe/PayPal call sites and order/payload IDs are unchanged. Purchase + Ads conversion are tracked per transaction and event type, so one event cannot incorrectly complete the pair. Keep pending payloads bounded and in memory only; never persist customer data, client secrets or a pre-consent conversion backlog. On consent denial discard pending analytics. A ready dispatch may persist a named dispatch state; honor legacy markers and suppress reload/replay duplicates. No blind automatic retries after a potentially dispatched event; allow bounded pre-dispatch readiness retry only.
5. Evidence language: loader onload, gtag invocation and Google's event callback are **not server receipt or attribution acknowledgements**. Report separately `reserved`, `tag-ready`, `dispatched` and optional callback observations; never claim a callback proves Google received/recorded the conversion. Network-failure/exactly-once delivery cannot be solved by client code alone. Any server-side upload, payment-path change or new durable retry service is out of scope.
6. Reversal: restore the three existing analytics assets and build.sh from merged PR189 and remove the two new bridge/injection files. No Worker exception expansion or protected hash rebaseline is needed.

## Tests required before delivery

Scoped unit/DOM tests before the single clean build:
- Consent defaults precede config for EN/ES shell and generated tagged HTML; no granted default; injection idempotent; private/admin/untagged guides untouched.
- New user, Accept, Essential-only, saved grant/denial, corrupt/blocked storage, revoke after grant, repeated clicks, and late adapter initialization. Enhanced customer data absent before grant and cleared on denial; no PII persisted or diagnostic leakage.
- Loader absent/loading/error/ready; gtag stub alone never proves readiness; PDP load/scroll/timeout never starts optional tags; one script after valid grant; eager shop loader covered by defaults.
- Transaction reserve→ready→dispatch states, both event orders (PayPal purchase→conversion and Stripe conversion→purchase), duplicate hooks, duplicate/reload legacy markers, partial pair dispatch, synchronous analytics exceptions, callback timeout, blocked storage, denial before flush and bounded pending queue. No blind post-dispatch retry or duplicate purchases.
- Mock-only successful/pending/failed PayPal and Stripe inline/return events; verify existing succeeded/COMPLETED and matching amount/currency/intent checks unchanged; no capture/charge/order/cart side effects from tests.
- Regression tests must model explicit tag/consent readiness rather than weaken duplicate/consent assertions. Existing Cycle76 audit is historical: preserve its original report, add Cycle77 results instead of rewriting history.

Then **one uninterrupted clean build**, followed sequentially by:
1. 25,000 direct-200 canonicals, four shards (10,000+2,500 per language), all prior canonicals retained, reciprocal hreflang, zero public internal redirects.
2. 209,995 historical/variant patterns, zero failures.
3. EN/ES mobile/desktop Chromium plus non-network conversion simulations; blocked third-party/payment requests, no real charges/conversions; 23 pinned hashes, entire Worker and ES adapter byte-identical to merged baseline, PDP config 88,893 bytes unchanged.
4. CI-profile and affected regression tests; preservation recheck for all original 26,063 files, original index bytes and local HEAD. Draft PR only.

## Unchanged limitations
No manual deployment, paid indexing, Ads/GA4 account change, real conversion submission, legal-certification claim, or claim that this explains the 2,613-click/one-conversion figure. Live propagation/visible H1 evidence remains separate from local tests.

**Approval requested:** allow only the three named analytics asset edits, build-only injection step, two new bridge/injection files and supporting tests/reports. No protected production edit will be made until explicit approval.
