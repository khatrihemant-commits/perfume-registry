# Cycle56 — boutique design, card hierarchy and mobile buy-box ergonomics

## Status

Implemented after Cycle55 `9b188580` on the fixed Arena branch. Fresh build, six targeted UI tests and the complete lean suite pass (350/350). No final release merge or deployment is authorized by an incomplete checkpoint result.

## Presentation changes

- Storefront-only `assets/boutique.css` defines the requested alabaster, white, stone, charcoal, muted-text, champagne-gold and hairline-border tokens. Prices, dimensions, unit figures and controls use a clean system sans stack; major brand, collection and fragrance headings use self-hosted Cormorant Garamond 600 with Georgia/system serif fallbacks.
- Font file is 23,396 bytes, sourced from the published `@fontsource/cormorant-garamond` 5.3.0 package. SIL Open Font License is retained beside the font. No dependency manifest/lockfile or external runtime font service was added. `font-display:swap`, fallback `size-adjust`/ascent/descent/line-gap overrides, explicit line heights and reduced-motion styles are provided. The old Google Inter request is removed from the shared storefront shell; sans falls back locally.
- Product-card media uses a consistent 4:5 stone frame and contain-fit images, restrained hover zoom, uppercase brand eyebrow, concise title/format/size, listed-ounce value and price, with explicit Tester/Gift Set pills where applicable. Additional legacy status/gender/condition sentences remain in initial markup but are visually secondary/hidden on the compact card presentation; full listing facts remain on PDPs. No scent, stock or packaging facts are invented.
- Brand headers gain a compact catalog-count bar and two-line factual summary. Catalog counts are not warehouse quantities. Existing long copy, all ten FAQs and existing JSON-LD remain in raw SSR HTML below the primary shopping grid.
- Curated pages put the compact count/brand/min-price bar and a search/sort control before the first 60 prepared cards. The full brand snapshot table moves into a native details accordion below the grid; collection FAQs stay below the grid as native details/summary accordions with all text initially present. Filtering is expressly scoped to the 60 displayed listings, not falsely presented as a full-catalog search.
- PDP typography, packaging disclosure, variant links and buy-box controls are arranged through presentation CSS. The original Add to Bag button and its quantity/stock behavior remain authoritative. A live subtotal progress indicator reads the existing `cartSubtotal` and shipping threshold; it does not calculate a new checkout total.

## Sticky mobile behavior

`assets/boutique.js` adds an accessible region for viewports below 768px. The bar shows the current title, selected format/size and displayed price, and forwards activation to the original `pdAddBtn.click()` only when that button is enabled. It does not call payment or add-to-cart APIs directly.

One IntersectionObserver detects when the main CTA has scrolled **above** the viewport; the bar is not shown merely because the CTA is still below the fold. It hides when the CTA returns, the product view is inactive, the viewport is desktop, or the existing drawer opens. Repeated initialization binds once. Relevant SPA renderers refresh it. The legacy visual sticky CTA is hidden to avoid two simultaneous bars; its original handler source is untouched. Focus-visible rings, native accordion controls, safe-area padding and reduced motion are supported.

## SSR/schema and performance boundary

The Worker adds only bounded presentation resources and a native brand link, using Cycle54's prepared product record and module-initialized brand map, or the existing bounded brand page artifact. It does not read the catalog to decorate a canonical PDP/brand route. Curated serving still uses prepared HTML. Existing Product, FAQPage, CollectionPage, ItemList, BreadcrumbList and Organization data, canonicals, hreflang and robots policies are not removed or rewritten by the new visual decorator.

New browser resources are one small local CSS file, one small presentation script and a 23KB font. Startup config remains under the unchanged 220,000-byte ceiling; final measurements and acceptance are recorded below. No external JS dependency or Actions workflow.

**No production CWV or zero-CLS certification is claimed.** Font fallback metrics and structural tests reduce risk, but actual LCP/INP/CLS and multi-device layout must be measured after release on real devices/field traffic. The requested numerical CWV targets remain targets, not results established by jsdom or unit tests.

## Initial verification

- Fresh build PASS `/tmp/cycle56-build.log`.
- Targeted UI/SSR/filter/mobile tests **6/6 PASS** `/tmp/cycle56-target.log`.
- Final fresh build **PASS** `/tmp/cycle56-final-build.log`.
- Final complete lean suite **350/350 PASS**, zero failures/skips/cancellations, **491,436.802708 ms**, `/tmp/cycle56-final-lean.log`.
- The first full run was349/350 because the new hidden mobile region was appended after the footer. It now lives inside the product view/main, and the original post-footer-leak assertion remains unchanged. Combined corrected UI/storefront checks passed9/9 before the final fresh build/full rerun.
- Startup config **88,893 bytes**; local CSS8,895 bytes and script5,472 bytes (font23,396 bytes). Protected-path byte equality **25 files PASS**, existing FAQ/config/robots bytes unchanged; `git diff --check` PASS.
- Existing payment, pricing, stock, auth, policy, admin, order and webhook source files are not edited. Checkout migration and feed parity are Cycle57 work, not claimed here.
