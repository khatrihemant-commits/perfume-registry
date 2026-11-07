# Security and deployment notes

## Owner actions before deployment

- Historical PR #1 identified OpenAI, SendGrid and Google OAuth credentials in the optional marketing Worker's configuration. That directory is **already absent on current main**. This PR does not claim to rotate or revoke any credential. Revoke previously exposed values at their providers, inspect usage logs and configure replacements as Worker secrets; deleting a file does not remove its Git history.
- Historical video configuration also contained an admin password. Never reuse it. Set a **new** secret with `npx wrangler secret put ADMIN_PASSWORD --config wrangler.jsonc`. No password is committed in the restored configuration; upload/queue administration fails closed without it.
- `VIDEOS` restores the previously configured KV namespace. Verify its ownership in the deployment account before deploying. The root `wrangler.jsonc` is the only production configuration; its build runs `bash build.sh`.
- If catalog updates still report FTP DNS failures, verify `FTP_HOST`, `FTP_USER` and `FTP_PASS` in GitHub Actions. Use a hostname, not an FTP URL. This environment cannot verify account secrets or provider status.

## Public assets and administration

`build.sh` uses an explicit asset allowlist. It does not publish `admin.html`, marketing sources, deployment configuration, or setup tooling. The production Worker also rejects `/admin`, `/admin.html` and `/marketing-automation-hub/*` before SPA fallback. The retained admin source is not a supported public administration service. Use an Access-protected private administration service or authenticated API tooling; do not remove the public block just to expose the UI.

Media endpoints are same-origin; mutations and queue reads require the server-side `ADMIN_PASSWORD`. Uploads accept WebM only and are bounded to 20 MiB while streaming. Short queue endpoints store and dequeue metadata/blobs; **they do not publish to an external social network**. The KV queue retains the historical single-administrator design, not transactional multi-writer semantics.

## Checkout limitation (not resolved by this recovery PR)

The checkout uses PayPal's client-side capture response and browser-local order storage. This is not server-side payment verification or a shared fulfillment database. Do not use a local order list or unauthenticated webhook as authoritative payment evidence. A production-grade payment/order service requires a separate implementation and review. The public PayPal client ID and IndexNow verification key are identifiers, not private credentials.
