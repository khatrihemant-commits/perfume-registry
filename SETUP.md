# RangOutlet search submission automation

> Current Perfume Registry schedules and minute controls: [docs/workflow-minutes.md](docs/workflow-minutes.md). The RangOutlet instructions below are historical integration notes, not the current workflow schedule.

## What this package does  

Repository integration: the existing site was assets-only with an SPA fallback and no Worker entry point. `_worker.js` now adds the exact IndexNow key route and delegates other requests to ASSETS. Existing domain routes and SPA fallback are preserved. Wrangler runs the dependency-free deployment-marker build command before deploying. `.assetsignore` excludes automation source and dependencies from public assets.

The IndexNow verification key is intentionally public and configured consistently in `wrangler.jsonc` and the workflow; no IndexNow secret setup is required for this integration. If rotating it, update both files and the exact `assets.run_worker_first` path together. The generic secret-based setup instructions below describe an alternative configuration, not an additional required step.

**Remaining Google setup:** create the GitHub Actions secret `GOOGLE_SERVICE_ACCOUNT_JSON` and authorize its service-account email on the `sc-domain:rangoutlet.com` Search Console property. Without that credential, the Google step fails explicitly while IndexNow still runs. Never commit that JSON file. The workflow runs on main pushes, daily at 02:00 UTC, and manually.

Important corrections to the requested design:

- Google product/category submission uses **Search Console's Sitemaps API**, with the `webmasters` scope. Google's Indexing API is restricted to `JobPosting` pages and `BroadcastEvent` embedded in `VideoObject`. It does not provide a supported general product/category indexing endpoint. The optional `eligible-indexing` mode implements `URL_UPDATED` for an explicitly reviewed eligible URL list only.
- IndexNow sends page URLs to participating engines, including Bing, Yandex, Naver and Seznam. It is not a sitemap registration API. Do not put `sitemap.xml` into `urlList` as a substitute for page URLs.
- On inspection, `https://rangoutlet.com/sitemap.xml` returned HTTP 200 and contained **10,142 URL entries on `www.rangoutlet.com`**. The script therefore sends `host: "www.rangoutlet.com"` and verifies `https://www.rangoutlet.com/KEY.txt`. If your sitemap later includes apex URLs, they get their own correctly matched batch. It never silently rewrites canonical URLs.
- Successful submission does not guarantee indexing, rankings, or a crawl deadline. No supported pipeline can promise automatic indexing by all five engines.

The requested daily full-sitemap URL replay is implemented. IndexNow recommends submitting recent additions/changes/deletions rather than repeatedly sending an unchanged catalog. For a long-term change-only system, use a durable content change feed or stored previous sitemap with trustworthy `lastmod` values. This package does not infer changes from a build date and does not detect deletions that disappear from the sitemap. It deliberately does not claim otherwise.

## Included files

| File | Purpose |
| --- | --- |
| `_worker.js` | Complete static-assets Worker with exact key verification route |
| `scripts/submit-indexnow.js` | Host-specific verification and POST batches of at most 10,000 URLs |
| `scripts/submit-google.js` | Default Search Console sitemap submission; optional eligible Indexing API mode |
| `scripts/lib/common.js` | Sitemap traversal, validation, bounded network retries and reporting |
| `scripts/lib/google.js` | Service-account authentication and Google error handling |
| `scripts/collect-sitemap.js` | Fetch one shared inventory for both engines |
| `scripts/write-deployment-marker.js` | Write deployed commit SHA into final static assets |
| `scripts/wait-for-deployment.js` | Confirm push has reached production before submission |
| `scripts/package.json`, `scripts/package-lock.json` | Isolated, locked automation dependencies |
| `scripts/test/indexing.test.js` | Mocked protocol, parser, Worker and Google mode tests |
| `.github/workflows/auto-index.yml` | Main pushes, daily cron, manual runs; independent engine results |

`googleapis`, `xml2js`, and `node-fetch` are installed under `scripts/`. This avoids changing your application's root module format or dependencies. If you already have a `scripts/package.json`, merge it carefully and regenerate its lockfile instead of replacing it.

## 1. Generate the IndexNow key

On a machine with Node.js:

```bash
node -e "console.log(require('node:crypto').randomBytes(16).toString('hex'))"
```

This generates 32 hexadecimal characters. Keep the same value for Cloudflare and GitHub. The verification route intentionally publishes the key; it is not a Google credential.

