# SEO batch review: Cycles 1–11 (local verification)

Base: `1df2835180bca9a4cad2c3c8c00e64e68dc9f4cc`. Working branch: `arena/d7155ee5-perfume-registry`.
No push, merge or deployment. Cycles 1–5 were committed as `64f3b4ae`; this review includes their cumulative diff plus Cycles 6–9.

## Cycle 10B release review

**Local release checks complete. No push, merge or deployment performed.**

Completed the previously listed blockers: interaction-gated catalog loading on complete SSR pages; guarded null-product navigation/localization; bilingual sitemap collection for delta-only IndexNow; canonical NAP/contact hours and YouTube sameAs; bounded deduplicated product display names and observed-offer validFrom; no-JS priced brand grids before long copy; Spanish banner/directory/title cleanup; targeted EN/ES CTR and answer-first copy. Historical URL slugs, exact SKUs and current pricing/stock policy are preserved.

### Final verification

| Check | Result |
| --- | --- |
| Full build | PASS, with mandatory Cycle10B integrity audit |
| Full regression suite | **359/359 passed**, zero skipped |
| Sitemap XML + exhaustive local Worker HEAD | **23,669 URLs**, zero errors |
| Merchant completeness | **33,939 eligible Products**, zero errors/warnings; 416 missing-photo records withheld |
| Release-output integrity | 33,939 Products / 35,596 retailers, **zero errors** |
| AI resources / built business identity | **Zero errors** |
| Local SSR hydration matrix | 16 routes; **zero initial catalog JSON requests, hydration errors or visible-heading changes** |

No Review/AggregateRating assertions or invented photos were added. Static JS/CSS retain public one-hour revalidating cache headers; public HTML remains no-store. Product offer dates describe current offer observation, not launch dates or real-time inventory. Missing-photo merchant markup remains withheld.

**Packaging:** deploy only fresh `bash build.sh` output. Generated tracked Spanish shards/deployment marker were restored after verification; historical root `products/` snapshots are not copied into the release. Build creates fresh ignored `public/products` and localized data.

**After authorized deployment:** check live apex/www redirect precedence, Merchant/feed ingestion, key product/brand/guide responses and PSI/field CWV. Local tests cannot certify rankings, CTR, Google rendering or external Cloudflare rules. Historical null-path hits lack referrer evidence; the reproducible unguarded navigation mechanism is now regression-tested, not claimed as conclusive attribution of those hits.

See `SEO_AUTOPILOT_LEDGER.md`, Cycle10B, for implementation detail and verification limitations.

## Cycle 10 historical checkpoint — superseded by Cycle 10B

Cycle 10 is partially implemented and verified locally. Its owner-authorized availability policy supersedes the historical omission caveat below: all 11,311 eligible XML/CSV listings now have stock values, with explicit supplier unavailability taking priority. Apex GET/HEAD use 301; other methods use 308, superseding the earlier POST caveat.

Implemented: interaction-only video probe and missing-media 204/noindex; catalog-alias JSON handling; verified policy redirects; removal of invented offers.validFrom; persistent delta-only IndexNow with seed-only first run, utility exclusion and all-trigger deployment gate; build-order correction preventing stale /brand/mfk sitemap entries.

Verification: full build PASS; 353 Node tests PASS, zero failed/skipped; 23,669 local sitemap Worker HEAD checks with zero errors; merchant audit zero errors/warnings; independent full stock/schema scan zero mismatches and zero Review/AggregateRating. Two local fingerprint scans produced seed-only and then zero changed URLs, without contacting IndexNow.

**Release blockers remain:** initial SSR full-catalog downloads; exact /es/productos/null source; complete contact/condition and <=150-character deduplicated-name audit; requested targeted CTR/editorial work; Spanish live-snapshot collection for IndexNow. See Cycle10 ledger for exact scope and limitations. Existing JS/CSS cache behavior and HTML no-store retained. No checkout/cart/payment/order/auth or catalog-policy changes. No push/merge/deploy; no live SEO/CWV/CTR claims.

## Historical Cycle 9 verification

