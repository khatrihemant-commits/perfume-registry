# Stripe missing-items patch — isolated testing only

This is a **targeted candidate**, not a complete secure orders API. It addresses the empty Stripe line items in the supplied Worker; it does not make unauthenticated order writes, browser-supplied prices, KV concurrency, or email delivery safe. Do not deploy it to production until those gaps are resolved and the full Worker is tested with isolated storage and mocked payment/email services.

The existing `scripts/prepare-orders-item-recovery.mjs` applies the candidate to the complete Worker while leaving unrelated code untouched. It intentionally requires a file, verifies its anchors and JavaScript syntax, and never deploys. It removes the hard-coded Stripe key fallback. Keep the source and output private: the supplied Worker contains customer data and previously exposed a Stripe secret. Rotate that secret and store the replacement as a Cloudflare secret, not in source.

To prepare a test candidate on a machine with the repository and Node installed:

1. Save the current complete Worker privately as `orders-original.mjs`. Remove the exposed secret value from the source but leave the existing single-quoted fallback expression in place (for example, make it an empty string); the patcher removes that expression entirely. Do not commit the source.
2. Run the following, substituting actual private file paths:

   ```sh
   node scripts/prepare-orders-item-recovery.mjs --isolated-test-only /private/path/orders-original.mjs /private/path/orders-candidate.mjs
   ```

3. Use a separate test Worker with isolated KV, a test Stripe key and webhook signing secret, and **mocked or blocked email/provider delivery**. Never use production keys, customer records, or replay live events for testing. Configure the existing bindings without changing the production Worker.
4. Test: cart with multiple SKUs, paid signed event, items in both `order:<id>` and `index:orders`, duplicate event, missing pending snapshot, storage failure before the client secret is returned, and an already-shipped order. Confirm that failure returns a retryable response and does not erase an existing order. Test the full current Worker, not only the synthetic tests.
5. Complete the production blockers and review listed in `docs/orders-item-recovery-draft.md`, including legacy events without snapshots and concurrent updates, before any release.

This candidate stores the submitted cart before returning the PaymentIntent client secret, restores it after a verified webhook, and retains the snapshot for retry. A missing snapshot causes a 503, including for old in-flight intents; it does not invent items or recover an already-empty order. Stripe may retry on that error, so existing orders require separate reconciliation.
