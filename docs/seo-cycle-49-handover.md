# Cycle 49 — Collection linking, buyer snippets and merchant presentation

## Scope
- Native descriptive EN/ES concentration/price collection links on initial shop/category/brand Worker responses and PDP discovery, based on exact eligible SKU membership. Existing verified brand, category, guide and related-PDP pathways retained; no scent similarity inferred.
- PDP snippets include supplied size, abbreviated concentration and labeled packaging where present. They direct shoppers to current listing price/availability instead of promising stock or embedding stale prices. Existing SKU uniqueness and metadata budgets retained.
- Brand/category and concentration/price-hub metadata emphasize labeled size, format and packaging comparison.
- Static EN, initial Worker EN and generated ES Product schemas include supplied size, format and labeled packaging PropertyValues alongside the original conservative unit value. Existing Offer prices, availability, NewCondition, identifiers, photo gate, approved-review rules, shipping/returns and Organization policies unchanged.
- Initial EN/ES Worker PDP BreadcrumbList added. Canonical/hreflang retained.
- Collection FAQPage markup removed from brand edge/generation and client collection injection; visible FAQs retained. Retired guide/hub FAQPage remains retired.
- Hub cards show catalog-qualified availability, labeled packaging and eligible listed-ounce value. Existing storefront/PDP scannable size/format/price/availability controls remain intact.
- Spanish metadata callbacks ignore responses after document teardown.

## Crawl/layout and protected boundaries
Existing facet noindex/canonical policy, bounded initial cards, Load More, crawlable catalog pagination, hub thresholds and URL normalization are unchanged. Native links do not create new facet permutations. Tests verify main precedes a single footer; this is DOM/HTTP evidence, not pixel-level certification.

No changes to checkout, Stripe intents/confirmation, pricing formulas, stock policy, auth, store policies, catalog data or admin workflows. No new dependencies, paid services or GitHub Actions workflows. Featured Picks, bilingual category strip, verified-note behavior and cart/PDP delivery regressions pass.

## Recovery and fresh validation
After the workspace unexpectedly reverted to base commit 8ad88faa with stale cumulative changes, preserved all those tracked/untracked changes in a named local recovery stash. Fast-forwarded this same active branch to remote PR160 source 447b254d; reconstructed the missing Cycle49 implementation from the session's prior implementation details. No backup changes were discarded or included blindly.

Fresh recovery validation:
- `bash build.sh`: PASS (`/tmp/cycle49-recovered-build.log`, session-local).
- `node scripts/run-tests.cjs ci`: **278/278 PASS, 58 files**, no failures/skips/cancellations; approximately 241 seconds (`/tmp/cycle49-recovered-lean.log`, session-local).
- `git diff --check`: PASS.
- All 274 prior cases retained plus four permanent Cycle49 cases: exact localized collection membership; factual bilingual snippets/properties; actual EN/ES Worker layout/metadata/schema; rendered hub cards and absence of collection-level Offers.
- Cycle41 exact-array checks now require factual properties plus the original precise unit-value property; ineligible calculations remain absent. Isolated product-title fixture copies the additional helper dependencies.
- Canonical inventory remains 11,776 EN and 11,775 ES URLs. Inventory is not a production crawl.

## Limits
Local build/Worker/jsdom evidence only. No live CTR/conversion measurement, Google rich-result certification, Chrome visual/Lighthouse audit or deployment verification. Previous hosted CI billing/spending block may still apply. No payment/admin actions performed. Inspect representative production EN/ES responses and merchant/search reports after deployment.

## Audit cleanup follow-up — strict HTTPS, asset/modal markup and crawl hygiene