- Final `bash build.sh`: PASS.
- Final `npm test --prefix scripts`: 350 passed, 0 failed, 0 skipped.
- Exhaustive **local** production-Worker HEAD audit: 23,669 sitemap URLs, 0 non-200, redirects or X-Robots-Tag noindex. English sitemap 11,835; Spanish 11,834. URLs are canonical HTTPS www, without query/fragment or non-root trailing slashes. Root `/` is intentional.
- Built schema: 33,939 Product entities checked; 0 explicit-stock/schema mismatches; 0 Review/AggregateRating assertions.
- Merchant-schema and AI-resource audits: 0 errors. Metadata inventory: 40 canonical brands, 4 categories, 261 guides; 0 missing/exact-duplicate metadata errors, 1 long comparison-title warning.
- Initial regression failures were corrected without suppressing article length, no-dash, identity, shipping, auth or packaging assertions. The suite is fully enabled.
- Browser CWV lab deferred by owner. No live PSI/CrUX, ranking, CTR or citation improvement is claimed.

## Historical Cycle 9 release caveats — items 1–2 superseded above

1. **Merchant feed eligibility:** Unknown stock is not InStock. XML omits availability for 11,311 current feed listings; Google Merchant requires this field. This avoids false claims but may prevent merchant ingestion. Configure verified supplier stock separately; do not interpret a passing consistency audit as merchant eligibility approval.
2. **Apex redirect:** All methods on the apex receive the requested 301. Some clients convert POST to GET on 301. Existing payment/order/auth handlers on www are unchanged; check external integrations use www before release. Cloudflare rules ahead of the Worker still require owner-side verification.
3. **Mandatory build:** Approximately 95 MB of tracked Spanish shard output was regenerated and tested, then restored to avoid a huge generated-data patch. The committed generator/adapter rebuild the verified output before assets are copied to public/. Do not deploy a raw checkout without build.sh. The test pre-hook also regenerates these records. The unrelated generated deployment marker was not committed.
4. Public HTML no-store, catalog ingestion, pricing/markup policy, catalog input and the two-hour sync workflow are unchanged. No checkout/payment/cart/order/auth implementation was modified.
5. These status checks are local, not a guarantee of live HTTP results. After authorized deployment verify live apex/www, redirect hops, product identity, stock disclaimers, indexation signals, sitemap results and PSI. INP is primarily a field metric; do not treat lab results as field proof.

## Every changed file (cumulative against base)

