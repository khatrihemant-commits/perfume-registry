# orders-api integration — delivery kit and activation checklist

## Current status

Prepared locally using the backend structure supplied in chat. **Not committed, deployed or enabled.** Cycle45 remains uncommitted as requested. No production API, payment, Resend, Google/YouTube or Cloudflare requests made by the agent. No real messages or test conversions. No dependencies, paid services or Actions jobs added.

Owner-confirmed configuration: backend uses existing `ORDERS_KV`; Resend secret exists; Stripe signing secret added to backend; registered webhook path is `/api/stripe-webhook`. Storefront `CONTACTS_DB` exists with Cycle42 tables and review secrets. Its database ID has been recorded in local storefront config. No secret values or supplied customer/seed records have been stored in Git.

## Files delivered

- `workers/orders-api-integration.mjs`: background verified Stripe/newsletter capture, per-event KV recovery journal, durable D1 retry outbox, signed hub communication, current lease/opt-out authorization, review-mail quota reservations and exact new internal routes.
- `workers/orders-api-review-bridge.mjs`: existing signed mail handler/durable receipts/Resend sender, now with safe known-pre-provider quota deferral support.
- `workers/stripe-webhook-verification.mjs`: authorized original-byte Stripe signature guard.
- `scripts/prepare-orders-api-integration.mjs`: offline single-file compiler/targeted patcher. Embeds dependencies into the existing Worker; no ESM imports required in the dashboard-generated result.
- `migrations/0046_orders_api_bridge_outbox.sql`: backend durable event outbox and atomic day/month review-mail counters. Apply alongside backend-only `0043`.
- `scripts/drain-orders-review-bridge.mjs`: signed, dry-run-default operator retry trigger; contacts forwarding only, never email dispatch.
- New signed storefront `/api/internal/review-delivery-authorize`: validates recipient/order/kind/current claimed lease/current opt-out. No local rating or moderation input.
- Trusted fulfillment can enrich an imported empty purchased-item list once; it cannot replace established item identities or requeue already-sent AFS.

## What changes in the existing backend

The patcher embeds a private integration namespace, inserts only these hooks, and preserves existing business handlers:

1. Signature verification at the start of `handleStripeWebhook`.
2. Background verified-event capture after existing Stripe order persistence, before existing confirmation scheduling. Hook exceptions caught separately.
3. Background newsletter forwarding after the existing signup succeeds, including duplicate signup requests. Explicit endpoint submission is treated as consent unless `consent:false` is supplied; ordinary browser order-save requests do not trigger verified imports.
4. Background retry drain alongside (not instead of) the existing scheduled Shorts handler.
5. Exact new internal handler routes before legacy dispatch, after existing OPTIONS handling.
6. Convert legacy `path.includes('/literal')` dispatch conditions to explicit `/literal` and `/api/literal` sets. Named routes preserve former first-match behavior and status/body shapes—including the supplied backend's existing `/vouchers` collision with `/voucher`. Unknown substring paths no longer invoke those handlers; the original fallback remains. No global catch-all response replacement or route/auth redesign.

Existing payment-intent creation/confirmation, prices/costs, stock, voucher formulas, order normalizer, original KV keys, transactional email content/from/fallback logic, admin auth and policies are not changed. Only invalid Stripe webhook acceptance changes intentionally: 400 invalid signature, 405 wrong method, 503 missing signing configuration; valid signed events retain existing handling. Existing signed-event duplicate confirmation behavior is not altered. Public browser `/orders` records and PayPal IDs are NOT promoted into verified-review evidence.

## Durability / retry / suppression

