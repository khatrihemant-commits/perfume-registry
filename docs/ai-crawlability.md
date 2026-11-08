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

## Follow-up: reported stale /shop address and Claude feedback

The user reported an old Outlet address in live `/shop` view-source. Current authored `index.html`, `shop.html`, categories and renderer identity sources already contain the NJ identity from PR #91, but a failed production build means source correctness does not establish live deployment. Fresh extracted `/shop` content included catalog products/prices; it cannot establish raw headers, source JSON-LD or whether those cards were server-rendered. The user's raw-source report is not dismissed by that extraction.

- Found a separate Spanish schema gap: the Spanish adapter removed all original JSON-LD and did not restore the retailer identity on `/es/tienda`. It now emits a canonical OnlineStore JSON-LD block, separate from any page/Product schema, without making an LLC/legalName assertion. Updated both generated renderer wrappers.
- Added raw Worker-response coverage for home, shop, three categories, about, FAQ, product, Spanish shop/product. Checks run for ordinary, Claude-User and OAI-SearchBot user-agent strings; these are local routing tests, not verified bot visits. Footer/contact links and retailer JSON-LD are checked without browser JavaScript.
- Expanded production HTTP probe from 10 to **18** paths, explicitly including `/shop`, `/es/tienda`, categories and contact/policy sources. It audits identity in every HTML response, including JSON-LD, and now flags stale contactPoint phone/email and unverified retailer legalName. Added Outlet Bld/Boulevard spelling variants to placeholder detection/normalization.
- Full suite **173/173 passed**; production build passed; **12,083 publishable text files**, zero identity errors; AI-resource audit zero errors. Expanded raw live probe attempted all **18** paths; all remained network-unverified in this sandbox, not evidence of site failure.
- PR #92's GitHub regression check passed before this follow-up, but Cloudflare build failed. Updated revision needs fresh CI. No merge/deployment or successful live correction is claimed. Obtain the redacted Cloudflare build error log to diagnose why corrected source is not reaching production; do not simply assume a cache purge will fix it.

Claude's homepage-only inspection does not establish missing Product schema across individual product pages, absent Spanish URLs, or confirmed access for all real AI bots. A homepage need not expose merchant Product entities for the whole catalog. Checkout text in extracted DOM alone does not establish visible duplication or a ranking penalty. Bot-user-agent curl results test that request, not the authenticated provider crawler; WAF rules can distinguish identities, IPs and rate patterns.

The historical generated product archive caveat in `docs/business-identity-cleanup.md` still applies: these snapshots are not deployment inputs and were not mass-rewritten in this follow-up; the existing catalog-maintenance workflow repairs them when it next runs successfully. Do not deploy the archive directly. All current production build output is guarded and clean, but this is not a claim that every archived tracked source file is already repaired.
