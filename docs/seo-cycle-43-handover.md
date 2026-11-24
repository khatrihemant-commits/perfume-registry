# Cycle43 — Featured Picks fallback + orders-api bridge adapter

## Status / scope

Local implementation, **not deployed**. Cycle41/42 changes preserved. All production feature flags remain false. No production fetches, emails, payment tests, new dependencies, Actions jobs, paid services or account changes. Checkout, payment intent creation/confirmation, pricing/stock policy, auth and store policy source owners untouched.

**External integration blocker:** this repository does not contain the deployed `orders-api.khatrihemant.workers.dev` Worker source or its Resend sender/outbox. Accessible account repository names were checked; no orders-api repository was present. We did not fetch production or change that Worker. `workers/orders-api-review-bridge.mjs` is a tested, server-only integration adapter, not a claim that live events are wired. The backend owner must incorporate it at the authoritative hooks below. No storefront request destination was changed.

## Featured Picks diagnosis and fix

Source-level reproducible failure: `index.html` had an empty `#featuredScroll`; `renderHome()` unconditionally replaced it with `state.all.slice(0,11).map(productCard)`. Empty catalog state, or cards returning empty strings after a render exception, left no content. The homepage route did not wait for catalog completion. The fallback samples use numeric IDs as slugs, not exact current catalog selections. Spanish SSR hid the home shell and generated a text/link-only homepage, with no featured card rail. A later catalog success could mask these initial/failure states. No production DOM/network diagnosis was performed; no claim of a specific live CDN/script error.

- `scripts/generate-featured-picks.cjs` now runs before Spanish generation and packaging; fails the build on an empty catalog selection.
- `assets/featured-picks.js` shares real catalog selection/card HTML between build and hydration. Eleven exact catalog products with image/title/native link/retail price; no invented reviews, stars or scent claims. Excludes malformed identifiers/images/prices and explicitly inactive/nonorderable/archived listings without changing stock policy.
- EN initial HTML contains cards with native `/products/{slug}` anchors. ES homepage SSR gets a localized rail with `/es/productos/{slug}` links. Hidden shell and visible Spanish SSR IDs are distinct.
- Hydration replaces cards only after `catalogLoaded` and a nonempty valid selection. Empty/failed/slow full-catalog requests retain static cards; no new secondary request. No dependency on rating/wishlist/cart render helpers or a fade observer. Native anchors work without JS.
- Raw build prices use existing `CatalogPolicy.retailPrice` exactly once; hydration uses the already-retail state price. Eligible cards reuse Cycle41 unit-value markup, using a class instead of duplicating PDP's `pdUnitValue` ID. Catalog names/types are preserved, not machine-invented fragrance translations. EN/ES labels/methodology are localized.
- View script URL version bumped. Existing asset cache policy unchanged.

## Bridge topology (Cycle42 contract unchanged)

Browser order saves/newsletter still use the existing `assets/config.js` external `/api/orders` and `/api/newsletter` destinations. A browser order-save is **not** payment verification. Completed/captured server records must be authoritative.

External backend forwards `POST` to storefront:
- `/api/internal/order-completed`: order_id, customer_email, customer_name, locale, status=`completed`, verified=`true`, completed_at, exact product_slugs array.
- `/api/internal/newsletter-subscribe`: email, optional name/locale, consent=`true`.
- `/api/internal/review-invite-sent`: order_id, kind (`local`/`trustpilot`), original dispatch lease, actual provider_id; for asynchronous receipt reconciliation.

Headers: `X-Review-Bridge-Secret`, `X-Bridge-Timestamp` (Unix milliseconds), `X-Bridge-Signature` (lowercase hex HMAC-SHA256 with shared secret over **timestamp + newline + raw URL pathname + newline + exact JSON body bytes**). Five-minute freshness. No secret in browser, logs or source.

`enqueueBridge(ctx, env, kind, payload, {onResult})` signs fresh bytes and schedules a caught background task with `ctx.waitUntil`; 5-second deadline/abort, HTTPS server-configured origin only, redirects refused. Non-2xx and network failures report `{ok:false}`; callback failures are caught. Existing HTTP status/body never replaced. `waitUntil` is **not durable retry storage**: keep an event in the backend's existing durable outbox until `onResult({ok:true})` acknowledges it; replays are idempotent. No new queue/service is provisioned here.

