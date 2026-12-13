# Wave 2 release report

## Source result

Pairs 26–30 add ten new EN/ES manuscripts and routes on merged PR #243 main. Exact URLs, SKUs, verified Spanish brand prefixes, delivered budget collection and policy mappings are in LINKS.md and pairs.json. New visible article text, metadata and accessibility labels contain zero ASCII hyphens. Merchant descriptions are attributed and separated from advice. No unsupported Althair or Libre Intense scent notes are invented. No advertising spend or paid promotion is used; no achieved Top 30 ranking is claimed.

## Focused validation

Production build passed. Catalog: 169 passed, 0 failed. Indexing: 21 passed, 0 failed. Explicit new/prior guide, CRO and retired language routes: 23 passed, 0 failed. These 23 tests overlap catalog coverage. A separate 24 case local Worker probe passed for ten Pairs 21–25 guides, four nonprotected EN/ES product pages, two exact German/French 301 redirects, three missing product 404s and five protected Spanish pages with pinned canonical/hreflang parity. All 205 original ranking pages passed the complete unchanged ranking guard with zero modified pages. No local focused tests were skipped.

Inventory: 27,670 unique canonical URLs (13,835 per locale), 914 guides (457 per locale). All 904 prior article files, 256 built Spanish lookup shards and 256 source shards retained byte for byte. Protected workflow files, CSV, ranking baseline, redirects, Worker, CRO asset, Spanish route map and robots remain unchanged.

The unrelated historical legacy tier was not run or refactored and is not claimed green. Automatic CI is not suppressed. Generated FAQ/report drift is excluded from the source publication.

## Live production and GSC: outstanding

All 24 read only production probes failed before any HTTP response with ECONNRESET. curl also failed TLS negotiation and the separate page fetch tool failed. These failures are not production status observations. No live guide, CRO, redirect, missing product or protected page check can be marked passed from this environment. Local Worker results are explicitly separate in local-route-verification.json. The live result is in live-verification.json.

Search Console was not available through the connector. No authenticated GSC URL inspection, indexing submission or search performance data was accessed. Production deployment, live rendering, search indexing and fresh Semrush positions are not claimed. Run `node scripts/verify-wave2-production.cjs report.json` from a production reachable environment to repeat the read only checks. The optional `--local` flag uses the built local Worker and is never live evidence.

## Evidence

See README.md for editorial and keyword scope, LINKS.md for link mappings, retention-result.json and guardrails.json for protections, and validation.json for command outcomes and log hashes. The owner dirty worktree and raw index are preserved using isolated source publication with an alternate index.
