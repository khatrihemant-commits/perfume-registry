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