Unsubscribe `/unsubscribe?token=`, review `/review?token=`, admin moderation `/api/admin/*` and approved publication belong to the storefront Worker, **not orders-api forwarding routes**. Existing Cycle42 auth/CSRF/token and unsubscribe-preservation tests remain in the suite. AFS stays independent of approval/rejection/rating; queued once per verified order, subject to explicit opt-out and enabled flags.

## External Worker composition — owner action required

Copy the adapter into the existing backend source tree (never serve it as a browser asset):

```js
import {withReviewBridge, durableDelivery, enqueueBridge} from './orders-api-review-bridge.mjs';

const deliverOnce = durableDelivery({
  authorizeAndReserve: existingAtomicAccountQuotaAndCurrentOptOutCheck,
  send: existingResendSenderReturningProviderReceipt
});
export default withReviewBridge(existingWorker, {deliverOnce});
```

The two callbacks are required integration points, **not functions implemented in this checkout**. Adapt them to actual existing backend code:
- `authorizeAndReserve(payload, env, {signal,idempotencyKey})`: recheck current suppression choices and atomically reserve against the **whole account's** free email budget; fail closed. No paid overages, positive-rating filter or local-moderation condition.
- `send(message, env, {signal,idempotencyKey})`: reuse existing sender/from and Resend secret; send real `to/subject/html/bcc`, forward stable `Idempotency-Key` to provider, honor abort signal; return `{provider_id}` only on confirmed provider acceptance. Never return a dry-run receipt.

After existing authoritative completed-order commit (not Stripe intent creation/confirmation), enqueue a trusted normalized event in the backend's existing outbox. In its dispatcher call:

```js
enqueueBridge(ctx, env, 'order', normalizedAuthoritativeOrder, {
  onResult: result => acknowledgeOrRetainExistingOutboxEvent(result)
});
// Likewise 'newsletter' only AFTER validated explicit consent and existing success.
```

Do not infer trust from a public `/orders` response, browser `paid` flag or loose pathname substring. The wrapper intercepts **only** `url.pathname.replace(/\/+$/, '') || '/' === '/api/review-invites'` (implemented as a normalized-path function plus exact equality). Every other path/method goes unchanged to existing fetch, including `/create-payment-intent`, `/stripe-webhook`, `/orders`, `/newsletter`, `/vouchers`, `/shorts-queue`, `/debug` and `/api/orders|newsletter`. Existing scheduled/other handlers are retained.

The new mail route verifies signed raw bytes, validates stable `review-v1:{kind}:{order_id}` header/body idempotency key, and returns only a real provider receipt. `durableDelivery` uses atomic D1 insert/claim before sending; concurrent/replayed claims cannot send twice. Persisted sent receipts are returned on replay. Conflicting identity, sending, uncertain and suppressed attempts are **never blindly resent**. Timeout may leave a late provider response; reconcile actual provider acceptance in backend D1 then acknowledge the original Cycle42 lease. No exactly-once delivery guarantee.

Trustpilot sends actual BCC `perfumeregistry.com+b575745ed8@invite.trustpilot.com` (or matching configured override) and preserves the validated JSON+Trustpilot HTML script. Local invitations cannot add BCC/Trustpilot payload. Approval/rejection is not an input to delivery.

## Exact configuration / bindings (leave disabled until owner setup)

**Storefront Worker:** same as Cycle42: `CONTACTS_DB` with migration `0042_contacts_reviews.sql`; secrets `REVIEW_TOKEN_SECRET`, `REVIEW_BRIDGE_SECRET`; service `REVIEW_MAILER` -> actual existing orders-api Worker; `CONTACTS_ENABLED=true`, `REVIEW_EMAIL_ENABLED=true`, `ENVIRONMENT=production` only when ready; `TRUSTPILOT_AFS_ENABLED=true` only after free AFS entitlement confirmed; `REVIEW_DAILY_SEND_LIMIT=50` max (lower/0 supported). Optional `TRUSTPILOT_AFS_BCC_EMAIL` must match backend.

