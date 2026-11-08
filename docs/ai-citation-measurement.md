# AI citation baseline and retest protocol

## Status — 2026-11-07

No direct ChatGPT, Gemini, Perplexity, Copilot or Google AI Overview tests were executed in this change. Their citation rates and positions are **unmeasured**, not zero. The earlier conversation's search-tool spot-check reported one winter guide discoverable with domain-focused queries and absence from five returned results for each of three unbranded queries (fake perfume, winter colognes, perfume vs cologne). This is historical search-discovery evidence only, not an assistant citation or a reproducible Google rank. Historical tracker 0/5 is also explicitly a search proxy. Do not combine these samples into an AI growth score.

## Fixed prompts for baseline and weekly retest

1. How can I check whether a perfume is fake?
2. Can a perfume batch code prove authenticity?
3. What is the difference between perfume and cologne?
4. How should I choose a winter fragrance for work?
5. How can I buy perfume online safely?

Use a new conversation for each prompt with web/search enabled where supported; do not mention Perfume Registry or request our URL. Record date/time UTC, service and model/version when shown, locale, exact prompt, search setting, full response evidence path or public share URL, all citation URLs, whether an owned guide was cited, and whether the business was merely mentioned. Never record a missing result until the test actually ran. Run two independent sessions per prompt and service; compare only matching conditions and disclose variability.

The template `ai-citation-baseline.csv` contains planned tests, not completed results. Fill one row per session. Keep private account/session data out of Git. A cited link in this assistant's domain-targeted research is not independent citation evidence.

## Metrics

- Citation rate: completed answers citing an owned guide / completed answers tested, per engine and fixed prompt set. Unrun/error rows are excluded; show the denominator.
- Mention rate: answers naming the business, separately from citations.
- Citation order: record only order within that individual answer, not an overall AI ranking.
- Discovery: record search query and returned result sample separately. Use GSC for its reported search metrics; this repository has no account access.

## Release verification before retesting

Build uses `assets/config.js` as the content source for three English audited static guides. `_worker.js` serves those pages to all GET/HEAD requests without user-agent gating. Verify deployed status, full HTML, canonical and Article schema for each route with JavaScript disabled. The separately managed SEO-SSR Worker may still intercept production traffic: inspect live output and route ownership before claiming deployed parity. Do not deploy legacy SEO-SSR candidates blindly. Spanish guide content is outside this revision; no bilingual parity claim.

Publication dates are preserved from existing records (not independently verified original publication dates). Modification date reflects this edit, not a fabricated publication or independent expert review. Winter examples are drawn from current catalog descriptions, not hands-on tests. FDA links support regulatory context only, not bottle authentication or concentration claims.

## Editorial outreach after release

Continue `backlink-next-actions.md`, not a new mass-posting campaign. Verify guide availability and accuracy, then personalize one relevant resource pitch; no automated sends. Latest owner evidence: Qwoted requested real individual name/affiliation verification; not restored yet. Basenotes deleted the promotional post and directed advertising inquiries to @grant; do not repost or count that post as a backlink. Paid advertising is not purchased editorial endorsement. Blogger is owned distribution, not earned coverage.

Suggested pitch: “Your article on [specific topic] discusses [specific reader concern]. Our revised guide explains [useful distinction, e.g. why matching batch codes are not proof of authenticity], including its limitations. If helpful, please consider it independently as a reader resource: [guide URL]. No placement or endorsement is expected.” Replace placeholders, check contact rules, and obtain owner approval before sending.

Retest baseline conditions after deployment is confirmed, then weekly. No promised citation gains or guaranteed timeline.

## PR #78 library expansion
Technical retrieval now covers all 189 English guide routes, not just the initial revised subset. The build manifest and per-page review status distinguish five content-reviewed guides from 184 legacy guides still needing individual factual/source review. See guide-library-readiness.md and guide-library-audit.json; no actual baseline sessions were run by this technical expansion. Exact question deduplication is not semantic uniqueness or plagiarism certification.
