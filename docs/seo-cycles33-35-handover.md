# Cycles33–35 handover — 2026-11-07

## Scope and non-repetition

Read `SEO_AUTOPILOT_LEDGER.md` and the Cycles30–32 handover before work. Cycles1–32 implementations remain in place; this pass does not recreate answer copy, the 22 buyer matrices, brand FAQ ownership, AI manifests, stock policy or CI redesign. Prior merge: PR139, main `ca14cef593a7da757d54660bc172e94dd878ad41`.

No checkout/cart/pricing/stock/auth implementation changes. Worker diff is restricted to the generated presentation helper. No supplier import, production fetch, submission, browser lab or deploy was run from the sandbox. Priority themes come from the owner's request, not measured GSC query demand; no “high-demand” traffic evidence was available.

## Cycle33 — specific citability gaps addressed

- Existing `data-query-intent` guidance was appended after entire guide articles. Moved that same bilingual section immediately after the title/byline and before long article content. No duplicated answer blocks or new ranking claims. Added the existing winter criteria to the men's winter owner too, with a gender-neutral winter section heading.
- Added captions and `scope="col"` to generated guide comparison tables and exact-listing fallback tables in both languages, and to existing brand catalog-index tables. No new ratings, identifiers, note pyramids or wear-test claims.
- Dior, Chanel and Creed had intro/grid/FAQ content but no structured catalog comparison. Enabled the existing exact-listing renderer specifically for those three houses, with bilingual scope copy; rows use existing name, format, size and SKU only. No product, price or availability calculation changes. Other brand eligibility remains unchanged.
- New explicit local audit checks nine guide owners in both languages: beginner, teenager entry, men's/women's dates, two office owners, men's/women's winter, unisex niche. Eight brand pairs: Dior, Chanel, Creed, Hermès, Cartier, Montale, Maison Francis Kurkdjian and Kilian. **34 local Worker GETs**, **40 comparison tables**, zero errors.
- Checks actual active brand content, not hidden SPA placeholder headings. Language pairs come from the existing canonical-pair inventory (some valid brand pairs are not listed in the static route map). One initial audit run revealed these audit assumptions; corrected the audit rather than changing valid routes or hidden views.

## Cycle34 — crawler and endpoint verification/hardening

- Found a URL-parser normalization gap in IndexNow eligibility: default ports, uppercase host aliases and dot-segment paths could normalize into allowed canonical routes. Eligibility now requires raw serialized equality as well as existing www/https/type/query/credential constraints; explicit empty `?` and `#` suffixes are rejected too. Changed-content delta, current-indexable verification, first-run baseline safety and submission logic otherwise untouched. Nothing submitted.
- Sitemap purity gate now rejects non-serialized/credentialed aliases, DTD/entity declarations and URL entries with missing or multiple locations. This is a generated-format guard, not a general-purpose validating XML parser.
- Existing robots policy intentionally preserved: public crawling allowed so query-page noindex/canonicals can be read, assets crawlable, both canonical www sitemaps advertised. No new bot ban or fabricated access claim.
- Inventory PASS: **11,764 EN + 11,763 ES** known indexable canonical URLs, no duplicates/aliases/unknown routes. Authored guide modification dates remain the only lastmod evidence; unknown product modification dates remain omitted, not replaced by rebuild timestamps. Existing semantic fingerprint tests and date tests pass; no fake “freshness” bumps.
- Reused existing schema/AI audit: **24,053 inspections**, zero errors, **11,448 products/full-catalog rows**, **24,155 links**, 42 supported brand pairs. Parity across llms.txt, llms-full.txt, ai-catalog.json and .well-known/ard.json PASS. No new exhaustive CI gate.
- Local priority GETs reject redirects/non-200/meta or header noindex and require exact self-canonical + reciprocal en/es/x-default. Sampled post-merge audit also PASS (seven canonicals). Full 23,527-URL inventory inspection is not full transport validation; `zeroNoindexSitemapUrlsVerified=false` is intentionally retained.

## Cycle35 — lean release evidence

- `bash build.sh`: PASS, including built-in feed/merchant/identity/AI/inventory gates. Final generated schema/AI and Spanish audits PASS.
- `node scripts/run-tests.cjs ci`: **138/138 PASS**, 32 files, 38,335ms local final run. New four-test regression file added to the existing lean tier only. No new workflow, runner, Chromium install or automatic full sweep.
- Additional `node --test --test-concurrency=1` sitemap-freshness, IndexNow delta and fingerprint tests: **4/4 PASS**.
- Existing buyer/Spanish audit: PASS; 11,763 Spanish records, 42 brands, 261 guides, 15 other routes, unchanged 22 buyer matrices and 16 filters. Not human certification of every sentence or every legacy claim.
- Compact JSON reports stored as `docs/seo-cycles33-35-{priority,schema-ai,spanish-buyers,sampled-routes}.json`. Generated translation shards/deployment-marker churn restored as in earlier cycles; approved build regenerates them from source. Edge presentation block regenerated and retained.

## Limitations and $0 extra-cost guardrails

Sandbox outbound network is isolated/restricted; **no production HTTP requests** were attempted. Local Worker/schema evidence cannot establish deployed robots, Cloudflare readiness, bot crawl outcomes, GSC/Bing indexing, Rich Results/Merchant approval, AI citations, search demand or field CWV. Existing legacy-review notices remain meaningful; this pass is not a factual certification of all legacy prose.

Keep account/organization paid Actions spending limit **$0**, paid overages disabled and standard/free runners only. Repository changes cannot set or guarantee account-level billing. Preserve six-hour catalog cadence and manual-only heavyweight diagnostics. If free capacity is exhausted or billing blocks a job, accept the block; do not raise paid spending or bypass branch protection. Hosted checks/deployment status must be reported separately from local passes.

After merge, confirm main Cloudflare deployment and the bounded sampled route check when free capacity permits. If its 120s exact-SHA wait expires, retry manually only after readiness. Full live sitemap/browser/AI checks are optional manual diagnostics within free allowance, not an automatic follow-up loop.

Commit, PR and normal-merge result are reported in GitHub/completion response; this pre-merge handover does not certify a future deployment.
