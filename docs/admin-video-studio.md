# Regenerating product videos with admin.html

## Deployment/setup

1. Deploy this revision with `bash build.sh` and the repository's root `wrangler.jsonc`. Keep `assets.run_worker_first: true`; the private asset must never bypass the Worker.
2. Configure a **new strong unique** `ADMIN_PASSWORD` Worker secret through the provider dashboard or `npx wrangler secret put ADMIN_PASSWORD --config wrangler.jsonc`. Enter it only in that secure prompt/dashboard, never in chat or source files. Existing configured secrets can be used if they are not historically exposed; rotate exposed credentials.
3. Keep the existing `VIDEOS` KV binding. No new KV store or public admin password is needed.
4. Add an edge/WAF rate limit to `/admin/login` (or protect it with Access). The application's per-isolate throttle is only best-effort.
5. Confirm the actual deployment succeeded. Recent Cloudflare build checks have failed; a merged PR is not proof that this route is live.

## Owner workflow

1. Open **https://www.perfumeregistry.com/admin.html** over HTTPS.
2. Enter the configured Worker admin password on the login form. No separate in-page login is needed. The protected page opens directly into **Video Studio**.
3. Choose the product (for example Calvin Klein Obsession 2.5 oz), select audio options, and click the existing generate/attach control.
4. Keep the tab active while the browser renders. A current Chrome/Edge browser with canvas capture, WebM MediaRecorder and AudioContext support is recommended. The existing renderer also needs its external product-image/CORS proxy to work.
5. After the success message, open/refresh that product page. The photo remains first; the small video tile should now appear because the new upload carries verified price-free metadata. Click it to play below the photo.
6. Use Logout when finished. Sessions expire after four hours; log in again when an upload returns unauthorized.

This does not bulk-mark old clips safe. Existing legacy clips stay hidden until individually reviewed or regenerated. Both renderers remain price-free. Batch rendering/queue controls remain available; "publish" only dequeues a clip in this repository, not a real social-network upload.

## Access boundaries

- Anonymous `/admin.html` shows a small login form only.
- The full authoring HTML is stored under `_private` in build output and denied on every external private-asset URL, even with a logged-in cookie.
- Only the Worker reads the private asset after validating a signed HttpOnly cookie. Admin responses are private/no-store/noindex/frame-blocked with a restricted CSP.
- Browser credentials are not stored in localStorage/sessionStorage in this mode. Existing API-header authentication remains for trusted tooling.
- Cookie-based POST/DELETE requires same-origin Origin to prevent cross-site writes.
- This route intentionally exposes the **video studio**, not the separate orders/newsletter administration service.
- This build output must not be served by a plain static host without the Worker. Keep the gate and `run_worker_first` requirement.

## Verification

Automated workerd tests cover login/wrong password/throttling, missing configuration, direct and encoded private-path denial, cookie flags, signed/tampered sessions, successful price-free upload/read, queue operations, cross-site write rejection and logout cookie deletion. jsdom verifies direct studio bootstrap without password storage or orders API calls. Service-worker tests verify bypass rules. Real browser encoding and actual production credentials/deployment are not verified by these automated tests.
