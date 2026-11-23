# Cycle37 — bilingual XML feeds and deployment handoff

Read the ledger, including Cycle36's exact-language follow-up, before work. No recreation of Cycles1–36 content/merchant/index/widget features. The prior follow-up remains historical: Spanish product XML did not exist then; this cycle adds it explicitly.

## Routing audit: what already worked and what changed

Cycle36 already generated `public/guides-feed.xml` in `generate-link-assets.cjs`, called by `build.sh`, and served its exact path via `handleProductFeed` before Spanish/English SPA renderers. Local routing was already correct. No production request was made, so a reported live404/HTML response cannot be assigned a verified cause here: an old/failed deployment, wrong asset directory or missing Worker revision must be checked in Cloudflare logs/configuration.

Preserved that route and extended the same explicit feed dispatch table for `/feed-es.xml` and `/guides-es-feed.xml`. Added their `_headers` MIME/no-store rules. Build now explicitly requires all four XML feed artifacts to exist and be nonempty. No SPA rewrite was added, no product feed was replaced and no unsupported-resource block applies to these paths.

## Built outputs and exact findings

| Public URL | Output | Items | Language / canonical links |
| --- | --- | ---: | --- |
| `/feed.xml` | `public/feed.xml` | 11,240 | Existing EN `/products/` |
| `/feed-es.xml` | `public/feed-es.xml` | 11,240 | Spanish `/es/productos/` |
| `/guides-feed.xml` | `public/guides-feed.xml` | 261 | English `/guides/` |
| `/guides-es-feed.xml` | `public/guides-es-feed.xml` | 261 | Spanish `/es/guias/` |

- English product XML is **byte-for-byte unchanged**, SHA256 `93c40bd503cc0d2be57c7561200c3b14b7086fac5af9b5e889fe4c74f105d1cd`; no appended Spanish items, changed IDs or extra EN offers.
- Spanish product XML uses the same merchant item serializer, required-field gates, real-image/brand exclusions, ID, USD retail price, stock-policy output, condition, taxonomy and checksum-validated identifiers. Localized names/formats and factual descriptions use existing Spanish helpers, not an online translator or unreviewed supplier prose. Titles capped150; no fabricated GTIN/MPN/rating. Current manufacturer identifiers remain absent/unknown.
- **11,240 unique IDs and11,240 unique canonical links in each product feed**, with exact catalog ID/slug matching and sitemap membership. The same stable SKU is intentionally retained across the two separate language feeds, not duplicated within either feed. Configure each language separately in Merchant tooling; do not combine both as one English primary feed. Merchant acceptance, image accessibility and real warehouse state are not established by this audit.
- Spanish product channel declares `es-us`, targeting Spanish content with the existing US/USD market, not a different country/pricing policy. English XML remains unchanged without an explicit language tag.
- Both guide feeds contain only nonwithdrawn excerpts with stable canonical permalink GUIDs and an Atom self link. Spanish titles/descriptions require committed exact-text translations and known Spanish guide routes; missing translations/routes fail closed. No full-article replication, synthesized publication dates or product entries. English and Spanish channel languages are `en-us`/`es-us`.
- `/guides` exposes both feeds as visible links and RSS alternates. No external syndication account or paid automation configured.

## Verification

- `bash build.sh`: PASS, including existing merchant/feed/identity/AI/inventory gates and new required-file checks.
- Lean tier: **148/148 tests PASS**,34 files,60,820ms local final run. Three small Cycle37 tests added to the existing tier; **no new CI jobs/workflows**. A local full XML/ID/translation/route audit is included in this tier; no exhaustive product-HTTP sweep or Chromium install.
- `node scripts/audit-cycle37.cjs`: PASS; compact evidence in `docs/seo-cycle37-local-feeds.json`.
- All four public feed URLs return exact build bytes over local Worker GET, correct MIME (`application/xml; charset=utf-8` for products; `application/rss+xml; charset=utf-8` for guides), HEAD200 with empty body, POST405. Missing/HTML feed assets return503, not a200 HTML fallback. Existing `/sitemap.xml`, `/sitemap-es.xml`, `/robots.txt` also return exact built bytes with correct XML/text MIME and GET/HEAD behavior.
- Product ES titles/descriptions/URLs/prices/brands/images verified against the existing Spanish CSV (XML title limit applied); IDs/links unique and all landing URLs are in the correct-language canonical sitemap. Guide GUIDs equal canonical URLs; both languages have261 unique items.
- Restored unrelated generated Spanish shards/deployment marker. New XML feeds remain generated outputs under ignored `public/`; no second large tracked catalog file. Prior uncommitted Cycle36 identity findings are retained in the ledger with this change.
- Checkout, cart, retail-price function, stock policy and auth code untouched. No dependency, paid service or `.github/workflows` change.

## Deploying while GitHub hosted CI is billing-blocked

The normal PR merge updates source only; it is **not evidence that Cloudflare deployed it**. Keep paid Actions limit **$0** and overages disabled. Do not raise spending, add a runner/job or bypass branch protection to force a check through.

1. After merge, use the **existing Cloudflare Workers Builds project**, production branch `main`. Verify it is building the actual merge revision, not an older branch build. Inspect its build logs for the four XML artifacts; billing-blocked GitHub regression and Cloudflare build success/failure are separate facts.
2. Confirm existing settings match `wrangler.jsonc`: build command `bash build.sh`, Worker entry `_worker.js`, asset directory `public`, binding `ASSETS`, `run_worker_first: true`. Deploy Worker and assets together. Uploading only an old static directory or updating only the Worker cannot satisfy this contract. Do not change secrets/auth bindings or add paid products.
3. If the automatic Cloudflare integration did not deploy the merge, retry its existing production build from that exact revision **only within the existing free allowance**. If a credentialed manual deployment is necessary, use the project's existing Wrangler deployment procedure against the verified merged revision after `bash build.sh`; do not install an unpinned latest tool, invent credentials or modify account spend. No such deployment was attempted here.
4. Once Cloudflare reports success, from an environment authorized for production HTTP (not this sandbox), inspect GET and HEAD for all four paths. Expect200, correct XML/RSS Content-Type, XML/RSS bodies rather than storefront HTML and empty HEAD bodies. Check `.well-known/indexing-deployment.txt` against the built main revision before attributing results to this change.
5. Check production `/feed.xml` remains English-only and `/feed-es.xml` contains only canonical Spanish product links. Check both guide feed languages/GUIDs. A failing live URL requires its response plus Cloudflare deployment logs; don't infer the cause from local tests or GitHub billing annotations.
6. Register the Spanish data source separately with correct language/US/USD settings only when live checks pass and owner Merchant access allows. No merchant submission or external syndication was performed. Google's/Microsoft's account-specific ingestion/policy diagnostics remain authoritative.

Sandbox network isolation respected: no production fetch, image download, Merchant submission or real browser/crawler validation. Local audits establish packaging/logic only; all deployed transport and platform acceptance remain unverified until the steps above succeed. Final commit/PR/merge identity and hosted job status are reported separately.