| File | Summary |
| --- | --- |
| `.well-known/ai-catalog.json` | Advertise the existing paginated HTML catalog; no new endpoints or stock guarantee. |
| `.well-known/ard.json` | Add the same existing HTML catalog discovery entry. |
| `SEO-SSR-spanish.js` | Regenerate the review-only SEO wrapper with the updated Spanish availability presentation adapter. |
| `SEO-SSR-staging.js` | Regenerate the isolated staging wrapper to remain reproducible; not deployed. |
| `SEO_AUTOPILOT_LEDGER.md` | Record research, applied changes, verification, blockers/deferments and release caveats for all cycles. |
| `_worker.js` | Snapshot lookup indexes; brand selection reuse; apex normalization; known-route slash and guide-query policy; truthful Offer stock and visible status; category metadata parity and discovery links. |
| `ai-catalog.json` | Advertise the existing paginated HTML catalog. |
| `assets/app-v2.js` | Schema-only stock presentation: retain explicit availability, omit unknown; no cart/payment changes. |
| `assets/core.js` | Apply the same schema-only availability correction in the legacy writer. |
| `assets/view.js` | Apply the same schema-only availability correction in the product view writer. |
| `build.sh` | Add build-time canonical/indexable sitemap purity guard; retain existing generation/audits. |
| `feed.xml` | Regenerate XML without invented in_stock tags for 11,311 unknown-stock listings; merchant eligibility caveat applies. |
| `llms-full.txt` | Regenerated discovery text includes existing catalog directory and stock qualification. |
| `llms.txt` | Add existing catalog directory with qualified availability wording. |
| `robots.txt` | Allow query crawling so noindex/canonical can be read; preserve wildcard and both sitemaps. |
| `scripts/add-guides-to-sitemap.js` | Filter sitemap locations to known indexable canonical routes, removing noindex utility paths and aliases. |
| `scripts/audit-ai-live.cjs` | Accept missing Offer availability only with a visible unknown-stock qualification; retain identity/price checks. |
| `scripts/audit-product-feeds.cjs` | Reject invented XML stock for unknown CSV stock; disclose missing required Merchant availability. |
| `scripts/audit-search-metadata.cjs` | Audit canonical brand/category/guide source metadata for missing/duplicate fields; flag long titles. |
| `scripts/audit-sitemap-purity.cjs` | Check canonical indexable sitemap inventory; optional exhaustive local Worker HEAD checks. |
| `scripts/generate-brand-faq-worker.cjs` | Generate Worker category SEO from existing browser config; preserve brand/FAQ generation. |
| `scripts/generate-citation-guides.cjs` | Bound related-guide navigation and add referenced collection/note-filter links outside article text. |
| `scripts/generate-llms-full.js` | Persist catalog directory discovery across automated regenerations. |
| `scripts/generate-product-pages.js` | Omit unknown Offer/OG availability and render a qualified visible status, retaining pricing and shipping. |
| `scripts/generate-spanish-seo.js` | Match EN stock presentation; canonicalize MFK alias records and deduplicate localized sitemap locations. |
| `scripts/lib/availability-presentation.cjs` | Presentation-only explicit-stock schema/text mapping; no stock ingestion or purchasing policy. |
| `scripts/lib/guide-shopping-links.cjs` | Select bounded real brand/category links from referenced products and existing note-filter UI. |
| `scripts/lib/related-guides.cjs` | Deterministic bounded related-link selection using shared topic terms/SKUs; no invented pages. |
| `scripts/seo-ssr/spanish-seo-adapter.js` | Render qualified localized availability once without changing transaction handlers. |
| `scripts/sync-feed-prices.cjs` | Omit unknown XML availability instead of promoting it to in_stock; unchanged price normalization. |
| `scripts/test/ai-directory-discovery.test.js` | Test discovery entry consistency and stock qualifications. |
| `scripts/test/ai-resources.test.js` | Replace blocked-query expectation with crawlable-noindex policy; retain resource integrity tests. |
| `scripts/test/apex-canonical.test.js` | Test apex root/query/guide slash/aliases/unknown routes and final GET/HEAD behavior. |
| `scripts/test/availability-delivery-layout.test.js` | Assert explicit/unknown availability truthfully; retain delivery and no-fabricated-review checks. |
| `scripts/test/availability-presentation.test.js` | Test shared EN/ES/Worker/browser stock semantics, visible qualification, XML omission and no mutation. |
| `scripts/test/catalog-index.test.js` | Test first-match identity, snapshot invalidation and duplicate-key semantics. |
| `scripts/test/numeric-product-url.test.js` | Include real lookup helper in extracted-handler harness; retain every numeric identity assertion. |
| `scripts/test/product-title.test.js` | Copy new presentation helper into isolated generator fixture; retain title identity tests. |
| `scripts/test/related-guides.test.js` | Test relevance, limits, deduplication, withdrawal exclusion and directory discovery. |
| `scripts/test/restoration.test.js` | Expect 40 canonical hubs, explicitly exclude three redirect aliases; preserve guide/FAQ coverage. |
| `scripts/test/route-rendering.test.js` | Expand query matrix for header/meta noindex and clean canonical parity. |
| `scripts/test/search-metadata.test.js` | Test metadata inventory, bounded existing shopping links and category heading/description parity. |
| `scripts/test/seo-url-policy.test.js` | Test successful slash redirects, final canonical, unknown 404 and guide query policy. |
| `scripts/test/shipping-return-policy.test.js` | Resolve fixture imports from generator location; preserve shipping threshold/return assertions. |
| `scripts/test/sitemap-purity.test.js` | Test rejection of redirects/noncanonical/duplicate/query/noindex-inventory paths. |
| `scripts/test/spanish-build.test.js` | Stub new audit in packaging-only fixture; preserve required-file failure checks. |
| `sitemap-es.xml` | Remove duplicate MFK alias location; preserve canonical reciprocal routes. |
| `sitemap.xml` | Remove noindex track-order and redirecting MFK/Montblanc/Dolce alias locations. |
| `docs/SEO_AUTOPILOT_REVIEW.md` | This verification, release-caveat and file-by-file review record. |

## Cycle11 review — 2026-11-07

**Local-only work. No push, merge or deployment.** Production identity failures and ranking outcomes have not been independently rechecked live. The catalog contains the correct four variants; this cycle removes demonstrably unsafe browser fallback mechanisms rather than claiming a proven production root cause.

### Identity contracts

