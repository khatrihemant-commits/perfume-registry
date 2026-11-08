# Route rendering investigation

## Scope and evidence boundaries

Requested investigation of live-page rendering, following PR #87. No storefront implementation or deployment changes in this investigation.

Evidence combines live page extraction, production-source inspection, GitHub workflow metadata, and a reproducible **local** workerd/Miniflare + built-assets fixture. `scripts/audit-route-rendering.cjs` honors the checked-in `_redirects` 200 rewrites and SPA fallback and compares initial HTML with jsdom-hydrated DOM. External browser services are blocked. jsdom is not a real browser, Google URL Inspection, or a layout/performance measurement. The asset binding is a model of checked-in routing, not an execution of Cloudflare's production asset router. Live extraction does not expose authoritative HTTP status, raw response headers, or raw source. Do not label local status results live-confirmed.

Reproduction:

```sh
npm ci --prefix scripts --ignore-scripts --no-audit --no-fund
bash build.sh
node scripts/audit-route-rendering.cjs docs/route-rendering-audit-results.json
```

Restore `.well-known/indexing-deployment.txt` after local builds. Full per-route output is in `docs/route-rendering-audit-results.json`.

## Confirmed live observations

- `/shipping-and-returns` and `/es/envios-y-devoluciones` expose the new PR #87 shipping/return wording through the page-extraction tool. This verifies sampled live wording, not every deployed file.
- Both policy-page extractions include homepage and unrelated SPA sections. Hidden DOM can be included by extraction, so this alone does not establish an incorrect visible browser view or Google's rendered content.
- `/guides/hermes-perfume-terre-h24-barenia-buying-guide` and `/es/guias/perfumes-hermes-terre-h24-barenia-como-elegir` return complete, route-specific articles in the appropriate language. This is not certification of all 442 guide routes.
- `/render-audit-nonexistent-2026` exposes the shared shell and a Page Not Found message. Live HTTP status is not available from this extraction.
- Live English Hermès extraction uses a slug-derived heading/title; the local standalone file uses the authored Hermès heading. This difference warrants checking separately deployed SEO-wrapper behavior; it is not proof that the production origin Worker is the only renderer involved.

## Findings reproduced from current source and local runtime

### 1. English initial HTML is route-incomplete (high priority)

`_redirects` rewrites `/shipping-and-returns`, `/about-us`, `/faq`, `/guides`, and `/products/*` to `/` with status 200. These rules bypass route-specific static page bodies in the modeled asset router.

For the four sampled English non-product routes, initial HTML contains homepage title, homepage canonical, and visible homepage view. JavaScript later updates the canonical/title and selects the correct section. This is a JavaScript dependency, not evidence of an actual indexing penalty.

For Cuba Touch, `_worker.js` updates title/canonical/Product schema but does not populate/select product main content before hydration. Initial visible content remains the homepage; JavaScript later selects the product view. `handleEdgeSEO` runs only for GET requests with Accept containing `text/html`, so HEAD and other request variants can fall through to the asset shell.

**Proposed repair:** route-aware initial HTML for English informational pages, listings and product bodies; self-canonical/alternates before JS; consistent GET/HEAD resolution. Maintain SPA navigation and the complete admin/video functionality. Do not simply remove all inactive DOM without testing client navigation.

### 2. Shared heading normalization removes active-route H1s (high priority)

`assets/view.js` defines `enforceSingleH1` to keep the first H1 in document order, changing later H1s into H2s without considering hidden sections. `assets/app-v2.js` invokes it from `showView` without an active heading parameter. The hidden homepage heading wins.

In the hydrated fixture, English shipping, About, FAQ, Cuba Touch, Spanish shipping and Spanish Cuba Touch have no **visible H1**. Their correct view is selected, but its heading has been demoted. `/guides` and standalone guide articles retain a visible H1 in these samples.

**Proposed repair:** preserve semantic headings per view; select the active route's H1 rather than destructively modifying all views. Test direct loads and transitions home → product → policy → home, in both languages.

### 3. English not-found HTTP semantics are inconsistent (high priority)

Local runtime results:

| Route | GET | HEAD | Interpretation |
|---|---:|---:|---|
| `/render-audit-nonexistent-2026` | 200 | 200 | SPA fallback; client shows not-found view, but HTTP remains success |
| `/products/render-audit-nonexistent-2026` | 404 | 200 | Product GET checks catalog, HEAD bypasses that path |
| `/es/render-audit-nonexistent-2026` | 404 | 404 | Spanish record lookup rejects missing route |
| `/guides/render-audit-nonexistent-2026` | 404 | 404 | Guide manifest rejects missing guide |

**Proposed repair:** recognize valid public routes server-side and return a genuine 404 + noindex for unknown English routes, while keeping legitimate asset/API/private routes intact. Ensure HEAD matches GET's status and important headers without a body. Confirm these results against live raw HTTP after deployment.

### 4. Spanish non-guide HEAD handling fails locally (needs live confirmation)

Spanish shipping and Cuba Touch return GET 200 but HEAD 500 in the local workerd fixture; guide HEAD requests succeed. The shared Spanish adapter obtains `/index.html` with the original HEAD method and then applies HTMLRewriter to that bodyless shell. This is the relevant code path to inspect/fix, not a proven live failure cause.

**Proposed repair:** render from a GET shell, then emit a bodyless HEAD response with corresponding status/headers; add GET/HEAD parity tests for product, informational, alias, unknown and unavailable routes. Do not assume this explains the guide-only deployment audit failure.

### 5. Sampled guide delivery is substantially better (positive, limited sample)

English and Spanish Hermès articles return 200 for local GET/HEAD, one visible H1, correct language, self-canonical and reciprocal en/es alternates, before and after hydration. They do not depend on storefront hydration for their article content. Local browser-agent and Googlebot-agent HTML matched for all 14 sampled routes; this does not reproduce Google's rendering or rule out a separate live SEO wrapper.

## Latest deployment/audit status

For PR #87 merge `52a2b2eaec0bb3543770b1846a09f63306e8388f`, GitHub reports the production **Workers build succeeded**. Separate Search engine submissions run **42505064950** failed.

Job **128805817408** metadata identifies the failing step as **Verify every English and Spanish guide after deployment**. The deployment-marker wait and offline build steps succeeded. Subsequent IndexNow/Google submission steps were skipped. These are distinct results: successful deployment is not a successful complete guide audit or successful submissions.

Detailed log download failed with EOF at the GitHub results-receiver host; check annotations expose only exit code 1. No audit artifact was listed for this run. The exact failing guide/request remains **unknown**; do not infer it from the sampled Hermès successes or the Spanish non-guide HEAD issue.

**Next diagnostic:** obtain the failed step log in GitHub/Cloudflare or run the existing `node scripts/audit-guide-routes.cjs --origin https://www.perfumeregistry.com` from an environment with production network access. Preserve per-route JSON evidence (URL/method/status/language/canonical/error) in CI even on failure, rather than relying only on a fail-fast console message. Do not weaken the existing strict guide checks to make the workflow green.

## Recommended implementation order

1. Repair server-side route/status resolution and GET/HEAD parity.
2. Populate route-specific English main content and metadata before JS.
3. Repair active-view heading handling, including SPA transitions.
4. Re-run complete guide deployment audit; check production raw HTML and a real browser, then Google Search Console URL Inspection on representative English/Spanish URLs.

No Search Console rendered-page inspection, Google indexing verdict, full live crawl, real-browser screenshot/DOM audit, ranking assessment, or live Core Web Vitals measurement was performed. No policy, reviews, fragrance claims, checkout, admin or video functionality was changed.
