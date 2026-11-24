# Cycle42 — opt-in D1 contacts, moderated reviews and unbiased AFS bridge

## Delivery status

Built on **local Cycle41**; its changes remain intact and are not reclassified as Cycle42. Read ledger, Cycle41 handover, admin UI, Worker auth/data proxy and bindings first.

**Production is deliberately OFF.** No database, service binding, secret, email provider, Trustpilot account entitlement or external orders backend was provisioned/changed. No real emails, production HTTP, payments, conversions, paid APIs or hosted Actions runs were initiated. No push/PR/merge requested/performed. This checkout does not contain the external orders-api Worker or its Resend sender. Its forwarding/sending changes below must be implemented there before enabling flags. Existing frontend newsletter/order destinations are intentionally unchanged until that trusted bridge is wired.

## Architecture / files added

- `migrations/0042_contacts_reviews.sql`: opt-in separate D1 schema, repeat-safe migration. Tables `subscribers`, `contact_orders`, `review_invites`, `review_outbox`, `product_reviews`, `review_send_budget`; keys, status checks, indices and FK relationships.
- `assets/review-hub.js`: backend factory, embedded in `_worker.js` through existing `scripts/generate-seo-presentation.cjs`; no new Worker import/job/dependency. Default-off route, HMAC, contact/import, outbox, moderation, public feed and SSR owners. Its public source asset contains **no secrets or customer data**.
- `assets/admin-reviews.js` and `admin.html`: an additional protected dashboard section; existing login, order/video/outreach panels and data APIs untouched. Filters/search, five KPI counts, paginated subscriber CSV, paginated review status queue, approve/reject, trusted historical JSON page import, dry-run checkbox, bounded batch send. New UI only uses same-origin session-authenticated endpoints; no secret in browser/localStorage.
- `assets/product-reviews.js`: opt-in approved-only PDP hydration/SPA schema adapter, injected only when module enabled. No approval inference from catalog/review tokens. Failed refresh clears ratings/reviews, no stale application cache. Focus/language/schema rerenders refresh; an already-open page is not a server-push subscription.
- `scripts/sync-historical-subscribers-and-invites.mjs`: no dependencies; local trusted normalized export, oldest-first import, SHA256-bound atomic cursor checkpoint per acknowledged order, dry-run default, explicit apply and separately explicit one-batch send.
- `scripts/test/cycle42.test.js`: ten tests using local Miniflare D1, JSDOM and mocked bridge; same existing lean job.
- `scripts/lib/business-identity.cjs`, `scripts/normalize-business-identity.cjs`, `scripts/seo-ssr/spanish-seo-adapter.js`, `index.html`, `assets/spanish-ui-overrides.json`: Trustpilot profile `sameAs` and static bilingual footer link, **no imported Trustpilot rating or aggregate count**.
- `wrangler.jsonc`: explicit false flags and conservative daily attempt limit only; no real or invented D1/service binding IDs. `.gitignore`: private export/checkpoint paths. Ledger and this runbook.

Cycle41's unrelated local product-unit-value/view/generator/LLM files remain in the cumulative working diff. Generated Spanish shards/deployment marker churn restored; build regenerates required records. Keep Worker and assets together.

## Enablement prerequisites — keep flags false until complete

1. In the existing Cloudflare account, confirm **Workers/D1 free-plan limits and no paid overages**. Create a separate free-tier D1 database, apply `migrations/0042_contacts_reviews.sql`, and add binding **`CONTACTS_DB`** using its actual dashboard ID. Do not reuse VIDEOS KV or modify orders/payment tables. Migration must complete before flags change.
2. Add independent cryptographically random Worker secrets **`REVIEW_TOKEN_SECRET`** and **`REVIEW_BRIDGE_SECRET`** (recommend at least 32 random bytes each) via Cloudflare secret storage, never repo/chat/browser. Token secret rotation invalidates existing links; coordinate before invites. Existing ADMIN_PASSWORD/session verification is reused, not changed.
3. Implement inbound forwarding and outbound mail contracts below in the **existing external orders-api/Resend code**. The existing newsletter/footer still posts there. Forward all confirmed newsletter opt-ins and authoritative completed-order events; never forward a browser-supplied “paid” flag as verification. Use that backend's existing server-verified capture/webhook/order authority. No Stripe create/confirm change is needed or allowed.
4. Add service binding **`REVIEW_MAILER`** to that existing bridge Worker. Its internal route accepts only this trusted service/shared secret/signed request. Do not point at arbitrary client-selected URLs or introduce another paid SaaS/API. Resend credentials stay in external Worker secrets.
5. Use `CONTACTS_ENABLED="true"` only after schema/bridge smoke tests in a non-production environment. Set `ENVIRONMENT="production"` and `REVIEW_EMAIL_ENABLED="true"` only for production dispatch. `TRUSTPILOT_AFS_ENABLED` stays false until account AFS availability/entitlement and zero-extra-cost usage are independently confirmed. BCC integration is implemented but vendor acceptance is **not live verified**.
6. Module hard-caps each call at **50 delivery attempts**, with a persisted UTC daily budget, default/max **50** (`REVIEW_DAILY_SEND_LIMIT`, 0 disables attempts). This includes both local and AFS messages and conservatively consumes attempts on races/failures. The external sender must enforce **account-wide** Resend allowance across transactional plus review emails, with billing/overages disabled. A local counter cannot guarantee an external account incurs no charge. D1 rows/read/write usage also needs owner monitoring; leave feature off if free limits cannot support traffic.

