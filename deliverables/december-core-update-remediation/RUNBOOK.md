# Remediation runbook for the December 2026 core update demotion

Ordered, lowest-risk first. Do not skip step 1; everything else assumes no
manual action is present.

## 1. Owner verification in Search Console (about 3 minutes, owner only)

In https://search.google.com/search-console for property
sc-domain:perfumeregistry.com:

1. Security & Manual Actions -> Manual actions. If any action is listed,
   remediation must target that policy issue and a reconsideration request is
   required; stop here and follow the listed issue type.
2. Security & Manual Actions -> Security issues. If hacked/malware content is
   listed, clean it before anything else.
3. Pages (Indexing) -> screenshot the "why pages aren't indexed" breakdown.
   Expect "Crawled - currently not indexed" to dominate. This is the baseline
   to compare against after remediation.

These two reports are not exposed by any API; only an account sign-in can read
them.

## 2. Fix the apex redirect double slash (Cloudflare account, not this repo)

Symptom: `curl -sI https://perfumeregistry.com/` returns
`location: https://www.perfumeregistry.com//` (double slash).

The repository Worker already emits a clean apex->www 301, and Worker-served
responses carry `x-pr-seo-identity` while this redirect does not — so an
account-level rule is intercepting the request before the Worker:

1. Cloudflare dashboard -> perfumeregistry.com zone -> Rules -> Redirect
   Rules (and Redirects -> Bulk Redirects if the rule is not there).
2. Find the rule redirecting the apex host to
   `https://www.perfumeregistry.com/` with path preservation on. Either:
   - change the target to `https://www.perfumeregistry.com` (no trailing
     slash) while keeping path preservation, or
   - delete the rule entirely, then verify the apex still resolves: it must,
     because the Worker normalizes the hostname. Test with
     `curl -sI https://perfumeregistry.com/` expecting a single 301 to
     `https://www.perfumeregistry.com/` (one slash).
3. Verify with both `curl -sI https://perfumeregistry.com` and
   `curl -sI https://perfumeregistry.com/some-path` that exactly one clean 301
   occurs and the final URL has no double slash.

## 3. Gate new guide waves on the duplication auditor

Before any future bulk guide publication:

```bash
node scripts/audit-guide-duplication.cjs --enforce
```

This exits non-zero while any guide family has mean pairwise 8-gram similarity
at or above 0.5. The December waves (PRs #242-#252) would not have passed this
gate. Add the command to the pre-publish checklist of the catalog refresh and
guide workflows after owner review.

## 4. Consolidate the boilerplate guide clusters (requires re-baselining)

Targets are enumerated in consolidation-targets.json: 8 clusters (2-24
guides each, ~130 source slugs) at or above 0.5 similarity, plus the 83 live
"vs" routes with their Spanish equivalents.

The repository already has a designed withdrawal mechanism; use it instead of
deleting files:

1. Set `"editorialWithdrawn": true` on each target guide's record in its
   source (assets/config.js GUIDES_DATA_RAW entries for legacy guides; the
   cycle guide lib specs or wave overlay sources for the December waves).
2. Add every withdrawn slug to scripts/withdrawn-guide-manifest.json. Both
   language editions are governed by the one slug; their ES routes come from
   scripts/spanish-route-map.json (esRoutes in consolidation-targets.json).
3. For each withdrawn slug choose exactly one of:
   - keep the URL serving 200 with noindex (default mechanism behavior), or
   - add a 301 entry to scripts/retired-guide-redirects.json mapping the
     route to the strongest surviving guide. Note the certified tests
     currently assert this map is empty, so this option is part of the
     re-baseline below. Redirects consolidate signals; noindex alone just
     drops the pages. Prefer 301 to a genuinely useful survivor for whole
     boilerplate families (for example, redirect the 48 "vs" brand pairs to
     one rewritten, fact-based comparison hub page rather than to each other).
4. Re-baseline the certified tests that intentionally pin the pre-remediation
   state (owner decision, exact list):
   - scripts/test/baseline-remediation.test.js — the
     `withdrawn-guide-manifest.json` deep-equal and restored-count assertions.
   - scripts/test/chanel-retired-guide.test.js — the empty
     retired-guide-redirects.json assertion, if 301s are introduced.
   - scripts/test/guide-sitemaps.test.js and scripts/test/ai-resources.test.js
     — sitemap membership and llms link-count expectations per slug.
   - protected-hash boundary expectations for assets/config.js and any
     generated shards, updated only from a completed authorized build.
5. Rebuild in the authorized environment (BUILD_CONCURRENCY=1,
   NODE_OPTIONS="--max-old-space-size=1536"), run the full suite, and record
   the new certified baseline per the repository's evidence procedure.
6. Re-check every protected URL in
   deliverables/spanish-ranking-protection/protected-pages.csv still resolves
   to its expected 200 destination after the build.

Do not publish replacement content in bulk. Replace each consolidated family
with at most one genuinely researched page where real demand exists.

## 5. Measurement discipline after the update completes

The core update completes around Dec 23, 2026. After Google's announced
completion (watch the Search Status Dashboard):

1. Wait one full week, then compare the week against Nov 25 - Dec 1 per
   Google's core update guidance.
2. In Search Console, use URL Inspection on the homepage and 5-10 strongest
   pages (highest pre-drop impressions from the Pages report) and request
   indexing. Do not bulk-submit the catalog.
3. Re-submit only the two sitemap indexes after the build in step 4 is live.
4. Track the Indexing report's "Crawled - currently not indexed" count
   weekly; it should shrink as the consolidated, higher-quality surface is
   recrawled. Expect weeks, not days.

## What not to do

- Do not mass-submit URLs, purge caches, or churn metadata to chase the graph
  during the rollout.
- Do not publish more templated guide waves. Every new near-duplicate page
  extends the scaled-content signal.
- Do not roll back the December merges; the checkout and infrastructure
  changes are unrelated to the demotion, and rollback adds risk without
  addressing the cause.
