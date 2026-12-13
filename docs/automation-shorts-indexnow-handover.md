# Focused automation fixes — Shorts publishing and free search submissions

## Scope / approval

Implemented on the fixed session branch, following `24324f5676d0f796f9749ff293078d2be7c2b841` (draft PR180, based on merged PR179). The owner selected **keep all23 protected hashes unchanged** and explicitly approved a YouTube-only helper appended to the **authenticated served-admin response**, with admin.html on disk and auth/session checks unchanged. No live upload, queue mutation, secret read/change, OAuth authorization, deployment, IndexNow POST, or Google sitemap submission was performed by this work.

The existing draft PR180 is reused because the session must stay on this branch. Its prior Cycle66/67 diagnostic and partial brand-directory changes remain included, with their unfinished GSC attribution/runtime-link findings unchanged. This automation patch does not claim to clear the101/172/1476 Search Console buckets.

## Established findings versus live unknowns

### Shorts

- The publisher already exchanged the refresh token for a fresh access token on **every upload attempt**. There was no stored expired access-token cache to fix, and no evidence supporting an endpoint/multipart route rewrite. Existing upload URL, WebM multipart payload, privacy setting, price-free gating and same-origin/admin-or-automation authentication were preserved.
- OAuth response errors and YouTube upload API reasons were discarded in favor of generic messages. A wrong/revoked refresh token, insufficient scope, or quota error could not be distinguished by the operator.
- Protected admin.html used alerts for publishing, did not display HTTP/API reasons in `batchStatus`, and labeled raw queue length as “Videos Ready.” Raw queued entries can be missing/legacy/non-price-free clips or blocked by an uncertain prior upload;24 queued entries do not prove24 publishable videos.
- Malformed queue JSON/shape could escape the publisher as an unhandled exception. This now fails closed with an actionable503 and no queue rewrite.
- Actual production OAuth secrets, token scope/channel, quota, KV entries and Make scheduler configuration were **not available**. The cause of the specific stuck24 queue cannot be attributed to one of these without deployed diagnostics. No successful live YouTube upload is claimed.

### Submission workflow

- The existing poller default was900seconds, but both workflow callers explicitly overrode it to120seconds. The recent `auto-index.yml` run46710251595 failed in **Wait for this revision to be live**; this does not establish a Cloudflare build failure. Source inspection proves the120second override, not the state of that external build.
- Cache-busting commit/timestamp and no-cache headers already existed. The bug was not “missing all cache busting”; the short caller budget, unhelpful deadline diagnostics and deadline-unbounded sleep/request margins were improved.
- The Spanish Google-submission gate grepped exclusively for `<urlset>`, incorrectly skipping the now-valid `sitemap-es.xml` **index**.
- IndexNow declared a root keyLocation but did not verify that the live key file actually served the expected public key before POSTing. Its eligible-route matcher omitted the canonical `/es/brand/` family. Both are corrected without changing any site URLs.
- Google submission labeled non2xx sitemap responses SUCCESS and exited successfully on configured submission failures. It now reports FAILED and returns a nonzero exit status for non2xx/configured credential errors. Entirely absent Google credentials remain an explicit SKIPPED outcome, not a successful submission.

## Changes

### Narrow Worker exception

Only `publishYouTubeShort`, `publishNextShort`, and one appended `.replace('</body>', ...)` in authenticated admin response delivery changed. `scripts/automation-worker-boundary.json` pins SHA256 of **every other Worker byte** against the pre-fix commit, enforced by `scripts/lib/automation-worker-boundary.cjs` and a negative auth-mutation test. The append occurs after existing valid-session checks; login/logout/password/CORS/API dispatch code is unchanged. No new API/auth route was added.

Existing Worker fingerprint baselines were updated for this expressly approved exception (`cycle58-worker-protected.json`, `cycle61-62-baseline.json`, `cycle65-worker-boundary.json`), **not** any of the23 protected-file hashes. The release audit now distinguishes full Worker byte equality from equality outside the approved automation boundary; it still pins the complete current Worker hash as well. All historical handler bytes remain unchanged.

### OAuth / upload / queue safety