### Source changes
- Preserved the unexpected stale workspace (including its local-release runbook) in a named recovery stash; fast-forwarded this same branch to merged-release source `1977dab2` before editing. No stale cumulative changes were folded into this cleanup.
- Apex redirects now explicitly select HTTPS. Canonical-host public GET/HEAD requests upgrade HTTP and collapse repeated literal path slashes while preserving encoded path/query values. API/admin/private paths and mutation methods retain their existing handling; preview/foreign hosts are untouched. Private-route fail-closed regression retained.
- No literal `http://perfumeregistry.com` or `http://www.perfumeregistry.com` references were found in the scanned active source, so no speculative global protocol replacement was performed. Standards namespaces and third-party URLs were not rewritten.
- Replaced inactive, source-less PDP images with the existing translated photo-unavailable text in shared public shells; actual EN/ES edge PDP rendering upgrades that placeholder to a dimensioned eager image only when a real catalog photo exists. Removed unused source-less lightbox images: the existing `openLightbox` controller already creates its image on demand. Includes the four category shells. Informational/policy pages received only common placeholder markup edits, not policy text changes.
- Featured Picks now prefer distinct supplied catalog brands, deduplicate product slugs and deterministically fill remaining slots if needed. More to Explore excludes featured products in build, ES generation and hydration. No price formula, catalog record or stock eligibility change.
- Brand-directory injection removes both marked blocks and unmarked legacy directory navs before inserting one canonical directory; repeated builds remain idempotent. Initial EN/ES home/collection responses are checked for duplicate directories.

### Fresh validation
- `bash build.sh`: PASS (`/tmp/https-cleanup-final-build.log`, session-local).
- Full lean `node scripts/run-tests.cjs ci`: **283/283 PASS, 59 files**, zero failures/skips/cancellations; ~198.8 seconds (`/tmp/https-cleanup-final-lean.log`). All 278 prior cases retained without dropping/weakening them.
- Five new permanent cases in `scripts/test/cycle49-cleanup.test.js`, registered in ci: normalization/protected-route boundaries; all generated public HTML image-source hygiene and directory idempotence; factual merchandising diversity/deduplication; initial EN/ES Worker layout/assets/metadata/Product/Offer/BreadcrumbList; robots and all EN/ES sitemap locations.
- Generated-public scan covers **12,006 HTML files**, excluding private admin assets: no missing/empty image sources or insecure own-host HTTP references in those outputs after final fixes.
- All canonical sitemap locations are unique HTTPS URLs with no repeated path slashes, queries or fragments. Inventory unchanged: **11,776 EN / 11,775 ES**. Existing robots allowances include Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, PerplexityBot and ClaudeBot. Existing facet noindex/canonical policy and Load More behavior retained.
- `git diff --check`: PASS. No changes to admin.html, commerce/payment implementations, auth handlers, stock policy, catalog data, dependencies or Actions workflows. Scheduled publishing, KV data and integrations untouched.

### Release limits
Not committed, merged or deployed in this follow-up. Local Worker/jsdom and generated-file evidence only: no live production crawl, Google/Merchant Center inspection, Chrome visual/Lighthouse certification or CTR claim. The GitHub Actions account allowance does not affect running these local tests; no paid services were added. Await release authorization.

## PDP gallery correction — spurious fallback and centering

The preceding audit cleanup was committed and merged through PR162. This section describes the subsequent, currently uncommitted gallery correction.

### Root cause
The EN/ES edge transforms changed the placeholder `<p id="pdImage">Product photo unavailable</p>` to an `img` using `tagName`, but left its original text content. Since an image is a void element, the text was emitted beside the hero, becoming another flex item and pushing the photo off center. The existing square gallery already used flex; the stray text, rather than a missing product photo, caused the observed layout issue.

### Fix
- Replace the entire placeholder element with escaped, complete image markup in both English Worker and Spanish adapter. No fallback text is emitted when a verified photo URL is present. Preserve width/height 500, eager loading, high fetch priority and catalog-based alt text.
- Existing `product-gallery.js` now binds photo load/error state independently of video behavior and without catalog/network requests. In-flight images do not show a fallback; decoded cache hits (`complete && naturalWidth > 0`) are handled immediately. Actual image error replaces only that image with localized fallback text. Stale events from a removed image cannot overwrite a newer gallery.
- Client PDP rendering retains dimensions/eager/high priority for newly created images; image/fallback replacement preserves sibling wishlist/zoom overlays. Its error handler ignores detached images.
- Explicit square, border-box media container with responsive balanced padding, flex centering, contain-fit image sizing and centered fallback text. Geometry reserves the same card before/after image state changes; zero measured CLS is not claimed without real-browser layout evidence.
- Missing-photo listings remain text-only; no empty image sources or invented images. `/es/products/*` retains its canonical redirect to `/es/productos/*` rather than introducing a duplicate product URL.

