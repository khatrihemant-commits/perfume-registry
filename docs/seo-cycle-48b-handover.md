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

## Sidebar scroll/spacing and bottom-edge follow-up

### Changes
- Shared initial/runtime filter markup now includes a keyboard-focusable, localized, named brand-options group with a descriptive search hint. CSS bounds this group to **260px**, with vertical scrolling, stable scrollbar space, subtle surface, 1px border and inset padding. Lower price/concentration/format/reset controls remain outside the scroll region.
- Checkbox labels use separate text spans and a 16px/minmax grid with a 10px gap, top-aligned controls, comfortable row padding and wrapping for long names. Search trims whitespace, retains selected brands regardless of the query and resets list scroll on typing. Unchecking a nonmatching selection removes it from the searched list; Clear filters restores all options.
- Tightened filter block padding, desktop sidebar-column gap and footer list rhythm. Removed compounded footer list gap/margin spacing while retaining wrapping and column alignment.
- Bottom collection/discovery link containers remain in normal main flow before footer, with unrestricted height/overflow, readable line-height and vertical padding. Browse links wrap rather than clip. Mobile page-bottom padding includes the safe-area inset so the fixed mobile navigation does not cover final content at page end.
- Source changes: `assets/storefront-ui.js`, `assets/app.css`; normal generator updates embed the same shared module into `assets/view.js` and `_worker.js`. No Worker commerce handler changed.

### Validation
- Fresh `bash build.sh`: **PASS**.
- Full lean `node scripts/run-tests.cjs ci`: **251/251 PASS**, 51 files; all prior **248** tests preserved unchanged plus three new sidebar tests.
- `scripts/test/sidebar-polish.test.js`: EN/ES initial markup/computed CSS, bounded scroll region, focus/name/hint, checkbox/text geometry rules; EN/ES shop/brand search/selection/uncheck/clear behavior; actual local Worker collection/PDP/guide link placement within main before footer and wrapping/safe-area style guards.
- `git diff --check`: **PASS**. Protected checkout/Stripe/pricing/stock/auth/policy/admin files untouched; no dependency/workflow changes.
- Chromium is not installed in this sandbox. Validation uses local Miniflare and jsdom, not real-browser pixel measurement or production deployment. Real-device zoom and safe-area visual checks remain recommended.
- This follow-up is uncommitted and undeployed pending review.
