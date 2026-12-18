# Stripe order items — offline prototype, NOT production-ready

The supplied backend creates a Stripe paid order without items, overwrites the same order ID and deletes its pending key. Its client endpoint also accepts the total and line items from the browser, and its order mutation routes shown do not enforce admin authorization. This is a payment and order-integrity problem, not merely an admin display problem.

`scripts/prepare-orders-item-recovery.mjs` is an **offline prototype**, not a deployment instruction. It snapshots client-provided lines in KV before returning the client secret and has the signed webhook load the snapshot, matching intent ID, order ID and amount. It returns 503 when the snapshot cannot be found so Stripe can retry, instead of creating an empty order. It retains the snapshot for 30 days, checks that supplied amounts reconcile, and removes the literal Stripe key fallback. It never establishes that a browser-supplied SKU, price, total, or quantity is trustworthy.

**Do not deploy this prototype**. Before production, a reviewed implementation must:

- Remove the hardcoded Stripe key fallback; rotate the exposed key and use the configured secret. Secure existing public order CRUD and validate catalog, price, promotion and total server-side before payment.
- Use an atomic per-order authoritative store/transaction (not a shared read-modify-write KV index) for concurrent browser saves, webhook retries and admin updates. Prevent replay from overwriting shipped/tracking data and prevent duplicate confirmation emails.
- Handle KV propagation, failures and retries; define a safe path for pre-existing intents lacking snapshots. The prototype returns 503 for those events and does not recover historical missing data.
- Verify both arrival orders and concurrent races with the complete current Worker and isolated test storage, mocked Stripe and email, valid signatures and duplicate delivery. The included tests use a synthetic handler and do not test the real private Worker, Stripe, signature handling, production storage, or email delivery.
- Back up and reconcile the affected historical order using independent records; do not infer SKU from price. Never resend live webhook events as a test.

The storefront admin patch flags missing lines and can read common alternate item formats; it cannot reconstruct lines absent from the API. Neither the prototype nor the storefront changes are deployed by this repository.

For **isolated tests only**, an operator with the current Worker as a private local file can generate a candidate with:

```sh
node scripts/prepare-orders-item-recovery.mjs --isolated-test-only PRIVATE_INPUT PRIVATE_NEW_OUTPUT
```

Use real private file paths (never commit the source, customer records, credentials, or output). The command checks its anchors and syntax and never deploys. It preserves already-shipped fields on sequential webhook replays when the existing order is visible, but KV is eventually consistent and this does **not** resolve concurrent writes. Rotate the exposed key separately. The current missing order cannot be reconstructed from blank KV arrays; check the independent confirmation/fulfillment records or, if available, the customer's original device's local order history without requesting secrets.

## Local safeguards under development

`workers/orders-atomic-store.mjs` and `migrations/0047_orders_atomic.sql` provide an independently tested D1 order-record building block. It retains item lines and shipped tracking when a verified event is replayed, and admin updates use version-based compare-and-swap. `workers/orders-admin-auth.mjs` provides a fail-closed server-to-server credential check. These modules are **not wired into the supplied Worker**, and the migration has not been applied anywhere.

Before integration: validate cart SKUs, prices, discount and shipping against authoritative server data; verify Stripe webhook signatures and amounts before invoking the store; implement a secure, compatible checkout submission flow for both Stripe and PayPal; migrate existing records safely; integrate the authenticated admin proxy; handle transactional email deduplication; and test both provider paths with isolated resources. The D1 helper does not itself authenticate callers, validate prices, send email, migrate KV, or secure existing public routes. The legacy KV-backed candidate remains test-only.

`workers/orders-cart-validation.mjs` is an isolated calculation helper that rebuilds item names and retail prices from a caller-provided catalog and rejects unavailable or duplicate items. The catalog authenticity/freshness and voucher validation are still the caller’s responsibility; the helper is not yet wired into checkout.

`workers/orders-checkout-service.mjs` composes those isolated components for Stripe: it recalculates cart values from a supplied trusted catalog, invokes an injected intent creator, and records the item snapshot in D1 before returning the client secret. A separate function applies an already signature-verified Stripe event to that order. It is not wired to HTTP routes or the attached Worker. The integration still requires a trustworthy catalog source, a server-side voucher implementation, Stripe API idempotency, signature verification, complete customer/shipping and email handling, PayPal verification, migration, and isolated end-to-end testing. In particular, failures after Stripe creates an intent but before D1 persists it require idempotent retry/reconciliation; this module does not solve that on its own.

The isolated Stripe client now sets a stable provider idempotency key per order ID and validates the returned intent identity, amount and currency. The composed service can retain customer and shipping fields from the verified event. These components still are not wired into the attached Worker; provider idempotency has not been exercised against Stripe, and automatic customer-email fallback, safe email delivery, PayPal, server promo validation, route authorization, migration, and end-to-end integration remain open.

## Isolated route integration (not the live orders API)

`workers/orders-secure-api.mjs` now composes the catalog calculation, atomic D1 records, Stripe signature verification, server-authenticated PayPal readback, and authenticated single-order admin routes. Mock-based tests cover both providers and reject forged amounts and invalid signatures. It deliberately rejects all promo codes because the legacy voucher system has not been implemented with atomic server validation. Its routes are new and are not compatible with the existing storefront/admin without additional integration. It does not migrate legacy KV orders, send confirmation or tracking email, publish a full admin order list, or resolve missing customer email. Do not replace the existing Worker with it or apply its migration to production.

The isolated candidate now supports the existing `WELCOME10` calculation using server-derived subtotals and rejects other codes, including creator vouchers, until their atomic lifecycle is implemented. Both payment flows compare the server total to the buyer's displayed total and stop before contacting the provider if they differ. Authenticated admin listing uses bounded pagination in the new D1 table; the existing admin UI is not yet connected and legacy orders are not migrated. These improvements do not make the candidate production-ready.

The isolated candidate now includes a dry-run-by-default, non-destructive legacy archive import. Imported statuses remain explicitly unverified. A payment confirmation and durable notification intent are recorded atomically; an isolated dispatcher prevents duplicate claims and marks ambiguous provider responses uncertain rather than blindly retrying. It is not scheduled, connected to Resend, or integrated with the original transactional templates. Missing customer email remains unresolved. The attached Worker, checkout, admin UI and actual D1 bindings remain unchanged; these changes cannot yet replace the live Worker.
