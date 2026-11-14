# Reduce redundant browser work after product SSR

## Deliberately narrow scope

This change reduces repeated product rendering after the existing server-rendered response. It does not add Google-specific HTML, change SSR product content, implement a new bootstrap protocol, change font loading or analytics, alter checkout integrations, or change URL allocation/redirect rules. Full-catalog downloading/processing remains a separate future optimization, not a claimed outcome here.

## Behavior

The product renderer reuses its completed DOM when product data, catalog identity/length, pathname, language, brand-hub configuration reference and owned DOM nodes remain unchanged. Repeat startup callbacks no longer rebuild the FAQ/schema, scan the catalog for recommendations, rebuild bundles and brand cards, replace descriptions or rebind purchase handlers. Changed data, product navigation, language changes, catalog replacement and removed/replaced owned nodes invalidate reuse. Quantity state and the visible quantity remain aligned when initialization repeats.

Existing metadata refresh and view_item calls stay ahead of the reuse check; tracking has not been removed to improve a score. Genuine rerenders do not reassign an identical product image src. A changed image URL still updates normally.

## URL stability

New jsdom tests exercise the Risala Zenith Ayla, Michael Kors Pour Homme Absolu, B.A.D Homme and reported Givenchy refills products. They assert unchanged browser URLs (including tracking parameters), expected canonical URLs and exact SKU cart selection across repeated hydration, with a similar-name wrong tester placed earlier in the fixture catalog. Existing supplier-title/order, disappearance/return, historical-owner and EN/ES redirect tests remain unchanged and pass in the full suite.

No product/article slugs, canonical allocation rules, sitemap locations, historical aliases or redirect tables were edited.

## Validation

- Production build passed.
- All 272 unit/integration tests passed.
- New tests prove unchanged renders do not repeat recommendation/bundle calls, preserve FAQ node/open state, preserve selected quantity/cart SKU, retain tracking calls, invalidate on data/catalog/locale/DOM changes, and avoid identical image src writes.
- Real local Chromium route tests passed: 39 observations per viewport, zero failures on mobile and desktop (with/without JS and route/language transitions).
- Isolated CLS tests: English Calvin Klein fixture 0 to 0.0008 across three mobile and three desktop runs; Spanish Fragluxe about 0.0158 mobile and 0.048 desktop across three runs each; reported Givenchy 0.001 mobile and 0 desktop.
- Browser tests block third-party services and use placeholder external images. They are local lab checks, not live Lighthouse scores, field Core Web Vitals, successful payment-provider transactions or production attribution tests.

Nothing was merged or deployed in this follow-up. Repeated-run production Lighthouse measurements remain necessary after an approved deployment; no numerical LCP/TBT score improvement is promised.
