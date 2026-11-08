# AI resource consistency and verification

## Implemented

- `llms.txt`, `llms-full.txt` and `/ai` now disclose the actual policy: free standard US shipping at $50+, $7.95 below $50, handling 1–2 business days, transit 3–5 business days; unopened returns within 30 days of delivery, customer-paid return postage and support contact.
- Packaging is listing-specific, including testers/unboxed items. Removed blanket factory-sealed/batch-code assertions, unrestricted money-back/free-return claims and unsupported Spanish authorized-outlet wording from these AI resources.
- Corrected `/about` and `/shipping-returns` links to `/about-us` and `/shipping-and-returns` in llms.txt.
- Removed unsupported concentration/lasting-hours promises, prescriptive spray counts and speculative brand endorsements from the full-catalog generator. Catalog records, prices and EN/ES links remain intact. Removed stale guide count and unsupported human-authorship assertion from `/ai`.
- The full-catalog generator imports `scripts/lib/ai-resource-policy.cjs`. The authored overview and HTML carry the same wording. `audit-ai-resources.cjs` rejects missing approved disclosures and known false policy claims in all three files. The production build runs it after copying/generating output. Product names are not mistaken for storewide policy claims.
- Training policy deliberately unchanged: no edits to robots.txt, Cloudflare training controls or crawler-specific groups. The existing wildcard rules permit crawling subject to filter exclusions and list both language sitemaps. No new bot group bypasses those exclusions.

## Local validation

- **170/170 tests passed**, including seven new AI-resource tests.
- Full build passed: **11,338** active products; **221 guides per language**.
- Business identity audit: **12,083 publishable text files**, zero errors.
- AI-resource policy audit: zero errors.
- Focused tests cover regeneration with a tester/unboxed fixture, factual-policy regressions, canonical links, unchanged robots policy, XML/JSON vs HTML fallbacks, challenges, redirects, Product/Offer data, canonical/noindex checks and explicitly unverified network failures.

## Live evidence and limitations

Fresh public-page retrieval succeeded for robots.txt, llms.txt, ai-catalog.json and a Fragluxe product page. Robots content matched the source wildcard/filter/sitemap rules. Retrieved llms.txt still contained the old free-return/blanket packaging statements. JSON catalog content was retrievable. Product text included name, price and current shipping/return policy, but also unrelated shared-shell content and existing product claims outside this AI-resource change. Extracted content does not establish raw status/headers, visible rendering or validated Product schema.

The raw production probe attempted ten resource/product URLs from this sandbox; all returned network fetch errors with **no HTTP status**. They are explicitly **UNVERIFIED**, not evidence of bot blocking or website failure. Raw report was saved outside Git at `/home/user/ai-live-report.json`. This sandbox has restricted outbound hosts. No complete live HTTP/schema pass is claimed.

### Repeatable raw production check

After deployment, run from a network with access to the store:

```sh
npm ci --prefix scripts --ignore-scripts --no-audit --no-fund
node scripts/audit-ai-live.cjs ai-live-report.json
```

Or run GitHub Actions **Public AI crawlability evidence** (`ai-crawlability.yml`, manual dispatch once available on main). It always uploads the JSON report, even on failure. Nonzero exit means a failed or unverified check, not an automatic conclusion about AI bots. The workflow requires no Cloudflare credentials and performs no configuration changes.

The probe checks robots, both sitemaps, overview/full catalog, `/ai`, JSON catalog/ARD manifest and a representative English/Spanish product pair. It records status, content type, redirect location and CF-Ray when present; flags HTML fallbacks, obvious challenge pages, noindex, missing initial headings/canonicals and missing Product/image/Offer data. It enforces corrected AI-resource policy on deployed responses. It is a small representative sample, not a complete schema validator, robots parser, crawl audit or field-performance test. It uses an honest `PerfumeRegistry-PublicAudit/1.0` user-agent: it does **not** impersonate authenticated AI crawlers.

## Cloudflare review — pending account evidence

The Cloudflare connector lookup returned unsupported. No account security settings, verified-bot logs or WAF analytics were accessible. **This part of the operational review remains incomplete.** Do not infer bot access from successful ordinary retrieval or spoofed user-agents.

An account operator should provide redacted screenshots/exports of the following (never API tokens, cookies or credentials):

1. Current production deployment status/revision and any failed build logs. Confirm the corrected resources are actually deployed before expecting the policy probe to pass.
2. Security → Events/Analytics: filter public product/resource paths and relevant time window; inspect status, action, rule ID, bot classification and CF-Ray. Review challenges/blocks for verified search crawlers and user-requested fetchers separately from training crawlers.
3. AI Crawl Control, managed robots, custom WAF rules, rate limits and Bot Fight settings: note which layer produced a block. An edge-injected robots policy can differ from the repository file.
4. Validate identities using provider-published IP ranges or documented reverse/forward DNS verification where applicable, plus Cloudflare verified-bot classification. A user-agent string alone is not proof.
5. If genuine public search crawlers are blocked, propose a narrow, verified-identity/path-scoped exception for review. Do not broadly allow any request claiming a bot user-agent, disable WAF globally or expose admin/private/API routes.
6. Record training controls for GPTBot, ClaudeBot and Google-Extended separately. **Leave them unchanged** until the owner makes a separate content-use decision.

No change here guarantees AI indexing, citations, recommendations or Google inclusion. No deployment, genuine crawler access or complete Cloudflare account review has been established.