- Per-event `review_bridge:ingress:*` entries in existing ORDERS_KV provide recovery when a background D1 write fails. Original orders/newsletter indexes are untouched. KV is not used for atomic mail deduplication.
- D1 `review_bridge_events` records leased processing and retry backoff; successful delivery clears its private payload while retaining its event key. Retries sign fresh timestamps. Four events per pass, bounded per-operation deadlines and a cooperative runtime budget; unprocessed work remains for later passes.
- Existing scheduled invocations drain retries if configured. The signed new `/api/internal/review-bridge-drain` can trigger another pass without invoking Shorts publication. **Do not call the existing `/cron` or `/publish` routes to drain contacts**; those belong to YouTube.
- `ctx.waitUntil` is non-blocking but not durable storage itself. If both background KV and D1 persistence fail before either saves an event, the acknowledged legacy request cannot be guaranteed recoverable here; reconcile authoritative exports/events. No false exactly-once or zero-loss guarantee.
- Mail dedup remains canonical `review-v1:{kind}:{order_id}` in durable D1 receipts and provider header; AFS logical reference `review_invite:<orderId>` does not reset those keys. No moderation gating, positive-rating condition or simultaneous extra BCC on existing purchase/shipping emails.
- Fresh current lease/opt-out checks happen before provider calls. Safe quota/config deferrals send nothing, release their unused backend receipt claim and return 429 `{deferred:true}`; storefront requeues that original claim for a later deliberate batch. Provider ambiguity remains uncertain, never blindly retried.

## Known data boundaries — important

The supplied intent-creation code puts only `orderId` in Stripe metadata. Its webhook normalizer drops purchased items and often has no customer email. This integration does not fabricate either:

- Signed `receipt_email` is used when present, excluding the backend's support-address fallback.
- Optional `REVIEW_STRIPE_LOOKUP_ENABLED=true` permits a background authenticated **GET** to Stripe for that verified intent, expanding `latest_charge` to obtain billing email. It verifies live/succeeded/currency/amount/ID against the signed event. No write/capture/confirmation call. With lookup disabled or unavailable, the durable event stays retryable rather than inventing a buyer address.
- `product_slugs` comes only from exact JSON-array signed Stripe metadata, not client/KV line items or fuzzy names. Current metadata normally lacks it, so verified buyer imports have `product_slugs:[]`: eligible for unbiased AFS, but local product-review invites are suppressed until trusted fulfillment supplies exact products.
- Existing signed historical importer can enrich those empty items from an independently verified fulfillment export. Do not infer products from the seed orders or browser status flags. PayPal automatic verification and historical provider-to-item reconciliation are not implemented by this Stripe integration.
- A review-mail counter is NOT proof of the entire Resend account's remaining allowance: old transactional/welcome emails and other applications are unchanged. Sending fails closed unless the owner explicitly confirms free-account capacity and selects conservative review allocations. Disable provider overages/use appropriate account controls; leave mail off if those conditions cannot be met.

## Setup order (owner operations, none run here)

### A. Storefront release first, flags OFF

This kit depends on the new storefront authorization route and Cycle45 schema/code, which are not yet merged. Do not enable/deploy the backend against older storefront code and expect delivery.

Keep CONTACTS_ENABLED, REVIEW_EMAIL_ENABLED and TRUSTPILOT_AFS_ENABLED false until release/schema checks. Apply storefront `0045_contact_metadata.sql` to CONTACTS_DB after obtaining the reviewed code; existing Cycle42 six tables remain. See Cycle45 handover for exact commands. Later enable collection alone with CONTACTS_ENABLED=true after validation; email/AFS remain off.

### B. Backend database

Create one dedicated free-tier database `perfume-registry-review-receipts` if not already created. Bind it to the **existing orders-api Worker** as `REVIEW_BRIDGE_DB`; keep ORDERS_KV unchanged. Apply these two schemas to that DB ONLY:

```
migrations/0043_orders_api_review_receipts.sql
migrations/0046_orders_api_bridge_outbox.sql
```

Using an existing actual backend Wrangler config (replace the path):

