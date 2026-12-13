# Five new bilingual buyer comparison pairs

Built against main e556df3b196774fbe546aae97977db862b564669. See LINKS.md for all ten proposed routes and every exact SKU, localized brand, collection and policy destination. ROADMAP.md defines the first five pairs and the decision gates for the remaining twenty; only these five pairs are implemented.

## Implementation

The independent scripts/integrate-roadmap-five.cjs overlay appends ten new pinned article assets, five searchable cards per language hub, five sitemap entries per language, and assets/roadmap-five-pairs.json. It refuses route, manifest, protected path, lookup, article and sitemap collisions before writes. It never writes an existing article or Spanish lookup shard.

New manuscripts include data-guide-slug before integration; a preflight assertion verifies the identity attribute and self canonical along with SHA256, visible text and accessible label checks. Canonicals, reciprocal en/es/x-default and Article schema use the exact mapped paths. Spanish routing adds an exact five path branch with independent asset identity checks, GET/HEAD support and query noindex. Missing/mismatched assets fail closed without fetching legacy buckets.

The new adapter boundary removes only the pinned added block and enforces the complete previous adapter hash. Previous boundaries compose that restoration. Historical sitemap byte assertions remove only the five exact new entries before enforcing previous unchanged hashes. Inventory assertions increase only for these five explicit new pairs. No historical conversion assertion or old content hash is repinned.

## Preservation and copy scope

retention.json contains unchanged prior pins for 842 guides and 256 built lookup shards, plus the twelve immutable PR238 article hashes, totaling 854 prior articles. It also pins protected source files and all 256 source lookup shards. Every retained byte must match on the new build.

All human readable text in the ten new guides is ASCII hyphen free. Machine URLs, attributes and valid identifiers retain hyphens. Schema, titles and descriptions match the visible guide identity. Copy uses exact SKU/edition facts, current price/availability caveats, literal listed oz, no comparative scent/performance claims, shipping cost arithmetic and eligible unopened 30 day return limits.

This is source/local Worker validation, not a live deployment, search indexing, checkout, inventory or competitor price certification. No workflow is edited or dispatched, no automatic baseline is updated, and no paid activity is used.

## Final validation

One complete final-source build and validation pass: build PASS; catalog 116/116; indexing 17/17; new comparison route/link/schema/retention/copy suite 7/7; separate PR234 ranking audit 205/205. No manuscript correction or rebuild was needed. Final unique canonical counts: 13,810 EN + 13,810 ES = 27,620. Guide files excluding hubs: 432 EN + 432 ES = 864. All 854 prior articles, 256 built lookup shards and 256 source shards remain byte identical. All ten new guides are free of visible ASCII hyphens. Both workflows, Worker, redirect source, protected CSV and historical conversion test retain their source pins.

The full historical regression tier was not run, and its legacy conversion hash was not modified. Local passing results do not certify hosted CI or live release acceptance. This batch was not pushed, merged or deployed.
