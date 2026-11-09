# Stale live shop identity: response-layer diagnosis

## Evidence (not a cache/deployment assumption)

User screenshots establish that PR #92 deployed and that `/shop` source still showed the old address. We then obtained raw public HTTP evidence from a GitHub runner, not the sandbox's restricted network:

- Run: https://github.com/khatrihemant-commits/perfume-registry/actions/runs/42536679462
- Captured response evidence: `docs/evidence/shop-identity-production-before.json`.
- Deployment marker returned **`db9a2d03c9e284d56062989512c1c46d69a49dee`**, confirming the PR #92 origin build.
- Ordinary `/shop`: **200**, correct NJ footer and original store JSON-LD, **plus two additional old Organization/LocalBusiness entities** (`#organization`, `#localbusiness`) with NY address, 800 placeholder phone and legalName assertions. Header: `X-SSR-Engine: PerfumeRegistry-MasterSEOLock-v10.1`.
- `/shop` with a Googlebot UA token: **200**, old identity in the SEO-generated Organization/LocalBusiness entities, same engine header, `Cache-Control: public, max-age=3600, s-maxage=86400`.
- Cache-busted `/shop?...`: **200**, only correct NJ identities, no engine header. Despite query/cache-control request headers, CF-Cache-Status said HIT; do not claim a proven cache bypass.
- `/index.html?...` and `/shop.html?...`: **307** to their extensionless paths.

The stale objects match the retained legacy SEO renderer's schema graph and response fingerprint. The origin `_worker.js` does not emit that engine header or those schema IDs. This confirms a **legacy SEO-rendered response path** survives the origin deployment. The exact Cloudflare Worker/service/route/cache-rule name is not exposed by these headers and still requires account inspection. It is not evidence that PR #92 failed to deploy, nor a reason to rewrite a correct shop template again.

## Repair prepared

`SEO-SSR-spanish.js` is the generated standalone SEO-layer candidate, built from `scripts/seo-ssr/worker-with-current-guide.js`. It contains the existing canonical NJ schema corrections plus a final identity normalization step shared with the build normalizer. This final step cleans nested Organization/Store JSON-LD and known stale footer microdata even when the upstream shell is old. Product names/manufacturer locations are not globally replaced.

- Removes unverified retailer legalName and geographic coordinates (the retained schema still had NY coordinates even after its address had changed).
- Uses existing public identity: **PerfumeRegistry; 25 Hillcrest Ave, Iselin NJ 08830 US; +1-732-630-7166; support@perfumeregistry.com**.
- New verifiable response header: **`X-PR-SEO-Identity: nj-08830-v1`** on HTML handled by this candidate.
- Marks SEO HTML `Cache-Control: no-store` and `CDN-Cache-Control: no-store`; strips obsolete ETag/content-length after rewriting. Static assets retain existing dispatch. Does not disable account-wide caching/WAF.
- Does not change training permissions, payment/admin APIs or product catalog data.

**Deploying only `perfume-registry-engine` is not sufficient to replace a separate legacy SEO service or edge-cached SEO response.** This PR cannot identify or modify the account's Worker routes through the available connection. The Cloudflare connector is unsupported; no credentials have been requested or stored.

## Required deployment procedure

1. In Cloudflare, inspect the public domain's **Workers Routes / custom-domain assignments**, plus any Snippets, Transform or cache rules. Identify the service producing `X-SSR-Engine: PerfumeRegistry-MasterSEOLock-v10.1` / the additional `#organization` and `#localbusiness` graph. Do not replace the origin worker code with the standalone SEO wrapper.
2. Export/back up that service's **current code** and review differences against the retained source before replacing it; the live service may contain manually deployed features not present here. Confirm bindings/fetch behavior and Spanish handling. If its source differs, merge this identity repair into that current source rather than blindly overwriting it.
3. Deploy the reviewed SEO-layer candidate to the **identified SEO service**, preserving existing routes/bindings. `SEO-SSR-spanish.js` is the standalone candidate. **Never deploy `SEO-SSR-staging.js` to production**; it deliberately disables checkout/indexing. No new production Worker name or route has been guessed/configured in this PR.
4. If old cached SEO responses persist after replacing that layer, perform targeted invalidation of affected public HTML URLs and review rules overriding cache headers. Do not assume a global purge alone repairs a still-running old renderer.
5. Rerun **Public AI crawlability evidence** from Actions, or `node scripts/trace-live-identity.cjs /path/to/report`. Compare ordinary and token requests to `/shop`, plus query variant. Expect canonical NJ identities everywhere, no placeholder phone/address/legalName, and the new revision header whenever the updated SEO layer handles HTML. Query requests remain noindex as before.
6. Inspect the broader AI report separately. No Google indexing, authenticated bot access or unrelated SEO defects are declared fixed by identity clearance.