## 2. Integrate the Cloudflare route

### Existing custom Worker/router (recommended for your existing site)

Do not overwrite checkout, API, security, redirect, or other existing routes.

Copy the complete exported `indexNowResponse` function from the supplied `_worker.js` into your current file. At the **start** of the existing `fetch(request, env, ctx)` method, before canonical redirects or SPA fallback, add:

```javascript
const verification = indexNowResponse(request, env);
if (verification) return verification;
```

Keep the rest of your current handler unchanged. These two lines call the complete function included in the package; there are no missing handler bodies in the supplied `_worker.js`.

### Pure Workers Static Assets site

Only if your Worker currently just serves static assets, you may use the complete supplied `_worker.js`. It forwards every unmatched request to `env.ASSETS.fetch(request)`.

In your existing Wrangler configuration, set `main` to `_worker.js`, configure the actual static output directory, and ensure your existing assets configuration has:

```json
{
  "binding": "ASSETS",
  "run_worker_first": true
}
```

This is a configuration fragment to merge into your existing `assets` object, not a replacement Wrangler file. Preserve its actual `directory` and all other application settings. Running the Worker first ensures SPA asset fallback does not intercept the key URL. If this is actually Cloudflare Pages advanced mode rather than Workers Static Assets, retain the Pages configuration and ensure `_routes.json` does not exclude the key route.

Set a production runtime binding named `INDEXNOW_KEY` on the Cloudflare Worker to the generated value. Use Cloudflare Dashboard → Workers & Pages → your Worker → Settings → Variables and Secrets, or your existing Wrangler deployment tooling:

```bash
npx wrangler secret put INDEXNOW_KEY
```

Run that command from your configured project, using the same production environment flag as your actual deployment if it uses one. **A GitHub repository secret alone does not create this Cloudflare binding.** Never send the Google private key to Cloudflare or client JavaScript.

Ensure both `rangoutlet.com` and `www.rangoutlet.com` invoke the handler when their URLs appear in the sitemap. A Cloudflare Redirect Rule that redirects before the Worker must exempt the key path on that host. Key verification deliberately rejects redirects, HTML, and incorrect bodies.

After deployment, open the actual key URL on `www.rangoutlet.com`. It must return HTTP 200, `text/plain`, and only your key. Test the apex host too if you submit apex URLs.

## 3. Add the deployment marker to the existing build

A `push` trigger starts independently of Cloudflare deployment. Waiting a fixed number of seconds does not establish that new content is live. This workflow waits up to 15 minutes for a public marker containing the pushed commit SHA.

In your **existing deployment build**, install the automation dependencies, build the application as usual, then run the marker writer against the **final assets output directory**, immediately before upload/deployment:

```bash
npm ci --prefix scripts --ignore-scripts --no-audit --no-fund
node scripts/write-deployment-marker.js dist
```

Here `dist` is an example output-directory argument; replace it with the actual directory already configured in `assets.directory`. If your site deploys files directly from the repository root, use `.`. Do not run a later build that deletes the marker. Do not expose source files, `node_modules`, or credential files as static assets.

The SHA comes from `GITHUB_SHA`, `CF_PAGES_COMMIT_SHA`, or `git rev-parse HEAD`. Thus the same command works in GitHub deployment jobs and a Cloudflare Git checkout. If using a detached build without Git metadata, supply the real source commit in `GITHUB_SHA`.

Verify this deployed resource:

```text
https://www.rangoutlet.com/.well-known/indexing-deployment.txt
```

It must return the full 40-character deployed SHA as its body, not a SPA page. Ensure the upload includes `.well-known` (some upload tooling excludes hidden directories). Configure a Cloudflare cache bypass for this path; the polling script also sends cache-busting parameters and `Cache-Control: no-cache`. Update `DEPLOYMENT_MARKER_URL` in the workflow only if the production host differs.

Deploy sitemap/content and marker together. The marker proves the static build version, not freshness of a separate external database or cached dynamic sitemap: if your sitemap is generated elsewhere, update/invalidate it before publishing the marker. If a newer deploy overtakes an older push, the older run may time out safely; the later run will submit its live sitemap. Failed builds do not cause the push job to submit stale content.

Daily and manual runs intentionally use the currently live sitemap and do not wait for a commit marker.

## 4. Create and authorize the Google service account