| Reported route/variant | Exact SKU | Local behavior |
| --- | --- | --- |
| Ariana Grande Thank U Next 2.0 EDP unboxed 3.4 oz | 573354 | Exact current PDP; no CK/tester fallback |
| `calvin-klein-obsession-by-calvin-klein-1-7-oz` | 400050 | Unique historical ownership redirects once to Obsession EDP 1.7 oz |
| `bharara-beauty-bharara-bleu-by-bharara-beauty-3-4-oz` | 562032 | Unique historical ownership redirects once to Bleu EDP/refillable travel spray 3.4 oz |
| `/es/productos/jimmy-choo-ice-eau-de-toilette-spray-unboxed-3-4-oz` | 550718 | Exact unboxed variant, not tester |

Unknown/ambiguous identities do not receive a similar product. Existing unique historical alias routing is retained. Client regression covers exact slug/SKU, similar names, unknown suffixes, ambiguous duplicate candidates, SSR and post-catalog identity, one FAQ and localized controls. Review-only SEO wrappers now fail unknown products with 404; staging wrapper is regenerated but remains nonproduction and fail-closed.

### Copy, dates and shopping guidance

- PDPs use a factual Product Overview, one concise shipping/returns/storage FAQ and condition-specific buy-box guidance. Removed repetitive packaging disclaimers and negative boilerplate about missing notes or unverified supplier prose. No fabricated notes or wear tests were substituted. Separately reviewed Afnan manufacturer-attributed copy is retained.
- Spanish adapters provide initial rendered product UI, overview, condition, shipping, returns and FAQs without requiring client translation. Product descriptive formats are localized separately from proper names. Product/brand/guide head responses carry reciprocal en/es/x-default links; existing French links are preserved.
- Original publication dates remain evidence, including office-men **2025-01-15**, winter-men **2024-10-08**, niche/unisex **2024-10-11**, beginner-men **2024-10-12**, Creed **2026-11-04**, Eros **2026-10-15** and first-perfume **2026-11-04**. These articles were actually revised; their modification dates are **2026-11-07**. We did not falsely republish old content to influence snippets.
- Eros verdict entries are editorial sampling starting points, not measured rankings; no fixed hours, universal projection or oil-percentage assertions. Exact shopping references are EDT 498150, EDP 554295 and Parfum 567334. Beginner tables and product examples show catalog budgets/occasions and direct exact-bottle links; prices are qualified snapshots, not live quotes. Existing beginner-men bilingual 1,000–1,200-word and no-dash constraints remain tested.

### Optional YouTube schema and metadata

Uploader metadata normalizes repeated brand words and links only to a verified current SKU+slug or the canonical shop; canonical brand links are included when a configured hub matches. A confirmed public upload writes its exact product index to the existing VIDEOS namespace. No KV migration, external video lookup, publication or production mutation occurred.

`PRODUCT_VIDEO_SCHEMA=true` is an explicit opt-in. VideoObject reads only `product_youtube:<SKU>` written from a successful uploader receipt; public status, eleven-character video ID, SKU and slug must match. Schema includes thumbnail, upload date, embed URL and Product identity, with a visible YouTube link. Disabled or missing binding makes zero video KV calls. Enabled lookups fail open with a 75 ms ceiling; this is not a promise of zero extra latency when explicitly enabled. Old receipts are not automatically scanned, and no real production video was asserted from test IDs.

### Verification

| Check | Local result |
| --- | --- |
| Full isolated regression suite | **365 passed, 0 failed, 0 skipped**; `node --test --test-concurrency=1 --test-timeout=60000 scripts/test/*.test.js`; 231,100 ms |
| `bash build.sh` | PASS, including mandatory output/feed/integrity gates |
| Exhaustive sitemap Worker HEAD | 23,669 URLs, zero errors; EN 11,835 / ES 11,834 |
| Merchant schema completeness | 12,059 HTML files; 33,939 Products; 416 withheld; zero errors/warnings |
| Built-output integrity | 33,939 Products / 35,596 retailers; zero errors |
| Business identity | 12,351 files; zero errors |
| XML / EN and ES hosted feeds | 11,311 matching eligible offers; zero unknown availability; no warnings; gzip/CSV parity |
| Catalog | 11,521 unchanged input records; pricing/stock policy unchanged |

The final run is isolated from builds and exhaustive audits. Earlier failures were retained and investigated: obsolete boilerplate and legacy-200 expectations, the separately translated product-format fixture, generated-wrapper reproducibility, a transient build/assets race and a Miniflare transport failure under concurrent heavy audits. No strict monitor, identity assertion, merchant field requirement or word-count bound was disabled.