## Signed inbound bridge contract

Methods: **POST only**, JSON ≤64 KiB. All three endpoints require:

- `X-Review-Bridge-Secret`: configured shared secret (TLS/service-to-service only)
- `X-Bridge-Timestamp`: Unix milliseconds, 13 decimal digits, within five minutes
- `X-Bridge-Signature`: lowercase hex HMAC-SHA256, using the shared secret, of the **exact** UTF-8 string:

```text
{timestamp}\n{pathname}\n{raw JSON body}
```

The separators above denote actual newline bytes. Sign the original serialized bytes, not reparsed JSON. Sign each retry with a fresh timestamp. Do not log the secret, raw body, review URLs or unsubscribe tokens. Responses are private/no-store; no CORS browser integration. Never embed the bridge secret in storefront/admin JS.

### `POST /api/internal/order-completed`

Normalized shape (illustrative fake data only):

```json
{
  "order_id": "order-example-1",
  "customer_email": "buyer@example.test",
  "customer_name": "Buyer",
  "locale": "es",
  "status": "completed",
  "verified": true,
  "completed_at": "2026-11-01T12:00:00.000Z",
  "product_slugs": ["exact-original-purchased-product-slug"]
}
```

`verified:true` is a **trusted backend assertion**, not new payment verification performed by this module. Require actual completed/captured server records before forwarding. Do not connect the public browser order-save payload directly. No amount, price, inventory, confirmation or authentication change is needed.

Upserts lowercase email, source/order provenance, unique-order count/latest order metadata; queues local and Trustpilot rows **at import**, independent of product reviews. An order does **not** set marketing `subscribed=1`. Existing explicit opt-in preserved. Duplicate immutable order import returns success without a second count/invite. Conflicting identity/product membership rejects; exact slugs are sorted/deduped, no fuzzy replacements. Historical retired syntactically valid slugs retained, not reassigned to current lookalikes; current feed omits nonexistent products. Empty purchased product list suppresses local product-review email but may still queue AFS.

Forward **non-blockingly after the existing completed-order transaction** using the external backend's durable outbox/retry mechanism. `ctx.waitUntil` can decouple latency but is not a durable retry queue by itself. The external backend must retain a retryable event until this endpoint acknowledges. This repo cannot wire unseen external hooks; do not claim automatic live collection until that bridge is deployed.

### `POST /api/internal/newsletter-subscribe`

```json
{"email":"buyer@example.test","name":"Buyer","locale":"es","consent":true}
```

Requires explicit consent. Upserts newsletter/both provenance without increasing order_count. Existing unsubscribe is **never cleared by replay, historical import or a subsequent plain signup event**; deliberate re-consent requires a separate verified consent workflow, not silently re-enabling here. Missing locale does not override a saved preference. All existing frontend signup paths must be forwarded from external orders-api here after valid signup. There is no new public unauthenticated subscription endpoint in this module.

### `POST /api/internal/review-invite-sent`

```json
{"order_id":"order-example-1","kind":"local","lease":"lease-from-dispatch","provider_id":"actual-provider-receipt"}
```

`kind` is `local` or `trustpilot`. Requires existing matching sending/sent/uncertain lease; forged/unclaimed deliveries rejected. Updates receipt/first sent time idempotently; local also sets `review_invites.invite_sent_at`. Acknowledgement does not approve, reject or publish a product review. The direct dispatch response may acknowledge synchronously; this endpoint supports external asynchronous receipt/reconciliation.

## Outbound existing Resend bridge

