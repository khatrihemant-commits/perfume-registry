# Product startup and payment-badge fixes

## Evidence and scope

The owner supplied a mobile product Lighthouse screenshot with performance 46, CLS 0.158 and an invalid aria-label on a generic Visa badge span. No trace or LCP element timing breakdown was supplied. The screenshot does not identify which DOM change caused the measured CLS or long tasks.

Source inspection found two concrete startup problems: an empty pdTrustSignals container populated only during product hydration, and catalog startup probing three alternate paths before the published /products.json. Changes address these mechanisms without claiming they explain the entire Lighthouse score.

## Changes

- Payment badges in the product trust template now use role=img with their existing accessible names and decorative SVGs hidden from assistive technology.
- index.html includes the existing trust/payment panel before hydration. Product renders reuse that node rather than replacing its descendants on every render. The fallback for shells without the panel still uses the corrected badge markup.
- Catalog loading tries /products.json first and retains alternate-path recovery. Existing prices, product identities, cart, payment and tracking behavior are unchanged.
- No product/article URLs, canonicals, schemas, inventory assertions or domain redirects changed.

## Validation and limits

Production build passed. All 266 tests passed, including new tests for initial payment semantics, node reuse across repeated product renders, canonical catalog-first loading and fallback recovery. git diff --check passed.

A Chromium installation was attempted but its download failed under the sandbox network restrictions. No new real-browser CLS/LCP measurement, live Lighthouse score or field-CWV improvement is claimed. CI's existing product-CLS job should run before merge; after deployment, repeat the same product Lighthouse run and inspect layout-shift sources and LCP timing. Test mobile and desktop, English and Spanish, plus cart/checkout and analytics behavior.

The full catalog is still downloaded and processed. These changes eliminate needless path probing, not its payload/CPU cost. Route-specific compact catalog delivery and long-task profiling remain separate work requiring measured evidence and broader integration tests.

Local changes only; no merge or deployment was performed.

## Follow-up: CI mobile shift diagnosis

PR 121's initial English mobile lab failed at CLS 0.1369. A local Chromium binary obtained through npm (with its packaged runtime libraries) subsequently enabled diagnosis. Layout-shift entries implicated the product layout/actions; mutation timestamps revealed a more serious identity race: the server-rendered 6.7 oz Calvin Klein retail product briefly became a 4.2 oz tester from the starter catalog, then changed back after the full catalog loaded. Depending on timing, both movements can fall in one CLS session window.

The catalog loader now returns one shared promise to concurrent callers and avoids refetching after successful loading. The main product route waits for catalog completion and passes the exact requested identity to the renderer rather than guessing a starter-catalog match. The product renderer leaves server-rendered content intact until the full catalog is ready. No URL allocation/redirect rules were changed.

The lab audit now records product-field mutations and rejects an English name swap during hydration. The CLS threshold remains 0.1, and measured shifts have not been filtered out. CI repeats the English fixture three times per viewport and also tests the reported Givenchy refills product.

After correction, isolated local Chromium results were:
- Calvin Klein 6.7 oz: CLS 0 in all three mobile and three desktop runs.
- Spanish Fragluxe: approximately 0.0158 mobile and 0.0480 desktop, three runs each.
- Reported Givenchy refills product: CLS 0 mobile and desktop.

These tests use placeholder images, delayed catalog delivery, and blocked third parties/fonts. They are not production Lighthouse scores or field Core Web Vitals. The production build and all 268 unit/integration tests passed after the race correction. Live remeasurement is still required after an approved deployment. No merge was performed during diagnosis.
