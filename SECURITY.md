# Security and deployment notes

## Owner actions before deployment

- Historical PR #1 identified OpenAI, SendGrid and Google OAuth credentials in the optional marketing Worker's configuration. That directory is **already absent on current main**. This PR does not claim to rotate or revoke any credential. Revoke previously exposed values at their providers, inspect usage logs and configure replacements as Worker secrets; deleting a file does not remove its Git history.
- Historical video configuration also contained an admin password. Never reuse it. Set a **new** secret with `npx wrangler secret put ADMIN_PASSWORD --config wrangler.jsonc`. No password is committed in the restored configuration; upload/queue administration fails closed without it.
- `VIDEOS` restores the previously configured KV namespace. Verify its ownership in the deployment account before deploying. The root `wrangler.jsonc` is the only production configuration; its build runs `bash build.sh`.
- If catalog updates still report FTP DNS failures, verify `FTP_HOST`, `FTP_USER` and `FTP_PASS` in GitHub Actions. Use a hostname, not an FTP URL. This environment cannot verify account secrets or provider status.

## Public assets and administration

`/admin.html` now exposes a password login for the **full admin dashboard**, not an unauthenticated dashboard. Set the server-side `ADMIN_PASSWORD` Worker secret to a new strong unique password (never the historically exposed value). Without that secret the page returns 503 and media mutations fail closed.

`build.sh` packages the authoring HTML at `public/_private/admin.html`, not `public/admin.html`. The Worker rejects every external `/_private/*` request (including encoded/extensionless aliases) before asset fallback and reads that asset only after a valid signed session. **`assets.run_worker_first: true` is a security requirement. Do not deploy this output to a standalone static host or disable the Worker gate.** Marketing sources, setup tooling and configuration remain excluded.

Successful login creates a four-hour HMAC-signed `__Host-` cookie with Secure, HttpOnly and SameSite=Strict flags. The admin password is not embedded in HTML or kept in browser storage in this mode. Browser writes require a same-origin Origin header as well as the session; authenticated header-based tools remain supported. Admin responses are private/no-store, noindex, frame-blocked and CSP-restricted. The updated service worker bypasses admin/private paths and private/no-store responses. Logout clears the browser cookie; stateless tokens copied before logout remain valid until expiry or password rotation. Rotate `ADMIN_PASSWORD` to invalidate all sessions.

Login attempts have a best-effort per-isolate throttle (five failed attempts per IP per 15 minutes). This is **not** a durable/global brute-force defense; configure a production edge/WAF rate limit for `/admin/login`, or put the route behind Cloudflare Access for stronger access control. Do not treat the small local throttle as a replacement for those controls.

The protected page opens the full dashboard in Orders, with Newsletter, Video Studio, Outreach, statistics and CSV controls available. Allowlisted `/admin/api/orders` (GET/POST/DELETE), `/admin/api/newsletter` (GET) and `/admin/api/prospect-creators` (GET) bridge to the fixed existing orders-service hostname after session/header authentication. The Worker adds `ORDERS_ADMIN_PASSWORD` (falling back to `ADMIN_PASSWORD`) server-side; browser cookies/credentials and upstream Set-Cookie/CORS/cache headers are not forwarded. Redirects are rejected and order updates are JSON-only with a 1 MiB bound. Configure the separate orders secret if its service password differs; upstream credential rejection reports a sanitized 502 without ending the valid dashboard session. No live orders/newsletter data has been migrated or changed by the implementation. Product images still use the existing external image/CORS proxy for canvas rendering; their availability must be verified in a live browser.

Media endpoints are same-origin; mutations and queue reads require either the signed session or server-side `ADMIN_PASSWORD` header. Uploads accept WebM only, require explicit price-free confirmation, and are bounded to 20 MiB while streaming. Short queue publishing now uploads verified clips to YouTube with server-side OAuth secrets; see docs/youtube-shorts-setup.md. The dedicated automation token is scoped to that upload endpoint, and default visibility is private. The KV queue retains the historical single-administrator design, not transactional multi-writer semantics.


## Checkout limitation (not resolved by this recovery PR)

The checkout uses PayPal's client-side capture response and browser-local order storage. This is not server-side payment verification or a shared fulfillment database. Do not use a local order list or unauthenticated webhook as authoritative payment evidence. A production-grade payment/order service requires a separate implementation and review. The public PayPal client ID and IndexNow verification key are identifiers, not private credentials.

### Credential cleanup in citation-readiness change
Plaintext ADMIN_PASSWORD and YouTube OAuth credentials were found in tracked Worker vars and removed. Removal does not revoke exposed values or erase Git history. Owner must rotate the admin password and affected Google client secret/refresh token, then configure them as Cloudflare Secrets on the correct Worker/environment before deployment. Never put runtime credentials back into wrangler.jsonc, screenshots, or chat. The public YouTube visibility setting is not a secret and remains configurable.
