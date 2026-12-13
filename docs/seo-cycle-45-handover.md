# Cycle45 — compact homepage, subscriber metadata, review privacy and Resend sender

## Status and boundaries

**Local only; no deployment/provisioning/real sends. Production flags remain off.** Existing checkout, Stripe intent creation/confirmation, pricing formulas, stock/auth/policy owners unchanged. No dependency, paid service or Actions job added. No production URLs fetched. External orders-api source and its authoritative order/newsletter hooks/account quota owner remain absent from this repository: automatic live collection/delivery is **not claimed wired**. Prior Cycle42–44 implementation and route preservation retained.

## Delivered

- EN: real hero remains but uses 24px padding and compact title; empty deferred category wrapper collapses; Featured Picks has 24px top spacing instead of two stacked 64px sections. Populated categories use 16px padding, not an empty spacer.
- ES: homepage no longer copies up to 30 shell paragraphs plus a long catalog-link list before Featured Picks. Compact heading → localized trust strip → Featured Picks; initial real catalog cards and More to Explore retained. Other page routes/policies unchanged.
- Central subscriber API/admin/CSV includes `orderCount`, `totalSpent`, `totalSpentCurrency`, `spendComplete`, `lastOrderId`, `lastOrderAt`, boolean `subscribed`, `subscribedAt`, `unsubscribedAt`, plus existing email/name/source/locale and legacy snake-case order/date fields. Lowercase email remains the one contact identity.
- Optional trusted order input `total_paid_cents` (nonnegative integer <=100000000), `currency:"USD"`: stores exact backend-paid amount, **not** catalog repricing. Duplicate historical imports can fill a missing amount, never increment counts or replace conflicting amounts. Any missing order amount yields `totalSpent:null, spendComplete:false`, not an invented total. No-order contact has totalSpent 0. Currency conversion, tax/shipping calculation and refunds are not inferred: exporter must supply the intended authoritative total.
- `subscribedAt` records first explicit newsletter consent observed by this module; old contacts without evidence remain null. Replay/historical import never clears unsubscribe or fabricates an old consent date. Order provenance alone is not marketing opt-in. Metadata reads chunk at 80 email parameters to stay below D1 bound-parameter limits.
- Review submission stores a sanitized first name plus final surname initial (`First L.`); approved API/HTML/schema/feed also sanitize legacy stored names. Buyer email/order identity remain private. New submissions stay pending. Existing signed purchased-item token/EN–ES form, admin auth/moderation, approved-only schema/XML/Verified Buyer badges and zero-count omission retained. Moderation never sends AFS.
- Batch email API now defaults `dry_run:true`; admin checkbox starts checked. Explicit sending requires `dry_run:false`, existing production flags/secrets/binding, no `TEST_MODE="true"`; CLI `--send-invites` is the explicit apply request. <=50 attempts/batch, existing <=50/day budget, sequential minimum 1000ms pacing between delivery attempts (`REVIEW_SEND_INTERVAL_MS`, clamped 1000–2000ms). This is per-batch pacing: backend must still enforce atomic **account-wide** quotas across concurrent/transactional sends. Provider request **and receipt body** have a 5-second deadline; ambiguous sends remain uncertain for reconciliation, never blindly retried.
- PDP review D1 errors/stalls return the unchanged original product response after at most a 350ms optional review-read budget; review data never becomes a prerequisite for checkout or ordinary storefront rendering. SSR approved enrichment inherently uses one bounded read, not an unbounded/blocking dependency. Off flags cause zero D1 reads. Background order/newsletter forwarding remains caught `ctx.waitUntil` with exact route matching in the external adapter.
- New `resendSender()` in server-only `workers/orders-api-review-bridge.mjs` sends to the existing Resend API with actual `bcc`, intact JSON+Trustpilot script, stable provider Idempotency-Key and real accepted provider ID only. Skips test mode; no fake receipt or standalone automatic send. Existing transactional emails/sender are untouched.