- Allowlisted upstream reasons: invalid_grant, invalid_client, unauthorized_client, insufficientPermissions, insufficient_scope, quotaExceeded, dailyLimitExceeded, uploadLimitExceeded, youtubeSignupRequired, accessNotConfigured, authError, invalidCredentials, forbidden, rateLimitExceeded. Responses include application HTTP status, upstream HTTP status, stage, safe reason and next action. Raw provider descriptions, access/refresh tokens and client secrets are never echoed.
- If a token response explicitly supplies a scope list that lacks upload-capable YouTube scope, no video bytes are sent. Omitted scope retains existing behavior; the upload API remains the final authorization authority.
- Confirmed4xx upload rejection clears the existing attempt guard as before; network/ambiguous/5xx outcomes retain it, preventing automatic duplicate uploads. A confirmed YouTube video ID is required for a receipt, then queue removal. Existing receipts reconcile queue state without reuploading. Responses now include remaining queueCount.
- KV is **not a distributed lock**. Keep exactly one scheduler/publisher; do not overlap Make, Worker cron and manual clicks. This patch does not claim cross-isolate exactly-once delivery. Do not delete uncertainty guards simply because they are old.
- Queue parse/shape validation and storage-error handling retain clips and return an actionable error. No legacy unsafe clip is silently deleted, relabeled price-free or uploaded.

### Admin UI without editing admin.html

`assets/shorts-admin.js` is loaded only by authenticated served-admin HTML and does nothing without the existing admin-session flag. It replaces only the queue refresh/clear/manual-upload functions; uses the existing same-origin session/header mechanism; displays plain-text status via textContent and aria-live; restores buttons after failure; refreshes counts; confirms destructive clear/manual upload actions. The90-video builder and single test renderer remain byte-identical in admin.html. Queue badge says “clips queued (eligibility checked at upload),” not “ready.”

### Deployment polling / free submissions

- `submit` waits up to600seconds with15second polling, bounded20second requests and remaining-deadline sleep. Its existing15minute job cap stays unchanged. Route validation waits240seconds within its unchanged8minute cap. No new workflow, action, timer, paid tier or runner-budget increase.
- Poller validates the canonical HTTPS marker path, requires exact40-character target SHA/direct200, refuses redirects/stale markers/HTML fallbacks, cache-busts each attempt, and sends Cache-Control/Pragma. Logs include safe observed SHA, status, Age, CF-Cache-Status and CF-Ray; no response-body dump or credentials. Timeout explicitly says it does **not prove build failure**, and lists build failure/cancellation, queued build, wrong branch/project, superseded SHA and edge lag as things to inspect.
- Spanish sitemap validation uses the existing XML sitemap collector, which follows indexes/shards; malformed/unavailable XML fails closed rather than being silently skipped.
- IndexNow verifies canonical root `/<public-key>.txt` direct200/text/plain/exact-key before batches of<=10000 URLs to the fixed free `https://api.indexnow.org/indexnow` endpoint. Bad key, redirects, ineligible URLs or non200/202 responses abort before successful baseline advancement. Archives are explicitly ineligible; no bulk submission on an initial baseline seed. Canonical `/es/brand/` pages are now eligible for the existing product/brand/guide-only delta policy; no discovery/shop utility expansion.
- Google uses only the official OAuth and Search Console sitemap API. Free robots.txt Sitemap declarations are preserved byte-for-byte. No paid third-party indexing API, SaaS credit, purchase, billing setting, or dependency was introduced. GitHub runner/account allowance and external project quota were not inspected; this is not a billing-account certification. The manual full rendered IndexNow delta is still opt-in and still subject to the existing15minute overall job ceiling; a long deployment wait reduces time left for that work, and the job must fail closed rather than pretend completion.

## Verification

**PASS — local production fixtures only, not live certification.** Exactly **one** clean production build. Initial scoped pass48tests; additional focused tests7pass; final focused regression pass **49tests,0fail** (YouTube/admin/auth, OAuth/upload/receipt/uncertainty/queue state, UI, deployment deadlines, free IndexNow key validation, Google rejection reporting, CI budgets, protected boundaries).