**External orders-api Worker:**
- `REVIEW_BRIDGE_ENABLED=true` (default absent/off), `REVIEW_EMAIL_ENABLED=true`, `ENVIRONMENT=production` for mail route.
- secret `REVIEW_BRIDGE_SECRET` exactly matching storefront; keep existing Resend secrets/from unchanged.
- optional `REVIEW_HUB` service binding -> actual storefront Worker, otherwise HTTPS fetch; `REVIEW_HUB_ORIGIN=https://www.perfumeregistry.com` (default).
- `REVIEW_BRIDGE_DB`: dedicated free-tier D1; apply **only** `migrations/0043_orders_api_review_receipts.sql` there, not to storefront DB by accident.
- `TRUSTPILOT_AFS_ENABLED` off until authorized; optional `TRUSTPILOT_AFS_BCC_EMAIL` matching storefront.
- Existing account-wide atomic quota/suppression owner + durable event-outbox and real Resend sender callbacks are mandatory; unavailable means fail closed. KV get/put is not an atomic claim. No invented binding IDs or live credentials added.

Confirm free-plan capacity/overages disabled before provisioning/enabling. This module's daily counter is not proof that the entire Resend account stays within its free quota.

## Historical sync

Cycle42 CLI unchanged: `node scripts/sync-historical-subscribers-and-invites.mjs --file private-review-exports/orders.json` defaults to dry-run (no network). Use trusted normalized completed-order exports. Explicit `--apply` with `REVIEW_SYNC_ORIGIN` and `REVIEW_BRIDGE_SECRET` imports with resumable export-hash-bound checkpoints. Separately authorized `--send-invites` plus `REVIEW_ADMIN_PASSWORD` requests one batch <=50, not an unlimited loop. Existing unsubscribe survives imports/replays; AFS never waits for moderation. No real historical sync performed.

## Validation

- Build: PASS (`/tmp/c43-build-release.log`).
- Full existing lean tier plus nine new tests: **190/190 PASS**, 39 files; no failures/skips. Includes original 181 tests.
- New tests: real EN static and EN/ES Worker initial cards; empty/failing catalog preservation, rerender/language changes, exact unit/price rules; exact legacy route pass-through; raw-byte signing and off/consent/origin gates; mail auth/AFS/BCC/receipt; concurrent durable D1 claim/uncertainty/suppression; real local Cycle42 bridge import roundtrip; hung fetch abort/failure isolation.
- Packaging fixture includes the new generator; no tests removed or assertions weakened.
- Live email delivery, backend hooks, DNS/CDN, Resend/Trustpilot acceptance and production rendering remain **unverified**, not implied by mocks/local Worker tests.

## Cycle44 follow-up: below-the-fold visibility and copyable setup commands

### Additional rendering audit

The EN Worker marks SSR HTML complete; `ssr-catalog-gate.js` preserves it and `app-v2.js` skips `renderHome()` until interaction. That is intentional performance behavior: it means every essential homepage section must already exist in initial HTML. Cycle43 populated Featured Picks, but `#moreGrid` remained empty and its old client renderer could clear it with an empty list. ES generated its own visible section while hiding the English home shell; populating only that shell cannot fix ES SSR.

Cycle44 now generates eight real cards in EN More to Explore and a matching ES Más para explorar grid, in addition to the eleven Featured Picks. Both EN client rails use the same nonempty/full-catalog guard. Shared `.fade-up` CSS is now visible by default instead of opacity zero/translated until `.in`. The existing inline override already exposed homepage headings; this change removes that fragile dependency across SSR views, without requiring an observer or user scrolling. Rail flex overflow is horizontal and does not hide the whole section; grid columns have a nonzero minimum; cards specify image dimensions and use native anchors. No checkout/auth/stock/pricing change.

