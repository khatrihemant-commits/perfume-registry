# Cycles30–32 handover — 2026-11-07

## Scope and evidence boundary

Read the ledger and Cycles26–28 reports first; reused existing audits rather than reimplementing earlier work. No Cycle29 ledger/report was found; this does not certify Cycle29. No production request, Chromium lab or supplier import was run locally. Checkout, cart, pricing, stock policy and authentication implementation are untouched. Immediate hostname-only apex 301 remains covered by existing tests.

## Cycle30: lean Actions

- Catalog cron is **`0 */6 * * *`**: 12 → 4 scheduled starts/day, **66.7% fewer starts**. This is not a measured runner-minute saving. Supplier import, translation review fail-closed behavior, build-wide merchant/feed/schema/inventory gates and legacy root-product maintenance remain.
- PR regression: one build, then 31-file `ci` tier, no redundant main-push rerun, no npm pretest regeneration. All 91 test files remain available with `node scripts/run-tests.cjs full` after a fresh build. Five old no-op/typeof-only indexing tests were removed; meaningful assertions retained. New YAML-aware cost/workflow assertions added.
- Catalog uses 15-file data-change regression tier and a seven-canonical sampled Worker probe instead of repeating all tests plus a 23k GET sweep. Build already validates all feed/Offer/inventory entries. Output freshness still precedes tests/publication.
- Full suite and Chromium/admin/CLS lab are independent **manual opt-ins** in Storefront regression checks. Production route validation remains automatic on non-doc main pushes, but uses HTTP checks + sampled probe; full live sweep requires `full_audit=true`. No browser install on automatic triggers.
- Search submissions, AI crawlability, crawl availability and ranked monitor are **manual-only**, removing duplicate daily/push/PR jobs. Search submission defaults to lightweight sitemap submission; `indexnow=true` explicitly builds fresh rendering fixtures and retains accepted persistent fingerprint-baseline safety. This intentionally trades automatic submission/monitoring cadence for the requested budget; bots can still discover the published sitemaps.
- PR/branch revisions cancel stale work. Main regression/route/diagnostic groups use unique run IDs and never cancel main runs. Catalog publication and IndexNow state are serialized per ref, cancel-in-progress **false on main**; GitHub's one-pending-run concurrency queue can still replace an older pending same-ref manual invocation. No deployments are configured for cancellation.
- Added npm cache to catalog and pip download cache keyed to catalog requirements; existing npm caches retained. No dependency-heavy installs added to native-Node availability checks.
- Job timeouts at most 15 minutes; production exact-SHA wait reduced from 900 to 120 seconds, still fails closed. A slower deployment requires a manual retry after readiness, not a stale-success claim. Artifacts retained at most three days; successful catalog/PR test diagnostics are not uploaded.
- Automatic PR/main triggers ignore markdown and `docs/**`. Scheduled jobs are time-triggered and cannot use path ignores.

### $0 extra cost controls

Repository edits reduce work; they cannot enforce account billing or guarantee unlimited usage free of charges. Keep the account/organization Actions paid-usage spending limit **$0**, do not enable paid overage or larger runners, and dispatch heavy jobs only when free included capacity remains. If quota is exhausted, accept blocked jobs or disable schedules rather than raising the limit. Four catalog runs/day still consume minutes. No hosted timing baseline was available, so no minute/dollar saving is invented.

## Cycle31: reused local quality audits

- `audit-cycles26-28.cjs`: PASS; 11,763 Spanish metadata records, 42 brand pages, 261 guides, 15 other sample routes; 11 buyer owners, 22 bilingual matrices, 16 filter targets. This is not exhaustive visible-text inspection of every Spanish PDP.
- `audit-cycles22-25.cjs`: PASS; 24,053 built/schema/runtime inspections, 11,494 BreadcrumbList, 2,164 FAQPage, 22,694 Product and 22,694 Offer occurrences. Existing no-fabricated-rating/GTIN/MPN assertions retained; zero audit errors. Canonical/alternates/intent links covered.
- AI parity: PASS; 11,448 catalog products/full-catalog rows, 24,155 links and 42 supported brand pairs across llms.txt, llms-full.txt, ai-catalog.json and .well-known/ard.json. Utility URLs remain intentionally noindex where appropriate.
- Compact JSON evidence committed alongside this handover; no content rewrite or duplicate automatic exhaustive audit added.

## Cycle32: verification and follow-up

- `bash build.sh`: PASS; built sitemap inventory 11,764 EN + 11,763 ES; build-wide gates passed. Feed CSV SHA256 unchanged: `c692fa5ea5dfe52af38dd5214bd192db05aa76c658b2f170981b1a1f6fdf625d`.
- Staging test fixture regenerated locally before full suite (not deployed).
- `node scripts/run-tests.cjs full`: **395/395 PASS**, 164,312 ms local. First run caught a workflow test looking for an inline build while catalog uses a multiline block; corrected the assertion and reran full suite successfully. After final branch-cancellation refinement, all six affected workflow tests passed again.
- `audit-post-merge.cjs --out ...`: PASS, **7 sampled local GETs**, sitemap inventory 23,527. `zeroNoindexSitemapUrlsVerified=false` intentionally: no new exhaustive sweep claimed.
- No production HTTP, real-user CWV, GSC/Rich Results, Merchant approval, AI citation/ranking or hosted deployment success is implied.
- Live follow-ups: confirm main Cloudflare deployment/check annotations; retry bounded route job after deployment if needed; manual full route/AI/browser checks only within free allowance. GitHub previously blocked starts on billing/spending limits; do not increase paid spend. Investigate Cloudflare errors from actual build logs, not an assumed token diagnosis.

Commit/PR/merge identity is recorded by GitHub and the completion response; the pre-merge document cannot certify a future deployment.