## AFS / idempotency

Every verified order queues separate local and AFS invitations regardless of review existence/rating/status; explicit opt-outs suppress pending invitations. Trustpilot default BCC remains `perfumeregistry.com+b575745ed8@invite.trustpilot.com`. AFS payload includes `review_invite_key:"review_invite:<orderId>"` as the requested per-order reference. **Do not rotate the existing durable/provider key**: `review-v1:trustpilot:<orderId>` is retained as the canonical receipt identity, equivalent to that logical per-order reference, so already-sent invitations cannot be sent again merely by renaming keys. Local uses `review-v1:local:<orderId>`. Atomic D1 receipts, not KV get/put, enforce deduplication. No moderation/rating input is used for eligibility.

This adapter sends a dedicated neutral invite; it does not silently change existing purchase/shipping transactional email routes. If the external owner elects to attach AFS to an existing shipping/purchase message, that hook must consult/claim the **same canonical once-per-order receipt**, preserve opted-out/test suppression, and avoid also dispatching the dedicated AFS invite. Do not integrate both independently.

## Exact setup / owner actions (NOT executed)

See Cycle43 handover for full resource creation commands. From repo root, using authorized operator Wrangler 4 and confirmed free-plan capacity:

```bash
npx --yes wrangler@4 d1 create perfume-registry-contacts
# Add CONTACTS_DB with actual returned ID to storefront wrangler.jsonc.
npx --yes wrangler@4 d1 execute CONTACTS_DB --local --config wrangler.jsonc --file migrations/0042_contacts_reviews.sql
npx --yes wrangler@4 d1 execute CONTACTS_DB --local --config wrangler.jsonc --file migrations/0045_contact_metadata.sql
# After authorized schema smoke testing, same files with --remote.
npx --yes wrangler@4 d1 execute CONTACTS_DB --remote --config wrangler.jsonc --file migrations/0042_contacts_reviews.sql
npx --yes wrangler@4 d1 execute CONTACTS_DB --remote --config wrangler.jsonc --file migrations/0045_contact_metadata.sql
npx --yes wrangler@4 secret put REVIEW_TOKEN_SECRET --config wrangler.jsonc
npx --yes wrangler@4 secret put REVIEW_BRIDGE_SECRET --config wrangler.jsonc
```

`0042` includes the repeat-safe metadata tables for fresh installs; `0045` is the additive repeat-safe upgrade for already-provisioned Cycle42 DBs. Apply it before deploying this version with contacts enabled. Do not apply external `0043` to storefront or blanket-apply this mixed-owner migration directory.

**Storefront:** D1 `CONTACTS_DB`; service `REVIEW_MAILER` → actual orders-api Worker name; secrets `REVIEW_TOKEN_SECRET`, `REVIEW_BRIDGE_SECRET`. Keep `CONTACTS_ENABLED`, `REVIEW_EMAIL_ENABLED`, `TRUSTPILOT_AFS_ENABLED` false until ready; mail requires `ENVIRONMENT=production`, not `TEST_MODE=true`; `REVIEW_DAILY_SEND_LIMIT<=50`; optional `REVIEW_SEND_INTERVAL_MS` (1000–2000); optional matching `TRUSTPILOT_AFS_BCC_EMAIL` override.

**External backend:** D1 `REVIEW_BRIDGE_DB`, schema `migrations/0043_orders_api_review_receipts.sql`; optional service `REVIEW_HUB` → actual storefront Worker; `REVIEW_HUB_ORIGIN=https://www.perfumeregistry.com`; shared secret `REVIEW_BRIDGE_SECRET`; existing Resend secret `RESEND_API_KEY`; `REVIEW_FROM_EMAIL` must be the existing verified sender (no invented domain). Flags `REVIEW_BRIDGE_ENABLED`, `REVIEW_EMAIL_ENABLED`, `TRUSTPILOT_AFS_ENABLED`; `ENVIRONMENT=production`, not `TEST_MODE=true`. Actual free-tier capacity/AFS entitlement and atomic account-wide free quota/current opt-out callback are owner prerequisites. No new KV needed; existing VIDEOS binding unchanged.

