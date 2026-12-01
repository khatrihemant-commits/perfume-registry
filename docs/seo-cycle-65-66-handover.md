# Cycle 65–66 — in progress, not release-ready

## Decisions and baseline repair

User approved shipping the genuinely supported count instead of forcing 50K+ URLs. Minimum 12 eligible listings, exact-membership owner reuse and near-duplicate review remain required. No thin pages or invented fragrance-family/stock claims.

Checkout initially reappeared at old shallow commit 8ad88faa with the 157-path workspace snapshot. Preserved it in recovery stash `7e00ea338812076e2b404dca6687cfb8f9c3917f`; never applied/dropped. The formerly recorded stash object `dea8f7ce466f70b7bcb303287d856519e70386f2` is not available in this checkout; do not falsely certify its presence.

Fast-forwarded the fixed session branch to main `7d3828c3a`, a supplier-bot commit after PR178. That commit changed protected assets/config.js and dropped 778 baseline sitemap URLs. Restored the accepted products, translation cache/shards, URL history, config, feed and EN/ES sitemaps from PR178 merge `3fea0663e50811bed55defa51c5e844778d1c20b`. No history rewriting or root generated-page rewrite. All **24,114 original sitemap URLs are present again**, including the dropped 778; all **23 protected hashes and Worker fingerprint pass**. This is source/inventory verification, not a fresh HTTP audit.

## Fail-closed refresh guard

Added `scripts/catalog_continuity_guard.py` to the existing update-catalog workflow, with no new dependencies or Actions. It snapshots published ID-to-slug ownership and protected source hashes before supplier processing, rejects removed/renamed IDs and duplicate/empty identities immediately after ingestion, and rechecks just before the workflow can commit/push. Protected sources include all 23 locked files plus the entire Worker. It fails instead of synthesizing stock, overwriting identity ownership or treating old supplier data as current inventory. Failure diagnostics go to the existing artifact directory. Guard state must live outside the repository to avoid accidental source overwrites.

Five scoped Node tests passed (including two Python guard tests under the wrapper), zero failures/skips. They cover additive ingestion, deleted/renamed IDs, unchanged input on rejection, duplicates/empty catalog, protected/Worker drift and preexisting protected drift, baseline URL retention, and existing CI budget rules. Full build and URL sweeps intentionally not started while routing scope is unresolved.

## Remaining historical-routing conflict

After restoring the accepted catalog, the existing alias compiler reports **10,241 recoverable aliases, 1,902 aliases whose SKU is absent, and 712 ambiguous historical slugs**. Current locked `handleRetiredProductURL` returns 404 for missing IDs and does not guess ambiguous owners. Existing tests intentionally enforce this fail-closed behavior. Rendering truthful archives or otherwise changing those status outcomes requires a historical-routing exception to the Worker fingerprint boundary, not a silent validator update. User approved the supported-count option but has not explicitly approved that routing exception. A 301 to a different fragrance is not acceptable.

Pre-restoration main had 2,425 removed aliases; do not confuse this with the restored-catalog 1,902 count. These are registry/source findings, not completed HTTP results. A complete union audit must also distinguish intentional retired/missing aliases from active published URLs and identify trustworthy archival identity records for ambiguity resolution.

## Expansion and sitemap work still pending

Initial feasibility scan on pre-restoration main enumerated 50,144 two/three-way brand, concentration, literal oz size, packaging, gender, format, price and unit-price predicates; 7,203 met 12 listings and 4,436 unique memberships remained before owner/near-duplicate review. This is not a catalog-wide ceiling or activation approval and must be regenerated on the restored catalog before selecting routes.

No expansion, sitemap-index deployment, one-clean-build checkpoint, sequential active/historical HTTP audit, shard audit, PR/CI/merge or live-deployment certification has completed for this cycle. Current source sitemaps remain urlsets: **12,057 EN +12,057 ES =24,114** URLs. Master index/shards remain requested. No merge until the full agreed continuity and release gates pass.
