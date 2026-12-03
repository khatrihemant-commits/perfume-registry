# Cycle79 post-PR191 live propagation check

PR191 regression CI **SUCCESS**, run [47038509268](https://github.com/khatrihemant-commits/perfume-registry/actions/runs/47038509268); product-cls **SKIPPED**. Marked ready, merged via GitHub merge, and fetched main. Merge SHA: `6b0e571b2c41a188adf37db77129c2d617f456d6`.

Live HTTP page fetch/extraction immediately after merge:

| URL | Observed result |
| --- | --- |
| `https://www.perfumeregistry.com/guides` | Successful fetch; Fragrance Buying Guides H1, 284 guides. |
| `https://www.perfumeregistry.com/es/guias` | Successful fetch; Guías de fragancias H1, 284 guides. |
| `https://www.perfumeregistry.com/es/marca/versace` | Successful fetch; brand-specific document title, but extracted generic storefront body. Live hydrated brand H1 not independently verified. |
| `https://www.perfumeregistry.com/.well-known/indexing-deployment.txt` | `827d8119d69544cf849c17783be1403d2ff9e295`, PR190, not PR191. |

PR191 live propagation is **not confirmed** by these observations. The 286-guide merged source and local output do not establish live parity. No deployment was forced, and no indexing submission was made. Extraction is not a raw four-shard enumeration or a production browser hydration test.
