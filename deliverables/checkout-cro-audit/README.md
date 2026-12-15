# Checkout / ecommerce audit

## Scope and release status

Audited main `4e01bb4cf7f74cd30d18025fae64678ae5fd27d8` in an isolated archive. No live order, payment, deployment, indexing submission, or external backend change was performed. This is a storefront code fix, **not certification that live checkout or GA4/Ads delivery succeeds**. Full regression results are recorded separately; do not treat focused passes as a green full suite.

## Findings and fixes

1. **Standalone checkout omitted Google measurement wiring.** `scripts/generate-checkout-page.cjs` reused the cart/core/gateway but omitted the shop's gtag loader/configuration, consent bridge and `google-ads-purchase.js`. Thus checkout could call tracking functions without a Google destination, and PayPal lacked the shared durable Google dispatch adapter. The generated private checkout now explicitly includes the existing initialization, unchanged, for GA4 `G-JDKC89837Y` and Ads `AW-734504524`, default-deny consent before Google config, and the existing purchase adapter. The general private-page consent injector remains unchanged.
2. **Checkout funnel entry was missing.** Existing card and PayPal handlers only emitted `begin_checkout` on submission. Checkout now emits it after a nonempty saved cart resolves against the catalog, with normalized `items`, USD and merchandise value. The shared analytics helper suppresses subsequent payment-button/retry duplicates on this checkout document only. Empty/unresolved carts do not start checkout or load the gateway. A measurement exception cannot block gateway loading.
3. **The two-column checkout already existed.** Retained the existing contact/address/payment mounts on the left and cart/totals on the right; added an explicit Order summary heading, pinned the summary and free-shipping progress to the right desktop column, and kept mobile stacking at 767px. Rows retain title, quantity controls and line price; available catalog concentration/type now accompanies literal size and packaging facts. No guessed sizes or packaging were added.
4. **Shipping/returns remain unchanged.** Standard US shipping is $7.95 below $50 / free at $50+, with the existing 30-day unopened-returns reassurance and policy links. Pricing/promo/payment rules were not reimplemented in presentation code.

## Trace and telemetry contract

| Step | Local code path / finding |
|---|---|
| Product view | Existing `view.js` calls `view_item`; `ecommerce.js` supplies normalized item array, USD and value, and suppresses repeated renders of the same product. |
| Add to Bag | Existing core availability guard updates the object-based `perfumeregistry_cart`, saves it and renders; `add_to_cart` includes product ID/name/variant, unit price and added quantity. Shared normalization supplies items and value. |
| Bag → checkout | Existing checkout navigation bypasses the generic SPA router. The generated cart adapter is extracted from the original app, not recreated; it converts saved SKU quantities into resolved line items and totals. |
| Checkout boot | Catalog hydration precedes payment initialization. Its normal-flow region retains the original visible/open `#drawer` contract required by the Stripe gateway. Local integration tests confirm it mounts and uses original totals; the drawer-only gateway check is **not** a demonstrated standalone blocker. |
| Begin checkout | New entry event is `begin_checkout` with `items`, `currency: USD`, and merchandise value (e.g. two $20 units → $40, separately from $7.95 shipping). Payment submission on this document does not repeat it. |
| Stripe immediate confirmation | Existing `confirmPayment` success path emits purchase only for `paymentIntent.status === succeeded`. No event was added to button clicks, intent creation or a confirmation URL alone. |
| Stripe redirected return | Existing read-only recovery requires saved order/intent binding, succeeded provider status, matching USD amount, and an unexpired session before purchase dispatch. It never confirms/captures again, and removes the secret from the URL after verified recovery. |
| PayPal | Existing purchase call is guarded by capture status `COMPLETED`; now it passes through the shared consent/readiness and durable Google deduplication adapter on checkout. |
| Google purchase / Ads | Existing shared adapter uses transaction ID and per-event persisted dispatch markers for GA4 purchase and Ads conversion `AW-734504524/teDYCPeB-ZMdEMzMnt4C`. Items include ID/name/unit price/quantity; purchase value remains the existing completed order total in USD. Reload and partial-dispatch guards are retained. A tag invocation is not proof of Google receipt. |

Existing shop gtag initialization, page_view, view_cart, payment handlers, cart persistence, amount calculation and external API calls are unchanged. Consent refusal, tag blocking or lack of tag readiness must not be misreported as receipt. Existing policy intentionally does not replay a denied purchase after a later grant.

## Remaining payment / live verification limits

- The frontend references an external orders Worker for payment-intent creation and order persistence; its deployed configuration and authoritative payment-creation source are not available in this checkout. Only the frontend integration and local mocks were exercised. No claim is made about live CORS, secrets, catalog validation, webhooks, provider account status, order email, fulfillment or endpoint health.
- The storefront is configured with a **live** Stripe publishable key. A safe real test order requires an owner-authorized isolated Stripe/PayPal sandbox and staging orders backend; no test card was submitted to the live integration.
- PayPal's unchanged legacy handler clears the cart and shows a completion toast even when a returned capture is pending; its purchase event is status-guarded. This payment UX issue remains, because the protected payment handler has not been altered or bypassed.
- The existing Stripe address element allows US/CA while the advertised flat-rate policy is US-specific. No new Canadian shipping promise or repricing was introduced; backend destination enforcement needs owner verification.
- No full-browser viewport rendering or live Google DebugView/Ads diagnostics was available. Layout is structurally tested, not screenshot-certified. Wallet availability depends on provider/device configuration.

## Validation and guardrails

- `bash build.sh`: exit 0. After two late checkout-only source edits, reran the checkout generator and copied the final checkout bootstrap asset into the built output before final focused tests.
- New checkout analytics/layout + consent + test registry: **14/14** passed (`focused-final.log`). New tests are included in the existing CI test profile; no workflow changed.
- Existing focused Stripe telemetry/return/immutable processing tests: **6/6** passed (`payment-tests.log`).
- Existing original cart/checkout/Stripe-mount integration tests: **4/4** passed (`checkout-integration.log`). Provider calls were mocked; no charge/order was submitted.
- Existing checkout-flow tests: four route/navigation/method tests passed; its protected-hash test fails on `wrangler.jsonc`. The exact same expected/actual hash mismatch reproduces on untouched main (`baseline-protected-test.log`). No hash was repinned or assertion weakened.
- Ranking audit: **205/205** passed, no modified protected Spanish pages (`ranking.log`).
- 26 protected commerce/config/workflow/Worker files compared byte-for-byte against main: unchanged (`protected-parity.json`). This includes both forbidden workflows, core/app/gateway, policy, auth/config and backend integration code.
- Compared against the previous merged production build: 493 files per guide language (492 articles plus each index), all 12,209 product HTML files, all 256 built Spanish shards and all 256 source Spanish shards are identical (`content-parity.json`).
- Full regression run: **994 passed / 93 failed** (exit 1); see `full-suite-summary.json` for counts and failures. Assertions, exclusions and baseline pins were not modified to obtain passes.

## Safe completion checklist

Before production approval, resolve or explicitly triage full-suite failures; run checkout in an authorized staging environment; verify order creation, sandbox payment success/failure/redirect and pending capture handling; then check consent-granted GA4 DebugView and Ads diagnostics with the same transaction ID, including refresh deduplication. Browser/network evidence is needed before calling this a live conversion fix.
