# Independent bilingual sitemap submissions and bounded IndexNow

## Confirmed failure

Run 48194853769 on 384005a3 was canceled in `Submit page URLs through IndexNow`. GitHub check-run annotation 147931843452 explicitly states: **The job has exceeded the maximum execution time of 15m0s**. Started 00:18:44Z, completed 00:33:59Z. Both subsequent English and Spanish Google submission steps were skipped, as was report upload. This was not evidence of a missing Spanish sitemap or Google rejecting either sitemap.

## Repair

- Independent Google matrix jobs validate and submit `https://www.perfumeregistry.com/sitemap.xml` and `https://www.perfumeregistry.com/sitemap-es.xml`. Matrix fail-fast is false and there is no IndexNow dependency. Each language gets separate reports/artifacts. Missing credentials or rejected API responses still fail acceptance checks.
- Optional rendered IndexNow is a separate job, enabled only by manual opt-in. Its bounded runtime increases from the old shared 15-minute budget to 35 minutes. Scheduled runs remain sitemap-only. This increases the potential runtime cost of an explicitly opted-in scan; it is not an unbounded runner allowance or a promise the full scan always completes within budget.
- IndexNow logs progress every 250 pages and fails closed after 30 seconds on a single render/body read. Validation still completes before any batch POST. State is written only after accepted submission; cancellation/failure never persists a newly accepted baseline. Initial runs without a usable v2 baseline seed fingerprints without bulk submission, as before.
- Artifact steps use `always()` so available diagnostics can be retained on failures/cancellation (hard runner termination can still prevent uploads). Artifacts are separated by language/job/run/attempt.

## Validation and boundaries

Local `node scripts/run-tests.cjs indexing`: **17/17 pass**, including both language URLs, job independence, non-fail-fast behavior, manual-only bounded scan, existing deployment/baseline/Google-acceptance checks, and mocked render/header/body timeout behavior. No real supplier, Google, IndexNow, or orders-API requests were made by these local tests. No workflow was dispatched by the assistant. Existing dirty root files and raw index are preserved with isolated validation and an alternate publication index.

## Operator steps after merge

Use **Run workflow** on main, not Re-run on the canceled old revision. Leave opt-in unchecked for just the two sitemap submissions; check it to additionally run IndexNow independently. Inspect `Google sitemap (en)` and `Google sitemap (es)` separately and download their reports. A green submission is not a guarantee of indexing. The optional IndexNow job can fail without preventing the sitemap jobs from attempting their validated submissions. Its exact-deployment gate and first-run seeding semantics remain in force.