### File review and release caveats

| Area/files | Change |
| --- | --- |
| `assets/core.js`, `assets/app-v2.js` | Exact-only client resolution; remove fuzzy repair/title overwrite paths and SKU suffix acceptance; reject off-route schema injection. |
| `_worker.js` | Matching factual copy/FAQ/condition; reciprocal alternates; canonical uploader metadata; opt-in confirmed-video decorator and public receipt index. Commerce handlers remain unchanged. |
| `assets/catalog-policy.js` | Copy-only overview/condition/FAQ helpers. Retail-price, review and image policy functions are unchanged. |
| `assets/view.js`, `index.html`, `scripts/generate-product-pages.js` | One PDP FAQ, factual overview, localized condition/UI and no repeated disclaimer accordions. Preserve cart handlers, tracking and product identity. |
| `scripts/seo-ssr/spanish-seo-adapter.js`, `scripts/generate-spanish-seo.js` | Initial Spanish UI and translated formats/FAQ records; x-default links. |
| `scripts/revise-legacy-guide-content.cjs`, `assets/config.js`, `assets/spanish-ui-overrides.json` | Idempotent source-owner corrections and authored bilingual revisions. Original publication dates preserved. |
| Guide generators/translation sync, sitemaps, llms resources | Render revised articles, qualified prices and reciprocal alternate links consistently; retain route inventory. |
| `SEO-SSR.js`, reviewed source, generated Spanish/staging wrappers | Strict unknown-product response; regenerate review artifacts reproducibly. Not deployed origin code. |
| `feed.xml` | Approved shorter factual descriptions; same 11,311 offers and commerce facts. Expected 11,309 changed description lines. |
| `scripts/test/cycle11.test.js`, Shorts and existing copy/identifier/Spanish/policy regressions | Exact variants, identity hydration, language UI, one FAQ, truthful dates, proper bottle shortlists, normalized metadata and safe video optionality. |
| `scripts/audit-route-rendering.cjs` | Optional Miniflare fixture configuration for isolated video-binding tests; production routing is not changed by this test helper. |

Tracked generated Spanish shards and deployment marker are restored only after verification, as in the previous cycle. The approved release artifact is **fresh `bash build.sh` output**, not stale raw-checkout Spanish shards or historical tracked product snapshots. No live reachability, indexing, Merchant acceptance, rich-result eligibility or real-user CWV result is claimed. Owner-run live PSI and separately authorized deployment remain outstanding.

## Production PR preparation: latest-main sync

The owner authorized pushing the working branch and opening a PR into `main`. **No PR merge or production deployment is performed by this step.**

### Merge/data provenance

- The resumed checkout supplied the approved cumulative Cycles 1–11 file changes atop `1df28351`, not the earlier session's local `59ac76d7` object. Preserved those supplied files as **b58ebc093** before merging; source/template/SEO fixes remain intact.
- Fetched full repository history and merged **origin/main 793682cf1** into `arena/d7155ee5-perfume-registry` via **13b14c93e**. Only generated `feed.xml` conflicted; main's newest feed was selected for conflict resolution and subsequently regenerated with the approved generators.
- Production catalog and Spanish translation-progress inputs remain **byte-identical to fetched main**. Latest counts are **11,448 records and 11,240 eligible offers**; prior Cycle11 counts describe its older supplier snapshot, not the current merge.
- Main removed Jimmy Choo Ice unboxed **550718**. Its historical identity remains test-only evidence. Updated regression asserts current EN/ES GET/HEAD **404**, never a tester or another bottle. Exact historical resolver coverage remains; optional video tests now use active Ariana SKU 573354. No production stock/price/catalog data was reconstructed from fixtures.
- No new checkout/cart/pricing/auth logic changes during preparation: protected runtime source remains unchanged from preserved Cycles 1–11.

### Post-merge verification

Build output was regenerated from the latest main catalog, not copied from the earlier cycle's ignored public directory.