Tests check every card's ancestor hidden/aria-hidden state and computed display/visibility/opacity/height in both EN and ES Worker HTML, plus a second product section, scripts absent and no reveal `.in` classes. They also exercise the SSR gate with empty hydration. JSDOM does not prove physical layout, external image availability, or a production CDN deployment. Outbound network access here is restricted to package/GitHub hosts; **no live perfumeregistry.com HTML/CSS/network inspection or deployment was performed**. Local fixes do not change the current live release until deployed through the owner's normal release process.

### Operator-only Cloudflare setup (commands NOT executed)

**Preflight:** confirm correct Cloudflare account, Workers/D1 free plan capacity and no paid overages; existing external sender account quotas/AFS entitlement must also be confirmed. These commands provision remote resources only when explicitly run by an authorized operator. No new KV is required for Cycle42/43. Do not change existing VIDEOS KV, billing, payment tables, auth or routes. Wrangler is an operator CLI, not a new application dependency or CI job; use your installed Wrangler 4, or the ephemeral CLI below. Do not put secrets in shell arguments/files/chat.

From this repository root:

```bash
# Read-only identity check; authenticate through the normal Cloudflare CLI if needed.
npx --yes wrangler@4 whoami

# Create the dedicated storefront contact/review database.
npx --yes wrangler@4 d1 create perfume-registry-contacts
```

Copy the **actual returned database_id** into the existing storefront `wrangler.jsonc`, adding (not replacing the existing KV/settings) this binding:

```jsonc
"d1_databases": [{
  "binding": "CONTACTS_DB",
  "database_name": "perfume-registry-contacts",
  "database_id": "ACTUAL_ID_RETURNED_BY_D1_CREATE"
}]
```

The uppercase ID above is a documentation placeholder, not a deployable ID. Then run schema commands explicitly by file (do **not** use blanket `d1 migrations apply`: this repository contains migrations for two different Workers):

```bash
# Local schema smoke test first; no production contacts or emails.
npx --yes wrangler@4 d1 execute CONTACTS_DB --local --config wrangler.jsonc --file migrations/0042_contacts_reviews.sql

# Only after authorized remote provisioning, apply to the storefront DB.
npx --yes wrangler@4 d1 execute CONTACTS_DB --remote --config wrangler.jsonc --file migrations/0042_contacts_reviews.sql
npx --yes wrangler@4 d1 execute CONTACTS_DB --remote --config wrangler.jsonc --command "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"

# Interactive secret input: use separate strong random token/bridge secrets.
npx --yes wrangler@4 secret put REVIEW_TOKEN_SECRET --config wrangler.jsonc
npx --yes wrangler@4 secret put REVIEW_BRIDGE_SECRET --config wrangler.jsonc

# Inventory existing KV only. No contacts/invite receipts stored in KV.
npx --yes wrangler@4 kv namespace list --config wrangler.jsonc
```

For the external orders-api checkout, first incorporate the adapter and required existing sender/quota/outbox callbacks from the composition section. Set `ORDERS_CONFIG` to that checkout's **actual config path**; no external config/source is present here. Keep a reference to this repo's migration path:

```bash
# Run from this repo root; prompt for the real external config file path.
RECEIPTS_SQL="$PWD/migrations/0043_orders_api_review_receipts.sql"
read -r -p 'Absolute path to existing orders-api Wrangler config: ' ORDERS_CONFIG
npx --yes wrangler@4 d1 create perfume-registry-review-receipts --config "$ORDERS_CONFIG"
```

Add to the external Worker's config, preserving all existing settings:

```jsonc
"d1_databases": [{
  "binding": "REVIEW_BRIDGE_DB",
  "database_name": "perfume-registry-review-receipts",
  "database_id": "ACTUAL_ID_RETURNED_BY_SECOND_D1_CREATE"
}]
```

Append to any existing `d1_databases` array rather than overwriting it. Then:

