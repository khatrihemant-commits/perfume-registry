# Spanish product CLS validation — PR #62

Target (already supplied by the owner):
`https://www.perfumeregistry.com/es/productos/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz`

## What changed

The old Spanish adapter initially inserted a short `#spanishSeoContent` article and hid the actual product layout. Async translation/catalog initialization removed that article and exposed a much taller PDP. Browser layout-shift entries identified `main`, the following SEO/footer sections and then `pd-layout` as moving elements.

The adapter now populates the **existing product DOM** before sending HTML: product image, brand, translated title, variant, price, breadcrumb and translated description. It makes `#view-product` visible without introducing a separate article layout. Interactive hydration updates the same elements. Other Spanish page types retain their article renderer.

The root production `_worker.js` now invokes that same Spanish adapter, not just the separately generated SSR review candidate. Spanish responses keep no-store headers. Tests cover this production entry point.

Additional stabilization:
- Existing early language-notice initialization and intrinsic logo dimensions from this PR.
- Reserve announcement-bar height for rotating/translated messages (33px desktop, 48px small viewports).
- Use `font-display=optional` for the shell's Inter stylesheet to avoid late font swapping. Third-party fonts are blocked in the lab measurements below, so their improvement is not quantified here.

## Controlled local browser results

Date: 2026-11-07. Headless Chromium 153 via Playwright, 390×844 mobile viewport and 1365×900 desktop viewport. Fresh browser per run, no user interaction.

| Viewport | Local adapter baseline CLS (one run) | Updated production Worker CLS (three runs) |
|---|---:|---:|
| Mobile | 0.86256 | 0.01590 / 0.01590 / 0.01590 |
| Desktop | 0.70898 | 0.03572 / 0.03572 / 0.03572 |

CLS uses the maximum session-window score (less than one second between shifts, up to five seconds per window), excluding shifts after recent input. It is **not** the sum of all shifts. All six updated runs passed the local ≤0.1 gate.

### Limits of the comparison

- This is a local regression fixture, **not** the owner's live audit, CrUX or PageSpeed Insights. The reported production score of 0.146 has not been remeasured here.
- Baseline used the pre-change Spanish adapter pipeline in the repository's SSR review preview. Updated runs use the real root production Worker plus local repository assets. Both use the same adapter rendering path being changed; this is not a before/after capture of deployed production.
- The fixture delays `/products.json` by 700ms and Spanish dictionary requests by 200ms to expose hydration shifts. These are fixed request delays, not a full network/CPU throttle profile.
- Payment/analytics/remote-font requests are blocked; external product images are replaced by fixed-square SVG fixtures. Real image/font/network/third-party effects still require a post-deployment live audit.
- Mobile is a viewport test, not emulated mobile CPU/network performance.

## Reproduce

```sh
npm ci --prefix scripts --ignore-scripts --no-audit --no-fund
node scripts/node_modules/playwright-core/cli.js install --with-deps chromium
npm run audit:cls --prefix scripts
```

The audit starts and tears down an isolated production-Worker preview. It does not call the live storefront, place orders or send analytics. It emits JSON with per-shift sources and fails if any of three mobile or three desktop runs exceeds 0.1, the product response is unsuccessful or the interactive product never becomes visible.

For an already installed compatible browser:

```sh
CHROMIUM_EXECUTABLE=/path/to/chromium npm run audit:cls --prefix scripts
```

A separate `product-cls` PR check installs Chromium and runs this gate. The normal test suite and production asset build remain separate checks.

## After deployment

Confirm that the deployed commit includes the updated root Worker and regenerated Spanish shards. Rerun the owner's agentic-browsing audit on this exact URL on mobile and desktop. If it still reports CLS >0.1, collect its layout-shift attribution/performance trace; the local result is not a substitute for that live verification.