### Validation
- Fresh `bash build.sh`: PASS (`/tmp/pdp-gallery-final-build.log`, session-local).
- Full lean: **286/286 PASS, 60 files**, no failures/skips/cancellations; ~257.2 seconds (`/tmp/pdp-gallery-final-lean.log`). All previous 283 tests retained unchanged.
- Three permanent cases in `scripts/test/pdp-photo-state.test.js`, registered in ci: real initial EN/ES Worker hero markup with no fallback sibling, canonical ES alias, CSS/LCP/static-output contracts; pending/loaded/cached/error/recovery/stale-event states in EN/ES; actual missing-photo Worker listings in EN/ES.
- `git diff --check`: PASS. No changes to checkout, Stripe intents/confirmation, formulas, stock rules, auth, policy content, catalog data, admin.html/workflows, dependencies or Actions workflows. Existing deferred-PDP/video/cart regressions preserved.
- Preserved the stale local workspace in a named recovery stash and restored the same active branch to PR162 source `2b123a86` before this correction.

### Current release state
This gallery follow-up is not committed, pushed, merged or deployed. Local Worker/jsdom and CSS-contract evidence only; no production fetch, real-browser centering screenshot, Lighthouse/CLS measurement or deployment certification. Await release authorization.

## Priority rollout — 25 new dedicated bilingual brand pages (67 total)

### Implementation and routing
The preceding gallery correction was merged as PR163. This subsequent rollout is **not committed, pushed, merged or deployed**.

- Owner-selected allowlist: `scripts/data/priority-brand-pages.json`; deterministic build integration: `scripts/apply-priority-brands.cjs`, immediately after the existing Cycle18 brand step. Existing 42 unique hubs remain; total is now **67** (legacy MFK alias is not counted twice).
- Each requested `/brand/<slug>` and `/es/brand/<slug>` is a canonical HTTP 200 page. The 42 existing Spanish brand canonicals stay unchanged under `/es/marca/*`. For the new 25, legacy-style `/es/marca/<slug>` links redirect 301 to `/es/brand/<slug>`; aliases never enter sitemaps. Route map, client resolver, brand directory, PDP discovery and AI resources know the new pairs.
- Exact normalized matching for these pages handles casing, whitespace, Unicode normalization and straight/curly apostrophes; it does not merge similarly named brands. Victoria’s Secret maps to `victorias-secret`; Police Colognes maps to `police-colognes`. Hamidi has one case/whitespace variant, included under normalized matching without changing catalog data.
- Initial crawlable brand grid shows actual products, labeled size/type, existing retail USD price, conservative USD per listed oz where eligible and catalog-qualified availability. Includes native PDP/category/guide links. Client re-render/filtering retains matching, unit comparison, availability and resources; no product price, stock policy or checkout formula is replaced.
- CollectionPage/ItemList, BreadcrumbList, canonical, reciprocal en/es/x-default and max-image-preview:large verified. No FAQPage or fabricated aggregate ratings/reviews added. Sitemaps now contain **11,801 EN / 11,800 ES** canonical locations, exactly 25 additional routes in each language.

### New brands and current catalog listing counts
Counts are normalized catalog snapshots, not distinct scents or live warehouse units. Total represented by these 25 pages: **1,843 listings**.

| Slug | Brand | Listings |
|---|---|---:|
| xerjoff | Xerjoff | 106 |
| perry-ellis | Perry Ellis | 101 |
| arabiyat-prestige | Arabiyat Prestige | 91 |
| jimmy-choo | Jimmy Choo | 88 |
| swiss-arabian | Swiss Arabian | 85 |
| fragrance-world | Fragrance World | 83 |
| dumont-paris | Dumont Paris | 80 |
| police-colognes | Police Colognes | 77 |
| khalis | Khalis | 76 |
| victorias-secret | Victoria’s Secret | 76 |
| jo-milano | Jo Milano | 75 |
| guerlain | Guerlain | 72 |
| elizabeth-arden | Elizabeth Arden | 71 |
| french-avenue | French Avenue | 70 |
| hamidi | Hamidi | 70 |
| anfar | Anfar | 69 |
| jean-paul-gaultier | Jean Paul Gaultier | 65 |
| al-zaafaran | Al Zaafaran | 63 |
| riiffs | Riiffs | 63 |
| tiziana-terenzi | Tiziana Terenzi | 62 |
| ajmal | Ajmal | 61 |
| liz-claiborne | Liz Claiborne | 61 |
| coach | Coach | 60 |
| salvatore-ferragamo | Salvatore Ferragamo | 60 |
| lacoste | Lacoste | 58 |