```bash
npx --yes wrangler@4 d1 create perfume-registry-review-receipts --config /actual/orders-api/wrangler.jsonc
# Add REVIEW_BRIDGE_DB with actual returned database ID; append, don't overwrite other bindings.
npx --yes wrangler@4 d1 execute REVIEW_BRIDGE_DB --local --config /actual/orders-api/wrangler.jsonc --file migrations/0043_orders_api_review_receipts.sql
npx --yes wrangler@4 d1 execute REVIEW_BRIDGE_DB --local --config /actual/orders-api/wrangler.jsonc --file migrations/0046_orders_api_bridge_outbox.sql
# Authorized remote schema setup after local checks:
npx --yes wrangler@4 d1 execute REVIEW_BRIDGE_DB --remote --config /actual/orders-api/wrangler.jsonc --file migrations/0043_orders_api_review_receipts.sql
npx --yes wrangler@4 d1 execute REVIEW_BRIDGE_DB --remote --config /actual/orders-api/wrangler.jsonc --file migrations/0046_orders_api_bridge_outbox.sql
```

For a dashboard-only Worker with no local backend config, create/bind the database through Cloudflare D1/Worker Bindings, then run each reviewed SQL file's contents in that database's D1 Console. Do not deploy the storefront config over orders-api. Never blanket-apply the mixed-owner migrations directory. No new KV needed.

### C. Generate the backend update without replacing existing logic

The source already provided established all hook locations; no repeat upload is requested. The patcher operates on your private local copy of that source:

```bash
node scripts/prepare-orders-api-integration.mjs \
  /private/path/orders-api-original.js \
  /private/path/orders-api-integrated.mjs
```

Input remains untouched; output must be new. Compiler rejects syntax errors/changed anchors/already integrated input and never logs private source. The chat paste appears to contain a broken single-quoted newline in address formatting; use the working source's original escaping in your local copy, not a silent unrelated email rewrite. Review output diff privately and test with isolated storage/mocked providers before approved activation. The output is the full existing module with embedded additions, suitable for the existing dashboard Worker—not a replacement with only an adapter. Tools must be transferred via an approved release before use; they are not on GitHub main yet.

### D. Exact variables/secrets/bindings

Backend (existing orders-api):

| Name | Setup |
|---|---|
| ORDERS_KV | Keep existing binding |
| REVIEW_BRIDGE_DB | New dedicated backend D1 above |
| STRIPE_WEBHOOK_SECRET | Already added by owner; matching `/api/stripe-webhook` endpoint secret |
| STRIPE_SECRET_KEY | Existing secret unchanged; optional read-only lookup uses it |
| RESEND_API_KEY | Existing secret unchanged |
| REVIEW_BRIDGE_SECRET | Secret, same value as storefront; add to backend securely |
| REVIEW_HUB | Optional service binding to actual storefront Worker `perfume-registry-engine` |
| REVIEW_HUB_ORIGIN | HTTPS origin, default `https://www.perfumeregistry.com` |
| REVIEW_BRIDGE_ENABLED | `false` initially; collection forwarding opt-in |
| TEST_MODE | `true` while testing NEW integration |
| REVIEW_STRIPE_LOOKUP_ENABLED | `false` initially; owner may enable read-only email lookup |
| REVIEW_EMAIL_ENABLED | `false` initially |
| TRUSTPILOT_AFS_ENABLED | `false` initially |
| ENVIRONMENT | `production` required for new mail |
| REVIEW_FROM_EMAIL | Existing verified Resend sender, never invented |
| REVIEW_DAILY_SEND_LIMIT | Explicit review allocation 1–50, default backend 0/no sending |
| REVIEW_MONTHLY_SEND_LIMIT | Explicit review allocation 1–1000, default 0/no sending; bounds are NOT assertions about provider free entitlement |
| REVIEW_ACCOUNT_FREE_QUOTA_CONFIRMED | `false` until owner confirms/reserves real account-wide free capacity |
| TRUSTPILOT_AFS_BCC_EMAIL | Optional same override on both Workers; default supplied Trustpilot address |

