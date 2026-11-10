# Shared layout across supported brands

## Scope
Standardized the 25 supported canonical brand hubs (50 English/Spanish editions), retaining the Cartier styling fix on this branch. This does not create brand pages for every manufacturer in the larger product catalog, or pretend that generic guidance is a new independently tested brand review.

## Shared structure
- Accurate brand title, short description and editorial introduction.
- Edition/concentration/size/packaging comparison guidance and a link to the relevant existing detailed brand guide. Introductions reuse those guides' short summaries rather than copying entire articles or inventing scent notes.
- Responsive brand-only catalog list in initial HTML, with every matching catalog listing linked. No unrelated-brand fallback. Empty catalogs get a clear empty state, not substitutes.
- The existing five individually authored brand FAQs, preserved in English and translated Spanish, with matching FAQPage schema. No new universal performance, discount, popularity or manufacturer-affiliation claims.
- CollectionPage/ItemList data reflecting the exact catalog matches, including matcher aliases such as Christian Dior and Mont Blanc.
- Shared editorial, FAQ and discovery CSS; JavaScript-enabled pages retain the interactive cards/filters and hide the redundant initial catalog list only when real cards exist.
- Language navigation, guide links, retailer policy links and existing canonical redirects preserved.

## Single source of truth
`assets/config.js` holds each hub's heading, metadata, introduction, matchers and guide link. `scripts/generate-brand-faq-worker.cjs` now regenerates **all** production Worker brand definitions, not only Cartier, and validates reproducibility with `--check`. Spanish pages use one renderer for every hub instead of a Cartier-only special case. The browser and edge metadata use those same authored fields.

Existing brand FAQ answers were not rewritten or replaced with a generic brand-name substitution. The new shared purchase checklist is deliberately general, while the short introductions, detailed guides, product matches and FAQ sets remain brand-specific. Deeper individual copy improvements can follow without changing the layout again.

## Alias corrections
The production English brand dispatcher now resolves FAQ ownership using the same canonical key as the hub. This restores the five brand-specific FAQs for legacy `mont-blanc` and `dolce-and-gabbana` English paths, instead of looking up their alias spelling and finding no FAQ set. Their links point to the appropriate Spanish hub slugs.

## Validation
- **220/220 tests pass**, including all 25 brand pairs: HTTP 200, shared classes, single H1 in visible content, exact brand-only links, five visible/schema-matching FAQs, CollectionPage counts, localized guidance and guide links.
- Production build passes, with zero merchant-schema errors. The existing 927 supplier-image warnings remain unchanged.
- **112 actual Chromium checks** passed against the local production Worker and built assets: every supported brand in English/Spanish at 390px and 1440px without JavaScript (100 combinations), plus interactive checks for Chanel, Calvin Klein and Montblanc in both languages at both widths (12 combinations). Checked CSS grid, five FAQ controls and no horizontal document overflow. Chromium requests were routed locally; external fonts/analytics/images were not tested.
- Browser results: `/home/user/all-brand-browser-results.json`; full test output: `/home/user/all-brands-final-tests.log`. Browser binaries and auxiliary checks live outside Git.
- Retained only changed Spanish brand records; unrelated generated product/feed/sitemap/date churn was restored after validation.

No deployment, Google indexing, ranking or CTR result is claimed. After merge and deployment, verify representative public English/Spanish brand pages, stylesheet responses and mobile product/filter behavior before Search Console monitoring.
