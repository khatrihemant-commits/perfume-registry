# Cycle 48b — storefront presentation and honest filtering

## Scope
Expanded storefront follow-up on `arena/d0da5aa2-perfume-registry`. No commit, push or deployment performed for this follow-up.

## Changes
- Shared `assets/storefront-ui.js` supplies initial Worker cards, verified filter markup, deterministic filtering/sorting and runtime controls. Generator embeds the same module in Worker and view.js; edit the source, not generated copies.
- `/shop`, category shops and brand hubs now populate their actual grids before JavaScript, immediately below the toolbar beside the sidebar. First page contains up to 24 real listings. Spanish collection shells expose the same grids, with localized controls and subsequent editorial content.
- Category, brand search/selection, numeric price bounds, concentration, format, sorting and reset operate on catalog fields. Concentration parses only explicit `type`; format recognizes explicit packaging/type/title text. Unknown classifications are omitted, never inferred from brand or scent. Zero results retain controls/reset.
- Removed scent-note groups from initial markup and scent-note discovery links from shared PDP/guide generators. Runtime filtering no longer consumes inferred notes. Existing legacy note configuration is not used by these replacement storefront filters.
- Shop/brand FAQ blocks follow the entire grid/load-more layout. Brand editorial is below shopping; existing historical discovery markup is retained below the grid rather than replacing it. Runtime editorial is moved outside the narrow shopping column.
- Homepage EN/ES brand links use verified catalog brands and configured canonical hubs, counts, and a View All Brands anchor. Spanish homepage has a visible in-main directory target. Existing four category strip and Featured Picks preserved.
- PDP related cards use existing verified-field `PdpComparison` selection; FAQ remains outside the detail columns. No scent similarity claims.
- Catalog collections bar and generated brand directory live inside main above footer; mobile bottom navigation intentionally remains outside main. Responsive desktop navigation uses nowrap; footer contact/payment content may wrap without overflowing.
- Initial-render gate preserved; stable filter IDs and search-input replay keep first interaction working when hydration replaces controls.

## Verification
- Fresh `bash build.sh`: PASS.
- `node scripts/run-tests.cjs ci`: **248/248 PASS**, 50 files; existing 245 tests retained, plus 3 permanent storefront regression tests.
- `scripts/test/storefront-ui.test.js`: actual local Worker initial EN/ES collection/home/PDP DOM, populated grids, no note links/groups, related-card population, guidance containment, brand-directory targets, runtime controls in both languages, price sorting and zero/reset states, explicit-field classification.
- Existing category tests still cover initial/hydrated bilingual counts and Featured Picks.
- `git diff --check`: PASS.
- Protected admin, checkout, core/config, catalog policy, pricing, stock, auth and store-policy files unchanged. Worker changes are presentation transforms only.

## Limits
Local Miniflare HTTP and jsdom interaction evidence, not a production deployment or real-browser pixel/accessibility certification. No production checkout, Stripe, email or administrative actions were executed. No dependencies, paid services or workflows added.
