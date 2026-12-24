# PerfumeRegistry Backlink Opportunity Agent

A scheduled research assistant for https://www.perfumeregistry.com. It prioritizes pages from Google Search Console, discovers relevant editorial/resource prospects, checks Moz Domain Authority when credentials are configured, and writes reviewable outreach drafts.

## Safety and realistic expectations

- Runs once daily through GitHub Actions (UTC) and can also be started manually. This is scheduled automation, not a continuously running 24/7 process.
- It **does not** auto-publish links, spam comments/forums/directories, submit forms, buy links, or send email. Those tactics can create search-engine policy risk and low-quality links. A human must decide whether a prospect is genuinely relevant and approve outreach.
- DA 50+ is only a prospect filter, not a guarantee of quality or ranking impact. Review topical fit, editorial standards, real traffic, outbound-link patterns, and spam risk.
- It does not promise top-10 rankings. Backlinks are only one ranking signal; relevance and page quality matter.
- GSC data is real only if the service-account secret can read the verified property. If unavailable, the script labels sitemap URLs as fallback rather than claiming they are GSC winners.
- Domain Authority is verified only if Moz API credentials work. Missing credentials are labelled `unverified`, never guessed.

## Reports

The workflow produces:
- `reports/gsc_top_pages.csv`: up to 50 priority pages, sorted with positions 5–20 first, then impressions/clicks.
- `reports/backlink_prospects.csv`: candidate websites, source query, DA/PA/spam score when available, and a clear DA verification status.
- `reports/outreach_drafts.csv`: personalized-review starter drafts for verified DA 50+ candidates and suggested target pages.
- `reports/backlink_agent_summary.json`: run summary and whether inputs were available.

## Configure GitHub Actions

In repository **Settings → Secrets and variables → Actions**, add these values:

### Secrets
- `GSC_SERVICE_ACCOUNT_JSON`: full service-account JSON for a Google Cloud service account with Search Console read-only access. Add its email as a user on the verified Search Console property. Keep the private key secret.
- `GOOGLE_CSE_API_KEY`: Google Programmable Search API key.
- `MOZ_ACCESS_ID`: Moz API access ID.
- `MOZ_SECRET_KEY`: Moz API secret key.

### Variables
- `GSC_SITE_URL`: `sc-domain:perfumeregistry.com` for a Domain property, or the exact URL-prefix property.
- `GOOGLE_CSE_ID`: Programmable Search Engine ID configured to search the web.

The job still runs if credentials are absent, but it will report missing inputs and cannot truthfully verify DA 50+ or GSC page rankings without the corresponding working credentials. API providers may charge usage fees; GitHub Actions has usage limits.

## Run manually
Open **Actions → Backlink Opportunity Research → Run workflow**.

## Local test
```bash
python -m pip install requests google-auth google-api-python-client
python scripts/backlink_agent.py
```

Review the CSVs before contacting anyone. Never add a link unless the destination is contextually useful to that site's readers and the publisher has chosen to include it.