1. Open [Google Cloud Console](https://console.cloud.google.com/), select or create a project such as `rangoutlet-search-automation`.
2. Go to **APIs & Services → Library**. Enable **Google Search Console API**. This is the API required for your products and categories.
3. Only if you have genuine eligible job/livestream pages and will use the optional mode, also enable **Web Search Indexing API / Indexing API**. Enabling it does not make product pages eligible.
4. Go to **IAM & Admin → Service Accounts → Create service account**. Create an account such as `rangoutlet-indexer`. It needs no Google Cloud project Owner role for this task.
5. Open the service account → **Keys → Add key → Create new key → JSON**. Download the complete JSON. If your organization blocks key creation, follow its credential policy; do not bypass it. This implementation specifically uses a JSON key as requested.
6. Copy `client_email` from the JSON. Do not copy the private key into any chat, source code, workflow YAML, or public site.
7. Open [Google Search Console](https://search.google.com/search-console). Select or create the **Domain property `rangoutlet.com`** and complete DNS ownership verification. This covers apex and `www`.
8. As a verified owner, open **Settings → Users and permissions → Add user**, enter the service account email, and grant **Owner** (delegated ownership). If the UI exposes ownership management separately, use its owner-management flow. This is a Search Console permission, not a Cloud IAM role.
9. The workflow uses `GOOGLE_SEARCH_CONSOLE_PROPERTY=sc-domain:rangoutlet.com`. If you instead use a URL-prefix property, set this variable to its exact registered URL, including protocol and trailing slash, and ensure it covers the sitemap being submitted. The domain property avoids the existing apex/`www` mismatch.

The default script requests `https://www.googleapis.com/auth/webmasters`; the optional publishing mode requests `https://www.googleapis.com/auth/indexing`. Tokens are obtained automatically from the service account. You do not need to click Get Token or store access tokens manually.

## 5. Add GitHub secrets and files

In [khatrihemant-commits/rangoutlet-store](https://github.com/khatrihemant-commits/rangoutlet-store):

1. Open **Settings → Secrets and variables → Actions → New repository secret**.
2. Add `INDEXNOW_KEY`: the generated 32-character value, exactly matching Cloudflare.
3. Add `GOOGLE_SERVICE_ACCOUNT_JSON`: paste the complete downloaded JSON, including braces and its existing escaped private-key newlines. Do not base64-encode it or wrap it in extra quotes.
4. Copy the supplied scripts, dependency files and `.github/workflows/auto-index.yml` into the same paths in the repository. Merge the Worker route as described above.
5. Append these ignore entries to your existing `.gitignore`:

```gitignore
scripts/node_modules/
scripts/reports/
```

6. Commit `scripts/package-lock.json`. Dependency updates should regenerate and commit this file; CI uses `npm ci` with the lockfile.
7. Add the marker command to your existing deployment build, then commit/push to `main` using your usual deployment process. The supplied workflow performs submission, not deployment, and does not replace the existing Cloudflare pipeline.

Only trusted maintainers should be able to edit workflows that use these secrets. Rotate the Google key if exposed and delete unused keys. The IndexNow key and Google JSON are scoped to their respective submission steps.

## 6. Publish sitemap discovery for the other engines

Preserve your existing robots rules and add:

```text
Sitemap: https://rangoutlet.com/sitemap.xml
```

Serve it in `robots.txt` on the canonical production host. This makes the complete sitemap discoverable for sitemap-capable crawlers. You may additionally register the sitemap once in Bing Webmaster Tools, Yandex Webmaster, Naver Search Advisor and Seznam's webmaster tools where available; each service's verification/interface is separate. IndexNow broadcasts URL notifications, not webmaster-account sitemap registrations.

Keep canonical product/category URLs in the sitemap. Ensure pages are publicly accessible and have intended canonical tags, robots directives, and status codes. Only update `lastmod` for meaningful page changes; do not stamp every unchanged product with each build's date.

## 7. Test and run

Run local unit tests without real credentials or API submissions:

```bash
npm ci --prefix scripts --ignore-scripts --no-audit --no-fund
npm test --prefix scripts
```

Read-only live inventory check:

```bash
node scripts/collect-sitemap.js /tmp/rangoutlet-sitemap.json
```

After configuring secrets and deploying the key route, open **Actions → Search engine submissions → Run workflow**. A manual run submits the currently live sitemap. Check each step and download the `indexing-reports` artifact.

The workflow:

- Runs on pushes to `main`, manual dispatch, and `0 2 * * *` (02:00 UTC daily).
- Uses one sitemap snapshot for both engines.
- Serializes indexing runs; an engine's failure does not prevent the other from running.
- Still marks the workflow failed when either submission fails.
- Retains JSON reports for 14 days without credential bodies.

02:00 UTC is 10 PM the previous day in New York during daylight time and 9 PM the previous day during standard time. GitHub scheduled workflows run from the default branch, can be delayed, and are not an exact-time service. Ensure `main` is the default branch. GitHub may disable schedules in inactive public repositories; monitor Actions and enable failure notifications.

## Optional: Google Indexing API for genuinely eligible pages

**Do not enable this for RangOutlet product/category pages.** This mode is provided to implement the requested service-account scope and `URL_UPDATED` integration without misrepresenting Google's supported use.

1. Enable the Indexing API, authorize the service account as a site owner, and request API approval/quota as required by Google.
2. Create a JSON array containing only actual eligible URLs that are also in the sitemap. Manually review eligibility; the script does not treat arbitrary schema markup as proof of eligibility.
3. Run `scripts/submit-google.js` with these environment variables supplied by your secret manager/shell environment:

| Variable | Value |
| --- | --- |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Complete service-account JSON |
| `GOOGLE_MODE` | `eligible-indexing` |
| `GOOGLE_ELIGIBILITY_CONFIRMED` | `true` |
| `GOOGLE_ELIGIBLE_URLS_FILE` | Path to the reviewed JSON URL array |
| `GOOGLE_MAX_URLS_PER_RUN` | `100` by default; do not exceed your remaining project quota |
| `GOOGLE_REQUEST_INTERVAL_MS` | At least `1000` |

The script sends sequential `URL_UPDATED` requests through `googleapis`, records progress, and stops on quota/auth failures. Input exceeding the per-run limit fails before any submission; it does not repeatedly submit the first 100 URLs and silently lose the rest. A report identifies remaining URLs after partial failure.

The default published Google quota is 200 publish requests/day/project for onboarding/testing, with approval requirements for use. The project quota is shared across runs and clients. The per-run cap is **not a durable daily counter**, and retries can consume quota. Allocate batches using your project's actual remaining quota; do not rerun completed entries or use multiple accounts to evade limits. The default e-commerce workflow never enters this quota-limited mode.

## Error reference

| Symptom | Check |
| --- | --- |
| IndexNow verification 301/302 | Redirect rule intercepts key URL; serve key directly on the submitted host |
| Key verification HTML or wrong content | Worker route/order, SPA fallback, Cloudflare binding, cached response |
| IndexNow 202 | URL received; key verification pending; not confirmation of indexing |
| IndexNow 403 | Key file missing/mismatched or inaccessible |
| IndexNow 422 | Host/key/payload issue; check canonical host and exact key |
| IndexNow 429 | Backoff applied; long Retry-After stops this run; retry later |
| Google 403 | Enable correct API; verify service-account property ownership and property identifier |
| Google 400 or authentication failure | Confirm complete valid JSON and active key; never print client error objects containing credentials |
| Deployment timeout | Marker missing, wrong SHA/host, excluded `.well-known`, stale cache or failed deployment |
| Crawl never follows submission | Inspect robots, noindex, canonical URLs, duplicate content and engine webmaster reports |

Sitemap parsing supports nested indexes, namespaces, gzip, XML entities, deduplication, two allowed site hosts, and bounded traversal. External hosts, credentials in URLs, fragments, DTD declarations, empty/invalid XML and oversized documents fail explicitly. Sitemap image/video URLs are not mistaken for page URLs. The current job supports up to 500,000 unique pages and 1,000 sitemap documents; partition larger inventories. API failures cause nonzero exit status; partial successes may be resubmitted on rerun.

## Official references

- [Google Indexing API supported content and publishing](https://developers.google.com/search/apis/indexing-api/v3/using-api)
- [Google Search Console sitemap submission and scope](https://developers.google.com/webmaster-tools/v1/sitemaps/submit)
- [Google service-account prerequisites](https://developers.google.com/search/apis/indexing-api/v3/prereqs)
- [Google Indexing API approval and quota](https://developers.google.com/search/apis/indexing-api/v3/quota-pricing)
- [IndexNow payload, verification and response codes](https://www.indexnow.org/documentation)
- [IndexNow participating engines and submission guidance](https://www.indexnow.org/faq)
- [Cloudflare Workers Static Assets routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/)