In the external checkout, with `ORDERS_CONFIG` set to its real config path:

```bash
npx --yes wrangler@4 secret put REVIEW_BRIDGE_SECRET --config "$ORDERS_CONFIG"
# Only if not already provisioned securely by the existing sender:
npx --yes wrangler@4 secret put RESEND_API_KEY --config "$ORDERS_CONFIG"
```

Composition (backend owner must supply the actual quota/opt-out implementation and authoritative event/outbox hooks; names below are integration points, not existing repo functions):

```js
import {withReviewBridge,durableDelivery,resendSender} from './orders-api-review-bridge.mjs';
export default withReviewBridge(existingWorker, {
  deliverOnce: durableDelivery({
    authorizeAndReserve: existingAtomicAccountQuotaAndCurrentOptOutCheck,
    send: resendSender()
  })
});
```

Never call sender directly on checkout/browser input. No auth or existing response shape/status changes; only new exact `/api/review-invites` is intercepted. Verified completion/newsletter success events must enter existing durable event outbox, then call `enqueueBridge` nonblockingly; `waitUntil` alone is not durable retry storage. Exact HMAC contract/headers and normalized payloads remain documented in Cycle42/43.

## Historical commands

```bash
node scripts/sync-historical-subscribers-and-invites.mjs --file private-review-exports/orders.json --dry-run
# Default without flags is also dry-run, no network/write/email.
# Authorized apply: securely supply REVIEW_SYNC_ORIGIN and REVIEW_BRIDGE_SECRET in environment.
node scripts/sync-historical-subscribers-and-invites.mjs --file private-review-exports/orders.json --apply
# Separately authorized send: securely supply REVIEW_ADMIN_PASSWORD; ONE <=50 batch.
node scripts/sync-historical-subscribers-and-invites.mjs --file private-review-exports/orders.json --apply --send-invites
```

Oldest-first trusted normalized exports; optional exact USD cents enrich spend. Checkpoints remain bound to exact export bytes. If enriching an already-finished export with new amount fields, use a new authorized export and its own new checkpoint (do not mutate a checkpointed file). Duplicated order IDs are idempotent. Plain imports/approvals never send; no live historical sync performed.

## Validation

Build and full lean results recorded in `docs/seo-cycle-45-local-evidence.json` and the ledger. New coverage includes spacing/nonempty EN–ES SSR, spend/consent/dedup/opt-out, default dry-run outbox, first-name privacy/pending–approve–reject/schema, D1 failure/deadline fallback and mocked Resend BCC/script/test suppression. Prior AFS independence, native route preservation, checkout/pricing/stock/auth regressions retained. Local mocks/JSDOM do not prove physical live layout, deployment, provider delivery, Trustpilot/Google acceptance or account free-tier eligibility.

Final local result: **build PASS; 199/199 lean tests PASS**, 41 files, 119247ms, zero failures/skips (`/tmp/c45-build-release.log`, `/tmp/c45-lean-release.log`). Protected checkout/payment/config/pricing/stock/auth owners unchanged. `git diff --check` clean.

## Subsequent backend integration work

The owner subsequently supplied the backend source in chat, confirmed ORDERS_KV, configured the Stripe signing secret and authorized narrow signature verification. The earlier missing-source blocker is superseded by `docs/orders-api-integration-handover.md`: a tested offline integration compiler/runtime now prepares signed Stripe/newsletter hooks, retry storage, current opt-out/lease authorization and conservative quotas. It is not deployed; existing account-wide sending capacity, independently verified historical/PayPal/item data and staged release still require owner action. Cycle45 remains uncommitted.
