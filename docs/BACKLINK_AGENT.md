# PerfumeRegistry Backlink Opportunity Agent

A scheduled research and optional bounded outreach agent for https://www.perfumeregistry.com. It prioritizes pages from Google Search Console, discovers relevant editorial/resource prospects and publicly listed contact emails, checks Moz Domain Authority when credentials are configured, and writes outreach drafts. Automated Gmail sending is opt-in and fails closed unless separately configured.

## Safety and realistic expectations

- Runs once daily through GitHub Actions (UTC) and can also be started manually. This is scheduled automation, not a continuously running 24/7 process.
- It never auto-publishes links, posts comments, submits forms, buys links, or sends bulk blasts. Optional automated email is limited to publicly listed email addresses, verified DA 50+ prospects, a maximum of 3 emails/day by default (hard-capped at 5), and one message per domain/address. Sending is disabled unless `ENABLE_AUTOMATED_OUTREACH=true` and all Gmail/compliance configuration is present.
- DA 50+ is only a prospect filter, not a guarantee of quality or ranking impact. Review topical fit, editorial standards, real traffic, outbound-link patterns, and spam risk.
- It does not promise top-10 rankings. Backlinks are only one ranking signal; relevance and page quality matter.
- GSC data is real only if the service-account secret can read the verified property. If unavailable, the script labels sitemap URLs as fallback rather than claiming they are GSC winners.
- Domain Authority is verified only if Moz API credentials work. Missing credentials are labelled `unverified`, never guessed.

## Reports

The workflow produces:
- `reports/gsc_top_pages.csv`: up to 50 priority pages, sorted with positions 5–20 first, then impressions/clicks.
- `reports/backlink_prospects.csv`: candidate websites, source query, DA/PA/spam score when available, and a clear DA verification status.
- `reports/outreach_drafts.csv`: personalized-review starter drafts for verified DA 50+ candidates and suggested target pages.
- `reports/backlink_agent_summary.json`: run summary and whether inputs were available.\n- `reports/outreach_sent.json`: deduplication ledger containing timestamps and Gmail message/thread IDs for successfully sent messages (committed to the private repository branch; keep repository access restricted).

## Configure GitHub Actions

In repository **Settings → Secrets and variables → Actions**, add these values:

### Secrets
- `GSC_SERVICE_ACCOUNT_JSON`: full service-account JSON for a Google Cloud service account with Search Console read-only access. Add its email as a user on the verified Search Console property. Keep the private key secret.
- `GOOGLE_CSE_API_KEY`: Google Programmable Search API key.
- `MOZ_ACCESS_ID`: Moz API access ID.
- `MOZ_SECRET_KEY`: Moz API secret key.\n- `GMAIL_CLIENT_ID`: Google OAuth client ID for a Gmail API client.\n- `GMAIL_CLIENT_SECRET`: matching OAuth client secret.\n- `GMAIL_REFRESH_TOKEN`: refresh token authorized for `https://www.googleapis.com/auth/gmail.send`. The ChatGPT Gmail connection token cannot be reused by GitHub Actions; create a separate OAuth authorization for this workflow.

### Variables
- `GSC_SITE_URL`: `sc-domain:perfumeregistry.com` for a Domain property, or the exact URL-prefix property.
- `GOOGLE_CSE_ID`: Programmable Search Engine ID configured to search the web.\n- `ENABLE_AUTOMATED_OUTREACH`: keep unset or `false` until all credentials and compliance fields are configured; set to `true` only when you want unattended sending.\n- `MAX_EMAILS_PER_DAY`: optional daily cap; default 3, hard maximum 5.\n- `OUTREACH_POSTAL_ADDRESS`: required real business postal address included in every outreach email.

The job still runs if credentials are absent, but it will report missing inputs and cannot truthfully verify DA 50+ or GSC page rankings without the corresponding working credentials. API providers may charge usage fees; GitHub Actions has usage limits.

## Run manually
Open **Actions → Backlink Opportunity Research → Run workflow**.

## Local test
```bash
python -m pip install requests google-auth google-api-python-client
python scripts/backlink_agent.py
```

## Automated Gmail setup (one-time)\n\n1. In Google Cloud Console, create/select a project, enable the Gmail API, configure the OAuth consent screen, and create an OAuth client. Use a durable/production consent configuration if you need a refresh token that will not expire after a short testing period.\n2. Authorize the Gmail mailbox you want the agent to send from with the Gmail `gmail.send` scope and obtain a refresh token. Store the client ID, client secret, and refresh token only as GitHub Actions secrets. Never paste secrets into chat, source code, or logs.\n3. Add `OUTREACH_POSTAL_ADDRESS` as a GitHub Actions variable using the business's real mailing address. Configure the remaining secrets and variables above.\n4. Test with `ENABLE_AUTOMATED_OUTREACH` unset first. The sender should report that it is disabled and send nothing. Review research reports and confirm the Gmail OAuth account in Google Cloud before enabling.\n5. Set `ENABLE_AUTOMATED_OUTREACH=true` only after testing and confirming the sender account. The workflow then sends up to the configured cap of relevant emails per daily run, only when DA is verified at 50+, a public contact email and source URL are present, and the destination is a PerfumeRegistry HTTPS page.\n\nThe agent does not guarantee backlinks, rankings, or replies. Keep the repository private because its sent ledger contains outreach contact details. Review local laws and email provider rules before enabling unattended outreach. API providers may charge usage fees; GitHub Actions has usage limits.