| Check | Verified post-merge result |
| --- | --- |
| `bash build.sh` | PASS, including mandatory merchant/feed/integrity gates |
| Full isolated regression suite | **365 passed, 0 failed, 0 skipped**, 205,593 ms; `node --test --test-concurrency=1 --test-timeout=60000 scripts/test/*.test.js` |
| Exhaustive local Worker sitemap HEAD | **23,523 URLs**, EN 11,762 / ES 11,761; **zero errors** |
| Merchant schema audit | 11,986 HTML files; 33,726 eligible Product entities; 412 withheld records; **zero errors/warnings** |
| Built-output integrity | 33,726 Products / 35,381 retailers; **zero errors** |
| Business identity | 12,278 files; **zero errors** |
| XML / EN and ES hosted feeds | **11,240 matching offers**, zero unknown availability, matching retail prices/facts and CSV/gzip; no warnings |
| Latest main catalog preservation | `products.json` and Spanish translation-progress inputs byte-identical to `origin/main 793682cf1` |

The first complete post-sync run exposed a stale hardcoded 11,521-record expectation. Replaced it with a stronger deep equality assertion against the complete current catalog, then reran the full suite successfully. Test-only historical fixture coverage also enforces removed SKU 550718 returning 404 instead of reviving it. No commerce, identity, merchant or routing checks were disabled.

Generated tracked Spanish shards and deployment marker are restored to the merged/latest-main baseline after verification to avoid large generated-only churn. The freshly generated ignored `public/` release output passed all audits. CI/deployment must run `bash build.sh`, as before. Root `feed.xml` is retained with newest main catalog data and approved factual descriptions.

The branch is prepared for a PR into `main`; no PR merge or deployment is performed here. GitHub-hosted checks and live production verification are separate from the local results above.

## PR134 follow-up: product-cls check

GitHub job **137751677784** passed browser installation and native admin checks, then failed the first product CLS step after approximately 33 seconds. Later browser checks were skipped. Full log retrieval was unavailable from this environment; the API annotations contain only the failed exit code, not a CLS metric.

The checked-in harness unconditionally awaited `catalogLoaded` before any user interaction. This conflicts with the approved SSR gate, which intentionally does not download the catalog until interaction. A 30-second Playwright wait timeout is consistent with the observed timing; no evidence currently proves that layout exceeded the CLS threshold. The workflow also built its current route fixtures too late, after the CLS steps.

**Fix is limited to CI and its audit harness:**

- Build current fixtures before browser audits.
- Observe visible initial SSR for 6.5 seconds; require zero catalog requests/loading before interaction.
- Use the actual search toggle and visible search input to release the catalog, without touching cart/checkout.
- Require exactly one canonical catalog request, then observe another 6.5 seconds.
- Keep the **0.1 CLS threshold**, all original mobile/desktop runs, identity validation and delayed-asset conditions; check both initial and combined CLS windows.
- Block service workers for deterministic network interception.

Validation: **build PASS; 368 regression tests passed, zero failures/skips**, including three new harness/workflow tests. No production storefront code, catalog data, pricing/cart/checkout/auth logic or Cloudflare settings changed. No local Chromium lab was run; actual browser CLS results remain for the updated GitHub job. Cloudflare build is deferred per the owner's direction, not claimed green. **PR is not merged by this investigation.**

## Cycle12 / Cycle13 handoff

Cycle12 is restricted to **catalog refresh compatibility and post-merge evidence**, not another implementation of Cycles1–11. The ledger now has a completed-work boundary for Cycles12–16, including the Cycle10 stock-policy supersession and already-fixed CLS harness.

A new isolated removal fixture reproduced a guide-generator crash on an absent beginner SKU. The minimal fix keeps exact identity, never borrows the next SKU's price after list pruning, and removes absent first-perfume purchase examples. Current catalog inputs, retail/stock policy, Worker routing/cache logic and checkout/cart/auth code are unchanged.

The two-hour FTP workflow still runs at `0 */2 * * *`. Python's catalog/history/intermediate sitemap/feed writes cannot replace the final build's approved generators. The workflow now serializes refreshes, uses Node22, avoids duplicate pre-build generator passes and requires a full post-build probe before regression/publish. Existing strict merchant, identity, stock and routing gates remain.

New read-only verification command:

```sh
# Built local Worker evidence, not production:
node scripts/audit-post-merge.cjs --full --out /tmp/post-merge-local.json
# Run separately from a network able to reach production:
node scripts/audit-post-merge.cjs --live --full --out /tmp/post-merge-live.json
```