### Q&A factual basis
Four concise entries per new brand, translated EN/ES (100 pairs per language):
1. Supplied size examples from that brand’s products.json records.
2. Supplied format examples from those records, preserving exact labels; translated through the existing descriptive-type helper.
3. How to check exact listing price, unit-value eligibility and catalog-qualified availability.
4. The owner-verified authenticity guarantee, US shipping $50+ free/$7.95 below and 30-day unopened/original-condition returns with customer-paid return postage.

Brand-specific size/format examples regenerate from the catalog rather than borrowing another brand’s data. Origin/history, scent, longevity, performance, similarity and ranking claims were deliberately omitted because no independently verified brand-history or performance sources were supplied. No Google People Also Ask/search-volume evidence was collected or represented as verified. Shared store policy is intentionally shared, always naming the correct brand. User-facing copy does not assert authorized-dealer status or live warehouse quantity.

The FAQ validator still requires five complete entries for each pre-existing brand; only the 25 explicitly flagged new hubs require four. Cross-page question-ownership checks remain active. Compact synchronous template reconstruction preserves identical runtime hub/FAQ objects while keeping the generated PDP config at **216,518 raw bytes**, under the pre-existing 220,000-byte guard; the budget was not relaxed.

### Fresh validation
- `bash build.sh`: PASS (`/tmp/brand25-final-build.log`, session-local).
- Full lean `node scripts/run-tests.cjs ci`: **290/290 PASS, 61 files**, zero failures/skips/cancellations; ~241.8 seconds (`/tmp/brand25-final-lean.log`). All prior 286 cases retained. Existing AI parity count assertion updated from 42 to the requested 67; packaging fixture includes the new generator stub without weakening missing-asset checks.
- Four new permanent cases in `scripts/test/priority-brand-pages.test.js`: complete configuration/Q&A/catalog/template parity; every new EN/ES GET and HEAD plus legacy-style alias (100 successful GET/HEAD responses, 25 alias redirects); sitemap/AI/resolver coverage; hydrated brand filtering/availability/unit values/resources and apostrophe/case/whitespace matching.
- Checks include actual rendered listing IDs and price/unit-value parity, Q&A ownership/translation, prohibited-claim absence in newly authored Q&A, valid collection/breadcrumb JSON-LD without FAQPage, nonempty image URLs, canonical/hreflang/robots, single footer and main-before-footer.
- `git diff --check`: PASS. Protected commerce/payment/auth/admin/store-policy/catalog files unchanged. No dependencies, paid services, migrations, scheduled tasks or GitHub Actions workflows added. Presentation uses an exact generated copy of the existing availability helper; stock policy source is unchanged.
- Initial stale workspace preserved in recovery stash; same active branch fast-forwarded to PR163 source `f5b5044f` before implementation.

### Limits and follow-up
Local build/Worker/jsdom/fixture evidence only, not production deployment, full-browser visual certification, search demand, indexing, rich-result acceptance, CTR or conversion measurement. Origin history may be added only after receiving verified sources. Await release authorization; after deployment verify the 50 canonical URLs and their sitemap/alternate pairs on production before evaluating search performance.

## Second expansion — 12 created, 6 existing identities skipped, 7 deferred (79 total)

Release-state clarification: the preceding first 25-brand rollout was merged via **PR164**, merge commit `48c2400f5473476dff38ee7374f679688ed91128`. Its earlier “uncommitted/unmerged” notes are historical. This **second expansion is source-only and unmerged**, with no deployment or live-verification claim.

Mandatory preflight found the new list was not 25 net-new identities. Skip Kilian Paris (existing `/brand/kilian`), Givenchy, Hermès, Gucci, Montblanc (canonical `/brand/mont-blanc`), and Bvlgari. Owner then explicitly chose to defer all seven brands without catalog records: Fulton & Roark, Boy Smells, Heretic, Ellis Brooklyn, Phlur, DedCool and Xinú. No routes or sitemap entries were added for these deferred brands.

