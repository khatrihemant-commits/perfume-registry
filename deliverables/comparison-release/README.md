# Twelve bilingual comparison guides

Six new EN/ES pairs reconstructed from recorded SKU mappings and fresh standalone drafts. This is a new integration, not recovery of missing commit 79b7d0a03fb30cee939c88e9a20bb0007eed1b7a.

The pairs.json manifest pins all twelve final manuscripts. The separate comparison-release overlay adds only new articles, a separate pair asset, six cards per hub and six entries per language sitemap. Spanish routes use a separate exact-path adapter block with asset identity validation and fail closed behavior, without writing any legacy lookup shard. An exact SHA boundary restores the main adapter before older guards run; existing baseline hashes remain unchanged.

Historical inventory assertions include the six enumerated new pairs. Exact sitemap restoration removes only those entries before applying unchanged historical hashes. The original 842 article and 256 lookup shard hashes are enforced by the new tests using retention.json from the independently built main baseline.

Visible body text, titles, descriptions and accessible labels reject ASCII hyphens before integration. URL slugs and machine attributes retain valid hyphens. All mapped SKU, brand, collection and policy links remain present.

No workflows or legacy conversion assertion are modified. No stock, price advantage, scent similarity, wear duration, ranking or traffic claims are introduced.

## Local release evidence

Final inventories: 13,805 canonicals per language, 27,610 combined; 427 guides per language, 854 combined. All 842 prior article files and 256 built lookup shards match retained main hashes. Ranking audit checks all 205 protected Spanish pages with zero modified signatures.

One full build passed. Initial catalog (108/109) and route (6/7) tests caught a missing data-guide-slug identity attribute in the new manuscripts. The new manuscripts alone were corrected and pinned, then materialized into the completed build. Corrected catalog: 109/109; routes: 7/7. Indexing: 17/17. No second full local build was run after that attribute correction; hosted clean build and CI status are separate evidence. The complete historical regression suite was not run locally and its known historical conversion hash issue was not repinned.

validation.json records the results and caveats. This source release does not certify live deployment, current supplier stock, checkout completion or search indexing.
