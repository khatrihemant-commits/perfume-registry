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

## Luxury storefront unification follow-up

### Shared chrome and containment
- Added `scripts/lib/storefront-footer.cjs`: one authoritative four-column navigation grid (Shop, Brands, Guides, Help/Information), unique navigation destinations, existing payment artwork, copyright and a grouped lower contact/Trustpilot area. `normalize-business-identity.cjs` reuses this footer on all generated public shells while preserving its canonical contact/schema ownership. Normalization is idempotent. Policy text and source policy files remain untouched.
- Added scoped `assets/storefront-chrome.css` for desktop nowrap navigation, compact EN/ES alignment, smaller-desktop sizing, responsive 4/2/1-column footer, natural-height footer and aligned bottom metadata. It is included by normalization on public pages, including standalone guides.
- Moved authored SEO/discovery content inside main. Collection and attribute groups remain normal-flow, wrapping, padded content above footer. Fixed mobile cart/navigation components remain intentionally separate and unchanged.

### Filters and cards
- Brand panel now uses the requested **240px** bound, 8px padding, 1px translucent border and 10px corners. Checkbox rows are full-width flex rows with top alignment, 10px gap and nonshrinking inputs; text wraps independently. Selected brands remain available during search.
- Added five localized quick-price options and side-by-side Min/Max inputs with placeholders. Unbounded inputs are empty, not visible `0`/`999999`; existing internal bounds and filtering/pricing behavior are retained. Manual blank Max restores the unlimited bound, rather than filtering everything out. Presets expose pressed state and reset clears both inputs.
- Sidebar sticks at 88px on desktop; mobile keeps the existing filter-drawer flow. Shop/brand surfaces use light gray backgrounds, white hairline-bordered cards, uniform flexible card bodies and consistent gaps.

### Homepage and PDP
- EN/ES key homepage sections share 64px desktop / 40–48px mobile rhythm and heading scales. Hero padding no longer compounds container padding. Four counted categories and 11 Featured Picks remain intact.
- Spanish homepage includes the existing newsletter form markup once, with localized labels and the same handler IDs. No newsletter dispatch, subscription implementation or admin workflow changed.
- Product Overview (including Explore and compare), FAQ and related cards occupy the full-width PDP flow, in that order, outside the product detail columns. Related cards and the main related-collections bar remain populated/contained.

### Tests and results
- Fresh `bash build.sh`: **PASS**.
- Full lean `node scripts/run-tests.cjs ci`: **255/255 PASS**, 52 files.
- All **251** prior test cases retained. Three prior test files received only superseded expectation updates: 260px/grid -> 240px/flex, compact 24px homepage -> specified 64px desktop rhythm, and Spanish privacy links -> localized canonical destination. Behavioral, identity, contact, Featured Picks, category and protected-workflow coverage retained.
- Added four permanent `luxury-storefront.test.js` tests: responsive header/footer style contracts, price preset/manual-bound/reset interactions in both languages and collection types, real local Worker route matrix for contained home/category/brand/PDP content and deduplicated footer, and idempotent normalization preserving policy/product body content.
- Full-suite regressions found and fixed missing new footer translations and a Spanish footer guide route. No prior test cases were removed or skipped.
- Protected source owners (admin, commerce, checkout/Stripe, auth, pricing/stock policy, store-policy content and workflows) unchanged. Worker diff limited to regenerated shared storefront presentation helper. No dependencies or workflows added.

### Limits and status
Local Miniflare HTTP, jsdom interaction/computed-CSS and stylesheet-contract validation only. Chromium is unavailable in the sandbox; no screenshot, actual layout-bound measurement, real-device zoom/safe-area or production verification was performed. These results do not certify the absence of every possible visual defect or an objective “Apple-level” design rating. Changes are uncommitted and undeployed pending review.

## Compact rail and verified-note filtering follow-up

### Catalog availability and visible behavior
Inspected all **11,448** current `products.json` records: **zero** contain supported structured verified-note data (indeed, no note/attribute fields are present). Product descriptions and names are not note sources. No product data was changed or enriched.

The shared sidebar now renders **Scent Notes / Notas olfativas only when its source collection contains explicitly verified note choices**. Consequently no empty or fabricated scent-note group appears in the current production catalog. Supplying verified records through a future catalog refresh enables the initial and runtime controls without a separate UI change. This is a data-availability limit, not a claim that the current listings have known notes.

### Explicit ingestion contract
`assets/storefront-ui.js` accepts only these opt-in structured representations:
- `verified_notes: ["Rose", "Bergamot"]`
- `notes_verified: true, notes: ["Rose"]`
- `notes: {verified: true, values: ["Rose"]}`
- `attributes: [{name: "scent_notes", verified: true, values: ["Rose"]}]`

These names/flags are a trusted ingestion contract: catalog maintainers must establish verification/provenance before using them. The UI cannot independently authenticate an upstream verification flag. Plain notes arrays/strings, unmarked attributes, brand maps, free text, names and descriptions never supply filter choices or matches. Examples above are illustrative data shapes, not claims about any actual catalog item. Strings are trimmed, case-normalized for matching, deduplicated and escaped for markup; malformed values are ignored.

