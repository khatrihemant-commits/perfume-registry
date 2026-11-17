# Missing brand routes and reported crawl 503s

## Report

User supplied ten homepage-linked URLs reported as 503 at the same displayed discovery timestamp (Nov 2, 2026, 07:02). A discovery timestamp does not prove requests occurred simultaneously. Live content fetches returned expected page content for nine URLs and a Page Not Found body for `/brand/nautica`. The content-fetch tool does not expose raw origin HTTP headers, and its results do not verify sustained HTTP 200 availability.

The checked-in catalog contains ten Nautica products, but the supported brand hub map lacked Nautica. This is a reproduced route/configuration defect, separate from the historical 503 failures.

## Expanded Semrush export

The subsequent Nov 3, 2026 (00:02 UTC) list repeats destination failures across source pages. The checked-in fixture `scripts/data/semrush-reported-destinations.json` deduplicates the supplied source and destination URLs to 93 paths. Seven additional brand hubs were absent: Viktor & Rolf (`viktor-and-rolf`), Boucheron, Jo Malone, Juicy Couture, Lancome, Parfums de Marly and Ralph Lauren. These are now supported in both languages, using exact catalog brand matching and existing guide links, not new articles.

Three supplied product URLs cannot safely resolve to current products: Boucheron Miss Boucheron EDP unboxed 3.4 oz has no verified history mapping; the Obsession EDP gift set maps to removed SKU 446330; Caleche EDT unboxed 3.4 oz maps to removed SKU 501787. These remain true 404s, without substitute-product redirects. Tests confirm none of the reported current source pages links to these three URLs. The monitor records an explicit expectedStatus of 404 for these paths; this is not a claim those products are available.

## Changes

- Add Nautica to the browser brand configuration, generated Worker hub map and FAQs, English/Spanish brand pages, translated metadata and buying advice, reciprocal sitemaps, and brand directories. No new article was authored; the existing Nautica guide is linked.
- Retain exact product links. No existing URL renamed, and no missing route redirected to an unrelated page.
- Coalesce concurrent cold/expired catalog loads into one shared promise per Worker isolate. Previously concurrent requests could duplicate the full asset fetch/JSON parse. Failed promises reset so a later request can recover. No stale catalog fallback or fake-success response added.
- Add sanitized catalog-failure logs (`catalog_unavailable`) and route-level 503 logs (`public_page_unavailable`), without query strings, credentials, headers or request bodies. Public error pages are browser/CDN no-store; 503s include Retry-After: 60.
- Add a bounded, sequential read-only HTTP monitor for all 93 unique supplied source/destination paths. Two rounds of GET/HEAD checks retain every failure and relevant response headers, including cf-ray. Network failures are not misreported as origin 503s. A new manual/daily GitHub Actions workflow stores the JSON report for 30 days after this change reaches the default branch.

## Evidence

- Production build passed.
- Full regression suite: 292/292 passed.
- Expanded concurrent local Worker checks: 186 GET/HEAD requests across 93 paths retain their expected status (90 working paths, three honest missing products); no redirect to unrelated content. All current reported product pages also pass exact SKU and canonical checks.
- English and Spanish Nautica tests verify canonical, one content H1, and all/only the exact Nautica catalog product links. The shared all-brand tests now cover all 40 supported brand pairs, with exact collection links, translations, canonicals and schema.
- Concurrent cache tests verify 20 callers share one fetch/parse on cold and expired caches, failures reset, and expired data is not served after a dependency failure.
- Worker fault injection reproduces catalog-dependent 503 responses, asserts no-store/retry headers, and verifies recovery to a real 200 once the asset becomes available.
- Monitor tests verify a first-round 503 remains in the report even after later success.
- Raw production probes from the sandbox: all 40 requests failed at the network/transport layer (`fetch failed`), before any HTTP status was received. Outbound host restrictions prevent using these failures as evidence of a production outage. These checks are NOT successful live validation.

Local logs from the initial investigation and expanded validation are outside Git under `/home/user/audits/availability-*.log`, `/home/user/audits/expanded-*.log`, and `/home/user/audits/crawl-live.json` when available in the current sandbox. No expanded live HTTP success is claimed.

## Unresolved historical cause / next operational step

No production Cloudflare logs or original crawler response bodies/request IDs were available. The catalog cache improvement addresses verified duplicated work, but is not proof of what caused the historical 503s, and would not by itself explain About page failures. Asset availability, rendering exceptions, limits, or edge/security responses remain possibilities rather than findings.

After approved merge/deployment, run **Crawl URL availability** in GitHub Actions, inspect any failing response status and cf-ray, and correlate with Cloudflare Worker logs (`catalog_unavailable`, `public_page_unavailable`, `English route rendering unavailable`) and security events. Rerun the original crawl. Do not mark all 482 historical issues resolved based only on these local tests. This task did not merge, deploy, or change Cloudflare security/rate-limit settings.