Service-bound request: `POST https://review-mailer.internal/api/review-invites`. Shared-secret plus HMAC timestamp/signature use the same convention with pathname `/api/review-invites`. JSON contains order/kind/lease, recipient, locale, neutral subject/html, review/unsubscribe URLs and stable **`idempotency_key = review-v1:{kind}:{order_id}`**. `Idempotency-Key` header matches.

The external bridge must:

1. Authenticate request and maintain a **durable unique receipt per stable idempotency key**, not rely solely on a vendor's expiring idempotency window.
2. Check account-wide free sending quota/consent/opt-out policy; never buy overages. Neutral invitation only, no incentives or positive-rating filter.
3. For `local`, send the provided neutral review invitation via the existing Resend sender. For `trustpilot`, preserve the actual email HTML `<script type="application/json+trustpilot">` payload and **set real message BCC**, not just a text field. Default BCC is `perfumeregistry.com+b575745ed8@invite.trustpilot.com`, overridable via `TRUSTPILOT_AFS_BCC_EMAIL`. Payload fields: recipientEmail, recipientName, referenceId. No local rating, comment or moderation decision sent to Trustpilot.
4. Respond 2xx JSON `{"provider_id":"actual-existing-provider-receipt"}` only after confirmed provider acceptance, or later acknowledge the claimed lease through the signed callback. A dry-run receipt must never be represented as a production send.
5. A non-2xx/missing receipt/network ambiguity becomes **uncertain**. It is not automatically retried; the lease remains for reconciliation. A worker crash after claiming may leave **sending**, also not auto-retried. Check the bridge/provider receipt and acknowledge the original lease instead of blindly resending. This intentionally favors no duplicates over guaranteed delivery. No false exactly-once delivery or Trustpilot ingestion guarantee.

**No review gating:** AFS is queued for all verified orders, irrespective of whether a local review exists, its stars, or its pending/approved/rejected state. Moderation never calls the outbox. Explicit unsubscribes suppress pending invitations of both kinds. Orders alone are not marketing consent; do not use order contacts with `subscribed=0` for marketing campaigns. Owner must confirm applicable invitation/consent obligations before enabling.

## Signed public links

`/review?token=...` uses a purpose-bound HMAC token referencing an imported order; invitation stores its token hash. Token is stable for 180 days after **import**, so old historical orders do not receive immediately expired links. Purchased item whitelist is enforced server-side. Separate review per order/product, replay-safe unique constraint; all inserts are **pending**. Inputs are bounded; markup/XML escaped. User-written review text stays in its original language; only interface labels/badges are localized, with no invented translation. EN/ES form and neutral pending confirmation; display name explicitly public. Imported order email never appears on public reviews/API/feed.

`/unsubscribe?token=...` is a separate purpose-bound signed email token, with no-referrer/no-store/noindex headers. **GET shows confirmation only**, preventing email scanners from unsubscribing silently; same-origin POST sets subscribed=0/unsubscribed_at and suppresses queued local/AFS invites. Link valid up to ten years; token secret rotation invalidates old links. Tokens are signed, not encrypted; protect URLs as personal capability links.

## Admin and publication

All `/api/admin/*` routes reuse existing `authorizedAdmin` callback (server-side admin header tools or existing HttpOnly session with same-origin write check). Existing auth functions are unchanged. Unknown routes still require auth. New endpoints:

- GET `/api/admin/subscribers?q=&source=&locale=&subscribed=&after=`: ≤500 contacts, keyset next_after plus Total Contacts, Active Subscribers, Order Buyers, Pending Reviews, Approved Reviews.
- GET `/api/admin/subscribers/export.csv` with same filters: **current ≤500-row page**; use `after` for subsequent pages. Formula-leading cells protected and quoted. No unauthenticated export. Private customer exports belong in ignored `private-review-exports/`.
- GET `/api/admin/reviews?status=pending|approved|rejected&after=`: ≤100/page; ID/product/order/name/email/locale/stars/text and independent Trustpilot outbox state.
- POST `/api/admin/reviews/moderate`: `{id,status:"approved"|"rejected"}`. Approval timestamp; rejection never public. **No AFS side effect**.
- POST `/api/admin/contacts/sync`: `{orders:[...],dry_run:true,next_cursor:...}`, max50. Trusted server export page uploader, not arbitrary payment evidence. Dry-run defaults on (preflight only); apply is explicitly `dry_run:false`. next_cursor echoed for manual continuation. Apply may commit a prefix before a later record fails; replay page safely using order idempotency. CLI has finer per-record durable checkpoints.
- POST `/api/admin/review-invites/send`: `{limit:50}`; default-off, production-only, local/AFS flag/quota/suppression gates. No email triggered merely by import/approve/admin page view.

