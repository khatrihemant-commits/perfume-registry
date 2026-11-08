# Route rendering repair and validation plan

## Implemented on arena/a01c4af3-perfume-registry

Based on PR #87 merge `52a2b2eaec0bb3543770b1846a09f63306e8388f`; fetched origin/main and confirmed no newer foundation to incorporate.

- Production origin Worker now resolves public English routes before the SPA asset fallback, independent of browser User-Agent or Accept-header negotiation.
- English informational pages initially select their own visible section and provide route-specific title/description/canonical, robots and reciprocal alternates. Other SPA views remain intact but hidden so navigation stays reversible.
- Product responses populate visible product title, brand, format, price, image, breadcrumb and catalog description before JavaScript. Existing Product schema, price-free video integration and gallery ordering remain intact. No fabricated ratings or scent claims were added.
- Brand and shop routes initially display their own heading and a small set of real catalog links. The English guide listing provides crawlable guide links before hydration. Canonical Montblanc/Dolce & Gabbana brand aliases remain supported.
- Unknown English pages/products/brands/categories return real 404 + noindex, consistently for GET/HEAD. Catalog failure returns 503, not a false 404 or a successful homepage.
- Spanish non-guide HEAD renders from a GET shell and then strips the final body, preserving GET status/headers.
- Removed destructive global H1-to-H2 conversion. Each view keeps its own semantic heading; inactive views are hidden.
- Synchronized URL language with pushState route transitions, including English → Spanish and the language selector back to English.
- Deployment waiting now requires the **exact target commit SHA**. Previously any nonempty HTTP 200 response could be accepted as a deployment marker. This stricter gate intentionally fails if a stale marker or SPA HTML fallback is served.
- Existing complete guide deployment audit remains strict. It now saves request URL/method/status/language/type evidence into the existing REPORT_DIR artifact, including on failure, so future failures are diagnosable.

No change to shipping/return terms, reviews, fragrance-note/longgevity claims, checkout/payment calculations, admin authorization/dashboard, or video APIs. Legacy French routing remains untouched. Quiz/creator routes retain existing client behavior; the repair targets the investigated indexed informational/listing/product routes, not a redesign of private/interactive tools.

## Completed local validation

- **148/148 automated tests passed**, including five new route/heading/deployment-marker tests.
- Full build passed: 11,341 product pages, zero skipped; 221 guides per language; 442 canonical guide routes checked offline.
- Local workerd audit: 14 routes compared across initial HTML, jsdom hydration, GET/HEAD and browser/Googlebot-agent requests. Sampled Spanish non-guide HEAD failures are resolved; unknown English route/product GET and HEAD return 404; indexed routes preserve a visible H1.
- **Real Chromium 153.0.8010.0**: **35 checks on mobile + 35 on desktop**, zero failures. Includes direct loads with JavaScript disabled/enabled, SPA product → policy → home transitions, English → Spanish transitions and language-selector return to English. Correct canonical/language, one visible H1 and no page exceptions are enforced.
- All browser requests were fulfilled by the local production Worker/built-asset fixture. External services and writes were blocked. This validates a real browser locally, **not the deployed website**.
- `git diff --check` passed; deployment marker restored after local builds.

Evidence:

- `docs/route-rendering-audit-results.json`: original investigation baseline (kept unchanged).
- `docs/route-rendering-after-results.json`: repaired local initial/hydrated responses.
- `docs/route-browser-mobile-results.json`, `docs/route-browser-desktop-results.json`: repaired real-browser results.

## Production validation after approved merge/deployment

New `.github/workflows/route-validation.yml` runs on main pushes or manual dispatch. It:

1. Waits for the exact checked-out revision's deployment marker.
2. Executes `node scripts/audit-route-http.cjs route-reports/http.json` against production: raw GET/HEAD, browser/Googlebot-agent headers, initial canonical/language/alternates/H1, not-found statuses and parity. This is not Google's crawler or rendered inspection.
3. Executes `node scripts/audit-route-browser.cjs --live route-reports/browser-mobile.json`, then the same with `ROUTE_AUDIT_DESKTOP=1` for desktop, against production with/without JS and SPA navigation. Third-party requests and writes remain blocked.
4. Uses the **existing** `GOOGLE_SERVICE_ACCOUNT_JSON` repository secret for read-only indexed URL Inspection on representative English/Spanish policy/product URLs. No new credentials are requested, stored or logged. Missing access is reported as SKIPPED/ERROR, not as a pass. Indexed results may predate the deployment and are not used as an immediate indexing-success gate.
5. Saves HTTP/browser/Google artifacts even when validation fails. HTTP/browser failures fail the workflow rather than silently passing.

PR checks also run both local real-browser viewport audits. The independent existing 442-guide deployment audit remains in the submissions workflow.

**Not completed yet:** production verification of this repair; it is not merged/deployed. Direct sandbox HTTP/browser access to production is restricted, so use the production workflow after deployment. Do not label local fixture evidence as live results.

## Search Console UI follow-up (requires property access)

The URL Inspection API reports the **indexed snapshot only**. It cannot run “Test live URL” or provide a fresh rendered screenshot/HTML. No supported Search Console connector is available in this session; local API check reported SKIPPED because the repository secret is not available in the sandbox.

After deployment, use the verified property in Search Console:

- `https://www.perfumeregistry.com/shipping-and-returns`
- `https://www.perfumeregistry.com/es/envios-y-devoluciones`
- `https://www.perfumeregistry.com/products/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz`
- `https://www.perfumeregistry.com/es/productos/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz`
- One complete English/Spanish guide pair, such as the Hermès guide.

For each: **Test live URL → View tested page**; inspect HTML and screenshot for the requested page, not homepage content; confirm the visible heading/product data and canonical. Compare indexed last-crawl time and Google-selected canonical separately—an old indexed result does not mean the new live response failed. Record actual results before marking Google-rendered validation complete. Do not promise reindexing, ranking changes, rich results or a clean Google rendering test in advance.