```bash
npx --yes wrangler@4 d1 execute REVIEW_BRIDGE_DB --local --config "$ORDERS_CONFIG" --file "$RECEIPTS_SQL"
npx --yes wrangler@4 d1 execute REVIEW_BRIDGE_DB --remote --config "$ORDERS_CONFIG" --file "$RECEIPTS_SQL"
npx --yes wrangler@4 d1 execute REVIEW_BRIDGE_DB --remote --config "$ORDERS_CONFIG" --command "SELECT name FROM sqlite_master WHERE type='table' AND name='review_bridge_receipts';"
# Enter exactly the same bridge secret as the storefront; existing Resend secrets stay untouched.
npx --yes wrangler@4 secret put REVIEW_BRIDGE_SECRET --config "$ORDERS_CONFIG"
```

**Service bindings:** append `{ "binding":"REVIEW_MAILER", "service":"ACTUAL_ORDERS_API_WORKER_NAME" }` to storefront `services`; use the backend's actual Wrangler `name`, not its URL. Optional external service binding `{ "binding":"REVIEW_HUB", "service":"perfume-registry-engine" }` targets this storefront's current Wrangler name; verify it matches the actual account deployment. Without REVIEW_HUB, backend HTTPS uses `REVIEW_HUB_ORIGIN=https://www.perfumeregistry.com`. Binding names are exact; the all-caps backend name is a documentation placeholder. Non-production environments need their own bindings/secrets; do not accidentally point staging at production.

**KV:** no KV create/migrate commands are necessary. D1 provides atomic unique outbox/receipt claims; KV's eventually consistent get/put cannot replace them. The existing `VIDEOS` namespace is unrelated and must remain intact. This implementation introduces no new KV binding or paid queue.

**Flags:** keep all false/absent during setup. Storefront: `CONTACTS_ENABLED`, `REVIEW_EMAIL_ENABLED`, `TRUSTPILOT_AFS_ENABLED` (all currently `"false"`); `REVIEW_DAILY_SEND_LIMIT="50"` max, `"0"` disables attempts. Backend: `REVIEW_BRIDGE_ENABLED`, `REVIEW_EMAIL_ENABLED`, `TRUSTPILOT_AFS_ENABLED` default off. Mail handler requires `ENVIRONMENT="production"` in both appropriate deployments. Optional `TRUSTPILOT_AFS_BCC_EMAIL` must agree on both sides; default `perfumeregistry.com+b575745ed8@invite.trustpilot.com`. Enable collection only after schema/authoritative-hook validation; enable email separately only after real sender/atomic free-quota/current opt-out/durable receipt integration; AFS only after free entitlement confirmed. No enable/deploy command is run or bundled into schema setup.

### Historical dry-run and deliberate apply (no automatic sends)

Prepare an authorized normalized completed-order export in ignored `private-review-exports/`. Explicit `--dry-run` is supported; combining it with `--apply` or `--send-invites` now fails safely rather than allowing a misleading dry-run flag.

```bash
node scripts/sync-historical-subscribers-and-invites.mjs --file private-review-exports/orders.json --dry-run
# Equivalent default-safe form:
node scripts/sync-historical-subscribers-and-invites.mjs --file private-review-exports/orders.json
```

Only after authorized setup and validation, configure environment secrets through your approved secure process (not literal command-line values): `REVIEW_SYNC_ORIGIN=https://www.perfumeregistry.com`, `REVIEW_BRIDGE_SECRET` matching the Workers. Then:

```bash
# Apply/resume; no emails are automatically dispatched.
node scripts/sync-historical-subscribers-and-invites.mjs --file private-review-exports/orders.json --apply
# Separately authorized: supply REVIEW_ADMIN_PASSWORD securely; at most one <=50 batch.
node scripts/sync-historical-subscribers-and-invites.mjs --file private-review-exports/orders.json --apply --send-invites
```

Do not change an export beneath its SHA256-bound checkpoint. Replays preserve unsubscribes; AFS eligibility never depends on local moderation. Ambiguous provider sends require receipt reconciliation, not blind resubmission. No real historical data was imported or emailed during this work.

### Cycle44 validation result

`bash build.sh` PASS (`/tmp/c44-build.log`); full lean `node scripts/run-tests.cjs ci` **193/193 PASS**, 40 files, 112960 ms, zero failures/skips (`/tmp/c44-lean.log`): original 190 plus three new tests. `git diff --check` clean. No production requests, remote setup commands, deployment, billing change or email sends.