The probe requires direct apex→www GET/HEAD 301, self-canonical 200s, public robots access for Google/Bing/AI user-agent tokens and no HTML/header noindex across both complete sitemaps. Sample mode and unreachable production cannot report a full pass. It reuses the existing production-Worker harness, with missing text/XML MIME definitions corrected in that test fixture.

Validation: build PASS; **374 tests passed**, no failures/skips. Existing merchant gate: 11,986 HTML / 33,726 Products / 412 withheld, zero errors/warnings. Feed: 11,240 eligible offers from 11,448 unchanged catalog records. Exhaustive local probe: **23,523 / 23,523 GET responses**, EN 11,762 / ES 11,761, correct self-canonicals and no HTML/header noindex; apex GET/HEAD 301 and crawler robots checks PASS. This is local built-Worker evidence, not an exhaustive live claim. An initial regression exposed an assertion requiring a now-redundant direct sitemap-generator workflow call; it now checks that the workflow calls `build.sh` and that the build retains the generator. No behavior check was disabled.

**Live evidence:** direct Node HTTP was blocked (`fetch failed`), explicitly unverified. Independent fresh page retrieval confirmed the live robots wildcard Allow and both sitemap declarations; the deployment marker returned merged SHA e03d2df1. GitHub's e03d2df1 checks report successful Cloudflare build, production route validation and submission workflow. The production-validation job's HTTP/browser stages passed for its defined sample. These are distinct evidence sources, not an exhaustive fresh live sitemap/header audit or proof of Google indexing.

**Cycle13 started:** deployment provenance/evidence reconciliation. Remaining boundary is the exhaustive live probe from a networked runner. No Cycle12 changes pushed/deployed, no new content/migration/commerce work, no indexing submission, no local Chromium lab.

## Cycles 13–16 — local release review

Read the ledger's Cycles1–12 boundary before proceeding; no repeated SEO rewrite or production request was performed. The full implementation/evidence notes and explicit incomplete requirements are in `SEO_AUTOPILOT_LEDGER.md`; machine-readable structural findings, including the uncovered brand inventory, are in `docs/seo-cycles13-16-audit.json`.

| Cycle | Applied and locally checked | Boundary |
| --- | --- | --- |
| 13 | Exact-SKU/supported-brand PDP discovery; all 261 guides in the structured guide index; direct catalog directory; complete reciprocal EN/ES/x-default sitemap annotations. Existing 40 hubs + 261 guides have depth <=2; all 11,448 products have depth <=3. No orphan existing guide/hub. | 674 supplier brands (7,356 products) have no approved standalone hub. No fabricated destinations, synthetic note pages or thin pages were created. This literal all-brand requirement is not certified complete. |
| 14 | <=60-character titles / <=155-character descriptions; stable listing SKU and available concentration/size differentiation; numbered catalog descriptions; no duplicate scanned metadata. 1,774 FAQ questions checked against visible answers and unique page ownership in EN/ES. | SERP pixel width/rewrite/CTR effects are unmeasured. Full names and factual schema identity are not shortened to meet a title budget. |
| 15 | Product-only AST-generated config is 269,220 rather than 1,206,012 bytes, saving 936,792 uncompressed bytes. Non-editorial config preservation and native guide navigation have regressions; independent collection-schema loads at idle. Existing standalone guides have no client modules. Product dimensions and full supplied brand/type/size alt components checked independently of title/H1 budgets; font swap requests checked. | Mixed wishlist/filter/quiz/cart modules were not split by modifying protected commerce code. Field INP and browser CLS are unmeasured. This is a payload/structure improvement, not a complete module-separation or CWV target claim. |
| 16 | 132 guides have extractable tables; new EN/ES tables use exact listing format/size, not inferred notes or wear time. Build validates 23,988 concrete AI-resource references and synchronizes AI catalog mirrors. | Legacy review notices remain; there is no new scientific review of every old claim, AI citation acceptance or live-stock assertion. |

### Verification

