# PerfumeRegistry impressions collapse: evidence-based diagnosis (2026-12-18)

## Summary

The collapse is an algorithmic quality demotion, not a deployment defect. It
coincides exactly with Google's December 2026 core update (rolling out Dec 2,
with completion expected around Dec 23) plus the Dec 8-9 spam update, and it
follows two days of mass-publishing near-duplicate guide content (PRs #242-#252,
"Wave 2-9"). Google's response — mass "Crawled - currently not indexed" across
previously indexed guides and brand pages — is what its systems do when a domain
is classified as scaled, low-value content.

No code, workflow, redirect, cache, or configuration change can restore
impressions while that classification stands. Recovery is: remove or
consolidate the boilerplate, keep the genuinely useful pages strong, verify no
manual action exists, and let the core update finish before measuring again.

## Evidence chain

### 1. The timing matches Google's December 2026 core update, not a release defect

- Search Console (property sc-domain:perfumeregistry.com): impressions 1,327 on
  Dec 12 -> 161 on Dec 13 -> 76 / 96 / 29 / 12 / 9 through Dec 18. Average
  position worsened from ~33 to the 50s. The loss is spread across many pages
  and queries, not one URL.
- Google's December 2026 core update began Dec 2 and runs up to three weeks
  (confirmed by Google on Dec 16); a separate spam update ran Dec 8-9 inside the
  same window. The collapse lands squarely inside both.
- Repository history: Dec 13 was the heaviest publishing day in the repo's
  history (merges of PRs #242-#248, "Wave 2-6" buyer guides plus a build
  speedup and warm-cache change), followed by Waves 7-9 and checkout overhauls
  on Dec 14. Shipping large volumes of templated pages during a core update
  amplifies the demotion.

### 2. Technical SEO is clean (defects ruled out by direct testing, 2026-12-18)

All checks were run live against production:

- robots.txt: allows crawling, declares both sitemaps; no accidental Disallow.
- Sampled pages (homepage, /brand/armaf, /guides, /es/guias, product pages):
  HTTP 200, `x-robots-tag: index, follow`, self-referencing canonicals,
  unique titles and meta descriptions.
- Sitemaps: index lists four shards, 10,000 + 3,870 URLs per locale, zero
  declared errors.
- No cloaking: Googlebot UA and Chrome receive byte-identical HTML
  (verified on /guides/armaf-vs-creed).
- Same-scent product variants (e.g. three Calvin Klein Obsession listings):
  distinct descriptions; templated but not duplicated.

One real but minor defect found: the apex redirect
`https://perfumeregistry.com/` -> `https://www.perfumeregistry.com//` (double
slash). The repo's Worker source already normalizes apex->www correctly, and
the Worker-served responses carry `x-pr-seo-identity` while the redirect
response does not — so the bad redirect is served by a Cloudflare account-level
redirect rule, not by this repository. Fix steps are in RUNBOOK.md. This defect
is cosmetic here (the chain resolves to a 200) and is not the cause of the
collapse, but it should be corrected.

### 3. The content matches what the core/spam updates demote

- 492 English + 486 Spanish guide URLs are live (27,740+ URLs in sitemaps in
  total across locales).
- Measured duplication over the guide source library (see
  consolidation-targets.json and scripts/audit-guide-duplication.cjs):
  - "vs" comparison family: 48 source guides, mean pairwise 8-gram Jaccard
    0.54, median 0.61; 288 of 367 pairs at or above 0.5. Sampled live pages
    from this family share identical FAQ skeletons ("Which lasts longer, X or
    Y? Duration cannot be ranked reliably for two entire brands.").
  - "is <brand> authentic how to verify" family: pairwise similarity up to
    0.90, in a single 24-guide cluster.
  - 8 clusters of 2-24 guides each sit at or above 0.5 similarity — roughly
    130 of 286 source guides.
- Live sampled guides self-label as unreviewed boilerplate ("This legacy guide
  has not completed the source and factual review..."), which is honest but
  confirms scaled production rather than editorial work.

### 4. Why nothing was shipped to production from this investigation

The repository's certified baselines assert an empty withdrawal manifest and
a fixed restored-guide count (scripts/test/baseline-remediation.test.js,
scripts/test/chanel-retired-guide.test.js), and protected-hash boundary tests
pin generated artifacts. Executing the consolidation therefore requires the
owner's re-baselining step (documented in RUNBOOK.md) and a full build in
the authorized environment. This PR adds the measurement tool and the exact
target list so that step is mechanical instead of speculative.

## What this is not

- Not a robots/canonical/sitemap/redirect defect (all verified live).
- Not a serving outage (pages return 200 with correct index signals).
- Not recoverable by cache purges, URL submissions, metadata churn, or new
  content volume — those either do nothing or add more of the signal that
  caused the demotion.