Created 12 catalog-backed brand identities: `alexandre-j`, `penhaligons`, `acqua-di-parma`, `frederic-malle`, `roja-parfums`, `clive-christian`, `nishane`, `ds-and-durga`, `oscar-de-la-renta`, `jacques-bogart`, `maison-margiela`, `narciso-rodriguez`. Canonicals are `/brand/<slug>` and `/es/brand/<slug>`: **24 new URLs**, with 231 exact normalized catalog listing records. Each page has five factual questions covering sizes, formats, price/availability, store policies and concise sourced heritage. Provenance URLs and reviewed EN/ES history text are in `scripts/data/brand-expansion49.json`.

The existing generator now packs repeated row values into an interned pool, preserving every original hub/FAQ runtime value. A source-controlled baseline digest fixture pins all 67 original identities (68 config keys including MFK alias). Build rejects duplicate selected identities, existing-brand overwrite collisions and conflicting translation routes. Supplied gender and labeled condition/packaging (or explicit unavailable-condition text) accompany existing size/type/price/unit/availability cards; no stock, retail-price formula or source-catalog mutations.

Fresh validation:
- `bash build.sh`: PASS, session-local `/tmp/exp49-final-build.log`.
- Full lean `node scripts/run-tests.cjs ci`: **294/294 PASS, 62 files**, preserving prior 290 cases and adding four expansion regressions; session-local `/tmp/exp49-final-lean.log`, 250561.942135 ms.
- New tests cover all 24 EN/ES GET/HEAD routes, 12 Spanish redirects, exact cards/Q&A, meta/hreflang/canonical/max-image-preview, CollectionPage/ItemList/BreadcrumbList with no FAQPage, single footer/no empty image sources, sitemap/AI discovery and all 12 EN/ES client re-renders.
- Inventory: **79 unique hubs**, sitemaps **11,813 EN / 11,812 ES**. PDP config **219,826 bytes** below unchanged 220,000-byte guardrail (174-byte headroom).
- `git diff --check`: PASS. No new dependencies, workflows, paid services or protected commerce/admin/policy/integration edits. No production deployment, live crawl, indexing or browser-performance certification.

Full disposition table and implementation caveats: [second expansion preflight](seo-cycle-49-expansion-preflight.md).

## Third expansion — 18 approved catalog brands (79 → 97)

The second expansion was merged via PR165, merge commit `0269d4605449a68fb9222bd3bceb0a6a3e82505c`. Its earlier uncommitted/unmerged status is historical. This third expansion is saved in source, **not committed, merged, deployed or live-verified**.

Preflight checked the requested identities against the 79-hub registry, canonical sitemap, route generators/resolvers and regression inventory. Eight primary candidates already existed: Demeter, Fragluxe, Maison Alhambra, Carolina Herrera, Paco Rabanne, Guess, Montale and Arabiyat Prestige. Fallback Boucheron also existed. Fallback Elie Saab did not. Owner selected **build the 18 verified candidates**, not invent seven replacements to reach 25. No existing brand routes were replaced; the earlier seven zero-catalog deferrals remain deferred.

Created `/brand/<slug>` plus `/es/brand/<slug>` for:
- `donna-karan` (52), `bharara-beauty` (50), `4711` (47), `clean` (47), `azzaro` (44), `ariana-grande` (40)
- `banana-republic` (40), `franck-boclet` (38), `davidoff` (37), `flavia` (37), `disney` (35), `cacharel` (32)
- `dana` (29), `benetton` (29), `antonio-banderas` (28), `elizabeth-taylor` (28), `estee-lauder` (28), `elie-saab` (27)

Counts are normalized catalog listing records, not warehouse units or unique fragrances: **668 records**, **18 new identities**, **36 new canonical URLs**, **97 unique hubs total**. Each new page uses four own-brand EN/ES Q&As grounded only in catalog sizes/formats, current listing prices/availability and the unchanged authenticity/shipping/returns policies. No new history, notes, performance, clone/dupe, comparison or hype assertions. Crawlable product cards preserve supplied title/type/size/gender, existing retail prices, eligible listed-ounce values, condition/packaging where supplied or explicitly marked unavailable, and the existing catalog-qualified availability presentation. Category/guide/PDP links, canonical/hreflang/max-image-preview and sitemap/AI discovery retained. FAQPage remains absent.

