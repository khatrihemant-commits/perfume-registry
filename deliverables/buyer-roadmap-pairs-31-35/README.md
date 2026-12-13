# Wave 3: Pairs 31–35 and production build performance

## Editorial scope

Ten new manuscripts reinforce the user supplied Semrush target clusters: Lancome perfume, Valentino perfume, Tom Ford cologne, Marc Jacobs perfume, and Lattafa versus Armaf. Chanel is an explicitly separate designer research hub from Pairs 31 and 33. The supplied Lancome position 50 and Top 30 goal are planning context, not fresh independently retrieved metrics or an achieved ranking. No paid promotion or advertising spend is used.

Every new manuscript includes data-guide-slug, a unique canonical, reciprocal en/es/x-default, Article schema, direct catalog and policy links, an exact SKU table and separate research paths. New visible article text, title, description and accessibility labels contain zero ASCII hyphens. Machine paths and attributes retain normal syntax. The new only overlay adds hub cards, manifest membership and sitemap entries without writing old articles or Spanish lookup shards.

Merchant description language is explicitly attributed. La Vie Est Belle, Idole, Donna Born in Roma and Club De Nuit Intense claims are limited to the retained merchant wording, not independently verified notes. Missing Daisy, Tom Ford and Lattafa note evidence is not invented. Concentration labels do not predict longevity; mini format does not certify airline acceptance or refill compatibility. No setting, season, scent similarity or whole brand quality is certified. Buying advice is separated from catalog facts.

Delivered budget coverage means item prices plus shipping and tax, not item price alone. The collection link does not claim that every featured SKU is under $50 delivered. US shipping is $7.95 below $50 and free at $50 or more. Eligible unopened purchases have a 30 day return window; opening for scent testing is not an eligible unopened return.

## Cross cluster pathways and verified routes

All new manuscripts link to their exact featured brands. Pair 31 also links to the new Daisy checklist and the existing Chanel hub; Pair 32 links to the new Lancome checklist; Pair 33 links to the new Valentino checklist and Chanel hub; Pair 34 links back to Lancome; Pair 35 links to the Tom Ford format comparison. These are labeled separate research paths, never asserted scent substitutes. No old article or protected hub copy is edited to create inbound links. The existing bilingual guide hubs provide discovery of every new guide.

Brand routes are resolved through the checked in locale route map, then required to return direct local Worker 200 responses. Lancome, Tom Ford, Chanel, Lattafa and Armaf use /es/marca/. Valentino and Marc Jacobs use /es/brand/. In particular, Spanish Valentino remains protected and unchanged. Exact product, brand, collection, policy and cross cluster guide mappings are in LINKS.md and pairs.json.

## Build scope

wrangler.jsonc names perfume-registry-engine and already invokes bash build.sh. No Worker service binding, routing, cache policy or authored catalog fact changes are needed. The build now records per command timing in .generated/build-timings.tsv, which is not deployed. At most two independent writers run concurrently; BUILD_CONCURRENCY=1 provides a serial low memory override, and any other value is rejected. Failure stops downstream phases after joining started writers.

PDP depth and Spanish page record generation are disjoint; product HTML generation overlaps source sitemap preparation with a barrier before downstream consumers; final sitemap sharding overlaps disjoint asset minification. Shared navigation mutations remain strictly sequential. Their immutable catalog plan is reused in one process, and each navigation pass reads a Spanish shard at most once while writing only changed shards. Guide hub link sets are read once rather than per guide. The new only guide overlays also share one strictly ordered child process with a 2048 MB V8 heap cap, reusing the same immutable catalog plan while retaining every original manuscript and collision check. Source sitemap preparation reuses one inventory snapshot instead of reading it three times. These changes do not cache authored output or bypass validation based on a stale file timestamp.

The sitemap fast path accepts only a narrow generated XML grammar. It reproduces the retained DOM serializer's bytes, including XHTML empty element spacing and redundant namespace removal. Namespace aliases, escaped values, comments, extensions and unsupported forms fall back to the original namespace aware DOM implementation. DTD/entity declarations remain forbidden. Differential tests cover both language inventories in bounded samples and strict malformed input cases; complete old serialized sitemap entries are compared between clean builds.

The deploy command still runs structural identity, merchant schema, offer, feed and canonical inventory audits. Only the implicit rendered 205 page ranking regression is removed from deploy via an explicit inventory only mode. Default audit CLI behavior and the catalog ranking tests retain the original complete audit. Release validation runs all 205 ranking guards explicitly. No catalog or indexing tests are skipped, repinned or removed. The unrelated historical legacy tier is not run or refactored.

## Evidence and limitations

retention.json pins all 914 prior article files, 256 built Spanish lookup shards and 256 source shards from a fresh build of merged main 50173f894d4df6b65fc37727d401ba051f93bdc0. build-byte-parity.json compares all prior article files, product HTML files, both shard sets, old sitemap entry bytes and complete rendered response bodies for all 205 protected Spanish pages and redirect chains. guardrails.json verifies unchanged workflows, CSV, ranking baseline, redirects, Worker and source route map.

The baseline and optimized build measurements are local clean artifact builds with dependencies already installed on the same two CPU sandbox. The optimized build includes ten additional guides. It is not a measurement of Cloudflare's queue, dependency install, asset upload, bundling or deployment. The user reported 25m 59s hosted duration has not been independently reproduced. Stable HTML, sitemap and lookup bytes are tested; operational deployment markers and feed generation timestamps remain intentionally dynamic and are not misrepresented as reproducible content hashes.

External probes are read only. Sandbox HTTPS failures before an HTTP response are recorded in external-network-status.json, not treated as route failures or release blockers. Local Worker checks are explicitly not live production or GSC evidence. No live deployment, indexing success, fresh search ranking or order execution is claimed.
