# YouTube Shorts and Make.com setup

## What the app now does

- **Render & Attach Video** updates the product-page video only. It does not populate the Shorts queue.
- **Auto-Render 30 Days of Shorts** renders and queues **90 distinct clips** (3/day). Keep the browser tab active; this takes several minutes and requires browser WebM/canvas/audio support and working product-image access. Repeated products get unique clip IDs rather than overwriting/deduplicating each other. Failures are counted and shown; a partially completed batch is not a full 30-day supply.
- **Upload Next Short to YouTube** / POST `/api/publish-next-short` now performs a YouTube Data API upload, using price-free verified queued media. It no longer pretends dequeueing is publishing.
- YouTube title/description/tags use **Perfume Registry / #PerfumeRegistry**, `#Shorts`, `#Fragrances` and a brand tag. No product-price text is added. The page links to the product.
- Upload success means YouTube returned a video ID, **not** that processing, public availability, or Shorts classification is complete. Square 720px clips are retained; classification remains YouTube's decision.

## Required server configuration (never paste credentials in chat)

Enable the YouTube Data API for a Google Cloud project. Obtain an OAuth client and a refresh token authorized by the intended YouTube channel/account with `https://www.googleapis.com/auth/youtube.upload` and offline access. Configure these as Worker **secrets** (encrypted), not plaintext Variables, using the provider dashboard or secure CLI prompts. `wrangler.jsonc` sets `keep_vars: true` so dashboard-only values are not wiped on deploy; secrets still persist either way:

```
npx wrangler secret put YOUTUBE_CLIENT_ID --config wrangler.jsonc
npx wrangler secret put YOUTUBE_CLIENT_SECRET --config wrangler.jsonc
npx wrangler secret put YOUTUBE_REFRESH_TOKEN --config wrangler.jsonc
npx wrangler secret put SHORTS_AUTOMATION_TOKEN --config wrangler.jsonc
```

The automation token should be a new strong random secret, distinct from the admin password. It authorizes **only** POST `/api/publish-next-short`, not orders, newsletter or other admin routes. Existing signed admin sessions also authorize the upload button.

Set the Worker variable **YOUTUBE_PRIVACY_STATUS** to `private`, `unlisted`, or `public`. Default is **private** for safe initial testing. Set `public` explicitly when ready for channel posting; a Make scenario watching public videos may not see private uploads. Google project/channel permissions, audit/verification restrictions, OAuth consent configuration and upload quotas may restrict uploads or force privacy regardless of the requested setting. These account settings were not verified here.

The Worker refreshes access tokens server-side and sends WebM bytes plus metadata to YouTube's multipart upload endpoint. No Google credentials are exposed in admin.html or browser storage. No real credentials or live channel upload were used in implementation tests.

## Make.com workflow

No connector or scenario was configured from this session. Use the existing workflow as appropriate:

**To drive the upload schedule**, add an HTTP request module:

- Method: `POST`
- URL: `https://www.perfumeregistry.com/api/publish-next-short`
- Header: `Authorization: Bearer <SHORTS_AUTOMATION_TOKEN>` (store securely in Make, not in chat/source)
- Body: none
- Parse JSON response. Only treat `ok: true` plus `youtubeVideoId`/`youtubeUrl` as confirmed upload.
- Run three times daily, e.g. **08:30, 13:30, 19:30 America/New_York**. Configure the timezone explicitly so DST follows local time.
- Run **one sequential scheduler**, no overlapping scenarios or automatic retries of an ambiguous upload. Start with one private test upload and inspect the actual channel.

**If your existing workflow watches newly uploaded YouTube videos**, it can continue after this app uploads them; select compatible visibility/settings. Do not also upload the same queued clip through a second Make YouTube uploader, or you may duplicate posts. This implementation does not invoke a Make webhook after upload.

