# Cycle77 — post-PR189 live propagation

PR189 head 1a4d8de03a9516a458f939e9ecdd10f600afbede passed remote regression [47016910250](https://github.com/khatrihemant-commits/perfume-registry/actions/runs/47016910250); product-cls skipped. Marked ready and merged as **7ff74ca5dd730f398259b676fd8a9c65f369c7c6**. Cycle77 archive/temp index uses that merge; original 26,063 file hashes/index recorded without checkout/HEAD changes.

## Initial post-merge live HTTPS retrievals
- `/guides` and `/es/guias`: categorized **282-guide** hubs, not the 284-guide Cycle76 inventory.
- `/es/marca/versace`: Versace document title, storefront/catalog extraction; no live hydrated brand H1 proof.
- `/.well-known/indexing-deployment.txt`: **dd2ad74aa4cb70a0f8eefdffc26753d533f9fab4**, PR188 merge, not PR189.
- `/sitemap.xml`: extracted master index references all four EN/ES shard URLs.
- `/sitemap-es.xml`: references two Spanish shards.
- `/assets/sitemap-manifest.json`: live manifest declares **24,996** canonical URLs, EN shards **10,000 + 2,498**, ES shards **10,000 + 2,498**. These are manifest-declared counts, not a fresh raw-XML enumeration of all shard URLs.

**At the initial check, live 25,000-URL parity was not established**; observed marker/manifest/hub inventory are consistent with the preceding cycle's deployment. Cause (deployment lag versus caching) unproven. No forced deployment/cache change. Raw shard enumeration and visible hydrated production brand H1 remain unverified under permitted retrieval/network limits. Never substitute local build/Chromium results for live parity.

## Later recheck after local verification
The actual live marker advanced to **7ff74ca5dd730f398259b676fd8a9c65f369c7c6**, exactly the PR189 merge. The live manifest now declares **25,000** URLs: EN **10,000 + 2,500**, ES **10,000 + 2,500**, with shard byte sizes matching the local baseline manifest. Both `/guides` and `/es/guias` now show **284** guides, including the Cycle76 Herrera/Prada and three-way label comparisons.

Thus **PR189 marker, declared shard counts and guide-hub inventory parity are now observed live**, without forcing deployment. This is not an exhaustive live GET or raw-XML enumeration of all 25,000 URLs. The later `/es/marca/versace` extraction still shows storefront/catalog body despite the Versace title; **actual production-browser hydrated brand H1 remains unverified**. Local Chromium confirms it on the built Worker, not on production.

The owner subsequently approved the bounded conversion fix. One clean build and sequential local audits completed; those local results are separate from the live observations above. The unmerged Cycle77 consent/dispatch fix is not claimed deployed or verified against Google receipts. No forced deployment, paid indexing, real payment or real conversion calls.
