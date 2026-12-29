# PerfumeRegistry Backlink Autopilot

An always-on agent that runs in GitHub Actions every 3 hours (8 runs a day). It finds relevant websites, keeps only those that pass an authority check (Moz DA 50+, Open PageRank, or the free Tranco top-200,000 list), prepares and sends a small capped batch of editorial outreach emails, stops for anyone who replies or opts out, sends one follow-up, and checks whether a link has gone live.

It is built for reputation, not link volume: no bought links, no comment or forum spam, no form auto-submission, no guessed email addresses, no fake identities, no mass blasts.

## What each run does

1. **`scripts/backlink_agent.py`** (research)
   - Reads priority pages from Search Console. The workflow reuses the existing `GOOGLE_SERVICE_ACCOUNT_JSON` secret. If unavailable, it falls back to sitemap order.
   - Runs 6 rotating web searches per run from a pool of 20 fragrance link-building queries (guest post, "write for us", resource pages, existing fragrance blogs).
   - For each unseen candidate domain it checks:
     - page is readable and has real topical relevance (at least 2 perfume/fragrance/beauty keyword groups);
     - authority, using the first source that answers (see below): Moz DA 50+ and spam score 15 or less, or Open PageRank 5.5+, or Tranco rank in the top 200,000;
     - a contact email is publicly listed on the same domain (never guessed).
   - Writes the qualified outreach queue with a personalised draft and a target page.
   - Re-checks already contacted pages every 3+ days and marks a link as live when `perfumeregistry.com` appears in a link.
2. **`scripts/backlink_outreach_sender.py`** (outreach)
   - Checks sent Gmail threads for replies. Any reply stops follow-ups. Opt-out phrases stop all contact for that domain.
   - Validates the address with ZeroBounce when `ZEROBOUNCE_API_KEY` is set.
   - Sends first emails, at most 4 per day by default (hard maximum 8) and at most 2 per run. Each domain gets one first email ever.
   - Sends one follow-up after 5 days without a reply, then stops.
   - Adds your real postal address and a clear opt-out line to every email (needed by anti-spam law).

## Authority sources (no Moz account needed)

Without Moz, the agent still checks authority with a free source. It tries them in this order and uses the first one that answers:

1. **Moz** (only if `MOZ_ACCESS_ID`/`MOZ_SECRET_KEY` exist and the plan has quota): Moz DA 50+ and spam score 15 or less.
2. **Open PageRank** (if `OPEN_PAGERANK_API_KEY` is set): free API key from domcop.com/openpagerank; score 5.5 or more.
3. **Tranco** (default, free, no account): the Tranco research popularity list; domain must be in the top 200,000 (change with `TRANCO_MAX_RANK`). The workflow downloads the public top-1M list about once a week into the private cache and looks up domains locally, so it is not affected by API rate limits.

Honesty note: Tranco rank is a popularity proxy, not Moz DA. It correlates with authority but is not the same number. Moz and Open PageRank are closer to DA. The agent records which source was used in the `authority_source` field.

## Honest limits

- No agent can guarantee a backlink from a DA 50+ site. The publisher decides. This agent automates everything up to and after that decision: finding, qualifying, writing, sending, following up, opting out, and verifying.
- DA 50+ is only a filter. It does not measure real traffic, editorial quality, or ranking impact. Review the prospect list now and then.
- Google's spam policies treat bought links and automated link schemes as spam. This agent does none of that. Sending a personalised editorial request to a published contact is normal digital PR.
- "24/7" means a scheduled run every 3 hours, not a process that never sleeps. GitHub can delay scheduled runs.
- The repository is public, so runtime data stays in the GitHub Actions cache, not in Git. Contact emails are never printed in logs, committed, or uploaded as artifacts. The cache can be evicted; if that happens the agent rebuilds its queue from fresh searches.

## One-time setup in GitHub (Settings → Secrets and variables → Actions)

### Secrets
- `GOOGLE_SERVICE_ACCOUNT_JSON`: already used by the indexing workflow. No new value needed for Search Console.
- `GOOGLE_CSE_API_KEY` (+ variable `GOOGLE_CSE_ID`): Google Programmable Search (Custom Search JSON API). One way to run discovery.
- Search alternatives: the agent uses the first configured provider that answers. Add **one** of these instead of Google if Google says "This project does not have the access to Custom Search JSON API" (Google closed this API to new projects):
  - `SERPER_API_KEY`: Google results through serper.dev.
  - `BRAVE_SEARCH_API_KEY`: Brave Search API (own index, has a free tier).
  - `SERPAPI_API_KEY`: Google results through serpapi.com.
  Without any search provider, discovery is skipped.
- `MOZ_ACCESS_ID`, `MOZ_SECRET_KEY`: Moz API credentials. Needed for verified DA 50+ and spam score checks. Optional, used only when the plan has quota (see "Authority sources").
- `OPEN_PAGERANK_API_KEY`: optional free Open PageRank key from domcop.com/openpagerank, for an authority score without Moz.
- `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`: Google OAuth client and refresh token for the mailbox that sends outreach. Authorize both scopes `https://www.googleapis.com/auth/gmail.send` and `https://www.googleapis.com/auth/gmail.readonly` (read scope is needed to detect replies). Without them, no email is sent.
- `ZEROBOUNCE_API_KEY` (optional, recommended): validates each address before sending and protects sender reputation.

### Variables
- `TRANCO_MAX_RANK`: optional, default `200000`. Tranco is free and needs no account, so it works out of the box. A domain must rank in the top N of the Tranco list. Lower N is stricter. Set `0` to disable Tranco.
- `OPEN_PAGERANK_MIN`: optional, default `5.5`. Used only when `OPEN_PAGERANK_API_KEY` is set.
- `GSC_SITE_URL`: optional. Defaults to `sc-domain:perfumeregistry.com`.
- `GOOGLE_CSE_ID`: Programmable Search Engine ID (whole-web search), only for the Google provider.
- `OUTREACH_POSTAL_ADDRESS`: required for sending. Your real business postal address. Every email includes it.
- `OUTREACH_FROM_NAME`: optional. Defaults to `PerfumeRegistry`.
- `ENABLE_AUTOMATED_OUTREACH`: optional. Leave unset to run automatically once the secrets above exist. Set to `false` as a kill switch to pause all sending.
- `MAX_EMAILS_PER_DAY`: optional, default 4, hard maximum 8.
- `MAX_EMAILS_PER_RUN`: optional, default 2.
- `FOLLOWUP_AFTER_DAYS`: optional, default 5.

## Operating it

- **Start:** Actions → Backlink autopilot → Run workflow. After that it runs by itself every 3 hours.
- **Pause sending only:** set the `ENABLE_AUTOMATED_OUTREACH` variable to `false`. Research still runs.
- **Watch:** open the latest run log. It ends with a small JSON summary: candidates seen, qualified, queue size, emails sent today, replies and opt-outs.
- **Review prospects locally** (optional, needs state from a run): the CSV files are cached by the workflow. Run the research step locally to get a fresh prospect list:
  ```bash
  python -m pip install requests google-auth google-api-python-client
  python scripts/backlink_agent.py
  python scripts/backlink_outreach_sender.py
  ```
  Local files land in `reports/backlink-autopilot/`, which `.gitignore` excludes.

## Compliance notes

- Keep the sending volume small. Gmail limits cold outreach and the cap protects the sending domain's reputation.
- Keep the opt-out line and postal address in every email.
- Never reuse an exposed or shared credential. Store Gmail and API credentials only as GitHub secrets.
- If you grow beyond a few emails a day, move sending to a dedicated outreach domain with SPF, DKIM and DMARC, not your main domain.
