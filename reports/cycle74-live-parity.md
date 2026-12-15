# Cycle 74 — post-PR186 live observations

PR186 merged as `2201e308fb538aa7cf0fe5241e52c83ae9ccd70a`, after corrected head `cd0cd8e2cf5151157d1d2364b4afd7cfc540b65b` passed remote regression run https://github.com/khatrihemant-commits/perfume-registry/actions/runs/46968009763 (product-cls skipped). Cycle74 uses that merge as its isolated source/commit parent.

Post-merge actual live HTTPS page retrievals:

| URL | Observed extraction | Limit |
|---|---|---|
| https://www.perfumeregistry.com/guides | Categorized 276-guide hub | Live before Cycle74's two additions; not proof of merged asset parity |
| https://www.perfumeregistry.com/es/guias | Categorized 276-guide Spanish hub | Same limitation |
| https://www.perfumeregistry.com/es/marca/versace | Versace document title, storefront H1/catalog content in extraction | Does not establish hydrated brand H1, computed visibility, layout, schema or browser behavior |
| https://www.perfumeregistry.com/.well-known/indexing-deployment.txt | `cbc4f81f07d62ad4db23e06a4f8174ec953b0225` | Earlier PR185 marker, not PR186 merge |

The guide-hub presentation has visibly propagated relative to earlier stale storefront/flat-list observations. Full deployment parity with PR186 is **not established**. The old marker could reflect deployment lag or caching; neither cause can be certified from these fetches. No deployment was forced and no Cloudflare cache configuration was changed. CI-managed deployment remains authoritative. Local release/browser evidence must not be represented as live deployment, field CWV, indexing, rankings, CTR, payments or warehouse/authenticity certification.