Storefront: CONTACTS_DB/secrets already configured; add REVIEW_MAILER service binding to actual existing orders-api Worker name when both releases are ready. Match REVIEW_BRIDGE_SECRET and BCC override. Keep email/AFS off through collection validation. Existing ADMIN auth unchanged. No secret values in repo/chat. Existing transactional sender ignores TEST_MODE; isolated tests must mock/block providers or omit production email credentials. Do not resend historical live Stripe events to test this patch.

### E. Test, then staged activation

1. Local build + lean suite, then isolated backend staging using synthetic signed events/provider mocks.
2. Deploy reviewed storefront with schema and flags off, then reviewed backend with flags off and correct signing secret; preserve previous deployment versions for rollback.
3. Enable collection (`CONTACTS_ENABLED=true` storefront, `REVIEW_BRIDGE_ENABLED=true` backend, with TEST_MODE=false for the new integration), validate real signed-event forwarding without email. Missing-email events remain queued unless read-only lookup is deliberately enabled.
4. Confirm quotas/consent/provider free entitlement and sender; allocate day/month review budget conservatively; only then enable new email in production, initially a small owner-authorized batch.
5. Confirm free AFS eligibility before enabling AFS on both sides. Never filter by local ratings or approval. Never attach a second independent AFS copy to existing transactional emails.

### F. Retry and historical tools

```bash
# Default/offline preview; no secrets required, no network or email:
node scripts/drain-orders-review-bridge.mjs --dry-run
# Authorized collection retry after securely supplying REVIEW_BRIDGE_SECRET:
node scripts/drain-orders-review-bridge.mjs --apply
# 202 accepted means scheduled, not necessarily completed; each pass bounded, backoff honored.

node scripts/sync-historical-subscribers-and-invites.mjs --file private-review-exports/orders.json --dry-run
# Authorized, trusted verified export only; securely supply sync origin/bridge secret:
node scripts/sync-historical-subscribers-and-invites.mjs --file private-review-exports/orders.json --apply
# Separate authorization + admin secret + production sender gates: one <=50 invite batch
node scripts/sync-historical-subscribers-and-invites.mjs --file private-review-exports/orders.json --apply --send-invites
```

No automatic export from the supplied public `/orders` list is provided: that list mixes unverified browser records and hardcoded seeds. Prepare independently verified history instead. Imports preserve unsubscribe. Uncertain provider sends need original receipt/lease reconciliation; do not reset/retry them blindly.

## Validation scope

Ten new integration tests plus prior suite: durable capture/replay, recovery from hub/D1 failure, no browser/test/seed promotions, missing-email read-only lookup, trusted delayed items, fresh lease/opt-out authorization, concurrent atomic quotas, exact named-route response preservation, internal route auth, service-bound AFS roundtrip with real local D1/hub and mocked Resend, and safe quota deferral. Tests do not constitute deployment, real delivery, live physical UI layout, PayPal verification or full provider/account acceptance.

Final local validation: build **PASS**, full lean **214/214 PASS**,43files,128342ms, zero failures/skips (`/tmp/orders-integration-build-final.log`, `/tmp/orders-integration-lean-final.log`). No actual external Worker activation/commit or live provider request.

## Subsequent owner setup and release approval

Owner confirmed the dedicated backend D1 schema tables, REVIEW_BRIDGE_DB binding and disabled backend integration settings/secret are saved. No secret values were shared. These manual dashboard actions were not independently inspected by the agent. Owner now authorizes commit/push/open PR only; earlier uncommitted status statements describe the pre-approval state. This does not authorize merge, deployment or sending. Latest fresh build and full lean validation:214/214 PASS,118452ms (/tmp/pr-release-build.log, /tmp/pr-release-tests-built.log). The previous test-only invocation exposed stale generated sitemap state; rebuilding resolved it.
