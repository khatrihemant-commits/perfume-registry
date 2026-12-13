# Cycle75 — PR187 merge and live observations

PR187 remote regression run [46979207081](https://github.com/khatrihemant-commits/perfume-registry/actions/runs/46979207081) succeeded at head a76be9bda3a2899334b9684b617f834949e37ae6; product-cls skipped. Marked ready and merged as **4a754480a53db431fff45760702ce0f35cbd1ee8**. Cycle75 isolated snapshot/temp index uses that merge.

Actual post-merge HTTPS retrievals via page-fetch tool:

| URL | Observed result |
|---|---|
| https://www.perfumeregistry.com/guides | Categorized hub, **276 guides**, includes existing Lattafa vs Armaf owner |
| https://www.perfumeregistry.com/es/guias | Categorized translated hub, **276 guides**, includes existing Lattafa frente a Armaf owner |
| https://www.perfumeregistry.com/es/marca/versace | Versace document title; extracted storefront/catalog body, not evidence of a visible hydrated Versace H1 |
| https://www.perfumeregistry.com/.well-known/indexing-deployment.txt | **2201e308fb538aa7cf0fe5241e52c83ae9ccd70a**, the PR186 merge, not PR187 |

The marker has advanced since Cycle74's PR185 observation, but it has **not established PR187 parity**. The 276-guide extracted hubs also do not establish the 278-guide Cycle74 inventory. Deployment/caching cause is unproven. No manual deployment, cache change or indexing submission performed.

**Live hydrated brand H1 remains unverified.** Page extraction cannot evaluate computed visibility or client hydration; the sandbox's permitted outbound hosts do not include production for a direct Chromium session. Local Worker-routed Chromium checks are separately labeled and must not be represented as live browser results. A production-browser recheck of visible H1 and PR187 marker is still required after CI-managed propagation. No field CWV, ranking, CTR, warehouse, payment or deployment certification is claimed.

Owner explicitly approved upgrading the existing Lattafa vs Armaf bilingual owner rather than duplicating it. Revised Cycle75 release targets: **four new guide pairs, 8 new canonical URLs, 24,996 canonicals (12,498 per language; shards 10,000 + 2,498), 209,987 historical/variant patterns**. The fifth comparison is an existing-owner upgrade.