GitHub integration could not manually dispatch workflows (403), and artifact/log downloads redirect to network-restricted storage hosts. Therefore this branch enables automatic PR evidence runs and emits compact public trace results as Checks API annotations as well as artifacts. No sensitive request headers/cookies are collected.

## Validation and status

The candidate is tested in real local workerd with deliberately stale upstream HTML, normal/bot-token requests, query variants and Spanish shop. Checks assert canonical JSON-LD/microdata, no NY coordinates, revision/cache headers and bodyless HEAD behavior. This is a test of the prepared candidate, **not a successful production deployment**. The production before-evidence remains failing by design until the responsible response layer is updated.

Final local validation: **177/177 tests passed**; full build passed (11,338 active products, 221 guides/language); publishable identity audit **12,083 files/zero errors**; AI-resource policy audit zero errors. Generated wrappers are reproducible from the shared normalizer and retained source. `git diff --check` passed. Deployment marker/unrelated sitemap ordering restored. No production SEO-layer deployment has been performed.

## User-supplied current SEO source

The user subsequently supplied the full separately deployed renderer source in chat. It confirms the old `LEGAL_NAME = "PerfumeRegistry LLC"`, two hardcoded Outlet/NY graph addresses and 800 phone numbers, NY coordinates, crawler footer and brand/product fulfillment text. Its `originalSpanishWrappedWorker` plus older Spanish adapter structure matches the observed legacy SEO response fingerprint. This is direct source evidence in addition to the raw-response trace.

The prepared `SEO-SSR-spanish.js` is the standalone replacement candidate for this SEO service, not the origin `_worker.js`. It incorporates retained repository policy/Spanish-route fixes as well as final response identity normalization; it is not merely a one-line address substitution. Preserve the service's routes/bindings, and verify the revision header and raw source after deployment. No account service name, merge approval or completed deployment is implied by receipt of the supplied code.

## Post-deployment public verification

After the user reported deploying the supplied standalone file to their SEO Worker, fresh runner verification **confirmed the identity repair on sampled live responses**:

- Run: https://github.com/khatrihemant-commits/perfume-registry/actions/runs/42537976941
- Evidence: `docs/evidence/shop-identity-production-after.json`.
- Ordinary `/shop` and Googlebot-token `/shop`: HTTP 200; **`X-PR-SEO-Identity: nj-08830-v1`**; `Cache-Control: no-store`; **all emitted retailer identities use 25 Hillcrest Ave, Iselin NJ 08830 and +1-732-630-7166**, with zero identity or JSON-LD parse errors.
- Ordinary response footer is also canonical NJ. Query variant remains canonical NJ. Browser response still contains multiple retailer entities, but they no longer disagree on identity; deduplication is a separate potential cleanup, not an unresolved old-address finding.
- This is a small live public-response sample, including a spoofable UA token, not verification of authenticated Googlebot traffic, every geography/cache location or Search Console indexed content.
- The identity trace step passed. The subsequent broader AI-resource validation step still failed; that workflow is **not** an overall crawlability pass. Remaining failures require separate evidence/review and are not attributed to the now-cleared sampled shop identity.
- PR #93 remains open to preserve the manually deployed SEO fix in source control. No merge authorization inferred from the deployment/verification request.