The Worker now has a scheduled handler and a source-managed cron (`0 0,13,18 * * *`, UTC), matching the dashboard schedule previously shown. Each invocation attempts one queued price-free clip using the same publisher as the authenticated HTTP endpoint. Disable any Make publishing schedule before enabling this cron; do not use both. Ninety queued clips provide 30 days only if all 90 rendered/uploaded successfully and the schedule runs three times per day.

## Failure handling and duplicates

- Missing configuration, OAuth rejection and rejected uploads retain the queue item.
- Persisted upload receipts avoid re-uploading a completed item if dequeuing fails or the same item appears again.
- A persistent `short_upload_state:<clipId>` uncertainty marker is written before sending video bytes. Network errors, unexpected server responses, or a crash can leave an ambiguous result. Further attempts return 409 until reviewed. Check the channel first; if a video exists, reconcile its receipt rather than uploading it again. Only an operator should clear an uncertainty marker after confirming no upload occurred.
- YouTube 4xx rejection permits a later explicit retry after fixing the cause. Quota/permissions still apply.
- KV is not transactional or a distributed lock. The local in-flight guard and persistent markers reduce duplicates but **do not guarantee exactly-once publishing across concurrent Worker isolates**. Single sequential scheduling is required; a Durable Object/transactional queue would be needed for a stronger concurrency guarantee.
- Legacy unverified price-bearing media is not automatically marked safe. No production KV migration, deletion or social upload was performed here.

## Tests / deployment

Workerd tests mock Google OAuth and upload endpoints, verify multipart bytes/branding/privacy, unique queue entries, retained failures, receipts, ambiguity guards and automation-token scope. UI tests simulate a 90-clip batch and partial failures. They do not establish real browser encoding, account authorization, channel posting or Make scenario configuration. Confirm deployment success first; earlier Cloudflare build checks failed even when GitHub tests passed.

## Deployment blocker: credentials on a different Worker

The owner confirmed that existing YouTube credentials are on the orders-api Worker, not perfume-registry. Cloudflare Worker variables/secrets are scoped to each Worker: this implementation reads them from the perfume-registry runtime `env` and cannot inherit orders-api secrets. With only the existing orders-api configuration, publishing returns 503 and retains the queue. Do not merge/deploy on the assumption that these credentials are already available here.

Before live verification, either securely configure the same credential names on the perfume-registry Worker (rotate exposed values first), or inspect the existing orders-api upload implementation and add an authenticated server-to-server upload bridge. This repository does not contain that service's implementation; its upload route/authentication must be verified, not guessed. Never send credential values through chat. Mock tests do not establish production integration success.


## Cloudflare cron verification

Deploy the origin Worker (not the SEO wrapper). Confirm Settings → Trigger events shows only the intended cron: `0 0,13,18 * * *` (00:00, 13:00, 18:00 UTC). It is UTC, not America/New_York, and does not follow local DST. Source configuration now manages this schedule; remove unintended duplicate dashboard schedules.

The scheduled handler is a trusted internal entry point: it does not need SHORTS_AUTOMATION_TOKEN, but still requires VIDEOS and all three YOUTUBE OAuth secrets on **perfume-registry-engine**. Never paste values into chat or logs. Runtime configuration cannot be verified from source.

After deployment, inspect Observability logs for `shorts.scheduled`. An empty/unverified queue logs `ok:false` with an explanation and makes no upload. A missing credential or provider/uncertainty failure logs an error and fails the invocation, retaining the queue. A successful upload logs a YouTube ID/URL and requested privacy status; check that URL in YouTube Studio to verify processing and actual visibility. A returned ID alone does not guarantee a public Short. Logs deliberately omit OAuth tokens and video bytes.

Do not retry a failed ambiguous upload blindly: review the channel and uncertainty marker first. Existing receipts avoid uploading a completed item again. The shared in-memory lock is not distributed; cron, manual uploads and other schedulers must not overlap. This change does not add exactly-once guarantees to KV.

Production credentials, queue contents and an actual upload remain unverified until an operator runs this checklist. Tests use mocked Google endpoints and are not evidence of a real upload.
