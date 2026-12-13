# External orders-api: narrowly scoped Stripe webhook signature guard

## Status / authorization

Owner confirmed backend binding `ORDERS_KV` and explicitly authorized preparing Stripe webhook signature verification without changing payment-intent creation/confirmation. This is an **offline patch kit**, not a replacement backend or deployed change. Cycle45 stays uncommitted. No real Stripe/Resend/Cloudflare request, email, provisioning or deployment was made. The supplied backend contains customer/seed records; none of that private source/data is saved in the repository. Tests use synthetic code/data only.

## Exact changes

- `workers/stripe-webhook-verification.mjs`: Web Crypto HMAC-SHA256 verification of Stripe's **timestamp + '.' + original raw body bytes**, compared using `crypto.subtle.verify`. Reads a clone, leaving the existing handler's `request.json()` unchanged. Requires a timestamp within 300 seconds (past/future), one timestamp and at least one valid v1 signature; supports multiple v1 signatures for endpoint-secret rotation. Body bound 1 MiB, body-read deadline 5 seconds; no raw body/secret logging.
- `scripts/prepare-orders-api-webhook-guard.mjs`: validates syntax and expected anchors in the owner's PRIVATE exact source backup, embeds the helper, inserts a gate BEFORE existing `handleStripeWebhook` logic, and narrows only the Stripe webhook dispatch to exact `/stripe-webhook` and `/api/stripe-webhook` aliases (existing lowercasing/trailing-slash normalization retained). Other handlers/routes/catch-all/payment-intent code are byte-preserved. Does not perform general route cleanup or add bridge hooks.
- Authenticated POST: returns to the original handler, whose existing response shapes/statuses, KV/order normalization and transactional mail behavior remain unchanged.
- Unsigned/invalid/expired/unreadable/oversized webhook: **400**, no webhook handler/KV/email side effects. Wrong method: **405**. Missing signing secret: **503**. These deliberate rejection responses are the authorized security change; the old code acknowledged unverified events with 200.
- Invalid substring webhook paths no longer invoke the webhook handler. They continue through the existing legacy router; we do not impose a new global 404/catch-all override. Other legacy broad `.includes()` routes remain untouched in this narrow patch and need a separately tested routing integration later.

Signature verification does NOT add event-ID deduplication: Stripe can legitimately retry correctly signed events and the existing handler's duplicate email behavior is unchanged. It also does NOT populate missing purchased-item slugs, verify PayPal, authorize browser `/orders` status flags, or filter synthetic seed records. The legacy webhook currently drops line items when normalizing an intent. Verified-review forwarding still needs authoritative event-to-order/item mapping and durable outbox/quota/opt-out work. Do not turn bridge/AFS flags on merely because a signature guard is installed.

## Operator steps (not executed)

### 1. Back up exact deployed source and deployment version

Download/copy the complete existing orders-api Worker from Cloudflare into a PRIVATE directory, preferably outside Git. `private-worker-backups/` is ignored here, but never rely on ignore rules as a secrets vault. Preserve its actual entrypoint and all modules. The offline patcher below expects the single-module structure supplied in chat. It fails closed for unexpected syntax/anchors; it never guesses or repairs source.

The pasted chat source appears to contain a newline inside a single-quoted address-format string. This may be a copying artifact. Obtain the exact working Cloudflare source instead of silently editing unrelated email code. The patcher validates syntax before writing output and never prints private source snippets.

### 2. Identify the existing Stripe endpoint and signing secret

In the correct Stripe account, open Developers/Workbench → Webhooks/Event destinations (label varies). Select the existing destination for the orders-api webhook. Confirm its URL path is `/stripe-webhook` or `/api/stripe-webhook` (a trailing slash is accepted). If the deployed path differs, STOP and adapt/test that exact alias before deployment; do not change checkout or invent a second live destination.

Reveal/copy that endpoint's signing secret **securely** into the existing Cloudflare orders-api Worker's Settings → Variables and Secrets:

```
STRIPE_WEBHOOK_SECRET = endpoint signing secret (whsec_…)
```

Use secret storage, never source/chat/Git. This is NOT `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, or a Stripe CLI forwarding secret. Sandbox and live endpoints use distinct signing secrets. Keep `RESEND_API_KEY`, Stripe API keys, YouTube credentials, existing `ORDERS_KV`, routes and environment bindings unchanged. Add the correct signing secret BEFORE activating the guarded version; missing/mismatched secrets reject delivery and Stripe may retry.

If there is no registered endpoint, pause to plan endpoint registration/testing. Adding a new live destination or replaying events is not part of this patch preparation.

### 3. Generate a new patched private file locally

These tools are currently uncommitted in this session; make them available through an approved code transfer/release first. Do not overwrite the working backend with a partial helper file.

From the storefront repository root:

```bash
node scripts/prepare-orders-api-webhook-guard.mjs \
  /absolute/private/path/orders-api-original.js \
  /absolute/private/path/orders-api-with-signature-guard.mjs
```

The output path must not already exist and must differ from input. The command checks baseline/output syntax, prints SHA256 fingerprints (no source/secrets), writes a mode-0600 output, never deploys, and refuses an already guarded/unrecognized source. Parent output folder must exist. Review the diff privately: only the embedded helper, exact webhook dispatcher and two-line pre-handler guard should change. Do not post the full diff if it includes customer data.

### 4. Validate in an isolated environment before production activation

Run the repository's synthetic verification tests:

```bash
node --test --test-timeout=60000 scripts/test/stripe-webhook-verification.test.js
```

Before deployment, validate the actual patched backend in a separate test Worker with isolated storage and controlled/mock outbound services. Do NOT resend historical live Stripe events, use live customer orders, or run payment/test conversions from this session. Existing `sendTransactionalEmail` does not honor a general `TEST_MODE` flag, so simply adding `TEST_MODE=true` is NOT sufficient to suppress its original transactional emails. Mock/block the provider or use an isolated test setup with no production sender credentials. The guard doesn't alter that sender.

Checks: invalid/missing/stale/tampered signature does no order write/email; correctly signed synthetic fixture preserves original response/body; create-payment-intent handler source unchanged; OPTIONS and other existing endpoints remain unchanged; actual webhook URL alias covered. Keep the previous Cloudflare deployment/version available for rollback. Activating the guarded backend requires a separate owner-approved release; no activation has happened here.

### 5. Keep the review system disabled pending subsequent integration

Storefront `CONTACTS_ENABLED`, `REVIEW_EMAIL_ENABLED`, `TRUSTPILOT_AFS_ENABLED` stay false. Backend bridge/email/AFS stay false/absent. Receipt D1/service binding setup is separate. No new KV required. Do not use the synthetic seed orders or unverified browser status flags for backfill or AFS. Once authoritative item/order mapping, durable forwarding and quota/suppression are implemented and tested, follow Cycle45 staged enablement—not before.
