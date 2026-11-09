# Branch & PR Work Log — `arena/b5fe1dc9-perfume-registry`

**Purpose of this file:** a single, permanent, in-repo record of every PR and every change landed on this
repository, so the history is not lost between sessions/turns. Commit this file on the arena branch; it is
the source of truth that gets updated at the end of each working session.

- **Repository:** `khatrihemant-commits/perfume-registry`
- **Current session branch:** `arena/b5fe1dc9-perfume-registry` (branched from `main` @ `ef49ed48`)
- **Baseline date of this snapshot:** 2026-11-07
- **State recorded:** working tree clean, branch identical to `main` (`ef49ed48`) — no session changes yet
- **Verification run for this snapshot:** `cd scripts && npm ci && npm test` → **42/42 pass**

---

## 1. PR ledger (all 58 PRs, newest last)

`state`: merged / open / closed. "Touched" lists the main files named in the PR diff (large generated
directories — `products/`, `assets/spanish-seo/`, `products.json`, `feed.xml`, `llms-full.txt` — are folded
into "other files").

| # | state | date | branch | title | touched |
|---|---|---|---|---|---|
| 1 | open | 2026-09-29 | `fix/cloudflare-security-and-feed` | Secure Cloudflare assets and preserve canonical catalog feed | auto-index, worker, wrangler; 3 other files |
| 2 | merged | 2026-10-30 | `arena/d91a012b-perfume-registry` | Fix merchant product SKU and MPN identifiers | SEO-SSR, worker, view; 12 other files |
| 3 | merged | 2026-10-30 | `arena/2f6c5f59-perfume-registry` | Avoid duplicate brands in product titles | worker, config, view; 2 other files |
| 4 | merged | 2026-10-30 | `arena/02dd978a-perfume-registry` | Center favicon monogram and add PNG | favicon.svg, favicon.png |
| 5 | merged | 2026-11-04 | `arena/05ff8eab-perfume-registry` | Prepare Spanish storefront and multilingual SEO | _redirects, app-v2; 98 other files |
| 6 | merged | 2026-11-04 | `arena/8c2985fc-perfume-registry` | Prepare Spanish storefront and multilingual SEO for production release | auto-index, _redirects, app-v2; 97 other files |
| 7 | merged | 2026-11-04 | `arena/dfc67776-perfume-registry` | Translate 9 new catalog products and regenerate Spanish SEO data | spanish-catalog-progress, spanish-seo shards |
| 8 | merged | 2026-11-04 | `arena/33da88b6-perfume-registry` | Add FAQPage schema and Spanish llms.txt section for AI engine visibility | faq, llms.txt |
| 9 | merged | 2026-11-04 | `arena/1d8c6eed-perfume-registry` | Add llms-full.txt full AI catalog and regenerate it in the catalog workflow | update-catalog, llms-full, llms.txt |
| 10 | merged | 2026-11-04 | `arena/d3b1b812-perfume-registry` | CollectionPage/ItemList schema on shop+brand pages, plus 2 new guides | schema, config, index, sitemap-es |
| 11 | merged | 2026-11-04 | `arena/2315d4f0-perfume-registry` | Add 2 more AI-citable guides: under $50 bests and YSL Y vs Libre | ard, config, index, sitemap-es |
| 12 | merged | 2026-11-04 | `arena/4ccf51fc-perfume-registry` | Fix ARD manifest root property (entries) | ard |
| 13 | merged | 2026-11-04 | `arena/589ba4bf-perfume-registry` | Fully valid ARD manifest (urn:air identifiers, displayName, representativeQueries) | ard |
| 14 | merged | 2026-11-04 | `arena/fe0ca75e-perfume-registry` | AI-citable guides: fragrance finder, fragrance families, perfume gift + FAQ/Article JSON-LD + ARD entry | ard, config |
| 15 | merged | 2026-11-04 | `arena/8d688160-perfume-registry` | AI enablement wave 2: 13 new guides, llms-full advice, collection FAQ schema, expanded ARD queries | ard, schema, config, llms-full |
| 16 | merged | 2026-11-04 | `arena/269630b3-perfume-registry` | AI next-level: /ai page, guides in sitemap, comparison tables, guide FAQ/Article schema restored | ai.html, _redirects, config, sitemap |
| 17 | merged | 2026-11-04 | `arena/7ccc8677-perfume-registry` | Per-brand FAQPage schema: 5 Q&As x 23 brands on brand pages for AI citation | schema, config |
| 18 | **open** | 2026-11-04 | `arena/c9087c60-perfume-registry` | Fix brand FAQ schema and expose brand answers at the edge (replaces #17) | worker, app.css, brand-faqs-worker, schema, config, index, generate-brand-faq-worker, wrangler |
| 19 | merged | 2026-11-04 | `arena/7ccc8677-perfume-registry` | AI citation batch 2: 5 comparison guides w/ tables, visible brand FAQ accordions, llms.txt /ai link | schema, config, llms.txt |
| 20 | merged | 2026-11-04 | `arena/10e2e446-perfume-registry` | Fix brand FAQ accordion showing undefined (normalize BRAND_FAQS arrays) | schema |
| 21 | merged | 2026-11-04 | `arena/c97a36c0-perfume-registry` | Brand topic matrix: 120 query-targeted pages (24 brands x 5 topics) for AI citation | config, sitemaps, spanish-seo |
| 22 | merged | 2026-11-04 | `arena/40175b0b-perfume-registry` | Fix brand topic pages showing wrong featured products (per-brand SKUs) | config, core |
| 23 | merged | 2026-11-04 | `arena/18efa6cf-perfume-registry` | Fix empty bag after session reload: re-render cart once catalog is loaded + on drawer open | core |
| 24 | merged | 2026-11-04 | `arena/a9675425-perfume-registry` | AI freshness + per-brand notes in llms-full.txt | config, llms-full, generate-llms-full |
| 25 | closed | 2026-11-04 | `arena/8476e49f-perfume-registry` | Trust fixes: real contact info pending toll-free number, drop LLC/placeholder address, honest sourcing claims | docs, llms.txt, generate-llms-guides |
| 26 | merged | 2026-11-05 | `arena/29393e83-perfume-registry` | 3 new AI-citable guides: under $100 fragrances, spot-fake-perfume, perfume-vs-cologne | config, llms.txt, generate-llms-guides |
| 27 | merged | 2026-11-05 | `arena/e65d8a44-perfume-registry` | Add guide URLs to sitemap.xml (were missing from sitemap) | add-guides-to-sitemap, sitemap, sitemap-es |
| 28 | merged | 2026-11-05 | `arena/7c77482b-perfume-registry` | Freshness bump + 3 new gap guides (oud/interview/spray-count) + llms-full regen + sitemap sync | config, llms.txt, sitemaps |
| 29 | merged | 2026-11-05 | `arena/e4a59518-perfume-registry` | 3 fragrance-family guides: gourmand, fresh citrus, floral | config, sitemaps, spanish-seo |
| 30 | merged | 2026-11-05 | `arena/fab75583-perfume-registry` | 3 more fragrance-family guides: woody, aquatic, spicy oriental | config, sitemaps, spanish-seo |
| 31 | merged | 2026-11-05 | `arena/a2cfa1b6-perfume-registry` | 3 more guides: longest-lasting 2026, 5-fragrance wardrobe, travel sizes | config, sitemaps, spanish-seo |
| 32 | merged | 2026-11-05 | `arena/b5260e85-perfume-registry` | Trust fixes: real phone + address NAP, drop LLC claim, honest sourcing wording | SEO-SSR, index, llms-full, llms.txt |
| 33 | merged | 2026-11-05 | `arena/2a0766ae-perfume-registry` | Docs: Google Business Profile setup guide | config, docs, sitemap |
| 34 | merged | 2026-11-05 | `arena/c5e0f04d-perfume-registry` | AI citation baseline + discounter comparison guide | config, docs/outreach-tracker, llms.txt |
| 35 | merged | 2026-11-05 | `arena/dc0e2b31-perfume-registry` | sitemap: re-add 185 guide + 25 brand URLs | sitemap |
| 36 | merged | 2026-11-06 | `arena/ff7e162a-perfume-registry` | guide: best summer perfumes for women 2026 | config, sitemaps, spanish-seo |
| 37 | merged | 2026-11-06 | `arena/312ca0b3-perfume-registry` | guide: how to buy perfume online safely 2026 | config, sitemaps, spanish-seo |
| 38 | merged | 2026-11-06 | `arena/cc762df3-perfume-registry` | feat: product image gallery (packshot + detail crops + lifestyle fallback) | gallery, sample images, sample-gallery.html |
| 39 | merged | 2026-11-06 | `arena/07cd7c2d-perfume-registry` | feat: product video attach pipeline (KV /api/video + product page gallery) | worker, admin, page-template, wrangler |
| 40 | merged | 2026-11-06 | `arena/cc973f0c-perfume-registry` | feat: VIDEOS_KV-backed video/shorts pipeline + product gallery video slot | worker, admin, wrangler |
| 41 | merged | 2026-11-06 | `arena/a8d08fad-perfume-registry` | fix: run_worker_first /api/* so SPA fallback doesn't swallow API routes | wrangler |
| 42 | merged | 2026-11-06 | `arena/4450a7bb-perfume-registry` | fix: ADMIN_PASSWORD in wrangler vars | wrangler |
| 43 | merged | 2026-11-06 | `arena/83ea4b1e-perfume-registry` | fix: run_worker_first /products/* so product pages render gallery/video | wrangler |
| 44 | merged | 2026-11-06 | `arena/ecf74d7b-perfume-registry` | fix: inject product gallery + video slot into product pages | worker |
| 45 | merged | 2026-11-06 | `arena/1088403f-perfume-registry` | fix: resolve GSC Product snippets error for Spanish product URLs | auto-index, SEO-SSR, worker, config, …; 92 other files |
| 46 | merged | 2026-11-06 | `arena/c5cee361-perfume-registry` | fix: resolve GSC Product snippets error for Spanish product URLs | **(empty diff)** |
| 47 | merged | 2026-11-06 | `arena/c04c2178-perfume-registry` | fix: GSC Product snippets + CPU optimization | worker |
| 48 | merged | 2026-11-06 | `arena/8c0c1226-perfume-registry` | fix: Cache-Control no-store on SEO HTML + run_worker_first restore | **(empty diff)** |
| 49 | merged | 2026-11-06 | `arena/9dfd64b7-perfume-registry` | fix: run_worker_first true so Worker executes on all routes | wrangler |
| 50 | merged | 2026-11-07 | `arena/0ccda2bc-perfume-registry` | fix: run_worker_first true, no-store headers, product-gallery injection | worker |
| 51 | merged | 2026-11-07 | `arena/711dba0a-perfume-registry` | fix: Worker no-store headers + run_worker_first true + gallery injection | _headers, worker |
| 52 | merged | 2026-11-07 | `arena/520c8119-perfume-registry` | fix: Worker no-store headers on all routes + run_worker_first true + gallery injection + aggregateRating | worker |
| 53 | merged | 2026-11-07 | `arena/93b4b242-perfume-registry` | fix: add aggregateRating to product JSON-LD + no-store headers + run_worker_first true + gallery injection | **(empty diff)** |
| 54 | merged | 2026-11-07 | `arena/a287275c-perfume-registry` | fix: add aggregateRating to product JSON-LD + no-store headers + run_worker_first true + gallery injection | **(empty diff)** |
| 55 | merged | 2026-11-07 | `arena/e2b56476-perfume-registry` | fix: aggregateRating + no-store headers + run_worker_first true + single productVideoSlot injection | worker |
| 56 | merged | 2026-11-07 | `arena/a20e52be-perfume-registry` | debug: catalog fetch logging + aggregateRating + no-store headers + run_worker_first true + gallery injection | worker |
| 57 | merged | 2026-11-07 | `arena/02be911f-perfume-registry` | remove debug console.log logging from getCachedCatalog and getProductBySlug | worker |
| 58 | merged | 2026-11-07 | `arena/3f13b80b-perfume-registry` | fix: Content-Type text/html + aggregateRating + no-store headers + run_worker_first true + gallery injection | worker |

**Totals:** 55 merged, 1 open (#1), 1 open (#18), 1 closed (#25). Raw diff volume across merged PRs:
≈105,100 insertions / ≈36,800 deletions (dominated by generated product HTML, sitemaps and Spanish SEO shards).

### Open / non-merged PRs still to settle
- **#1** `fix/cloudflare-security-and-feed` (opened 2026-09-29) — removes committed API credentials from the
  optional marketing Worker, excludes admin/marketing/setup files from storefront assets, keeps `feed.xml`
  single-owner, serves the deployment marker with no-cache, adds `SECURITY.md`. Its content is **not** in
  `main` (no `SECURITY.md`, no `.assetsignore` tightening for admin). Note: `admin.html` **is** shipped as an
  asset today (`build.sh` copies it into `public/`).
- **#18** `arena/c9087c60-perfume-registry` (opened 2026-11-04) — brand FAQ at the edge: adds
  `assets/brand-faqs-worker.mjs`, `scripts/generate-brand-faq-worker.cjs`, worker `/brand/*` routing before
  SPA fallback, visible accordions, tests. Never merged; `main` today has **no** `brand-faqs-worker.mjs` and
  `collection-schema.js` is **not referenced by any page**, so brand FAQ schema is dead code on `main`.
- **#25** closed on 2026-11-04; superseded by **#32** (same trust/N.A.P. work, merged 2026-11-05).

---

## 2. What each work stream actually did (by theme)

### A. Storefront foundation (PRs 2–4)
- Exact catalog IDs as `sku`; unverified `mpn` omitted from JSON-LD everywhere (SEO-SSR, static HTML, browser).
- Duplicate-brand titles fixed (`formatProductName` normalisation in worker + `assets/view.js`).
- Favicon monogram centred, 512×512 PNG added.

### B. Spanish storefront + multilingual SEO (PRs 5–7)
- Language selector, offline Spanish catalog (`assets/spanish-catalog.js`), `assets/spanish-routes.js`,
  ES SEO shards (`assets/spanish-seo/*.json`), reciprocal `sitemap-es.xml`, `/es/*` SPA routes.
- Candidate edge workers `SEO-SSR-spanish.js` / `SEO-SSR-staging.js`; catalog workflow translates new SKUs
  offline (ctranslate2/Argos) and regenerates ES data.

### C. AI-engine visibility (PRs 8–24, 26–37)
- `llms.txt` (index) + `llms-full.txt` (~3 MB full catalog, per-brand notes, buying-advice header)
  regenerated by `scripts/generate-llms-full.js`.
- `.well-known/ard.json` manifest (PageSpeed ARD: `entries`, `urn:air:` ids, `displayName`,
  `representativeQueries`).
- FAQPage/Article/CollectionPage/ItemList JSON-LD, per-brand FAQ blocks, brand-topic matrix
  (24 brands × 5 topics), 187 guides with ES routes and sitemap entries.
- `/ai.html` machine-resources page (was linked from footer + `_redirects` `/ai` at the time).

### D. Trust / N.A.P. hygiene (PRs 25, 32, 33)
- Real phone/address in footer NAP + JSON-LD + SSR; "LLC" and "authorized distributor"/"authorized
  liquidation" claims replaced with "established US fragrance discounter, batch-code verified" wording.

### E. Product media pipeline (PRs 38–44)
- `assets/product-gallery.js`: honest multi-view gallery (packshot + detail crops + own lifestyle shot),
  optional video slot.
- KV-backed `/api/video`, `/api/enqueue-short`, `/api/publish-next-short` in `_worker.js`, admin Video Studio
  posting same-origin, `VIDEOS` KV binding, `ADMIN_PASSWORD` var.
- `run_worker_first` for `/api/*` and `/products/*`; gallery + `productVideoSlot` injected via HTMLRewriter.

### F. GSC "Product snippets" remediation (PRs 45–58) — the dominant recent theme
- `/es/products/*` (and `/es/productos/*`) normalised to `/products/*` inside `handleEdgeSEO`.
- `aggregateRating` added to worker-generated Product JSON-LD; `offers` always present.
- Single-pass HTMLRewriter (CPU), 5-minute `products.json` cache, no comma-separated selectors (they 500'd).
- `Cache-Control: no-store, private` + `CDN-Cache-Control: no-store` on SEO + fallback responses,
  `_headers` rules for `/products/*` and `/api/*`, `run_worker_first: true` in `wrangler.jsonc`.
- Final fix (#58): force `Content-Type: text/html; charset=utf-8` (HTML was rendering as literal text).
- #56 added debug logging; #57 removed it.

---

## 3. Open risks / regressions found while building this log (verified against `main` @ `ef49ed48`)

Ordered by severity. Each is verifiable with the shown command.

| # | Severity | Finding | Evidence |
|---|---|---|---|
| R1 | **High** | **Trust regressions from PR #32 are gone.** The placeholder identity is back in the shipped homepage: `legalName: "PerfumeRegistry LLC"`, `100 Outlet Blvd, Suite 400`, `+1-800-555-0199`, "sourced from authorized distributors". The same fake phone is in `SEO-SSR.js`, `SEO-SSR-spanish.js`, `SEO-SSR-staging.js` and all 24,721 generated product pages. | `grep -c 'LLC' index.html` → 3; `grep -rl '555-0199' . \| wc -l` → 24,141; `grep -o '25 Hillcrest[^"]*' SEO-SSR.js` → no match |
| R2 | **High** | **Guide content was reverted wholesale.** `assets/config.js` shrank from 526 KB (183 guide objects) to 58 KB (20 legacy guide objects) in the PR #45 merge. `llms.txt` went from 187 guide links to 4. `sitemap.xml` has **0** `/guides/` and **0** `/brand/` URLs (11,399 URLs, all products + 10 static). Every promotional guide/brand URL except those 4 now 404s (SPA renders `show404` for unknown slugs). | `grep -c '/guides/' sitemap.xml` → 0; `git diff --stat 53cb58d9 origin/main -- assets/config.js` → 772 lines changed; `grep -o 'slug:"' assets/view.js \| wc -l` → 3 |
| R3 | **High** | **Video/API pipeline is not in the worker.** `_worker.js` contains no `/api/*` route, no `VIDEOS`/`ORDERS` KV reference; `wrangler.jsonc` has no `kv_namespaces` and no `ADMIN_PASSWORD`. `admin.html` still posts to `/api/video`, and `page-template.html` lost its gallery bootstrap script. PRs 39–44 are effectively rolled back by the #45 merge. | `grep -c '/api' _worker.js` → 0; `grep -c 'VIDEOS\|ORDERS' _worker.js` → 0 |
| R4 | **Medium** | **`wrangler.toml` is broken/stale:** `main = "./worker.js"` but there is no `worker.js` file; `directory = "public"` while `build.sh` creates `public/` only in CI. Anyone deploying via the TOML gets a missing-entrypoint error. | `ls worker.js` → missing |
| R5 | **Medium** | **Schema removals:** `faq.html` lost its FAQPage JSON-LD (`grep -c FAQPage` → 0) and `index.html` lost `<link rel="ard" …>`, i.e. the ARD/FAQ work from PRs 8/13 is no longer discoverable. `_redirects` also lost `/ai`, so `/ai.html` is no longer routed. | `grep -c 'ard.json' index.html` → 0; `grep '/ai' _redirects` → none |
| R6 | **Medium** | **Dead-code gaps:** `assets/collection-schema.js` (CollectionPage/ItemList + per-brand FAQPage) is not `<script>`-included by any page, and its `BRAND_FAQS` source (`assets/config.js`) no longer exists → PRs 10/17/19/20/21 emit nothing in production. PR #18 (open) was the fix path. | `grep -rn 'collection-schema' --include=*.html .` → no match; `grep -c BRAND_FAQS assets/config.js` → 0 |
| R7 | **Medium** | **`sitemap.xml` is regenerated without guides/brands on every catalog run.** `update_catalog.py::write_sitemap` writes only `/`, 5 `/shop/*`, 6 static pages and `/products/*`; `update-catalog.yml` then `git add`s `sitemap.xml`. Guaranteed to re-delete guide/brand URLs after any restoration. | `sed -n '109,121p' update_catalog.py` |
| R8 | **Low** | **Empty PRs:** #46, #48, #53, #54 merged with a 0-file diff (body describes work that arrived via a sibling PR), which makes the merge history misleading. | `gh pr view 46 --json files` → `[]` |
| R9 | **Low** | **`llms-full.txt` is stale:** last regenerated 2026-11-05 while `products.json` now has 11,399 rows; the workflow's `git add` list doesn't include `llms-full.txt`. Also still says "Authorized US outlet retailer". | `git log -1 --date=short -- llms-full.txt` → 2026-11-05 |
| R10 | **Low** | **Sitemap volume drift:** `sitemap.xml` 11,409 URLs vs 24,721 generated product HTML files (legacy/stale pages exist outside the sitemap). Worth a canonical/noindex pass. | `ls products \| wc -l` vs `<loc>` count |

---

## 4. Recommended next actions (in priority order)

1. **Restore guide + brand content (R2 + R7).** Re-land the 187-guide `assets/config.js` and the `llms.txt`
   guide index from the pre-#45 tree (`53cb58d9:assets/config.js`, `876f201bc:llms.txt`), then patch
   `update_catalog.py::write_sitemap` (or add a post-step) so `/guides/*` (187), `/brand/*` (25) and `/ai`
   are re-emitted on **every** catalog run. Add a CI assertion: `sitemap.xml` must contain ≥187 `/guides/`
   URLs, else fail.
2. **Restore trust/N.A.P. (R1).** Re-apply PR #32 wording to `index.html`, `SEO-SSR*.js`, `page-template`
   and the product-page generator so the placeholder `+1-800-555-0199` / `100 Outlet Blvd` / "LLC" cannot
   reappear; add a grep-based CI guard for `555-0199` and `Outlet Blvd`.
3. **Decide on the video pipeline (R3).** Either re-land PRs 39–40 (`/api/video`, `VIDEOS` KV binding,
   `ADMIN_PASSWORD`, admin upload) with the gallery bootstrap from #44, or remove the admin video UI and the
   dangling `#productVideoSlot` injection from `_worker.js` so the product page isn't fetching a 404 route.
4. **Clean the Wrangler config (R4).** Delete/fix `wrangler.toml` (entrypoint + assets dir) so only
   `wrangler.jsonc` is used for deploys; align `serve_directly` / `run_worker_first` semantics.
5. **Re-add schema affordances (R5/R6).** FAQPage JSON-LD on `faq.html`, `<link rel="ard">` in `index.html`,
   `/ai` redirect, and either wire `collection-schema.js` into `index.html` (with `BRAND_FAQS` restored) or
   land PR #18.
6. **Close out stray PRs:** triage **#1** (security items are still valid — credentials in the optional
   marketing Worker, `admin.html` shipped publicly) and **#18** (superseded in scope by the above).

---

## 5. Verification recipes used here

```bash
# PR ledger
gh pr list --state all --limit 100 --json number,state,title,headRefName,mergedAt,files

# guide/sitemap regression
grep -c '/guides/' sitemap.xml                       # 0  (expected >= 187)
git diff --stat 53cb58d9 origin/main -- assets/config.js llms.txt

# trust regression
grep -n 'legalName\|streetAddress\|telephone' index.html
grep -rl '555-0199' --include=*.html --include=*.js . | wc -l

# worker feature regression
grep -nE "/api/|VIDEOS|ORDERS|ADMIN_PASSWORD" _worker.js wrangler.jsonc

# tests (baseline green)
cd scripts && npm ci && npm test                      # 42/42 pass
```

---

## 6. Session log

| Date | Branch | Changes in this session | Tests |
|---|---|---|---|
| 2026-11-07 | `arena/b5fe1dc9-perfume-registry` | Created this ledger (`docs/branch-work-log.md`); audited all 58 PRs and `main` @ `ef49ed48`; documented 10 open risks above. No source files changed yet. | 42/42 pass |

## 7. Recovery PR — 2026-11-07

Requested: start from latest main, repair the audited regressions, open a PR, summarize and request merge approval. **Do not merge without approval.**

Base rechecked: `origin/main` remains `ef49ed483` (includes latest merged PR #58). No whole-branch historical merge was used: content was selectively recovered from `876f201bc`; PR #18's collection/FAQ generator was adapted to the current worker. Latest HTML MIME, no-store, catalog cache and product SEO behavior are preserved.

### Changes and risk resolution

- **R1:** corrected homepage, SSR sources/candidates, product generator and templates to the established Iselin contact identity. Removed unsupported LLC/distributor-affiliation wording. Removed unrelated NYC coordinates from generated Store schema. Generated product deployment output is rebuilt rather than checking in 11K rewritten pages.
- **R2/R5/R6:** restored 183 configured guides (187 discoverable routes including legacy guides), 25 brand sitemap URLs, 187 AI guide links, ARD discovery, `/ai`, FAQPage schema, collection script wiring and visible shop/brand FAQ containers. Restored brand answers at the edge with a reproducible FAQ module. Rebuilt Spanish route data, SEO shards and reciprocal sitemap without discarding current route overrides.
- **R3:** restored video upload/read, enqueue/dequeue and queue status/clear APIs plus KV binding, template gallery bootstrap and same-origin admin media URLs. Uploads require a separately provisioned secret, WebM type and bounded body size. Public admin remains deliberately unavailable; see `SECURITY.md` for private administration requirements. Queue APIs do not implement external social publishing.
- **R4:** removed stale root TOML; JSONC is the single production configuration and invokes the full allowlisted build.
- **R7/R9:** catalog workflow now restores guide/brand discovery, regenerates both AI indexes and tests before committing; both AI indexes are included in the commit. Build refreshes discovery files too. Restored guarded Spanish sitemap submission; search indexing no longer competes with the catalog workflow to rewrite the feed.
- **R10:** deployment regenerates exactly the current catalog's 11,399 product pages into ignored `public/products`, rather than copying the 24,721-file historical directory. Unknown/retired product URLs return 404 on the product HTML edge path. Historical tracked files are not mass-deleted.
- **R8:** empty historical PR diffs are recorded, not rewritten. PRs #1 and #18 are left open for owner triage; this PR incorporates the applicable recovery work without merging or closing either.
- Added pull-request regression CI (tests, production build, no public admin, generated identity guard).

### Corrections to the original audit

The optional marketing directory is already absent on current main; no current credential file was removed by this PR. `assets/view.js` already merges configured guide data into its local map, so restoring config is the principal guide fix; the detail resolver now also explicitly reads the current global guide map. The initial table is retained as a historical audit, not a claim that every listed route independently returned HTTP 404.

### Verification

- `npm test --prefix scripts`: **45/45 pass** (42 existing + 3 restoration tests; real Cloudflare workerd media/auth/FAQ/product SEO coverage).
- `bash build.sh`: **11,399 pages generated, 0 skipped**; identifier repair succeeds.
- Scanned all deployed product pages: no placeholder phone/address/LLC identity; public admin absent.
- Sitemap: 187 guide + 25 brand URLs; Spanish generator: 11,625 records / 23,246 reciprocal sitemap URLs.
- `git diff --check`: clean.
- Live deployment/account validation not performed. Owner must rotate historical credentials, set a fresh `ADMIN_PASSWORD`, confirm KV binding, and verify deployed routes after merge. Payment/order persistence remains a separate security limitation, explicitly documented.

| Date | Branch | Changes in this session | Tests |
|---|---|---|---|
| 2026-11-07 | `arena/b5fe1dc9-perfume-registry` | Selective recovery of guides/trust/media/schema/discovery, allowlisted fresh product build, security hardening, regression CI; PR pending review and merge approval. | 45/45; full build 11,399/11,399 |

Recovery opened as **PR #59**: https://github.com/khatrihemant-commits/perfume-registry/pull/59
(head `arena/b5fe1dc9-perfume-registry`, base `main`). Implementation commit: `d31a7d241`.
PR is open and unmerged; owner merge approval requested. No existing PR was closed or merged.

## 8. Spanish Product offers and cart accessibility follow-up — 2026-11-07

Branch: `arena/1b135d17-perfume-registry`, based on merged PR #59 (`b8a7aabf`). User supplied Search Console missing-offer examples and agent accessibility failures, then requested the fixes.

- Confirmed the Spanish SEO generator emitted Product objects without offers, despite the separate root Worker already emitting offers. Added USD Offer price from each product's catalog price and canonical Spanish product URL; invalid/missing/nonpositive prices fail generation. Added matching visible Spanish prices. No invented reviews, ratings, availability or expiry dates added. Regenerated all 256 tracked Spanish SEO shards.
- Corrected payment badge spans to named image roles and their named container to a group.
- Corrected authored cart markup to start hidden/inert, without redundant aria-hidden or an initially active aria-modal. Updated shared cart core so visual open/close also changes hidden/inert/modal state, moves focus into the dialog, traps Tab/Shift-Tab, closes on Escape, restores focus before hiding and makes background siblings inert while open. This also handles asynchronously added checkout controls through inherited inert behavior.
- Added four targeted regression tests: offers for every catalog product and translated alias; real workerd rendering of a reported Fragluxe URL and legacy redirect; actual shared-core cart keyboard/open/close lifecycle in JSDOM; initial shell/template and badge semantics.
- Verification: **49/49 tests pass**. Full production build: **11,399 generated, zero skipped**. `git diff --check` clean. Latest origin/main verified as `b8a7aabf`.
- Boundaries: local source/build validation, not a live browser accessibility audit or confirmation of Google reprocessing. After deployment, inspect the live affected URL, rerun the accessibility audit, then request Search Console validation. Old November 5–6 crawl reports will not clear immediately on code change.
- Follow-up PR will remain unmerged pending owner review; prior merge approval applied to #59, not this PR.

Opened **PR #60**: https://github.com/khatrihemant-commits/perfume-registry/pull/60
Implementation commit `8bd06544`; branch `arena/1b135d17-perfume-registry` → `main`. Regression CI and Cloudflare build pending at creation. Not merged.

## 9. Optional rich-result warnings — 2026-11-07

Branch `arena/3f974fd6-perfume-registry`. User supplied green/valid Product and Store items with optional warnings. Added existing support phone directly to homepage Store (it previously existed only under ContactPoint) and descriptive priceRange consistent with the product generator. Added a regression test for direct phone, price range and ISO `US` country. Tests after installing locked dependencies: **50/50 pass**.

No invented reviews, ratings or stock status added. Shipping copy conflicts with checkout/schema rates ($6.95 versus $7.95); return postage terms require confirmation before adding Spanish offer policies. The screenshot's nested Country warning cannot be mapped conclusively to a specific emitted item without the tested URL/rendered markup; homepage JSON-LD already uses valid `US`. These two safe Store changes are local only, not deployed or merged. CLS remains a separate performance issue.

### Confirmed owner policies and optional-warning follow-up

Owner confirmed $7.95 shipping below $50, customer-paid return postage, and affected URL `/es/productos/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz`.

- Added shippingDetails and MerchantReturnPolicy to Spanish catalog offers and current root Worker offers. Shipping uses $7.95 below $50 / $0 at $50+, in USD with destination `US`. Returns retain existing 30-day/mail rules and now correctly use `ReturnFeesCustomerResponsibility`, not FreeReturn.
- Updated authored shipping copy, AI catalog generator and indexes from $6.95 to $7.95. Added explicit customer-paid postage copy in shipping sections. Corrected existing client/SSR/generator return-fee schema and rebuilt reproducible SSR candidates.
- Replaced text-derived footer country microdata with `<meta itemprop="addressCountry" content="US">` and protected machine country values from the Spanish text translator. This is defensive source correction; the live nested Country item in the user's screenshot has not been inspected over the network and is not claimed independently verified.
- Rebuilt tracked Spanish SEO shards, keeping generated product deployment output ignored. No reviews, ratings or availability invented to silence optional warnings. Current root Worker preexisting rating/availability behavior unchanged.
- Verification: 52/52 tests; build 11,399 generated / zero skipped. Tests cover every Spanish product/alias shipping price, return fees and country, including the reported Fragluxe item; Store direct contact and country translation protections. No live Google recrawl or CLS validation performed.

Opened **PR #61**: https://github.com/khatrihemant-commits/perfume-registry/pull/61
Implementation `604d0486`, head `arena/3f974fd6-perfume-registry`, base `main`. Not merged; review/approval requested.

## 10. Confirmed availability/delivery, truthful review markup and CLS mitigation — 2026-11-07

Branch `arena/96ada410-perfume-registry`, based on merged #61. Owner answered clarification UI:
- No genuine product reviews yet: do NOT fabricate aggregateRating or review fields.
- Inclusion in supplier catalog confirms the product is in stock/orderable.
- Handling 1–2 business days, transit 3–5 business days.
- CLS target selected “another page/device”, but no actual URL/device supplied; exact audit remains unconfirmed.

Changes:
- Spanish product offers now emit InStock and ShippingDeliveryTime using the confirmed windows, with matching visible Spanish availability/delivery copy. Current root Worker shipping metadata receives the same windows; client/static/SSR sources aligned too.
- Removed legacy synthetic Product aggregateRating/review metadata from shared client emitters, root Worker, product generator, SSR sources/candidates and the homepage's generic collection Product. Removed auto-generated fake PDP rating badges and fixed their schema polling guards. Existing Store-level ratings are outside this product-review cleanup. Optional Product review/rating warnings will intentionally remain until genuine data exists.
- Spanish notice visibility is now decided synchronously immediately after its markup and before header parsing, rather than first appearing when the async translation script loads. The logo now has explicit 640×100 intrinsic dimensions matching its SVG, while existing responsive display styles remain unchanged. These reduce identified layout-shift risks, not proof of a measured CLS improvement.
- Added regression coverage for every Spanish product's availability/delivery, absence of invented review schema/badges, initial notice visibility for ES/EN/French/saved preference and logo dimensions. Updated root Worker test to inspect actual Product JSON-LD rather than require a fabricated rating.

Verification: **55/55 tests pass**; production build **11,399 generated / zero skipped**; diff whitespace check clean. Product deployment output stays ignored; tracked Spanish shards regenerated. No live browser/Google audit or deployment verified. Need exact CLS test URL/device and a browser performance trace to confirm the remaining issue and measure against ≤0.1. No claim that all optional warnings can be removed without genuine reviews.

Opened **PR #62**: https://github.com/khatrihemant-commits/perfume-registry/pull/62
Implementation `9566e357`, head `arena/96ada410-perfume-registry` → `main`. Open/unmerged; review and merge approval requested.

### PR #62 extension: measured local CLS improvement

The owner reiterated the already-provided Fragluxe Spanish URL and requested CLS improvements in the same PR. The URL is now explicitly the target; no further URL/device clarification is required (test both viewports).

- Reproduced layout shifts with Chromium/Playwright and delayed catalog/dictionary requests. Identified short-article → full-PDP replacement as the major adapter-pipeline shift.
- Spanish product SSR now renders the existing product DOM with title/image/brand/variant/price/breadcrumb/description, rather than inserting a geometrically different article. Added minimal variant/category metadata to generated shards.
- Wired the shared Spanish renderer into the actual root production Worker, preserved no-store behavior, and tested that entry point. Updated reproducible SSR candidates too.
- Reserved rotating announcement height and prevented late Inter swaps with font-display=optional. Kept earlier notice/logo fixes.
- Added a repeatable isolated browser audit and PR CI gate (three mobile + three desktop runs, maximum-session-window CLS ≤0.1). Locked playwright-core only; no browser binaries, node_modules, traces or screenshots committed.
- Local baseline adapter fixture: mobile CLS 0.86256; desktop 0.70898 (one run each). Updated production-Worker fixture: mobile 0.01590 in all three runs; desktop 0.03572 in all three runs. Remote fonts/analytics/payment scripts blocked, external images replaced with fixed-square fixtures. These are NOT live production/CrUX results and do not replace a post-deployment rerun of the reported 0.146 audit.
- `npm test --prefix scripts`: 55/55 pass. Build: 11,399 pages / zero skipped. Full method, environment limits and reproduction commands: `docs/product-cls-validation.md`.

## 11. Homepage preconnect, checkout startup and asset caching — 2026-11-07

Branch `arena/ab72405d-perfume-registry`, based on merged PR #62. Owner supplied mobile homepage PageSpeed 97 / best practices 100 versus a separate US East Lighthouse 13.5.0 run with performance 68 / best practices 73; both Agentic Browsing 4/4. The screenshots alone do not expose the slower run's individual timing or best-practice failures. No claim that test-environment differences explain the full gap.

Verified at this base: homepage had nine preconnect tags / seven distinct origins (PayPal and image origin duplicated), eager Stripe/PayPal script tags, a four-second PayPal preload, a permissive Stripe drawer predicate, and root Worker fallback applying no-store to all assets. Historical cause of the preconnect regression was not established from this checkout; do not attribute the restoration to a particular PR without evidence.

Changes:
- Removed duplicate/payment/order/analytics preconnects from authored HTML entry points and generator. At most three critical unique origins remain (Google Fonts stylesheet/font host and product image host). Image connection uses the same non-CORS mode as normal images. Removed redundant image DNS hint.
- Removed eager payment SDK tags from authored pages/generator and the timed PayPal preload. Existing PayPal add-to-cart/open handlers remain. Stripe now requires an actually open, non-hidden/non-inert, visible drawer; closed-drawer polling and cart updates do not create checkout DOM or initialize SDKs. Corrected subscriptions to actual perfumeregistry drawer/cart event names.
- Successful public `/assets/` CSS/JS responses browser-cache for one hour; images/fonts for one day. No immutable/year-long caching for unversioned URLs. Require expected MIME, GET/HEAD, success status, no Authorization, no Set-Cookie and no upstream private/no-store. HTML, catalog/SEO JSON, marker, API data, errors and HTML fallbacks retain no-store. Did not blindly cache `/assets/*` (Spanish shards need freshness).
- Added three regression tests covering all authored HTML hints/SDK tags, actual gateway initialization behavior and real workerd cache guards (including private/cookie/auth/error/HTML-fallback cases).

Validation: **58/58 tests pass**; full build **11,399 pages generated / zero skipped**; `git diff --check` clean. No fresh live Lighthouse score or third-party cache/header validation measured. Existing CLS browser gate will run in PR CI. The remaining render-blocking, external-image/third-party cache and legacy-JS suggestions need detailed audit rows to target accurately. The 73 best-practices score is not claimed fixed from summary-only evidence. All original schema/availability/VIDEOS behavior retained.

Opened **PR #63**: https://github.com/khatrihemant-commits/perfume-registry/pull/63
Implementation `6e130d34`, head `arena/ab72405d-perfume-registry` → `main`. Open/unmerged; approval requested. No new live performance score claimed.

## 12. Product FAQ duplication on refresh — 2026-11-07

Active branch `arena/06da88c2-perfume-registry`, based on merged PR #63 (`add55b56a05e92f37b76e6e27927da0db5cdc428`). PR #63 merged 2026-11-07T15:52:37Z; regression/build and mobile/desktop product CLS CI passed, Cloudflare build failed, deployment unconfirmed. PR #43 was already merged.

Owner reported product FAQ appearing twice or three times depending on refresh. Root cause verified in `assets/view.js`: each `renderProductDetail` removed only the first matching FAQ/schema immediately, then queued an unconditional insertion 300ms later. Multiple renders inside that window appended multiple accordions and FAQPage scripts; navigation could also append stale product FAQs after cleanup.

Fix: render FAQ accordion/schema synchronously within the product render, without a delayed insertion. Remove **all** existing FAQ/schema nodes before inserting the current product's single pair, repairing legacy duplicates. `clearProductSchema` now removes FAQ UI and schema on leaving the product view. FAQ contents, product schema, video code, payment and cache policies unchanged.

Regression tests execute the actual view script in jsdom with a deterministic timer queue: three overlapping same-product renders and a subsequent rerender; fast product A→B navigation; leaving the product view before timers flush; recovery from three pre-existing duplicate accordions/schema scripts. All **three tests fail against the original script** and pass with the fix. Full suite **61/61 passed**; production build **11,399 pages / zero skipped**; `git diff --check` clean. These are local automated results, not a claim of a deployed fix or a new live Lighthouse measurement.

Opened **PR #64**: https://github.com/khatrihemant-commits/perfume-registry/pull/64 — implementation `72203bb3`, head `arena/06da88c2-perfume-registry` → `main`. Open/unmerged; awaiting checks and owner merge approval.

## 13. Restore recommendation section placement — 2026-11-07

Active branch `arena/6f8e8a64-perfume-registry`, based on merged PR #64 (`1061357c6e09dfb15aa764aaa31b46d269291135`, merged 2026-11-07T16:08:30Z). PR #64 regression/build and mobile/desktop CLS CI passed; Cloudflare build failed, production deployment unconfirmed.

Owner screenshots show “You May Also Like” above FAQs instead of an intact recommendation section. Verified code cause: FAQ insertion anchored to `relatedScroll` alone, between its heading and cards. Bundle insertion also relied on `previousElementSibling`, so inserting the FAQ changed the chosen anchor. PR #64 fixed duplication but did not cover this layout contract.

Changes:
- Wrap recommendation heading and horizontal card scroller together in `#pdRelatedSection` in the shipped product template. Insert FAQ before that complete section, not within it. Explicitly place/reposition the bundle before FAQ on every render, and remove stale bundles when the new product has no bundle. Order: bundle (if available), FAQ, complete recommendation section.
- Hide the entire recommendation section when rendering produces no cards; reveal it on a subsequent catalog-driven render with cards. No claim that screenshot alone proves why cards were absent.
- FAQ product names use existing brand-aware formatter; remove repeated “by [brand]” and appended full variant in visible questions and the matching authentication schema question. Keep the catalog name, including gift-set contents, intact.
- Extend FAQ regressions with shipped recommendation markup, checking heading/card containment, exact sibling order after repeated and cross-product renders, bundle removal, empty→populated recommendations, and bottle/gift-set question wording/schema.

Validation: all **64 tests pass**, production build **11,399 pages / zero skipped**, `git diff --check` clean. The **three new tests fail** with original view.js (and updated wrapper fixture), while the three existing duplicate-FAQ tests still pass: this demonstrates the distinct layout regression missed in PR #64. Local jsdom/build results only; no fresh live-browser/Lighthouse result claimed. Existing mobile/desktop CLS gate remains in PR CI.

Opened **PR #65**: https://github.com/khatrihemant-commits/perfume-registry/pull/65 — implementation `3e4bc23c`, head `arena/6f8e8a64-perfume-registry` → `main`. Open/unmerged; awaiting CI and owner merge approval.

## 14. Raw product video HTML shown as text — 2026-11-07

Active branch `arena/bf9a19ad-perfume-registry`, based on merged PR #65 (`23c465b158bc815bf02e750e73b439da796329fc`, merged 2026-11-07T16:18:00Z). PR #65 regression/build and mobile/desktop product CLS passed; Cloudflare build failed, deployment unconfirmed.

Owner screenshots show literal `<div id="productVideoSlot" ...>` and `<script src="/assets/product-gallery.js" defer>` near the footer. Verified cause: `_worker.js` called HTMLRewriter `before()` without `{ html: true }` for both injections, so workerd escaped the markup. Prior substring test passed even for escaped text.

Changes:
- Both Worker insertions explicitly use HTML mode. Product video slot starts hidden in Worker output and the static product generator.
- Reworked `assets/product-gallery.js` to check same-origin `/api/video` availability via HEAD before showing any button; missing media, wrong MIME, absent ID, network failure and playback errors remove the slot. Re-execution does not duplicate controls. Video streams through the media element on demand instead of whole-file Blob fetches/unreleased object URLs. Hiding pauses playback.
- `/api/video` now supports HEAD with the same availability/MIME behavior as GET and an empty success body; existing authenticated uploads, VIDEOS store, short-blob fallback and publishing APIs remain intact.
- SPA hero video checks now use the same-origin media API instead of a separate orders-api hostname; no videos/store functionality deleted merely because a screenshot showed a placeholder.
- Production workerd regression now parses HTML as DOM, asserts one actual hidden slot and executable gallery script, and rejects visible raw tags in body text. HEAD-present/missing cases verified. Three new jsdom tests cover unavailable videos, delayed controls, one on-demand streamed player, toggles/errors, re-execution and local API usage.

Validation: **67/67 tests pass**; production build **11,399 pages / zero skipped**; `git diff --check` clean. Temporarily removing only the two HTML-mode flags causes the workerd DOM regression to fail (then restored the fix). These are local automated results, not deployed/live verification. No assertion about which production products currently have video: missing media is removed at runtime. Existing product CLS CI retained.

Opened **PR #66**: https://github.com/khatrihemant-commits/perfume-registry/pull/66 — implementation `2f462dfa`, head `arena/bf9a19ad-perfume-registry` → `main`. Open/unmerged; awaiting CI and owner merge approval.

## 15. Image-first product media with inline video thumbnail — 2026-11-07

Active branch `arena/5e0b900a-perfume-registry`, based on merged PR #66 (`5967f4238c5a01a9a163822ad92b3e9d3f1c7508`, merged 2026-11-07T16:26:36Z). PR #66 regression/build and mobile/desktop CLS passed; Cloudflare build failed, production deployment unconfirmed.

Owner screenshots show a video replacing/cropping the hero image and a second player near the footer with an oversized Watch/Hide Video button. Requested photo by default, compact clickable video tile near/below image, video playback below rather than a distant footer block.

Verified causes: `assets/view.js` independently created an autoplay/loop/muted `pdVideo` and hid the packshot on canplay. `product-gallery.js` separately rendered a button/player in a Worker/generator slot before the footer. These two independent video presentations are now consolidated.

Changes:
- Removed the legacy autoplay hero-video path entirely. Product rendering delegates to one `initProductVideo(product)` controller; the packshot stays visible before and during playback.
- Added a media-column wrapper to SPA shell and static generator, preserving the two-column product layout. Worker now injects the hidden video slot immediately after the image wrapper (HTML mode retained); generator puts it in that same location instead of the footer.
- Compact keyboard-accessible product-photo thumbnail with a play overlay and “Product video” caption appears only after successful same-origin HEAD/video-MIME validation. No large Watch/Hide Video text button. No video element, video source or playback before a deliberate click.
- Click creates one controls-enabled inline player below the tile and calls play from that user action. Width stays within the media column; object-fit contain and max-height 480px prevent cropping/oversized presentation. Clicking tile again pauses/collapses; native controls remain available. Missing/error media removes its tile/player.
- Shared controller handles static initial load, SPA product changes, repeated renders and page exit. Abort stale availability checks, pause/remove old players, and prevent stale responses/duplicate controls. Tolerate older cached templates by creating a media-column wrapper if needed. Gallery script loads near end of body before app boot so SPA calls have the controller available.
- Extended real workerd DOM assertions for slot placement; video tests exercise actual product renderer, image persistence, no pre-click playback/player, tile/container placement, duplicate render, rapid navigation/stale responses and cleanup. Updated Worker mock for after() insertion.

Validation: **69/69 tests pass**; full production build **11,399 pages / zero skipped**; `git diff --check` clean. Local jsdom/workerd/build validation only, not live production measurement. Existing mobile/desktop product CLS CI retained. VIDEOS binding, upload/publishing, media HEAD/GET and unavailable-media cleanup preserved.

Opened **PR #67**: https://github.com/khatrihemant-commits/perfume-registry/pull/67 — implementation `24fc0cbb`, head `arena/5e0b900a-perfume-registry` → `main`. Open/unmerged; awaiting CI and owner merge approval.

## 16. Price-free videos and restored brand hub card — 2026-11-07

Active branch `arena/9023d630-perfume-registry`, based on merged PR #67 (`a40e3b940cbbf00edadc21e33d9099745d787eb0`, merged 2026-11-07T16:38:01Z). PR #67 regression/build and mobile/desktop CLS passed; Cloudflare build failed, deployment unconfirmed.

Owner approved price-free videos going forward, hiding outdated-price clips, and restoring the bottom brand hub card. Both admin canvas renderers baked product-price badges into clips; removed those badges and shipping dollar-threshold footer. Updated uploader attestation and removed product price from short enqueue URLs.

Existing clips have no trustworthy price-free metadata. Conservative migration (explicitly disclosed to owner): public media requires authenticated-upload `metadata.priceFree === true`; unverified legacy clips are hidden, not deleted, pending review/regeneration. No production inventory inspected or mutated. This is broader than hiding only individually confirmed mismatches. Screenshot CK 2.5 oz $19.99 matches this checkout's current catalog price, so do not label that particular clip currently outdated without evidence. Added `docs/price-free-video-policy.md` with scope, trusted attestation limitations, regeneration/review and cache/deployment boundaries.

Worker enforces price-free confirmation for video/short uploads, stores metadata atomically with bytes, serves verified fallback only, and prevents unverified queue publication without deleting skipped queue entries or blobs. MIME/auth/size checks and VIDEOS retained. Public video responses no-store; policy-versioned HEAD/media URL bypasses previously cached price-bearing media. Versioned gallery/view/CSS entry-point references prevent stale asset reuse.

Restored compact brand hub link after recommendations, matched only against configured brand names/aliases; handles empty recommendations, unknown brands, repeated renders and page exit without duplicate/stale cards. Dynamic text uses DOM textContent.

Validation: **71/71 tests pass** including real workerd/KV policy and retained-blob checks, safe fallback, queue safeguards, both canvas price-free guards/admin script syntax, brand card placement/matching/navigation and existing image-first/FAQ behavior. Build **11,399 pages / zero skipped**; diff check clean. No new live metric or production deployment claim.

Opened **PR #68**: https://github.com/khatrihemant-commits/perfume-registry/pull/68 — implementation `cb4a847a`, head `arena/9023d630-perfume-registry` → `main`. Open/unmerged; awaiting CI and owner approval. Migration warning: all unverified legacy clips hidden without deletion until reviewed/regenerated; no production media mutations performed here.

## 17. All-page Shop [Brand] directory and missing-video investigation — 2026-11-07

Active branch `arena/15d83d22-perfume-registry`, based on merged PR #68 (`c9772199c39ea14bda6e97791a39e9ee362bcae8`, merged 2026-11-07T16:50:02Z). PR #68 regression/build and mobile/desktop CLS passed; Cloudflare build failed, deployment unconfirmed.

Owner supplied a photo-only product screenshot, reported lost video changes and requested all-brand Shop [Brand] tiles at bottom of every page, referencing earlier PRs. Inspected current source and PR references (#19, #59, #68 via gh). #68 added one matching product-brand card, not a site-wide brand directory. Authored footer retained only a popular-brand subset. Do not claim a specific historical removal commit was established.

Video finding: image-first controller/compact thumbnail remain in source. The approved PR #68 metadata filter returns 404 for unverified legacy clips, causing the tile to disappear by design. Screenshot alone cannot establish production KV contents or deployed revision. Preserved that safety policy rather than silently re-enabling price-bearing media. Existing workerd/video tests still cover legacy suppression and a functioning verified clip/thumbnail. Restoring particular old clips needs actual review/regeneration and trusted price-free uploads; no production clips changed here. Added this distinction to docs/price-free-video-policy.md.

Directory changes:
- Added server-rendered responsive Shop [Brand] tile navigation before footer on public authored entry points, outside SPA view containers. Page without footer gets directory before closing body. No JavaScript required; preserves separate current-product brand card.
- Source is configured hub display names intersected with sitemap routes. Sitemap lists 25 brand routes but `/brand/mfk` redirects to `/brand/maison-francis-kurkdjian`; directory canonicalizes/deduplicates to **24 distinct brands**, alphabetical, avoiding duplicate MFK tiles and invented dead links.
- Shared `scripts/lib/brand-directory.cjs` plus idempotent build postprocessor injects the identical directory into all published HTML, including 11,399 generated products, nested shop pages and footerless discovery pages. Config parsed once per process; generated public artifacts remain ignored.
- Tests check every authored entry point, 24 unique canonical targets/labels, placement, JavaScript-free rendering, repeat-build idempotency, nested/footless HTML and actual workerd product response. Packaging isolation fixture updated for new postprocessor.

Validation: **73/73 tests passed**; build **11,399 product pages / zero skipped**, directory injected across **11,413 public HTML pages**; `git diff --check` clean. Existing product CLS CI retained. No new live measurements or production deployment claim.

Opened **PR #69**: https://github.com/khatrihemant-commits/perfume-registry/pull/69 — implementation `4866fb1b`, head `arena/15d83d22-perfume-registry` → `main`. Open/unmerged; awaiting CI and owner approval. Video replacement remains a media-review/regeneration task, not claimed completed by this directory PR.

## 18. Protected admin.html video regeneration — 2026-11-07

Active session branch `arena/dd62b499-perfume-registry`, foundation `3811fe9120ca6b8ff268850cc5cc8ae202d377ac` (catalog update snapshot containing the preceding storefront changes). Owner explicitly requested access to admin.html to regenerate videos after earlier public-route block prevented it. PR #69 had merged `54d0aaf36e02553997af446bcd4e8729eef7e23a` at 2026-11-07T17:03:36Z; its regression/build and CLS checks passed, Cloudflare build failed, deployment unconfirmed.

Changes:
- `/admin.html`, `/admin` and `/admin/` now show a server-side password login. Without ADMIN_PASSWORD configured, return 503/fail closed. Correct password issues a four-hour HMAC-signed Secure/HttpOnly/SameSite=Strict __Host cookie; browser does not receive/store the password in protected-studio mode. Explicit logout clears cookie. Existing trusted X-Admin-Password API tools remain supported.
- HTML packaged only under `public/_private/admin.html`; Worker denies external private-path requests (including encoded, slash and extensionless forms) before any asset fallback. Only authenticated Worker code reads it. Security requires existing `assets.run_worker_first: true`, and this private output must not be deployed as a standalone static site.
- Admin responses private/no-store/noindex/frame-blocked with restricted CSP. Browser cookie mutations require matching Origin. Bounded login form, hashed password comparison, best-effort five-attempt/IP/isolate throttle. No claim of durable/global brute-force protection: production WAF/Access rate controls recommended. Stateless token logout/rotation limits documented.
- Authenticated source opens directly in video studio, hides unrelated order/newsletter/outreach controls and does not call/send credentials to the external orders service. Existing price-free render/upload headers and signed-session authorization allow regenerated clips to restore the product's thumbnail. No production clip uploaded or marked safe here.
- Service worker bypasses admin/private paths and no-store/private responses, with cache version bump. Build publishes updated service worker/manifest so existing PWA clients can update. Private admin skipped by all-brand directory injector; public brand tiles preserved.
- Updated SECURITY.md, price-free policy and `docs/admin-video-studio.md` with owner setup/usage, secret/deployment requirements and operational limits. No secrets committed/requested in chat.

Validation: **77/77 tests pass** including real workerd login/private aliases/cookie upload/queue/CSRF/forged session/throttle/logout; jsdom direct studio bootstrap and no browser password persistence/external orders calls; service-worker bypass checks. Production build **11,384 product pages / zero skipped**, directory across **11,398 public HTML pages**; private admin packaged separately and public/admin.html absent. Current foundation catalog has fewer products than earlier PR builds; this task did not alter catalog data. Diff check clean. Actual browser WebM encoding, image-proxy availability, production secret configuration and deployment are not verified; existing mobile/desktop CLS gate remains in CI.

Opened **PR #70**: https://github.com/khatrihemant-commits/perfume-registry/pull/70 — implementation `c24bdf63`, head `arena/dd62b499-perfume-registry` → `main`. Open/unmerged; awaiting CI and owner approval. Requires successful deployment and configured ADMIN_PASSWORD secret; production regeneration not claimed completed.

## 19. Authentic brand tile wording and native admin login Forbidden — 2026-11-07

Active branch `arena/fe9fa4f9-perfume-registry`, foundation merged PR #70 commit `b2c79a195b94348ab49e768deccb5df350f07bd9` (2026-11-07T17:18:55Z). #70 regression/build and product CLS passed, Cloudflare build failed, deployment unconfirmed. Owner chose **Shop Authentic [Brand] Fragrances** and supplied a browser screenshot of Forbidden at `/admin/login`.

Changes:
- Changed all 24 brand directory tile labels to the exact requested wording in the shared generator and every authored public entry point. Build postprocessor applies it to generated products/nested pages as well. Canonical brand targets, heading and directory semantics unchanged. No SEO ranking promise.
- Reproduced native-form failure in real Chromium: admin `Referrer-Policy: no-referrer` makes browser POST Origin null; existing CSRF check then returns 403. API tests manually supplied Origin and therefore missed this browser behavior.
- Changed admin response referrer policy to same-origin, preserving strict Origin validation. Null and foreign origins remain rejected, including cookie media writes. Login failures now provide a retry form instead of a bare Forbidden page; GET/HEAD `/admin/login` redirects to admin entry point.
- Added portable `scripts/audit-admin-login.cjs` with actual HTTPS workerd server/native browser form and session/logout checks. The test reproduces old-policy null-Origin/403, then verifies fixed login/303, secure HttpOnly cookie, protected studio and logout on 127.0.0.1 and localhost. Synthetic local credentials only; no production traffic. Existing browser CI runs it before CLS. Updated unit/header/CSRF and tile label assertions; admin instructions explain refresh/retry.

Validation: **77/77 unit/integration tests pass**; all **three real Chromium 153 scenarios pass** (expected baseline failure + two fixed flows). Full build **11,384 products / zero skipped**, directory across **11,398 public HTML pages**; diff check clean. Local browser binary/libs installed only in ephemeral cache/tmp, not repository/dependencies. These results do not establish live production secret/deployment state or prove absence of any separate host/proxy issue.

Opened **PR #71**: https://github.com/khatrihemant-commits/perfume-registry/pull/71 — implementation `27c95627`, head `arena/fe9fa4f9-perfume-registry` → `main`. Open/unmerged; awaiting CI and owner approval. Native login fix verified locally, not yet deployed.

## 20. Restore full legacy admin dashboard — 2026-11-07

Active branch `arena/5d4b9dab-perfume-registry`, foundation merged PR #71 (`fbec637c1bc29a0e1f7dc8cbabd37d942d137ab0`, merged 2026-11-07T17:43:08Z). #71 regression/build and native login/product CLS checks passed; Cloudflare build failed, deployment unconfirmed.

Owner provided the old full admin.html and reported Orders/Newsletter were removed. Confirmed PR #70's protected bootstrap deliberately hid non-video controls and suppressed external data loading; that scope was too narrow for the owner's established workflow. Restored functionality into current code rather than replacing the whole file with older source (which would regress price-free videos, protected auth and the Forbidden/login fix).

Changes:
- Protected login opens the full Orders dashboard with all four tabs (Orders, Newsletter, Video Studio, Outreach), statistics and export controls visible. Retain order list/search, address/customer edits, status changes, tracking/carrier save, delete and CSV; newsletter list/count/refresh/CSV. Load catalog before financial calculations. Escape serialized order IDs in inline handler attributes.
- Same-origin `/admin/api/orders` (GET/POST/DELETE), `/admin/api/newsletter` (GET) and `/admin/api/prospect-creators` (GET) authenticated bridges reach the fixed existing orders service. Exact route/method allowlist, cookie-write Origin/CSRF checks, 1 MiB JSON update bound, structured order-id query forwarding, no arbitrary host/query proxy, no browser cookie/header forwarding, no following redirects, sanitized errors/private no-store response headers. Server-side ORDERS_ADMIN_PASSWORD optionally supplies separate upstream credentials, falling back to ADMIN_PASSWORD. Browser passwords remain unstored.
- Missing/rejected upstream credentials display a clear error rather than ending a valid local admin session. No upstream backend code/credentials were inspected or changed; no live customer data migrated or mutated. Production reachability/credential match remains deployment configuration.
- Preserve private admin page gate, signed cookie/login Origin fix, same-origin video API, price-free upload metadata/rendering and queue behavior. Correct stale queue UI wording that claimed price-bearing scheduled external publishing. Restored outreach still depends on the existing upstream prospector integration; no new YouTube/social publisher claimed.
- Updated security/owner docs to describe full dashboard instead of video-only mode.

Validation: **79/79 tests pass**. New workerd bridge tests cover auth, orders CRUD forwarding, newsletter/prospect routes, server-only separate credentials, cookie stripping, no-store/header stripping, CSRF, method/path limits, invalid JSON and upstream auth/redirect failures. jsdom exercises populated orders/stats, all tabs, newsletter, search, edits/tracking/status/delete and both CSV contents. Real Chromium 153 native HTTPS gate passes baseline reproduction plus two fixed full-dashboard login/data/tab/logout flows with mocked orders backend. Build **11,384 products / zero skipped**, directory across **11,398 public HTML pages**; diff check clean. No live production/admin API or video-encoding verification claimed. Browser assets stayed in ephemeral cache/tmp, not repo dependencies.

Opened **PR #72**: https://github.com/khatrihemant-commits/perfume-registry/pull/72 — implementation `71393212`, head `arena/5d4b9dab-perfume-registry` → `main`. Open/unmerged; awaiting CI and owner merge approval. Full-dashboard functionality restored in source/tests; live upstream credentials and production deployment remain unverified.

## 21. Actual YouTube Shorts uploads and reliable 30-day queue — 2026-11-07

Active branch `arena/37574cba-perfume-registry`, based on merged PR #72 (`9bec2ba93ed7c2732374f05e1ecc99a1bb5c8a74`, merged 2026-11-07T18:07:57Z). Prior regression/browser/CLS passed; Cloudflare build failed, deployment unconfirmed. Owner reported empty Shorts queue despite product attachment, requested 30 days of Shorts, #PerfumeRegistry branding, then actual YouTube posting with an existing Make.com workflow. YouTube/Make connectors returned unsupported; no account/scenario configuration or production posting performed.

Changes:
- POST /api/publish-next-short now refreshes server-side Google OAuth and sends a real multipart YouTube videos.insert upload. Requires YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN; visibility defaults private and supports explicit YOUTUBE_PRIVACY_STATUS. Price-free clips only; no Google credentials in browser.
- Queue removal happens only after confirmed YouTube video ID/receipt, not merely pressing Publish. Durable receipts permit dequeue retry without another upload; missing config/rejected/uncertain uploads retain queue. Persistent uncertainty marker blocks automatic retries after ambiguous outcomes. Local per-isolate lock is not distributed/exactly-once: Make must run one sequential schedule; KV limitations documented.
- Dedicated SHORTS_AUTOMATION_TOKEN bearer authorizes only publishing, not customer/admin endpoints. Make can POST at three America/New_York times per day, or existing workflow can watch YouTube uploads. No new Worker cron or Make webhook/scenario mutation implied. Added docs/youtube-shorts-setup.md with OAuth setup, private/public implications, quotas/account restrictions, request recipe and ambiguity recovery.
- YouTube metadata uses #PerfumeRegistry/#Shorts/#Fragrances/brand and product link, strips old RangOutlet naming from metadata fields, adds no product prices. Upload acknowledgement does not prove processing/public availability or Shorts classification.
- Shorts use unique clip IDs per enqueue (productId retained) so repeated products can produce 90 distinct queued clips; latest safe short pointer preserves product-page fallback. Product Render & Attach remains separate from batch enqueue.
- Batch UI validates 1–30 days, reports exact queued/failed totals and errors rather than blanket success, refreshes queue progress, and explains active-tab/several-minute rendering. Fixed async Promise executor that swallowed recording failures; added WebM codec checks, image failure/timeout, rendering timeout, frame error rejection and media resource cleanup. Publish button now explicitly says Upload Next Short to YouTube and uses an explicit button argument rather than global event.

Validation: **82/82 tests pass**. New workerd Google mocks verify token+multipart upload/branding/default privacy, unique queue entries, receipt replay, retained failures, ambiguous retry blocking, and automation scope. jsdom simulates full 90-clip enqueue plus partial failures. Existing auth/admin/image-first/price-free guards retained. Build **11,384 products / zero skipped**, brand directory **11,398 public HTML pages**; diff check clean. No real browser 90-video encoding run, actual OAuth/channel upload, Make schedule, production data mutation or live deployment claimed. Existing browser/admin/CLS CI remains enabled.

Opened **PR #73**: https://github.com/khatrihemant-commits/perfume-registry/pull/73 — implementation `3fdc70e9`, head `arena/37574cba-perfume-registry` → `main`. Open/unmerged; awaiting CI and owner approval. YouTube OAuth credentials/visibility and Make schedule remain owner setup; no live posting claimed.

### PR #73 pre-merge deployment blocker (owner clarification)
Owner confirmed existing YouTube credentials belong to orders-api, not perfume-registry. Inspected `_worker.js` upload helper and `wrangler.jsonc`: uploader reads local env secrets; orders bridge currently covers orders/newsletter only. Credentials are not inherited across Workers. Thus current production configuration would return 503 and preserve the queue, not upload. Documented blocker in setup guide. PR remains unmerged; need either secure local secret configuration or verified existing orders-api upload route/auth/source for a server-side bridge, followed by integration verification. No production upload attempted.

## Single-Short test queue UX (2026-11-07)
Branch arena/67649b87-perfume-registry. Owner screenshot shows updated uploader and queue zero: upload cannot proceed because product attachment is separate from Shorts enqueue. Added explicit Render & Queue 1 Test Short action using the existing price-free batch renderer with exactly one clip; uploading remains a separate confirmed action. Both rendering buttons disable during rendering to avoid overlapping canvas operations. Browser mock regression covers one enqueue plus existing 90-clip and failure reporting. Full suite: 82/82 pass; no live upload/real encoding verified.
During tests found a pre-existing plaintext ADMIN_PASSWORD in wrangler.jsonc; removed from tracked config (existing regression explicitly prohibits it). Owner must configure/rotate ADMIN_PASSWORD securely as a Cloudflare Worker secret; removed value must not be reused. No production credentials changed here.

## Backlink campaign continuation — 2026-11-07
Branch `arena/77360cec-perfume-registry`. Owner requested continuation of the existing repository backlink plan. Read workflow, kit and historical tracker. Added `docs/backlink-next-actions.md` with existing-lead priorities, publication verification and dated follow-up drafts; no duplicate new campaign or outreach sent. Normalized malformed five-column historical tracker rows to six columns while preserving dates/notes. Corrected Qwoted accepted-pitch classification: no published article URL recorded, so backlink unverified. Added evidence/measurement and eligibility gates; network access prevents external publisher/account verification. Validation: all tracker rows have six fields; documentation-only, no app/runtime changes.

### PR #76 pre-merge status preservation check
Compared `docs/outreach-tracker.csv` against fetched `origin/main`: no newer tracker updates there; retained all 16 historical entries, including later Stella email pitch, BBB registration request, Qwoted oud pitch and citation baseline. Retained Qwoted's original reported BACKLINK ACQUIRED status and platform URL with an explicit publication-unverified qualification instead of replacing the owner-reported result. Corrected remaining Basenotes column alignment. Validated all 16 entries parse into six columns. PR #76 remains open, not merged; no new external outcome claimed.

## Citation-readiness implementation — 2026-11-07
Branch `arena/a133f139-perfume-registry`, based on merged PR #76 foundation. Owner approved sequence: improve three guides, record baseline, pursue relevant coverage, retest consistently.

- Rewrote `how-to-spot-fake-perfume`, `perfume-vs-cologne`, and `best-winter-colognes-for-men` in authoritative assets/config.js. Removed definitive batch-code authentication, fixed wear-time promises and unsupported expert/testing language. Preserved original publication records and set actual revision date; winter title no longer claims ten tested picks. Removed mismatched La Force SKU; two remaining examples match catalog descriptions with commercial/testing disclosure.
- Added build-time full HTML output for those three English routes and GET/HEAD Worker serving independent of Accept/user-agent; canonical/Article metadata matches visible copy. A missing generated page or SPA fallback fails 503/noindex rather than silently serving the homepage. Build injects all-brand directory. Browser-rendered content uses the same edited data and exposes source notes. Other guide/Spanish routes and full admin remain unchanged.
- Scope-labeled FDA regulatory reference and IFRA concentration terminology reference; neither implies authentication certification, tested products, or fixed performance. Winter examples explicitly based on catalog, not independent reviews.
- Added ai-citation-measurement.md and 40 NOT_RUN baseline rows (five fixed prompts × four services × two sessions). Historical web-search sample is explicitly separate from direct assistant tests. No assistant tests, live deployment checks, new outreach, AI gains or acquired links claimed.
- Prepared relevant unsent editorial pitch and weekly retest protocol; appended owner-evidenced Qwoted identity verification and Basenotes post-deletion updates without deleting historical tracker entries. Fixed legacy Basenotes CSV column shift.
- Removed pre-existing plaintext ADMIN_PASSWORD and YouTube OAuth credentials from wrangler vars. They remain exposed historically; owner rotation and Worker Secrets configuration required. No live secrets mutated here. SECURITY.md records requirement.
- Tests: 85/85 pass; full build generated 11,384 products and three additional guide pages, 11,401 public HTML pages including brand directory. Further focused routing test verifies SPA-fallback rejection. Production SEO-SSR routing may be separately managed; deployed route ownership/parity remains a release gate, not a claimed result. Full Spanish/other-guide factual audit remains outside these three revised guides.

Opened PR #77 https://github.com/khatrihemant-commits/perfume-registry/pull/77 from `arena/a133f139-perfume-registry` to main, implementation `e883f082`. Open/unmerged, awaiting owner review and CI; release gates above remain. No deployment or citation uplift claimed.

## Ajayeb Dubai buying guide — 2026-11-07
Branch `arena/7122c4ef-perfume-registry`, based on merged PR #77. Owner confirmed inventory and approved a guide covering four People Also Ask questions. Catalog verified: original EDP 3.4 oz (568442), Portrait EDP 3.4 oz (565227), unboxed original EDP 3.4 oz (565963). Added `/guides/lattafa-ajayeb-dubai-scent-price-guide` using the audited static HTML pipeline plus browser guide data; no JavaScript needed for guide answers, product links or snapshot prices.

Sources checked via search extraction: https://lattafa.com/product/ajayeb-dubai/ (saffron/pineapple, Coffee Arabica/violet leaves, sandalwood/butterscotch/vanilla) and https://lattafa.com/product/ajayeb-dubai-portrait/ (orange/lemon, jasmine/mango/osmanthus, amber/sandalwood/musk/oud). Manufacturer note lists, not customer review anecdotes, support version distinctions. Guide labels note-based interpretation, no firsthand testing, no official confirmed dupe target on pages reviewed, and no universal best-smelling winner.

Prices come from products.json at build time, explicitly labeled catalog snapshots rather than live quotes; articles contain no hardcoded amounts. Test changes a catalog price to verify output follows it. Includes exact packaging labels, checkout caveat, commercial disclosure, source links, canonical and matching Article metadata. Added English sitemap and llms discovery without inventing a Spanish translation/hreflang; language coverage test now requires explicit English-only opt-out for this guide only. Preserved other guide counts and all-brand directory.

Validation: 86/86 tests pass, full build succeeds: 11,384 products, 11,402 public HTML pages, four audited guide pages. Build-only indexing marker and unrelated sitemap date churn restored. No production deployment, AI citation, outreach, live price or Google rich-result guarantee claimed. Production route ownership remains the existing deployment gate.

Opened PR #78 https://github.com/khatrihemant-commits/perfume-registry/pull/78, implementation `5d29e769`, head `arena/7122c4ef-perfume-registry` → main. Open/unmerged, awaiting owner approval and CI; production/deployment limitations above remain.

### PR #78 addition: Calvin Klein People Also Ask guide
Owner requested all four Calvin Klein questions in screenshot. Added `/guides/calvin-klein-perfume-best-popular-beauty-guide` to the same PR, shared audited HTML build/routing, English sitemap and llms discovery. Answers popularity without inventing current market sales rankings, uses official CK history/CK One EDT description for brand context, and frames Beauty assessment as source-based rather than firsthand testing. Sources: https://www.calvinklein.us/en/about-us.html ; https://www.calvinklein.us/en/men/fragrance/fragrance/ck-one-gift-set/3616307510509.html ; https://www.fragrancex.com/products/calvin-klein/beauty-perfume . Beauty retailer FAQ/table differ: article explicitly discloses note-pyramid inconsistency instead of presenting exact placement as settled fact.

Verified product links: CK One EDT 6.6 oz 400500; Beauty EDP 1.7 oz 476602 and 3.4 oz 465186. Catalog-derived snapshot prices and checkout caveats preserved. Explicit English-only addition, no invented Spanish translation. Tests 87/87 pass; full build succeeds with five audited guides, 11,403 public HTML pages, 24 canonical brand hubs. Unrelated sitemap date churn/indexing marker restored. No deployment or AI-citation gains claimed; PR #78 remains open/unmerged.

### PR #78: original Calvin Klein question expansion
Owner requested unique writing using additional question themes, not copy/paste of supplied search summaries. Expanded existing guide to nine question-led sections (original four plus longevity, unisex labeling, version-specific scent differences, application, ingredient precautions). Wrote new explanatory copy and a practical comparison method; did not reproduce supplied paragraphs or Google Shopping tracking links. No third-party plagiarism scanner was run and no absolute uniqueness certification is claimed.

Retained no-hands-on-testing disclosure; rejected brand-wide guaranteed 3–6/6–8 hour ranges, universal best claims, and blanket natural/high-grade ingredient safety assurances. Distinguished CK One, retailer-described CK Be and specifically Obsession EDP for Women instead of mixing Obsession/Euphoria/Elixir variants. Application includes fabric/skin/label precautions; FDA context is not product-specific certification or medical advice. Added scope-labeled references for CK Be, official Obsession for Women, FDA fragrance sensitivity and IFRA terminology. Sources researched through search extraction; not a laboratory review.

Validation: 88/88 tests pass; full build succeeds, five audited guides and 11,403 public HTML pages with brand directory. New test covers all five additional visible headings, qualification language and source links. Build-only marker/unrelated sitemap churn restored. Same PR #78 remains open/unmerged; no live deployment, ranking or citation claim.

### PR #78: whole-library retrieval and FAQ ownership
Owner requested checking brand FAQ duplicates and improving all guides for AI citation. Audit found 25 enumerable brand sets/125 FAQs, with MFK duplicating the canonical Maison Francis Kurkdjian set. Canonicalized to 24 brands × 5 = 120, preserved non-enumerable browser alias and existing redirect; regenerated edge data. Calvin Klein hub answers now cover catalog decisions separately from the long-form guide. Initial audit: 53 cross-page repeated questions (including alias), zero within-page repeats. Reviewed 48 guide duplicates: consolidated 47 into answer-owner links, kept one product-specific comparison as an explicitly contextual question rather than merging unrelated products. Conflict originals/resolutions archived. General spray and low-price authenticity questions point to their topic guides; unsupported conflict/compliment answers corrected. Build audit now fails normalized exact-question ownership duplicates; current count zero within/across canonical brand and guide FAQ arrays. Semantic/template reuse is separately reported, not disguised with synonyms.

Extended build/rendering/Worker manifest to all 189 English guide URLs, including three legacy view.js records. Preserves original body content, visible tables, unique FAQ schema, source notes, links and publication dates. Unknown slug returns 404/noindex; missing manifest/page or SPA fallback returns 503/noindex; same GET/HEAD route behavior for crawlers and users. All pages receive brand directory; five content-reviewed pages retain audited-v1 status, others readable-v1 and visible pending-review disclosure. Manifest/generated pages stay in ignored public output.

IMPORTANT LIMIT: 115 brand-swapped body-template candidates and 184 legacy guides require substantive source/factual review (181 configured plus three older guides). Technical readability is not proof of accuracy, uniqueness, AI citation or ranking. Did not bulk paraphrase articles, invent expert tests/references, or certify plagiarism-free content. Report/next queue: docs/guide-library-readiness.md, docs/guide-library-audit.json. Spanish records and separately managed SEO-SSR routing remain deployment/parity gates.

Validation: 90/90 tests pass; full build generates 189 guide HTML pages, 11,384 products and 11,587 public HTML pages with 24 canonical brand directory tiles. Indexing marker and unrelated sitemap churn restored. PR #78 remains open/unmerged; no actual external AI baseline sessions, outreach sends or deployed verification.

## arena/3263c826-perfume-registry — competitor links and complete Spanish guide coverage

Foundation: main merge `d2b2fd29b93af02fc2aec0e4c8025c39dd20fd99` (PR #78). This branch does not imply a production deployment.

- Removed FragranceX source links from the CK guide and rewrote dependent Beauty/CK Be claims rather than leaving unsupported note pyramids. Retained own CK One and both Beauty shopping links in English and Spanish.
- Added complete Spanish articles, unique canonical paths, schema, FAQs/tables/source sections, and listing entries for all 189 guides, including the three legacy articles and two previously English-only guides. Localized 131 older paths and preserved them as redirects.
- Added all 378 canonical guide URLs to both sitemap files with reciprocal alternates. Added `/sitemap` → `/sitemap.xml` redirect.
- Added strict exact-text translation synchronization to the build and general Spanish SEO generator; missing translations block generation rather than falling back to English. Preserved 22,777 unrelated shard records, verified against baseline. Added competitor-link filtering and regression coverage.
- Translation is machine-assisted with targeted manual overrides; 184 legacy guides still need factual review and 115 template candidates remain. No claim of full human translation review, deployed availability, indexing, or AI citations.
- Local validation: full build passed (189 guides, 11,350 products, 24-brand directory across 11,553 HTML pages); deterministic shard/sitemap regeneration verified. Final test totals and PR link recorded below when published.
- Detailed coverage and maintenance workflow: `docs/guide-spanish-coverage.md`.
- Final local regression suite: **93/93 passing**. Existing skipped-translation diagnostics for unrelated brand text are retained; all 3,538 collected guide strings are covered by the dictionary/overrides.
- Published **PR #79**: https://github.com/khatrihemant-commits/perfume-registry/pull/79 — “Complete Spanish coverage for 189 guides and remove competitor backlinks”. Implementation commit `35348d7c`. Awaiting user merge authorization; not merged or verified deployed.

### PR #79 follow-up — Spanish guide outbound-link verification

User requested confirmation that Spanish articles link to Spanish pages/products. Audited every anchor in all 189 canonical Spanish article records: **788 internal Spanish links**, including **356 Spanish product links**, **189 explicitly labeled English-language switches**, and **10 external primary-source links**. Zero unintended English internal links and zero missing Spanish destination records. Added a regression test requiring Spanish internal paths and existing destination records; only the explicit `lang="en"` language switch may point to its English counterpart. External source references retain their original publisher URLs. This verifies generated content locally, not deployment.

## arena/0afedd06-perfume-registry — original English/Spanish Creed guide

Foundation: latest main merge `ddac6db0357cc5964b90640094265aa4eb16057c` (PR #79). User requested the same question-led guide exercise for Creed in both languages.

- Added eight original Creed buying answers: Aventus scent, value, other Creed names, wear time, batch discussions, wearers, application/storage, and daily/office/evening selection. Consulted the official Aventus article, current US Aventus product page and brand care FAQ. Replaced the supplied composite note pyramid with the current manufacturer list; no forum text, Google Shopping links or competitor retailer backlinks copied.
- Added independently written Spanish equivalents and localized canonical route `/es/guias/perfumes-creed-aventus-aroma-precio-y-como-elegir`; own catalog links stay in the appropriate language. Both new canonicals are in both XML sitemaps and the guide discovery lists.
- Retained own catalog-only purchase links: Aventus bottle/sample, Green Irish Tweed sample, Silver Mountain Water bottle/sample, Viking and Aventus Cologne. Prices are build snapshots, not promises; Absolu Aventus mention explicitly does not imply stock.
- Corrected five existing Creed brand FAQ answers to remove unsupported price, performance, batch and clone/authenticity guarantees. Preserved question ownership and regenerated the edge FAQ module. No exact within/cross-page FAQ question duplicates (24 brands, 120 FAQs).
- Library now 190 guides per language, six focused guides reviewed against scoped sources; 184 legacy guides and 115 template candidates still need editorial work. No plagiarism-scanner, hands-on-test, live-deployment, indexing or citation guarantee.
- Local full build passed (190 readable guides, 24-brand directory across 11,554 HTML pages). All 3,578 collected guide strings have exact translations; no missing Spanish destination records. Final test totals and PR recorded below.
- Source review/limitations: `docs/creed-guide-review.md`. No authorization to merge this new work yet.
- Final local regression suite: **97/97 passing**; full build passed. Changes await PR review and explicit merge authorization.
- Published **PR #80**: https://github.com/khatrihemant-commits/perfume-registry/pull/80 — “Add original English and Spanish Creed buying guide”. Implementation commit `724e65ed`; awaiting user merge authorization. Not merged or verified live.

## arena/7f282b52-perfume-registry — all-guide Spanish 404 investigation and delivery hardening

Foundation: merged PR #80/main commit `a7042756c5cb353e96a3247a8fe5950ce1de406d`. User requested investigation for every guide, not just Creed.

- Public retrieval returned rendered Creed/CK articles with SPA/mixed-heading content; no raw-header/status all-guide live audit was possible, so a persistent 404 and its root cause are not asserted reproduced. GitHub now reports a **successful main Cloudflare build** for that merge commit (build `f510bdac-b908-42a2-a522-8b2d164ee962`, version `5c02ee5a-deea-4f09-a3ba-bf5b86c46682`), superseding earlier PR-check failures but not proving route correctness.
- Added 190 standalone Spanish guide assets plus listing, with full translated content, canonical/alternates/schema and no SPA scripts. Shared origin/SEO adapter validates the exact page before serving; missing, wrong-page or shell assets return 503/noindex/no-store, while unknown URLs remain 404. Regenerated reviewed separate and staging candidates without deploying them.
- Localized the brand directory's destinations on Spanish HTML while preserving required anchor labels. Build now checks all 380 canonical article assets, both sitemaps and Spanish internal destinations. Added real generated-file Worker GET/HEAD regression coverage for all 190 Spanish routes, legacy redirects and injected asset faults.
- Main-push indexing workflow now performs the exhaustive public-domain guide audit after deployment-marker waiting and before search submission. External SEO Worker route/version reconciliation remains a release gate; no live Cloudflare configuration was modified and no production success is claimed.
- Details/release commands: `docs/guide-route-delivery.md`. Existing 184-guide factual-review and 115-template backlog unchanged. Final validation totals and PR recorded below.
- Final local validation: **99/99 tests passed**; full build passed with 190 English articles, 190 standalone Spanish articles plus listing, 24-brand directory across 11,745 HTML files, and all 380 canonical guide assets/sitemap pairs validated. No generated public files or local dependency/runtime artifacts committed. Awaiting review/merge and public deployment audit.
- Published **PR #81**: https://github.com/khatrihemant-commits/perfume-registry/pull/81 — “Harden all 190 Spanish guide routes and audit deployed guide coverage”. Implementation commit `8a6bba50`. Awaiting explicit merge authorization and subsequent public-domain verification; not claimed deployed.

## arena/7cc3efed-perfume-registry — original Hermès and Cartier guides in English/Spanish

Foundation: merged PR #81/main `8a89d3fd5f9e94e5f333391c60c171c6ebf32124`. User requested separate English/Spanish HTML articles answering supplied Hermès and Cartier buying questions.

- Added two independently authored eight-question articles with matching visible FAQ/schema and manually written Spanish counterparts: Hermès (Terre, H24 editions, Barénia, style, blind buying, performance, value, occasions) and Cartier (La Panthère/Baiser Volé, Déclaration/Pasha, value, hype, reformulation, heat/humidity, bestseller/preferences and luxury suitability).
- Consulted manufacturer references, corrected version conflations, and scoped claims: current Terre EDT grapefruit/cedar/flint; different H24 EDT/EDP descriptions; Déclaration EDT versus EDP; packaging/refill changes not proof of reformulation. No guaranteed hours, all-natural/safety promises, copied forum text, unmeasured popularity/hype claims or invented Cartier perfumer employment.
- Four standalone HTML canonicals, localized internal/product links, both XML sitemap entries and reciprocal alternates. No invented Hermès/Cartier hub URLs: neither currently exists in the canonical hub configuration. Own SKU listings and catalog CTA only; manufacturer references support descriptions, not shopping CTAs.
- English routes `/guides/hermes-perfume-terre-h24-barenia-buying-guide` and `/guides/cartier-perfume-la-panthere-declaration-buying-guide`; Spanish routes `/es/guias/perfumes-hermes-terre-h24-barenia-como-elegir` and `/es/guias/perfumes-cartier-la-panthere-declaration-como-elegir`.
- Validation: **102/102 tests passed**; full build passed with 192 English/192 Spanish articles, 384 canonical guide asset/sitemap URLs and 24-brand directory across 11,749 HTML files. All 3,643 collected strings translated; deterministic synchronization verified. 22,777 unrelated shard records unchanged. 24 brand FAQ owners/120 brand FAQs preserved; exact duplicate questions zero.
- Source scope and SKU evidence: `docs/hermes-cartier-guide-review.md`. Eight focused guides source-reviewed; existing 184-guide factual-review/115-template backlog unchanged. No external plagiarism certification, native-speaker certification, wear tests, deployment/indexing/citation guarantee. Awaiting PR review and explicit merge authorization.
- Published **PR #82**: https://github.com/khatrihemant-commits/perfume-registry/pull/82 — “Add original bilingual Hermès and Cartier question-led guides”. Implementation commit `74e7c802`. Awaiting explicit merge authorization; no claim of deployed/live availability.

### PR #82 merge confirmation (carried forward onto the new working branch)

PR #82 was merged with the user's explicit authorization despite its failed Cloudflare PR build check; regression/CLS checks were successful. Merge commit `824afa70f8bac67cab2bd354607d953179e57d75`, GitHub timestamp `2026-11-08T13:01:08Z`. The post-merge note was previously recorded on the old branch (`65a5a5ff`); this entry preserves the outcome in the current branch's history. Main deployment/public HTML availability remains unverified.

## arena/8932fcbd-perfume-registry — Dior and Tom Ford bilingual guides

Foundation: PR #82 main merge `824afa70f8bac67cab2bd354607d953179e57d75`. User requested the same separate English/Spanish HTML exercise for Dior and Tom Ford using the supplied common-question themes.

- Added two original eight-answer articles, manually authored Spanish equivalents and all four standalone canonical pages. Source, route and SKU evidence: `docs/dior-tom-ford-guide-review.md`.
- Dior: distinct Miss Dior editions and older-name cautions; Roller-Pearl format; no all-day promise; Grasse provenance scope; qualified ingredient/gluten and animal-policy statements; catalog starting points rather than invented sales rankings; gift and fake-bottle checks.
- Tom Ford: specific scent directions, collection/value distinctions, variable performance, gender labels versus preference, subjective compliments, Neroli Portofino for citrus exploration and occasion decisions. Tobacco Vanille remains a manufacturer reference, not an invented inventory item.
- Narrowly corrected ten existing Dior/Tom Ford hub FAQ answers that contradicted these limits; retained all 24 brand owners/120 questions and zero exact question duplicates. Localized hub/product links and existing generic authenticity answer ownership preserved; no competitor shopping backlinks.
- Updated both XML sitemaps, English/Spanish guide discovery, Spanish routes/records and llms links. Total 194 guide pairs/388 canonical guide URLs; ten focused guides source-reviewed. Remaining 184 factual reviews/115 template candidates are not certified by this work.
- Final local validation: **105/105 tests**, full build with 11,753 HTML files, 3,714 strings/zero missing translations, identical repeat synchronization, 22,777 unrelated shard records unchanged. No deployment, indexing, citations, external plagiarism or native-language certification claim.
- No merge authorization for this work yet; open a PR for review and ask before merging.
- Published **PR #83**: https://github.com/khatrihemant-commits/perfume-registry/pull/83 — “Add original bilingual Dior and Tom Ford fragrance guides”. Implementation commit `03a7414a`. Awaiting user merge authorization; not merged or verified deployed.

### PR #83 confirmed merged — carried forward onto the new branch

GitHub confirms PR #83 **MERGED** at `2026-11-08T13:56:41Z`, merge commit `54d37f377c31b0b81f81e82d804cc9155078af31`. The user explicitly authorized proceeding despite the failed Cloudflare Workers PR build after disclosure; regression and product-CLS checks passed. A previous post-merge log push on the old branch was rejected; this entry permanently carries the verified outcome into the new branch. Subsequent main deployment/public-page availability has not been verified.

## arena/1660c4bc-perfume-registry — 27-brand bilingual question guides

Foundation: latest fetched main `54d37f377c31b0b81f81e82d804cc9155078af31` (PR #83). User requested the same separate English/Spanish HTML exercise for 27 specified brands. No new merge authorization is implied by authorizing PR #83.

- Added all 27 requested eight-answer guides and manually authored Spanish equivalents: 54 new standalone HTML pages, 216 question/answer pairs per language. Exact routes, 49 unique primary-reference URLs and 85 actual selected products are recorded in `scripts/brand-question-guide-manifest.json` and `docs/brand-question-guides-review.md`.
- Covered edition distinctions, scent directions, value, performance uncertainty, occasion/preferences, gifting/format checks and each supplied topic where supported. Did not adopt unsupported fixed hours, current bestseller/compliment rankings, ingredient safety, clone-equivalence, founder-history or inventory claims from the outlines.
- Qualified 95 conflicting existing answers for the 19 requested canonical hubs. All 24 brand owners/120 questions preserved, zero exact question duplicates. Eight requested brands lack canonical hubs and use the real shop plus exact product links; no hub URLs invented. Spanish internal purchase links remain Spanish; no competitor shopping backlinks.
- Updated guide discovery, Spanish route/translation records, both XML sitemaps with reciprocal alternates and llms discovery. Total 221 bilingual guide pairs/442 canonicals; 37 focused guides reviewed. Remaining 184-guide factual-review and 115-template backlog remains explicit.
- Final validation: **135/135 tests**, full build with 11,807 HTML files, 4,357 guide strings/zero missing translations, repeat synchronization identical, 22,777 unrelated shard records unchanged, all 191 existing config guide objects unchanged. Source-review notes document initial failed tests and fixes; no external plagiarism/native-language certification, deployment, indexing or citation guarantee.
- Work remains for PR review and explicit merge authorization; no production deployment claim.
- Published **PR #84**: https://github.com/khatrihemant-commits/perfume-registry/pull/84 — “Add bilingual question-led fragrance guides for 27 brands”. Implementation commit `2f4ed6d6`. Awaiting review and explicit merge authorization; not merged or verified deployed.

### PR #84 confirmed merge — carried forward to the new working branch

PR #84 merged at `2026-11-08T14:33:18Z`, commit `3c9458bf332468e28332671283e7ff3fbf1e0fd5`. The user explicitly authorized proceeding after disclosure of the failed Cloudflare Workers PR build (`90a44db9-6537-44f8-a6a8-8a393d2afbcb`); regression and product-CLS checks passed. Post-merge documentation was recorded on the old branch (`5d92c4a8`); this entry carries the outcome forward. Live deployment of the 54 new pages remains unverified.

## arena/d022c518-perfume-registry — all-guide language-specific sitemaps

User requested every English and Spanish guide URL in `sitemap.xml` and `sitemap-es.xml`, respectively, for Google submission. Foundation: PR #84 main merge `3c9458bf332468e28332671283e7ff3fbf1e0fd5`.

- Audited all 221 guide pairs, including three legacy articles. Both language URLs were already in both files; now each guide `<loc>` is organized into its respective language sitemap: 221 English in `sitemap.xml`, 221 Spanish in `sitemap-es.xml`.
- Preserved reciprocal English/Spanish hreflang alternates on every guide entry. No missing, duplicate, extra or alias guide locations; non-guide sitemap entries unchanged. Both XML URLs remain declared in robots.txt.
- Updated both generators, the standalone route build audit and existing tests to enforce the language-specific policy on future builds. Added XML namespace/exact-set/alternate/robots regression tests.
- Final full build passed; **137/137 tests passed**. Both built XML copies match source; repeat regeneration identical; all non-guide URL blocks preserved. Initial old mixed-language count assertion was corrected without removing its non-guide coverage check.
- Details and submission instructions: `docs/guide-sitemap-audit.md`. No live-deployment verification, Search Console submission or indexing guarantee. Awaiting PR review and explicit merge authorization.
- Published **PR #85**: https://github.com/khatrihemant-commits/perfume-registry/pull/85 — “Ensure complete language-specific English and Spanish guide sitemaps”. Implementation commit `dc0a2c9f`. Awaiting explicit merge authorization; not merged or verified deployed.

### Footer contact-only follow-up

User requested only a bottom Contact-section update: added “Hannah Khatri, Customer Specialist” and clickable `hannah@perfumeregistry.com` alongside the existing `support@perfumeregistry.com`. The phone number/link and exact “24/7 Email Support” phrase remain unchanged. Targeted assertion verified that removing the two new list rows reproduces the previous `index.html` byte-for-byte. No other page sections changed; no merge or deployment performed.

## arena/c0ec7a52-perfume-registry — sitemap-count investigation and canonical coverage repair

User supplied Search Console screenshot (11,607 / 22,995, both Success), asked why counts decreased, and requested missing URLs be fixed. Foundation: PR #85 main merge `ecf3352f5627bd398c1227f6cc5964507e2df1ff`.

- Compared complete XML sets with fetched PR #84 foundation. Each file decreased by 221 opposite-language guide entries; combined unique set stayed 23,220, with zero URLs lost and no product removals. All 221 guide pairs and 11,350 products in each language are covered.
- Found five English canonicals missing only from the English file, not absent from both: `/guides`, `/privacy`, `/terms`, `/brand/dolce-and-gabbana`, `/brand/mont-blanc`. Added all five with alternates. Main file becomes 11,612; Spanish remains 22,995 unchanged. Canonical coverage fill-in and all-indexable-route/product tests prevent recurrence.
- Normalized brand aliases for the existing 24-tile builder; no hub or duplicate tile added. Final build and **138/138 tests passed**, XML locations unique and repeated regeneration stable. Restored deployment marker before commit.
- Both public sitemap URLs returned content through the page-retrieval tool; its partial extracted output is not a full raw-XML validation. PR #85 production Cloudflare build is now confirmed successful. Its separate submission workflow failed at the post-deployment guide verification step; detailed log retrieval failed, so cause and live page health remain unverified. Details: `docs/sitemap-count-investigation.md`.
- No merge/deployment/Search Console submission performed for this follow-up. Counts reflect sitemap discovery, not proof of indexing. Awaiting PR review and explicit merge authorization.
- Published **PR #86**: https://github.com/khatrihemant-commits/perfume-registry/pull/86 — “Audit sitemap count decrease and add five missing English canonical entries”. Implementation `0c2f789b`. Not merged/deployed; awaiting explicit authorization.

## arena/e1a91960-perfume-registry — standardize shipping and returns

User selected **B: standardize shipping/return** only. Based on PR #86 foundation (`8ed141140b4cc17666c0820fa8fb96c33c268534`); fetched `origin/main` and confirmed no newer commits to incorporate.

- Standardized detailed policies: standard US shipping free on orders of **$50 or more**, otherwise **$7.95**; handling **1–2 business days**, transit **3–5 business days** (separate windows, not guaranteed total delivery in 3–5 days).
- Standardized return eligibility: **unopened items within 30 days of delivery**; **customer pays return postage**; contact `support@perfumeregistry.com` to initiate. Removed “Free Returns” and unrestricted/all-order money-back wording. Brief banners retain concise summaries; detailed policy/FAQ/accordion content supplies conditions.
- Updated homepage/static SPA shells, product/collection FAQs and FAQ schema, product generator, client and retained SEO-worker variants, and machine-readable catalog wording. Updated exact Spanish dictionary keys, reviewed policy translations, and regenerated the affected Spanish SEO records.
- Corrected two inconsistent offer-schema paths: legacy client schema previously always advertised free shipping; static product generator always advertised $7.95. Now use the inclusive $50 threshold; retained SEO-renderer variants also use price-dependent rates. Existing active worker and Spanish offers already used correct rates.
- Added five regression tests covering policy surfaces, Spanish generated routes, FAQ source consistency, generated product offers and runtime client schema at **$49.99 / $50.00 / $50.01**.
- Initial regression run exposed an unrelated stale catalog-count assertion (11,350 expected versus **11,341** in the existing checked-in catalog). Replaced the hardcoded number with catalog size/unique-slug sanity checks, retaining exhaustive coverage of every current catalog product in both sitemaps. No products, prices, or sitemap entries changed for this task.
- Final validation: **143/143 tests passed**; full `bash build.sh` passed (11,341 product pages, zero skipped; 221 guides per language); `git diff --check` passed. Restored generated deployment marker after builds. Existing guide editorial flags remain outside this task.
- Scope excludes ratings/reviews, scent notes/longevity, authenticity claims, checkout/payment logic, and broader route-rendering investigations. No production deployment, live-policy verification, or merge performed; awaiting PR review and explicit merge authorization.
- Published **PR #87**: https://github.com/khatrihemant-commits/perfume-registry/pull/87 — “Standardize English and Spanish shipping and return policies”; implementation `de55f1f9`. Not merged; awaiting explicit authorization and CI results.

## arena/a01c4af3-perfume-registry — route rendering investigation

User requested **3. Investigate live-page rendering**. Investigation only; no storefront fixes or deployment authorized/performed in this turn.

- Added reproducible local Worker + built-assets + checked-in rewrite audit: `scripts/audit-route-rendering.cjs`; saved 14-route initial/hydrated, GET/HEAD and browser/Googlebot-agent results in `docs/route-rendering-audit-results.json`.
- Detailed evidence, limitations and proposed repairs: `docs/route-rendering-investigation.md`. English policy/product initial HTML depends on client hydration; shared H1 normalization demotes active-route headings; unknown English route status and product HEAD differ from expected 404 behavior; Spanish non-guide HEAD reproduces 500 locally. These are source/local findings, not live raw-HTTP or actual Google-rendering confirmation.
- Live extraction confirmed updated shipping wording on both sampled policy URLs and complete English/Spanish Hermès guides. Extraction includes hidden SPA content and does not expose authoritative status/headers; no blanket Google indexing claim made.
- GitHub confirms PR #87 production Workers build SUCCESS. Submissions run `42505064950`, job `128805817408`, failed at live guide verification after deployment wait/offline build succeeded; submission steps skipped. Detailed log retrieval failed (results-receiver EOF), exact failing guide remains unknown. No artifact was listed; did not invent a root cause.
- Full build passed; restored deployment marker. Local audit completed twice with consistent statuses and no reported jsdom hydration errors. Browser/Googlebot-agent initial HTML matched for all samples. jsdom is explicitly not a real browser or Google's renderer. No merge/deployment performed.
- Final validation: **143/143 existing tests passed**, full build passed, `git diff --check` passed. Investigation report/tool/results are saved on the active branch; no PR or storefront implementation changes were made.

### Route-rendering implementation follow-up

User authorized fixing route/status handling, initial content and heading preservation, then production/raw HTTP/browser/Search Console validation.

- Implemented English route-aware initial main content, title/canonical/robots/alternates and product/catalog links; unknown English routes now return genuine 404s with GET/HEAD parity. Spanish non-guide HEAD renders from a GET shell before stripping body. Catalog failures return 503. Retained full SPA views, admin/payment/video behavior and French routing.
- Removed destructive H1 demotion; fixed URL-language synchronization on SPA navigation. Retained reproducible Spanish/staging worker candidates.
- Added strict exact-SHA deployment gating (old gate accepted any nonempty HTTP 200), structured guide-audit diagnostics, raw production HTTP auditing, real Chromium local/live auditing, and read-only indexed Search Console API evidence using the existing CI secret. Added production validation workflow and PR mobile/desktop browser checks; failed evidence is uploaded, not hidden.
- **148/148 tests passed**. Full build passed (11,341 products, zero skipped; 221 guides/language). Real Chromium 153.0.8010.0 passed **35 mobile + 35 desktop checks**, including JS off/on, SPA transitions, English/Spanish and switching back to English. Local raw/HEAD audit passed. Details: `docs/route-rendering-fix.md`; before/after and browser results saved separately.
- Production validation of the repair remains pending approved merge/deployment. Sandbox production networking is restricted; Search Console connector unsupported and existing CI credentials are not exposed locally. Local API attempt correctly reports SKIPPED. API inspection is indexed-only; manual Search Console “Test live URL” remains outstanding. No claim of completed live/Google rendering verification, ranking improvement, or indexing guarantee.
- Published **PR #88**: https://github.com/khatrihemant-commits/perfume-registry/pull/88 — “Fix initial route content, GET/HEAD status handling and heading preservation”; implementation `f8f057c5`. Awaiting CI and explicit merge authorization. No merge/deployment or completed production/Search Console rendering verification claimed.

## arena/eea894fd-perfume-registry — collection missing-image merchant entries

User supplied Search Console screenshot for `/shop/unisex-fragrances`: Missing field "image", repeated 4711 entries, 200 rows. Foundation: PR #88 merge `e1a7067068a53c32a21518979875882f52e2e4db`; fetched main, no newer commits to incorporate.

- Confirmed collection JSON-LD emitted the same 100 nested Product/Offer entities twice, without image. Catalog image fields are populated for all 11,341 current records; issue is collection schema emission, not evidence of missing on-screen images.
- Repaired collection semantics: one identified ItemList referenced from CollectionPage; names, real catalog images and product links included; no nested merchant Product/Offer duplicates on category/brand pages. Individual product Product/image/Offer markup unchanged. No products, prices or UI images removed.
- Deduplicated slugs, accurate listed-item count, safe image URL checks, shared names avoiding `4711 4711`, and mapped Spanish collection/product URLs. No invented fallback images.
- Added five regression tests. **153/153 tests passed**, full build passed (11,341 products, zero skipped; 221 guides/language), diff whitespace check passed. Restored deployment marker after build.
- Details and post-deployment verification steps: `docs/collection-schema-image-fix.md`. No merge/deployment or Google Validate fix completed; unsupported Search Console connector and historical screenshot do not establish live clearance. Awaiting PR review/explicit merge authorization.
- Published **PR #89**: https://github.com/khatrihemant-commits/perfume-registry/pull/89 — “Fix missing-image merchant errors from duplicate collection Product schema”; implementation `969d11a2`. Awaiting CI and explicit merge authorization. Not merged/deployed or verified cleared in Search Console.

## arena/335f27c8-perfume-registry — remove static collection Product declaration

User authorized removing the additional `ldStaticProductSchema` declaration supplied from Google's rendered HTML. Foundation is PR #89 merge `61d4b9679d68d3cd00c769b325f3515480ca1074`; fetched origin/main and found no newer commits to incorporate.

- Removed the entire static collection Product/AggregateOffer block from `index.html`, including collection SKU/MPN, banner image and hardcoded price range. Kept `ldDynamic`, actual product-page schema, collection ItemList, storefront UI and all other markup unchanged. No invented reviews/ratings added.
- Searched repository sources: this block existed only in `index.html`. Added full-shell and shell-plus-injector regressions to prevent the earlier isolated-fixture coverage gap.
- **155/155 tests passed**; full build passed (11,341 products, zero skipped; 221 guides/language). Recursive built-public scan found no static collection script/identifier. Restored deployment marker; `git diff --check` passed.
- Details appended to `docs/collection-schema-image-fix.md`. Not merged/deployed or live-Google verified. Awaiting PR review and explicit merge authorization.
- Published **PR #90**: https://github.com/khatrihemant-commits/perfume-registry/pull/90 — “Remove static collection-as-Product schema from shared page shell”; implementation `25f5efaf`. Awaiting CI and explicit merge authorization; not deployed or verified cleared by Google.

### PR #90 follow-up

PR #90 merged as `b813b943017039bdabc33c6d480173e53a12d7ee` with explicit user authorization despite failed Cloudflare checks. That override was specific to PR #90 and is not blanket authorization for later PRs. Live deployment/Google validation remains unverified.

## arena/41fe831a-perfume-registry — identity consistency cleanup

- User authorized visible contact/footer, retailer Organization/Store schema, legacy category/product HTML, Spanish translation-data cleanup and build-output regression checks. Retained established NJ contact identity, Hannah Khatri and “24/7 Email Support”; no invented LLC/legal-company assertion.
- Added canonical identity helper, recursive JSON-LD/scoped microdata normalizer, generator integration and independent full-publishable-text audit in build and regression CI. Cleaned authored shared shells/category sources, Spanish dictionary/input and retained renderer schema sources/generated wrappers.
- Historical root product snapshots intentionally not mass-rewritten: they are not copied into production. Current products regenerate cleanly; all shipped HTML is normalized and all publishable text is audited. Existing catalog-maintenance job now repairs all archived root product HTML on its next run. Details and explicit archive limitation: `docs/business-identity-cleanup.md`.
- Fetched latest main and fast-forwarded this branch to catalog update `08299cd7870b58e45414e9920ef204356fdc0e28` before final validation. No other branch created or switched to.
- **163/163 tests passed**; full build passed (**11,338** products, zero skipped; **221** guides/language). Normalizer inspected **11,796 HTML files**; independent identity audit inspected **12,083 publishable text files**, zero errors. Restored deployment marker/unrelated sitemap ordering; whitespace check passed.
- No merge/deployment/live or Google verification performed. PR will require explicit merge approval; no prior failed-check override carries forward.
- Published **PR #91**: https://github.com/khatrihemant-commits/perfume-registry/pull/91 — “Unify storefront business identity and audit publishable output”; implementation `a043b859`. Awaiting CI and explicit merge approval. Not merged/deployed.

## arena/7694507e-perfume-registry — AI resources and verification

- User authorized recommendations 1–4: correct AI-resource claims/generators, verify production responses, review available Cloudflare/bot evidence, and preserve training policy.
- Foundation: merged PR #91 (`115eb01f16c176a6e052f36384499d84ee839d04`). Fetched origin/main before implementation; no newer foundation was available.
- Corrected EN/ES llms overview, full-catalog generator/output and AI resource page: actual shipping/return eligibility/postage, listing-specific tester/unboxed packaging, canonical policy/about links, no speculative hours/brand endorsements or stale guide authorship/count. Added canonical policy helper and build-output policy regression guard.
- Added read-only raw production probe and manual GitHub Actions workflow with always-uploaded evidence. Raw sandbox requests for ten paths failed at network level, explicitly unverified; public retrieval tool retrieved robots, old live llms overview, JSON catalog and sample product text. No raw HTTP/schema success or authenticated bot access claimed.
- Cloudflare connector unsupported; account/WAF/verified-bot analytics unavailable. Documented required redacted evidence and narrow remediation review in `docs/ai-crawlability.md`. Operational Cloudflare review remains pending, not completed. robots.txt/training controls unchanged.
- **170/170 tests passed**. Full build passed: **11,338 products**, **221 guides/language**; independent identity audit **12,083 text files/zero errors**; new AI-resource audit zero errors. Build marker and unrelated sitemap ordering restored. Details/limits: `docs/ai-crawlability.md`.
- Not merged or deployed. Previous failed-Cloudflare overrides are PR-specific; request explicit merge approval for this PR.
- Published **PR #92**: https://github.com/khatrihemant-commits/perfume-registry/pull/92 — “Correct AI resource claims and add public crawlability verification”; implementation `9978b8d2`. Awaiting CI and explicit merge approval. Operational Cloudflare review/raw live verification still limited as documented; not deployed.

### PR #92 follow-up — stale /shop identity report

- User supplied Claude feedback and reported old Outlet address in `/shop` view-source, requesting correction including JSON-LD. Current published-input templates already have canonical NJ identity; Cloudflare failed builds prevent claiming this source correction is live. Fresh extraction contained product cards but did not expose raw status/source JSON-LD.
- Fixed missing Spanish retailer schema: localized adapter removed original JSON-LD without restoring OnlineStore identity on Spanish shop; now appends canonical retailer JSON-LD alongside page/Product schema. Regenerated Spanish/staging wrappers.
- Added raw Worker response identity checks across home/shop/categories/policies/EN+ES products for normal/Claude-User/OAI-SearchBot UAs. Added live `/shop`/Spanish/category identity checks, contactPoint/legalName checks and Outlet spelling variants. Production probe expanded to 18 paths; all network-unverified in this sandbox.
- **173/173 tests passed**; full production build passed; identity audit **12,083 files/zero errors**, AI-resource audit zero errors. Historical archived generated snapshots remain excluded from production and await existing catalog maintenance, explicitly documented rather than claimed repaired.
- Existing PR #92 Cloudflare build failed; GitHub regression passed on preceding revision. No merge/deployment/live clearance claimed. Redacted Cloudflare build error is required to diagnose production delivery. No training policy or broad storefront/ratings changes made.

## arena/7f5dfefb-perfume-registry — trace stale production shop JSON-LD

- User supplied deployed PR #92 screenshot plus `/shop` raw source still containing old Outlet/NY address, and requested continuation. Deployment success is established by their screenshot, but identity clearance is not.
- Foundation: PR #92 merge `db9a2d03c9e284d56062989512c1c46d69a49dee`; fetched latest main. Current authored/published inputs have canonical NJ identity; archived generated products remain a separate documented concern.
- Direct GitHub workflow dispatch attempt failed with HTTP 403 “Resource not accessible by integration”; no run was started. No credential request or claim that production is unreachable. Added automatic PR-triggered public evidence collection to the existing workflow to avoid requiring dispatch permission.
- Added read-only source trace for `/shop` browser/token variants, cache-busted shop/index/shop.html and deployment marker. Captures selected response/cache/Worker headers, raw HTML, JSON-LD identities, footer, hashes and audit findings. UA tokens are not authenticated crawler requests; query comparison does not prove cache bypass.
- Two focused trace tests passed. Investigation in progress; no source-path root cause or production fix yet claimed. No merge authorization assumed.
- Published **PR #93**: https://github.com/khatrihemant-commits/perfume-registry/pull/93. Initial investigation commit `c75a55c0`; subsequent trace annotations made evidence accessible through the Checks API when artifact/log storage hosts could not be reached.
- **Confirmed production discrepancy from raw GitHub-runner responses**, run `42536679462`: deployment marker is PR #92 merge SHA; normal `/shop` contains correct origin NJ entities/footer plus legacy NY `#organization`/`#localbusiness` entities; Googlebot-token path emits legacy NY identity; query variant emits NJ identities only. Old path carries `X-SSR-Engine: PerfumeRegistry-MasterSEOLock-v10.1`. Exact Cloudflare service/route name remains unknown. Preserved public response evidence at `docs/evidence/shop-identity-production-before.json`.
- Prepared repair for the separate SEO candidate: final HTML normalization shared with build normalizer, verified `X-PR-SEO-Identity: nj-08830-v1`, no-store SEO HTML and removed unverified NY geo coordinates. Refreshed generated Spanish/staging wrappers; staging must never be deployed to production. Raw local workerd tests deliberately inject stale upstream shell and confirm normal/token/Spanish/query output is canonical.
- **177/177 tests passed**, full build passed (11,338 products, 221 guides/language), 12,083 publishable text files/zero identity errors; AI-resource audit zero errors, diff check passed. Restored deployment marker/unrelated sitemap ordering.
- Deployment remains pending identification/review of the Cloudflare service supplying the legacy SEO-rendered path. Ordinary origin merge/deploy alone is not proven to replace it. No account configuration or production SEO-layer deployment performed. Deployment procedure/limitations: `docs/stale-shop-identity.md`; request redacted route/service assignment screenshot or current SEO Worker export, never credentials.
- User supplied the full old SEO Worker source, confirming hardcoded LLC/Outlet/NY/800-phone assertions in both graph entities, crawler footer and brand/product text, plus stale NY coordinates. Matches live response fingerprint. Presented existing tested `SEO-SSR-spanish.js` standalone candidate for replacement of that SEO service only, not origin `_worker.js`; no deployment or merge performed.
- User reports deploying `SEO-SSR-spanish.js` to their SEO-SSR Worker. Deployment is user-reported; starting a fresh public response trace to verify identity/revision rather than declaring clearance. Trace now explicitly summarizes whether the expected SEO identity revision header was observed. No origin deployment or merge performed.
- **Live sampled identity verification passed after user's manual SEO deployment**: run `42537976941`, ordinary and Googlebot-token `/shop` both HTTP 200 with `X-PR-SEO-Identity: nj-08830-v1`, canonical NJ entities/phone, no stale identity or malformed JSON-LD; ordinary footer/query variant correct. Saved after-evidence in `docs/evidence/shop-identity-production-after.json`.
- Identity trace step passed; subsequent broader AI-resource audit still failed, so no overall AI-compatibility/Google clearance claimed. PR #93 remains open; manual deployment is not merge authorization.

## arena/18c05dba-perfume-registry — recommendations 1–5

- User explicitly authorized implementing the five recommendations in order. Foundation: merged PR #93 (`3d2da5b13b162c0441fc5d21f6336e3821a3c036`); fetched main, no newer commit available.
- Replaced AI file rewrite with explicit origin route/internal directory asset; canonical AI aliases, GET/HEAD/method/error handling, removed nonexistent Spanish AI hreflang; updated packaging/audits.
- Added descriptive runtime metadata and nontruncated product descriptions/OG type. Updated separate SEO candidate to delegate managed public routes to origin for all UA tokens, preventing duplicate legacy metadata/SSR overwrites. New routing revision header; rebuilt candidate/staging, dual-Worker test now models the real chain.
- Added JS-free full-catalog pagination directory, 24 items/page, linked from shop; real product names/sizes/prices and navigation, self-canonical/boundary checks. Existing sitemaps/brand canonical redirects preserved.
- Added public GET/HEAD redirect-chain/schema checks across ordinary/Googlebot/OAI-SearchBot request tokens; no authenticated-bot claims. Extended Product/Offer visible-price checks and CI evidence annotations. CLS lab also records diagnostic LCP, not field CWV/INP.
- Added four scoped category buying notes and Cuba Touch pilot note, based on shopping facts rather than invented scent/testing/performance claims. SPA transitions remove mismatched notes. No mass product rewrite/training-policy/admin/checkout change.
- **183/183 tests passed**; full build passed (11,338 products, 221 guides/language; 12,083 text files, zero identity/AI-policy errors). Restored deployment marker and unrelated sitemap ordering. Release sequence/limitations: `docs/seo-recommendations-1-to-5.md`.
- No merge or deployment authorized/performed. Origin must deploy before separately redeploying the updated SEO candidate. Live diagnostics and lab results to be reviewed separately; no Google/CrUX/AI-citation improvement claimed.
- Published **PR #94**: https://github.com/khatrihemant-commits/perfume-registry/pull/94; implementation `e3e20d62`. GitHub regression and browser/CLS jobs passed in run `42540535613`.
- Fresh live run `42540535628` **confirmed `/ai` HTTP 307 self-redirect to `/ai`** across ordinary/Googlebot/OAI-SearchBot tokens; AI aliases lead to the same loop. Saved initial raw evidence in `docs/seo-endpoint-before.json`. Grouped subsequent probe annotations to avoid GitHub's per-step annotation truncation; raw artifacts retained. Live failures predate deployment of this PR; not a production pass.
- Isolated CI lab measured mobile CLS **0.01604**, desktop **0.03575**, three runs each. Diagnostic LCP mobile 556–812 ms / desktop 596–612 ms; placeholder images/blocked third parties, not CrUX or field INP. Evidence: `docs/seo-product-lab.json`. No deployment or score/ranking improvement claimed.
- Preserved complete resource results from live run `42540866432` in `docs/ai-resources-before.json`: sampled shop/category/brand-alias/products and feeds passed; `/ai` still fails and undeployed catalog directory returns 404. Batched endpoint annotations below GitHub message/count limits. Added links from directory page 1 to every catalog page. Final full local 183/183 tests and build passed again.

## Bilingual AI guide discovery
- Added all 221 English and 221 Spanish canonical article links, with actual localized titles, to both llms.txt and llms-full.txt. Generation uses the existing authoritative guide data, translations and route map; missing Spanish routes/translations fail generation.
- Added English and Spanish guide-directory entries to both AI catalog manifests. Inclusion is discovery guidance, not a guarantee of indexing or citations; no content quality certification added.
- Validation: 12 focused AI-resource/restoration tests passed; full production build passed with zero identity/AI-resource audit errors. No production deployment performed. Origin deployment is required for these static resources; no SEO wrapper change is included.
- Follow-up: confirmed all 11,338 product rows already include English and Spanish product URLs. Added direct bilingual full-catalog entries to both AI catalog manifests and a regression test checking every source product has both canonical-language URLs. All 10 AI-resource tests passed; git diff --check passed. No new product URL format or production deployment introduced.

## Scheduled YouTube publishing
- Added Cloudflare scheduled() handler calling the same internal publishNextShort function as the authenticated HTTP endpoint; no HTTP auth bypass or secret-bearing self-request added.
- Source-managed cron `0 0,13,18 * * *` matches the supplied dashboard schedule (UTC). Use only one scheduler and avoid concurrent manual publishing; existing KV safeguards are not a distributed lock.
- Retains price-free/queue checks, receipts, uncertainty markers and local locks. Structured result logs record sanitized outcomes/YouTube IDs; provider/config failures fail the invocation, and empty queues are logged without uploading.
- Validation: all 187 tests passed; full production build passed. Added scheduled-handler tests with mocked Google calls covering empty/unverified clips, one upload per run, receipt replay, uncertain retry and missing credentials.
- Live credential presence, OAuth authorization and real upload NOT verified; no production upload initiated. Deployment/operator checklist in docs/youtube-shorts-setup.md. Origin deployment required; SEO wrapper unchanged.

## Style shop catalog discovery navigation
- Replaced the unstyled inline link wall under /shop with a customer-facing “Explore the catalog” navigation panel, complete-catalog button and 12 product links in a semantic list.
- Scoped CSS provides three/two/one-column layouts, wrapping long names and keyboard focus indicators. Links remain visible in initial HTML for all visitors; no crawler-only or hidden content.
- Validation: seven targeted recommendation tests and full 188/188 suite passed; production build passed with zero identity/AI-resource errors; git diff --check passed. Added ordinary/Googlebot-token initial-markup tests. No deployment or browser visual verification claimed; SEO wrapper unchanged.

## Review priorities 1, 2, 4 and 5 — retail consistency and factual content
- Diagnosed live mismatch: browser applied supplier-to-retail markup while directory, origin schema, Spanish SEO, feed and llms-full did not. Preserved existing storefront rule via shared browser/build policy and equivalent tested edge function; no new pricing rule or promotion changes. Build now synchronizes Merchant prices and regenerates Spanish SEO records. Removed incorrect >$1,000 cents heuristic in static pages.
- Removed guessed scent/performance rendering and blanket verification/factory-sealed claims from relevant product UI/FAQ/schema/shell copy. Truncated English/Spanish supplier descriptions receive factual fallback, complete text retained. Client product titles no longer arbitrarily cut at 60 characters. Corrected selected Spanish guide title translations.
- Added cross-resource/unit checks and read-only production consistency audit for product prices, raw schema/visible facts, canonical/alternate links and XML sitemaps/feed; public HTTP workflow retains JSON. Google Rich Results, authenticated crawler evidence and field CWV still require external verification. Ratings provenance explicitly outside requested scope.
- Validation: final 192/192 tests passed; full build passed with zero identity/AI-resource audit errors. Spanish SEO shards regenerate during npm pretest and deployment build instead of committing a 134 MB snapshot rewrite in this patch. Current catalog 11,319 products. Details/release caveats: docs/seo-price-content-validation.md.
- Not deployed or merged. Origin deployment required; standalone SEO wrapper unchanged. No live repair, score/ranking/citation gains or real CWV claimed.

## Follow-up: review priorities 1, 2, 4 and 5
- Fixed actual remaining collection-intro source (app-v2) and static category assertions; ratings unchanged. Added language-aware product fallback, new Spanish FAQ/condition/storage text and selected guide titles. Product description pilot stays grounded in catalog identity/type/size; image alt no longer guesses concentration or repeats brand. Feed descriptions reuse policy.
- Removed unsupported non-guide sitemap lastmod, preserved authored guide dates, prevented daily updater timestamps. Added conditional locked nested dependency installation to build and verified clean install/build after the reported jsdom failure.
- Extended read-only production consistency checks and CI English CLS/LCP lab coverage. No live Google tool/field measurements claimed. Final 196/196 tests and production build passed; zero policy/identity audit errors. Generated Spanish shards regenerated for tests/build, not committed en masse. Details: docs/seo-followup-collection-spanish.md.