### Interaction and rail behavior
- Notes use **OR** within the selected note group, **AND** with brand/category/price/concentration/format/query. The helper explains that only listings with verified notes can match an active note selection. Missing-note products remain included when no notes are selected and are excluded under an active note filter.
- Note checkboxes toggle independently and trigger the existing product grid/result/empty-state rendering; Clear filters removes notes and all other active filters. Sort and load-more use the same shared filtering pipeline.
- Kept the existing **240px** scrollable searchable brand box, selected-brand search behavior, flex checkbox spacing, price presets, blank unlimited price inputs and populated initial product grids. Note controls use the same readable checkbox geometry, with a localized matching-policy hint.
- Shared source is embedded in Worker/view.js by the normal generator; no new inferred-note links or legacy `#noteFilterPills` UI was restored.

### Verification and guardrails
- Fresh `bash build.sh`: **PASS**.
- Full lean `node scripts/run-tests.cjs ci`: **259/259 PASS**, 53 files; all preceding **255** test cases retained unchanged, plus four new verified-note regressions.
- `scripts/test/verified-note-filters.test.js` covers strict data extraction/rejection and real-catalog absence; OR/AND, sort and zero results; actual runtime grid checkbox/brand/price/format/clear behavior in EN/ES shop/brand; initial local Worker grids/compact rails for the unchanged real catalog and an explicitly labeled synthetic verified-note fixture. Fixture notes are never written to catalog records.
- `git diff --check`: **PASS**. Protected admin, checkout/Stripe, pricing, stock, auth, policy, core/config and product-data owners unchanged. Worker changes only regenerate the presentation helper. No dependencies, paid services or workflows added.
- No commit, merge or deployment performed for this follow-up. Local Miniflare/jsdom/CSS checks only; no real-browser visual or production verification. A live populated scent-note group remains contingent on genuinely verified note data being supplied.

## Guaranteed notes section, card completeness and content-leak follow-up

### Notes availability (supersedes the hidden-empty-group behavior above)
- The **Scent Notes / Notas olfativas section now always renders** on shop and brand rails, both initially and after hydration. Where verified choices exist, independent checkboxes retain active state and the existing OR-within/AND-across filtering/clear behavior.
- The unchanged current catalog has **zero verified-note records**. For these collections the section contains a localized, accessible status: “Verified scent notes are not available for this collection.” It does not show fabricated Oud/Vanilla/etc. controls or map note families from product names/descriptions. Supplying genuinely verified metadata through the previously documented contract enables interactive choices.
- Brand panels retain the 240px bound and now use requested 8px/10px padding and 0.1-alpha hairline border. Existing quick prices, blank Min/Max inputs, flex rows, sticky rail and searchable selection behavior remain intact.

### Cards and containment
- Initial shared cards now include an Add button with the existing `.add-mini`/`data-id` hook; first interaction releases the existing SSR gate and replays onto the existing hydrated card handler. No cart/checkout implementation was modified. Buttons sit outside native product anchors.
- Initial and hydrated cards now show **USD per listed oz** where the unchanged `ProductUnitValue.facts` helper permits it. This is the catalog's stated oz unit, not an invented fluid-ounce/mL conversion. Ineligible bundles, refills and uncertain sizes remain unlabeled. Price formulas and eligibility rules are unchanged.
- Grid card frames now override legacy inline fixed width/title height styles: flexible full-column cards, contained uniform image frames, wrapping names/format text and consistent CTAs. Long titles are not cut off by the former fixed 36px box.
- Found and moved the actual `.store-about-summary` section from **after footer** into main. New route-matrix checks reject unapproved post-footer content. Cart dialog, lightbox, fixed navigation/CTA, consent controls, toast host, quiz overlay and scripts intentionally remain body-level utility components; this is not a literal promise of zero DOM siblings after footer. Moving protected commerce utilities solely to satisfy that literal interpretation would be inappropriate.

### Regression evidence
- Fresh `bash build.sh`: **PASS**.
- Full lean `node scripts/run-tests.cjs ci`: **262/262 PASS**, 54 files. All preceding 259 test cases retained; two earlier absence assertions now reject invented note controls rather than the intentionally visible empty-data heading. Verified matching/exclusion coverage is unchanged.
- Three added `complete-storefront.test.js` cases cover guaranteed localized empty/data-backed notes sections; unchanged unit eligibility and exactly-once Add handoff across hydration; and a real local Worker matrix of EN/ES home, shop/category, brand and PDP pages, checking card actions/unit labels, populated grids, homepage order/counts, full-width PDP content, unique footer and the post-footer utility allowlist.
- `git diff --check`: **PASS**. Protected checkout/Stripe/pricing/stock/auth/policy/admin owners and catalog/unit-eligibility data unchanged; no dependencies or workflows added. Worker edits are presentation calls and regenerated presentation helper only.

### Status and limits
Uncommitted and undeployed. Local Miniflare/jsdom/stylesheet tests, not real-browser pixel measurements or production certification. Chromium remains unavailable. An objective “100/100 Apple-inspired” rating cannot be certified; current note data cannot support live named-note matching until verified metadata is supplied. Existing desktop/header/footer/homepage design-system and behavioral regression coverage remains in the full lean suite.

