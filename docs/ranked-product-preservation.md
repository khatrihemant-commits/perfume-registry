# Preserve the three ranked product pages

## Canonical URL contracts

Keep these public English URLs; Spanish uses /es/productos/ with the identical slug:

| SKU | Product | Fixed slug |
| --- | --- | --- |
| 574338 | Risala Zenith Ayla EDP 3.4 oz | risala-zenith-ayla-eau-de-parfum-spray-3-4-oz |
| 573039 | Michael Kors Pour Homme Absolu EDP 3.4 oz | michael-kors-pour-homme-absolu-eau-de-parfum-spray-3-4-oz |
| 562425 | Maison Alhambra B.A.D Homme EDP 3.4 oz | maison-alhambra-b-a-d-homme-eau-de-parfum-spray-3-4-oz |

These three mappings are explicitly recorded in canonicalSlugs in scripts/data/product-url-history.json. The supplier allocator respects them even if a SKU temporarily disappears from a supplier snapshot and later returns with a different title. Title, price and row-order updates must not alter these URLs. Historical ownership reserves those paths against other SKUs. Manual changes to these reviewed URL contracts require explicit migration review.

Missing products are still allowed to return genuine 404s; URL preservation does not assert stock, keep retired products purchasable, or justify redirecting to a different variant. General current catalog slug preservation and historical alias handling remain in place for other products.

## Live observations in this maintenance pass

The page retrieval tool followed the historical Risala PerfumeRegistry path to its expected current product URL and retrieved product content. It also followed these reconstructed historical RangOutlet links to the correct current PerfumeRegistry pages:

- https://rangoutlet.com/products/michael-kors-michael-kors-pour-homme-absolu-by-michael-kors-3-4-oz
- https://rangoutlet.com/products/maison-alhambra-b-a-d-homme-by-maison-alhambra-3-4-oz

These match historical catalog paths, but the user has not separately confirmed the exact originally ranking RangOutlet URLs. The fetch results expose the final URL/content, not each redirect status, hop count or live canonical metadata. Do not call this a full raw HTTP redirect audit. RangOutlet configuration was not modified here.

The fetched page title metadata repeats brand names on these pages even though visible product headings are readable. This is a separate metadata issue to investigate; it is not evidence that duplicated brands improve ranking and was not changed in this pass.

## Recovery actions

1. Keep the current URLs, product identities and historical redirects. Do not switch back and forth between old and cleaned paths.
2. Verify raw HTTP permanent redirects and final 200/self-canonical responses, including RangOutlet www/apex and HTTP/HTTPS variants. Where possible, old-domain paths should go directly to the exact final product rather than through an extra alias hop.
3. Ensure internal links, English/Spanish alternates, feeds and sitemaps use current canonical URLs. Request live inspection of the three final URLs in Search Console; request indexing when eligible, not repeatedly.
4. Confirm domain ownership and the appropriate Search Console Change of Address setup for RangOutlet to PerfumeRegistry. Maintain the old domain and HTTPS redirects. No change-of-address submission was made by this agent.
5. Track each query/page in both domains' Search Console properties. Compare matching dates, country and device; do not attribute ranking loss to title cleanup without evidence.
6. Improve content only with verified product facts and genuine supporting sources; do not invent notes, reviews, GTINs, stock or performance claims. No ranking recovery timeline is guaranteed.

## Validation and publishing status

Production build passed before the new canonical-contract extension; after the extension, focused tests passed (8/8) and the full suite passed (258/258). Tests cover all three real historical paths, both languages, tracking parameters, GET/HEAD, final local canonical URLs, title changes, row reordering, path reservation and a missing-then-returning supplier SKU.

The new explicit canonical contracts, allocator extension, tests and this runbook are local changes only. They have not been merged or deployed. Earlier historical redirects are already merged; live fetch observations above indicate that the sampled links currently reach product content despite prior failed Cloudflare build checks. That does not verify every deployed route or build revision.

## Follow-up: public monitoring and owner-only checks

Added `scripts/audit-ranked-products.cjs` and a daily/manual GitHub workflow `ranked-product-monitor.yml`. The monitor checks final English/Spanish pages, historical PerfumeRegistry links and the two reconstructed RangOutlet paths under HTTP/HTTPS and www/apex. It records raw statuses and Location headers, fails on temporary redirects, extra hops, loops, non-200 destinations, wrong final URLs/canonicals and detected noindex directives. Reports are GitHub artifacts retained 30 days, not catalog files. This is HTTP monitoring, not ranking monitoring. The workflow is not active until merged into the default branch; GitHub notification delivery depends on account settings.

This sandbox's direct curl to the historical RangOutlet Michael Kors URL failed during TLS connection (curl exit 35). Outbound network restrictions prevent reliable raw live checks here. No successful live raw redirect report is claimed. Run the workflow manually after deployment, or run `node scripts/audit-ranked-products.cjs /tmp/ranked-product-http.json` from a network with access to both domains. Earlier successful page fetches are destination-content evidence only.

Search Console is not available as a connected tool in this session. Gmail access does not grant Search Console access. The following work remains owner-only; no inspection, indexing request, Change of Address verification or ranking measurement has been completed:

1. Open each final English URL in PerfumeRegistry Search Console URL Inspection. Record indexed status, last crawl, user-declared canonical, Google-selected canonical and live test indexability. Save screenshots or exports. Request indexing only when eligible after confirming live checks.
2. In the old RangOutlet property's Settings > Change of address, check whether the move to PerfumeRegistry was submitted and its current status. Do not submit a second move blindly. Confirm ownership of both properties and preserve old-domain renewal, TLS and redirects.
3. Export Performance > Search results for both domains, filtered to the three products' exact old/current pages and relevant queries. Include date, page, query, country, device, clicks, impressions, CTR and position. Use equal comparison windows and avoid comparing a partial current day. Confirm the actual historically ranking RangOutlet URLs from these exports.
4. Establish a weekly baseline using completed 28-day windows. Look for impressions transferring from old pages to current pages, indexing/canonical mismatches and HTTP failures. Average position is query/context dependent; it is not a universal rank tracker. Keep HTTP reports separate from Search Console evidence.

Follow-up validation: production build passed after the canonical-contract extension. The monitor's mocked regression test passed, including temporary redirects, loops, wrong canonical, noindex and network failure. Earlier full suite passed 258 tests before the separate monitor test was added. No changes have been merged or published in this follow-up.