After the clean build, sequential phases completed with no competing heavy sweep:
1. Master/ES indexes and all four XML shards: direct200, application/xml, no noindex, valid index/urlset structure and reciprocal language inventory; **24858URLs =12429EN +12429ES**.
2. **24858canonical GETs,24858direct200,0errors**, exact self canonical and reciprocal hreflang; archives/ambiguity pages remain outside sitemaps.
3. **209711historical patterns,0errors**:1426direct200 and208285single301;4106additional destinationHEAD200 checks. Historical-handler bytes remain unchanged.
4. **23protected hashes PASS**, including admin.html; both source sitemap files byte-identical; locked stash `7e00ea338812076e2b404dca6687cfb8f9c3917f` unchanged. Full Worker is intentionally **not** byte-identical; every byte outside the two approved YouTube functions and exact authenticated addon append is identical to pre-fix24324f567. Current full Worker SHA256 is `6bf8026872e7828c4e6b3bee723d30e1b91fda46bf2f6baef24a2a1e14cb889f`; outside-approved-scope SHA256 `e014d38a3e28c5fb6ea65c47bdcd7cccb71573a99d5e41b9b3edc582b705150f`.
5. Build output confirms **88893-byte** PDP startup and includes the new admin-only helper asset. The generated deployment-marker source diff was restored; generated public assets/logs are not committed.

Machine-readable evidence: `docs/automation-shorts-indexnow-verification.json`; raw build/audit/test logs ignored in `.cache/automation-*`. Google status reports retain the legacy latest-report file and separate master/ES files so the second submission does not erase the first result. Configured Google auth/HTTP failures are nonzero/FAILED with sanitized messages; absent credentials remain explicitly SKIPPED. Tests mock every OAuth/upload/search call; production queue/search endpoints were never called. No live upload, queue drainage, indexing acceptance or deployment confirmation is claimed. Remote PR CI is a separate gate and is not claimed passed on this new head until it actually finishes.

## Manual verification after reviewed deployment

1. **Cloudflare configuration (owner only):** confirm the correct production project/branch deployed the intended commit, `VIDEOS` binds the existing Shorts KV namespace, and YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET and YOUTUBE_REFRESH_TOKEN are configured as secrets. Check YOUTUBE_PRIVACY_STATUS deliberately (default private). Do not paste values into chat, logs, repository files or screenshots.
2. **YouTube OAuth:** enable YouTube Data API v3 in the matching Google project. Confirm the OAuth client and refresh token belong together, the intended account/Brand channel was authorized, and consent included offline access and youtube.upload (or a valid broader YouTube scope). Review consent-app testing/publishing state and token revocation. For invalid_grant, reauthorize through the owner's secure OAuth process and rotate the refresh token; service-account Search Console credentials are **not** YouTube upload credentials.
3. **Review a blocked queue without clearing it:** sign in on canonical same-origin `/admin.html`; Refresh Queue. A queued count is not an eligibility certificate. Inspect Worker logs for `shorts.scheduled` status/error and approved status-area diagnostics. For a409 uncertain attempt, check the channel and existing receipt before any owner-directed reconciliation. Never blindly remove short_upload_state keys or rerender90 copies to mask the issue.
4. **One deliberate test only:** after OAuth/channel/privacy checks, owner may render/queue1 new test Short and click Upload Next once. Confirm actual channel video ID, privacy, receipt, and queue decrement; refresh again after KV propagation. An older eligible clip may be selected first (the queue remains FIFO). This action publishes real content and was not executed here.
5. **Make.com:** use HTTPS POST `https://www.perfumeregistry.com/api/publish-next-short` with `Authorization: Bearer <SHORTS_AUTOMATION_TOKEN>` stored securely in Make/Cloudflare, not query parameters. The token is publish-scoped and must not access admin/orders. Keep one publisher schedule; disable overlap with Worker cron. Do not configure blind retries of ambiguous502/409 outcomes. Respect quota reasons and inspect channel before retrying uncertain uploads. GET is not the publishing endpoint and no permissive CORS change is necessary for server-to-server triggers.
6. **Deployment gate:** run the existing manual Search engine submissions workflow on the revision intended for production, normally merged main, not an undeployed feature SHA. On timeout, inspect Cloudflare's build for that exact revision and compare the canonical marker. A newer marker is not permission to submit the older revision. Rerun after verified deployment; do not relax SHA matching.
7. **Free indexing:** verify the existing public IndexNow key root file, then opt in to rendered delta only when needed. Existing accepted fingerprints are persisted only after successful IndexNow submission. Verify Google service-account access to `sc-domain:perfumeregistry.com` separately; absent credentials show SKIPPED, invalid/configured errors show FAILED, not SUCCESS. Inspect reports for master and Spanish sitemap results. Submitting a sitemap does not guarantee indexing or Search Console counts.

No live deployment, successful OAuth grant, upload, queue drainage, IndexNow acceptance, GSC submission, payment or field-CWV certification is claimed.
