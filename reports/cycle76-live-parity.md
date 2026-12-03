# Cycle76 — merge and production propagation observations

PR188 remote regression run [46995199626](https://github.com/khatrihemant-commits/perfume-registry/actions/runs/46995199626) succeeded at head b873cea0ac7e3c5a9ba509f507c1fb1da84bc3f3. Product-cls skipped. Marked ready and merged as **dd2ad74aa4cb70a0f8eefdffc26753d533f9fab4**. Cycle76 isolated archive/temp index is based on that merge.

Actual post-merge HTTPS fetch observations:

| URL | Observed extraction |
|---|---|
| https://www.perfumeregistry.com/guides | Categorized **278-guide** hub; includes Cycle74 Maison Alhambra/Afnan owner, not evidence of Cycle75's 282-guide inventory |
| https://www.perfumeregistry.com/es/guias | Categorized **278-guide** Spanish hub |
| https://www.perfumeregistry.com/es/marca/versace | Versace document title, storefront/catalog extraction; no computed-visibility/hydrated brand H1 proof |
| https://www.perfumeregistry.com/.well-known/indexing-deployment.txt | **4a754480a53db431fff45760702ce0f35cbd1ee8**, PR187 merge, not PR188 |

Marker advanced since Cycle75's PR186 observation; live hub inventory also advanced from 276 to 278. **Full PR188 deployment parity is not established.** Deployment lag vs caching cause cannot be certified by these fetches. Live hydrated Versace brand H1 remains unverified; an extraction is not a browser hydration test. Direct production Chromium is outside permitted sandbox outbound hosts. Local Worker-routed Chromium evidence is labeled separately.

No forced deployment, cache/config change, paid service or indexing submission. CI-managed deployment remains authoritative. Recheck marker/hub inventory and actual visible brand H1 in a production browser after propagation; do not represent local audits as live deployment/analytics/field-CWV verification.
