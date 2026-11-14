# Lazy guide HTML: product startup work reduction

## Scope

A focused browser CPU trace identified eager `buildGuideHtml` calls for the complete guide library during product startup. `assets/config.js` now exposes enumerable lazy `content` properties. First access builds and caches the same HTML; explicit assignments still replace content without rendering. Metadata remains immediately available. A shallow source snapshot preserves the former eager-render input even when the later restoration loop corrects public metadata.

No routing, redirects, SKU matching, catalog loader, tracking, fonts, checkout, or Worker behavior was changed. Full-catalog parsing/processing remains a substantial startup cost.

## Controlled local trace

Three runs per version: production Worker/local assets, mobile Chromium, 4x CPU throttle, external images replaced and third parties/writes blocked. Same Givenchy product route and harness (`scripts/trace-product-startup.cjs`). Artifacts are outside Git under `/home/user/audits/startup-{before,after}`.

| Metric | Before | After |
| --- | --- | --- |
| Long-task blocking proxy, runs (ms) | 461 / 501 / 482 | 394 / 299 / 436 |
| Median blocking proxy (ms) | 482 | 394 |
| Maximum task per run (ms) | 266 / 245 / 267 | 274 / 237 / 284 |
| Long tasks per run | 6 / 6 / 7 | 5 / 5 / 5 |

Median blocking proxy decreased approximately 18%. Eager guide rendering had 106–147 ms sampled self CPU per baseline run and is absent from the after startup hotspots. Maximum task did not consistently improve; catalog work remains. This proxy sums task duration beyond 50 ms over the observation window: it is **not Lighthouse TBT, field INP, or a live PageSpeed score**. Three runs provide directional evidence, not a guaranteed production improvement.

## Regression checks

- Production build passed; all 276 Node tests passed.
- Four added tests cover metadata remaining lazy, single-use caching, writable overrides, byte-for-byte HTML/metadata equivalence with the former eager implementation for every guide, and URL/canonical stability during product view initialization.
- Existing product SKU/legacy URL/history and render-reuse tests passed in the full suite.
- Local Chromium route audits: 39 observations each mobile/desktop, zero failures (SSR and browser navigation, English/Spanish, canonical and language checks).
- Local English product CLS: 0 on all three mobile and three desktop runs.
- Local Spanish product CLS: 0.01579 mobile / 0.04799 desktop, three runs each, unchanged from the prior baseline.
- Browser labs block external services; they do not validate live payment or tracking delivery. Existing checkout/cart regression tests pass; no checkout code changed.

No deployment or merge was performed as part of this task.