### Value-preserving startup compaction
The prior config was only 174 bytes below its unchanged 220,000-byte budget. Extended the existing deterministic generator with the 18-brand manifest; reversibly encodes repeated JSON phrases without evaluating code, and removes formatting whitespace only from the two initial literal brand/FAQ registries. Every pre-existing hub/FAQ value is independently pinned by the new 80-key SHA-256 fixture (79 unique identities plus legacy MFK alias). No non-editorial properties were dropped and the budget was not relaxed. Final PDP config is **215,338 bytes**, leaving 4,662 bytes headroom.

### Fresh local validation
- `bash build.sh`: PASS, session-local `/tmp/brand18-build.log`.
- Three rollout suites: **12/12 PASS**, `/tmp/brand18-target2.log`.
- Full lean `node scripts/run-tests.cjs ci`: **298/298 PASS across 63 files**, preserving 294 prior cases plus four permanent tests; `/tmp/brand18-lean.log`, 278859.155611 ms.
- New tests cover prior 79 identities/FAQs, duplicate-identity rejection and serialization round-trips, all 36 EN/ES GET/HEAD routes, 18 ES aliases, exact cards/own-brand Q&A/schema/metadata/DOM, sitemap/AI parity and all 18 EN/ES client re-renders. Strengthened prior 12-brand re-render test to navigate to each actual URL and assert each exact own-brand FAQ, rather than relying on a shared FAQ count.
- Canonical inventories: **11,831 EN / 11,830 ES**. Exactly 97 canonical brand identities; aliases remain out of sitemaps.
- `git diff --check`: PASS. No dependencies, workflows or paid services added. Commerce/checkout/Stripe/auth/stock/admin/store-policy/catalog input and separate order integrations unchanged. Local Worker/DOM evidence is not production deployment, live indexing, traffic, visual-browser or performance certification.

## Wave 4 — 19 net-new catalog brands and route-scoped PDP startup (97 → 116)

Prior release clarification: Wave 3 merged through PR166, merge commit `280594ab27feb0b245986132ca31c07614ba013b`. Earlier uncommitted/unmerged notes describe historical snapshots. **Wave 4 is uncommitted/unmerged/undeployed source work**, with no live deployment/indexing claim.

### Pre-flight and exact scope
Audited the full 97-identity registry and aliases, source configuration, dynamic Worker/Spanish rendering paths, canonical sitemaps/generators, and rollout/startup regression suites before generating new routes. All 97 existing configurations and FAQs are pinned by an independent baseline digest fixture (98 keys including legacy MFK alias).

- **Skip 3 existing identities without edits:** Cartier, Ralph Lauren and Nautica. Their existing routes and FAQs remain unchanged.
- **Defer 3 zero-catalog identities:** Nabeel, Zimaya and Pendora Scents. No routes or sitemap entries created; parent-brand membership was not substituted for an exact listing identity.
- **Create 19 identities / 38 EN+ES canonical URLs:** `moschino` (44), `kenzo` (35), `issey-miyake` (54), `rochas` (27), `lanvin` (24), `chopard` (13), `lalique` (38), `john-varvatos` (19), `tommy-hilfiger` (22), `kenneth-cole` (45), `al-rehab` (1), `orientica` (19), `khadlaj` (42), `paris-corner` (50), `reyane-tradition` (9), `lomani` (53), `jeanne-arthes` (2), `franck-olivier` (25), `mercedes-benz` (34).
- Counts are **556 exact normalized listing records**, not warehouse quantities or unique fragrances. Preserve catalog labels `Al-Rehab` and `Mercedes Benz` while using requested clean route slugs.
- Machine-readable disposition: `scripts/data/brand-wave4-audit.json`; created-brand manifest: `scripts/data/brand-wave4.json`.