- Final `bash build.sh`: PASS, including merchant/entity/identity/feed/sitemap gates. Catalog 11,448 records and 11,240 eligible feed offers; no source catalog, price, stock or transactional rule change.
- Final isolated full regression: **380 passed, 0 failed, 0 skipped**, 210,977 ms after the final all-component alt enhancement. Existing strict word counts, exact-SKU, commerce, availability and auth tests are still enabled.
- `audit-cycles13-16.cjs`: PASS with one explicit uncovered-hub warning. Scans 477 catalog pages, all current products, 261 EN/ES guides, 40 EN/ES hubs and 11,761 Spanish route records; zero metadata/FAQ/reciprocity errors.
- Exhaustive local `audit-post-merge.cjs --full`: **23,523 / 23,523 GET responses PASS**, EN 11,762 / ES 11,761; zero canonical/status/noindex errors, correct apex GET/HEAD redirects and robots checks. This is local-only evidence. No local production HTTP request or Chromium CWV lab was attempted. The matching-deployment GitHub workflow now saves and enforces the full live post-merge probe, but this branch has not been pushed or dispatched.
- HTML/fixture title and alternate-count expectations were updated to the new requirements; wrapper and staging candidates regenerated reproducibly. No failing test was disabled.

Generated public assets remain ignored. Restore tracked Spanish shards and the build marker after verifying fresh public output; always build before packaging. Sitemaps retain the new language annotations. Live deployment, IndexNow/Search Console submissions, rankings, CTR, INP and current CLS are not claimed.

## Cycles17–20 — scoped verification handoff

**Live analytics gate remains blocked:** no supported GSC/Bing connector or query export was available. This work uses the owner's specified query/brand priorities, not verified live impressions, CTR or conversions. No production, supplier FTP, GSC/Bing or IndexNow network request was made. A query+page export and date range are needed to validate the requested live prioritization.

- **17:** 522 EN/ES guide pages scanned; zero stale year titles/H1/descriptions. Removed contradictory embedded 2025 bylines, not genuine publication/source dates or stable URLs. Added 24 bilingual intent blocks on 12 existing guides; real under-$50 listing examples use the unchanged retail policy. Corrected unsupported fixed-price/similarity/hour claims on the unreviewed Club de Nuit/Aventus comparison; the supplier-attributed fruity/smoky description is scoped to Armaf EDT 535900. Changed content gets an actual modification date, not a new publication date or a claim of independent wear testing.
- **18:** all eight requested brand indexes are complete for current catalog membership: 84 Burberry, 22 Cartier, 126 Hermes, 108 Montale, 15 MFK, 31 Kilian, 62 Ralph Lauren, 97 Risala. Two specifically requested new canonical bilingual hubs, now 42 hubs/210 FAQs. The 545 current records are not an all-time release archive. The unrelated 672-brand gap remains explicit.
- **19:** the existing deployment-gated IndexNow workflow now submits only changed **current** canonical product/brand/guide leaves. Semantic hashes ignore shared chrome/hidden views and observed-offer dates; actual price/stock/content changes remain detectable. Removed and unchanged URLs are excluded. v2 cache/state safely seeds rather than bulk-submitting after migration; submission acceptance still precedes baseline advancement. No actual submissions performed.
- **20:** new exact catalog/Offer parity gate complements prior completeness audits. 33,726 Product entities, 412 withheld language records, zero errors. Shared static/edge/Spanish identifiers preserve genuine MPN/valid-format GTIN, with no fabricated identifiers or reviews. Current source has zero MPN/GTIN values; fixtures test future data. This is offline schema parity, not Merchant Center approval, GS1 verification or live stock validation.

**Checks:** build PASS; final isolated regression **386/386 PASS**, zero failed/skipped (167,800 ms); new scoped audit and prior structural audit PASS. Exhaustive local post-merge check: **23,527 / 23,527 GET responses PASS**, EN 11,764 / ES 11,763, zero status/canonical/noindex errors; apex redirects and robots checks pass. Local only. Detailed evidence and truthful historical-year contexts: `docs/seo-cycles17-20-audit.json`; full implementation/evidence boundary: `SEO_AUTOPILOT_LEDGER.md`.

Protected commerce/ingestion/policy files are unchanged. The one view-source edit is inside guide data only; surrounding transaction/cart logic is byte-identical. No push or deployment. Generated shards/marker are restored after testing fresh public output; always run the mandatory build before packaging.


## Cycle30 cadence and CI supersession (2026-11-07)

Historical two-hour/full-probe descriptions above record the earlier implementation, not the current schedule. Catalog refresh is now `0 */6 * * *` (six hours); build-wide feed/schema/inventory gates remain. Automatic route probes are sampled; exhaustive probes/browser labs/full test tier are explicit manual diagnostics. See `docs/seo-cycles30-32-handover.md` for current triggers and budget controls.
