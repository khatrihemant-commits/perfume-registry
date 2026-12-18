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