Each new route has four factual, own-brand EN/ES questions generated from actual supplied sizes/formats, qualified price/unit/availability guidance and the owner-confirmed authenticity/shipping/return policy. The supplied sample history/founder/collection prose was **not independently verified and is not published** as verified history. Also did not repeat unsupported claims that every listing has verified `in_stock`, exact packaging, eligible per-ounce pricing, or size/unit-price filtering. Existing availability qualifications and honest missing-condition text remain; supplied labels are not scent, performance, popularity or collection-history assertions. No FAQPage or unapproved rating/review markup added.

### Startup architecture and hydration contract
The PDP-only build now omits brand-page long copy and FAQs from `config-product.js`, retaining only brand `name`, `matchers` and optional `spanishPath` identities needed for discovery. Complete brand metadata/FAQs remain in the external full `/assets/config.js` used by brand/shop routes and by Worker/generation. No brand values are removed from the full registry, and SSR does not depend on a client fetch.

PDP-origin EN `/brand/`, ES `/es/brand/` and legacy ES `/es/marca/` navigation now uses the existing product-only native-navigation guard, just as complete guide navigation already did. Both native unmodified clicks and programmatic `go()` open the full server-rendered page with complete brand config; query/hash are preserved. Modified clicks, commerce routes and external links are not intercepted. This deliberately trades in-page SPA brand navigation from lean PDPs for complete-page navigation, avoiding empty/missing FAQs or incomplete brand heroes. Other routes continue existing full-config hydration. No dynamic code evaluation or new dependency was added.

The generator uses AST statement boundaries to omit brand-registry-only initialization from the PDP build, with independent full/lean comparisons retaining every other non-guide config property and existing guide identities. Startup tests now explicitly assert the authorized brand-page omissions and exact retained brand identities rather than incorrectly requiring full brand copy on PDPs. **86,302 bytes**, down from **215,338**, strictly below the unchanged **220,000-byte** limit (133,698 bytes headroom).

### Fresh validation and release limits
- Fresh `bash build.sh`: PASS, session-local `/tmp/wave4-build.log`.
- Targeted Wave 4 + PDP delivery + legacy split/navigation tests: **16/16 PASS**, `/tmp/wave4-target2.log`. A legacy assertion expecting the already-retired `#noteFilterPills` anchor was aligned with actual category links and explicit absence of retired anchors; no note-guessing behavior was added.
- Full lean `node scripts/run-tests.cjs ci`: **304/304 PASS across 64 files**, retaining all prior 298 cases plus six Wave 4 regressions; `/tmp/wave4-lean.log`, 290426.176219 ms.
- Covers all 38 new EN/ES GET/HEAD routes, 19 Spanish redirect aliases, exact cards/Q&A/resources, canonicals/reciprocal hreflang/max-image-preview, CollectionPage/ItemList/BreadcrumbList and absent FAQPage, clean DOM, canonical/AI registration, all 19 EN/ES re-renders, old 97 hub/FAQ values, deferred/skip identities, and PDP full-page navigation behavior. Existing real deferred PDP hydration tests pass with no JS errors.
- Inventory: **116 unique hubs**, canonical sitemaps **11,850 EN / 11,849 ES**. `git diff --check`: PASS.
- No checkout, Stripe intent, price formula, stock policy, auth, store policy, admin workflow, catalog input or separate order-integration edits. No new dependencies, paid services or workflows. Local source/Worker/jsdom results do not certify production deployment, live crawling/indexing, traffic or pixel-level browser performance.

## Wave 5 — next 25 catalog-backed brands (116 → 141)

Release clarification: Wave 4 merged via PR167, merge commit `f71b976a34cea9143d6182af9e2fd25386079b8f`. Its earlier uncommitted/unmerged notes are historical. **Wave 5 is source-only, uncommitted/unmerged/undeployed**; no live verification is claimed.

### Selection and pre-flight
Owner requested the next 25 brands using the same patterns. Ranked remaining catalog brand identities by normalized listing-record count descending, ties by catalog brand name. Before creating any route, excluded every existing identity using all 116 hub names/slugs/matchers, accent/punctuation-insensitive normalization, and verified selected slugs against canonical sitemap and route map. Inspected registry/alias handling, sitemap generators, existing route/hydration tests and startup guardrails. Conservatively left the `Arabiyat` (27 records) parent/collection candidate out because its relationship to existing Arabiyat Prestige needs explicit identity review; did not assert it is a distinct net-new brand or overwrite the existing hub. Selected English Laundry as the next eligible candidate. Earlier zero-catalog deferrals remain deferred.