## Cart drawer persistence and reopen follow-up

### Trace and root cause
- `core.js` stores quantities in `perfumeregistry_cart` via the existing `getStoredCart`/`saveCart` helpers, with an in-memory fallback when localStorage is unavailable. Add/quantity/remove mutations already persist and call `renderCart`.
- Close only hides/inerts the dialog and restores focus; it does **not** clear cart storage. However, `openDrawer` previously never re-read saved quantities or invoked `renderCart`. A stale/empty drawer DOM could therefore survive reopening.
- The existing renderer counts all saved quantities for badges but skips rows whose SKU is missing from `state.byId`. A cold/incomplete catalog thus yields the reported badge-with-no-rows state until an explicit re-render after catalog availability. Reproduced both stale-DOM and cold-catalog paths locally.

### Fix and narrow polish
- Added presentation-only `refreshCartDrawer` in the readable drawer portion of `assets/core.js`, called on **every open** before the existing accessibility/open lifecycle.
- Reuses canonical `getStoredCart`, then the unchanged `renderCart` to synchronize rows, quantities, badges, subtotal and actions. Close never saves or empties the cart.
- When saved SKUs lack catalog details, preserves quantities and shows an accessible localized loading status, requests the existing catalog loader, and renders again when details arrive. If loading fails or records remain absent, shows a saved-cart message with Retry rather than silently blank rows. No product details/prices are invented for missing records.
- Async completion never reopens a closed dialog. Subsequent opens always refresh, including changes already persisted by another page/tab. Existing restricted-storage fallback is preserved.
- Added subtle status surface, accessible retry styling and wrapping cart text/action rows; all existing storefront chrome, filters, card/grid, main/footer and bilingual coverage remains in the suite.

### Verification
- Fresh `bash build.sh`: **PASS**.
- Full lean `node scripts/run-tests.cjs ci`: **266/266 PASS**, 55 files; all preceding 262 tests retained unchanged plus four new `cart-reopen.test.js` cases.
- New coverage: add/open/close/reopen with deliberately stale DOM/totals; close button, overlay and Escape; persisted reload and changed saved quantity; quantity +/- and remove actions; badge/subtotal consistency; blocked localStorage; delayed catalog hydration, early close, failure and retry recovery; EN/ES paths.
- Byte comparison confirms the original minified core implementation is identical after removing the single added `refreshCartDrawer()` call at open. The existing cart mutations/persistence/render/totals/shipping/promo/payment implementations are unchanged. Core file changes otherwise add only the isolated readable presentation refresh helper.
- Checkout/Stripe intent and confirmation, pricing formulas, stock/auth/policies, all admin workflows, protected backend owners and catalog data untouched. No dependencies, paid services or workflows added. `git diff --check`: **PASS**.

### Limits and status
Uncommitted/undeployed. Tests run locally in jsdom/Miniflare without production orders, Stripe/PayPal transactions, email or admin actions. Chromium remains unavailable; no real-browser pixel audit or objective “100/100” luxury rating is claimed. Missing catalog records cannot produce verified product rows/totals; recovery UI explicitly reports the saved-cart availability problem rather than deleting quantities or guessing product facts.

## Dedicated open → close → reopen → fresh-page hydration regression

- Added an explicitly named fifth test to `scripts/test/cart-reopen.test.js`: **Cycle48b dedicated open -> close -> reopen -> fresh-page catalog hydration preserves saved item, quantity, price, subtotal and badges**.
- Runs in EN and ES using the real cart persistence/renderer and drawer button handlers. Adds one item, opens the bag, checks the exact line ID, quantity, line price, subtotal, desktop/mobile badge counts and visible modal state, then closes through the close button and checks hidden/inert state plus unchanged persisted JSON.
- Clears the in-memory cart and stale drawer presentation without changing storage, reopens through the bag button, and verifies complete recovery from canonical persistence.
- Boots a completely fresh jsdom document with the captured saved JSON and an empty catalog index. Opens again, observes pending saved-cart hydration, then uses the **real `loadCatalog` implementation** with a mocked local `/products.json` response. Asserts one catalog request, populated verified fixture row, matching display price/subtotal, synchronized badges and unchanged saved quantities. Closes/reopens once more after hydration.
- Synthetic fixture prices use the unchanged catalog pricing policy for both initial and reloaded states; no commerce logic or production product data changed. Network/PayPal loading and analytics are isolated; no transaction or admin action occurs.
- Fresh `bash build.sh`: **PASS**. Full lean `node scripts/run-tests.cjs ci`: **267/267 PASS**, 55 files; all preceding 266 tests retained unchanged. Cart-only suite: **5/5 PASS**. `git diff --check`: **PASS**.
- This follow-up changes tests/documentation only, apart from the normal generated build marker. Existing cart fix is reused without runtime edits. No protected workflows, dependencies or CI workflows changed. Uncommitted/undeployed; local DOM tests, not a real-browser or production certification.