Enabled PDP requests read approved D1 rows and are private/no-store (no edge/static rating cache to invalidate). Next server request/approved API response reflects approve/reject. Browser updates on schema render, language, navigation or focus; no push to every open tab. Structured data and visible approved reviews use the same approved set, no AggregateRating/Review at zero. No client cache of pending/rejected data. Approved API strips buyer email/order ID. Product schema is enriched, not repriced; existing merchant/photo rules remain. Missing bindings with flags off cause **zero** D1/network work on ordinary PDPs.

GET/HEAD `/feeds/product-reviews.xml`: Google Product Reviews **2.3-shaped** XML with only approved current-product reviews, stable review IDs, real catalog SKU/brand/link and verified-purchase marker rooted in trusted imports. No fabricated GTIN/MPN. Current implementation caps at **10,000 approved rows per feed response**; before exceeding this count, implement proper feed partitioning/pagination and configure Merchant ingestion. No live Merchant submission, external XSD fetch/validator or Google eligibility approval claimed. `sameAs` + footer adds the supplied Trustpilot entity URL only, never third-party stars or merchant-wide Product rating.

## CLI: historical backfill and bounded send

Prepare a normalized, trusted JSON array (or `{orders:[...]}`) from external orders-api. Export all records with stable exact IDs, actual completed_at and authoritative completion state, not the browser's local history. Retired slugs retained; no renaming by similarity. Export oldest to current; CLI also sorts deterministically. Protect the file and give it only to authorized operators.

```bash
node scripts/sync-historical-subscribers-and-invites.mjs --file private-review-exports/orders.json
# Default dry-run: no network, DB, emails or checkpoint writes.

# Configure REVIEW_SYNC_ORIGIN and REVIEW_BRIDGE_SECRET in the process environment securely.
node scripts/sync-historical-subscribers-and-invites.mjs --file private-review-exports/orders.json --apply
# Atomic checkpoint is SHA256-bound to exact export bytes; resumes at next acknowledged record.

# Only if separately authorized/configured: add REVIEW_ADMIN_PASSWORD securely to environment.
node scripts/sync-historical-subscribers-and-invites.mjs --file private-review-exports/orders.json --apply --send-invites
# Imports/resumes, then requests ONE batch ≤50; does not loop unlimited email sends.
```

CLI rejects non-HTTPS destination, redirects, duplicate IDs, unverified/incomplete shape and changed-export/invalid checkpoints; no secrets in command-line arguments. Endpoint performs authoritative remaining field checks. Do not put raw contacts or checkpoints into Git/chat. Migration/import do not alter source historical orders. No automatic background job/new cron added.

## Validation / evidence / limits

- `bash build.sh` **PASS**, `/tmp/c42-build-final-verified.log`.
- Lean suite **181/181 PASS**, **38 files**, **97,338 ms**, no failures/skips, `/tmp/c42-lean-final-verified.log`: all 171 existing tests plus ten Cycle42 tests.
- Local Miniflare D1 migration and API tests cover signature/timestamp/auth/CSRF; duplicate historical/current contacts, opt-in/opt-out/source/locale/count, CSV; token/form parity/purchased whitelist/pending replay; 1-star approval -> actual EN/ES SSR and matching JSON-LD/feed; rejection removes; no moderation AFS call; default-off flags; mocked production bridge receipt/idempotency payload; uncertain deliveries not retried; unsubscribe suppression; retired IDs; browser approved-only refresh and CLI no-side-effect dry run.
- No payment-intent/confirmation, pricing, stock or auth code changes. Existing protected regression checks pass. No new dependency, paid service, workflow or CI job. D1 exists **only in local test fixtures** until owner provisions/binds an actual free database. Existing Resend bridge/AFS not live verified. Build/merge is not deployment, mail delivery, Google rich-result or Trustpilot acceptance evidence.
- No new fabricated review/note data committed. Source tests use invented example.test email and mocks only. No exports or PII committed.

## Next step

Implement/deploy the documented forwarding/sender adapter **in external orders-api**, preserve its existing payment ownership, test shared-secret/HMAC and durable receipts against a staging module, verify free quotas/AFS eligibility, then enable flags in stages. Confirm approved reviews (including critical reviews) render and suppressed contacts never get invitations before any production send. Add feed partitioning and automated XSD validation before significant review volume. Define retention/deletion/consent operations with the owner before customer-data rollout; this module does not invent a store privacy policy.