Created the following canonical EN `/brand/<slug>` plus ES `/es/brand/<slug>` pairs:

| Brand | Slug | Catalog listing records |
|---|---|---:|
| Azha | azha | 57 |
| Michael Malul | michael-malul | 51 |
| Marc Jacobs | marc-jacobs | 46 |
| Yardley London | yardley-london | 46 |
| Thierry Mugler | thierry-mugler | 43 |
| Paris Hilton | paris-hilton | 41 |
| Vince Camuto | vince-camuto | 41 |
| Etat Libre D'Orange | etat-libre-dorange | 40 |
| Valentino | valentino | 38 |
| Parfums De Coeur | parfums-de-coeur | 37 |
| Sapil | sapil | 35 |
| Juliette Has a Gun | juliette-has-a-gun | 34 |
| Nusuk | nusuk | 34 |
| Byredo | byredo | 31 |
| Roberto Cavalli | roberto-cavalli | 30 |
| Joop! | joop | 28 |
| Cristiano Ronaldo | cristiano-ronaldo | 27 |
| Mind Games | mind-games | 27 |
| Chloé | chloe | 26 |
| Jean Patou | jean-patou | 26 |
| Memo | memo | 26 |
| Jesus Del Pozo | jesus-del-pozo | 25 |
| V Canto | v-canto | 25 |
| Adidas | adidas | 24 |
| English Laundry | english-laundry | 24 |

**25 new identities / 50 canonical URLs / 862 listing records**, **141 unique hubs total**. These counts are not warehouse quantities or counts of unique fragrances. `scripts/data/brand-wave5.json` records selected identities, exact catalog labels and snapshot counts; baseline digest fixture pins all 117 pre-existing registry keys (116 identities plus MFK alias).

### Implementation and constraints
Extended the existing deterministic build manifest and shared storefront/SSR/Spanish implementation. New pages use four factual own-brand Q&As about actual catalog sizes/formats, qualified pricing/availability/unit-value guidance and the unchanged authenticity/shipping/return terms. No invented founder/history, fragrance notes, performance, ranking, clone/dupe or filter-capability claims. Full title/type/size/supplied gender and existing price/unit/availability/condition presentation preserved, with explicit missing-condition wording where appropriate. Native PDP/category/guide resources, canonicals, reciprocal hreflang, max-image-preview:large, CollectionPage/ItemList/BreadcrumbList, canonical sitemaps and AI discovery registered; FAQPage remains absent.

Prior route-scoped PDP startup architecture remains intact: full brand copy/FAQs stay off PDP startup; complete brand pages load via the existing product-only EN/ES native-navigation guard. **88,837 bytes**, strictly below unchanged **220,000 bytes**, with 131,163 bytes headroom. All pre-existing full-config hub/FAQ values unchanged, independently checked; only aggregate inventory counts updated in prior-wave tests. No commerce/payment/stock/auth/admin/store-policy/catalog input/order integration changes, dependencies, workflows or paid services.

### Fresh validation
- `bash build.sh`: PASS; session-local `/tmp/wave5-build.log`.
- New targeted rollout suite: **4/4 PASS**, `/tmp/wave5-target.log`.
- Full lean `node scripts/run-tests.cjs ci`: **308/308 PASS across 65 files**, preserving prior 304 cases plus four Wave 5 regressions; `/tmp/wave5-lean.log`, 307778.755953 ms.
- Tests cover all 50 new EN/ES GET/HEAD routes, 25 Spanish redirect aliases, exact catalog-card facts/own-brand translated Q&A, metadata/schema/DOM/resources, single sitemap/AI registration and every new EN/ES client re-render. Baseline checks preserve all 116 prior identities and FAQs. Existing PDP hydration/navigation/startup and protected commerce/admin suites pass.
- Sitemaps: **11,875 EN / 11,874 ES**, with 141 canonical brand identities; redirect aliases excluded. `git diff --check`: PASS.
- Evidence is local source/build/Worker/jsdom only. No deployment, live HTTP, indexing, traffic or browser-performance certification.
