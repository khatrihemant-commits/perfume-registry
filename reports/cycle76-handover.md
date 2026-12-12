# Cycle76 — 25,000 canonicals and read-only conversion wiring audit

## Merge baseline and live propagation
PR188 was marked ready and merged as **dd2ad74aa4cb70a0f8eefdffc26753d533f9fab4** after remote regression run [46995199626](https://github.com/khatrihemant-commits/perfume-registry/actions/runs/46995199626) succeeded at b873cea0ac7e3c5a9ba509f507c1fb1da84bc3f3; product-cls skipped. Cycle76 isolated archive/temp index is based on that merge.

Post-merge actual live fetches: `/guides` and `/es/guias` show categorized **278-guide** hubs; public marker identifies **4a754480a53db431fff45760702ce0f35cbd1ee8** (PR187), not PR188. Spanish Versace extraction has a brand title but storefront/catalog body, so **live hydrated H1 is unverified**. No forced deployment/cache change. Sandbox outbound restrictions preclude direct production Chromium; local Worker-routed browser results are not live evidence. Full findings: `cycle76-live-parity.md`.

## Two distinct bilingual comparison owners, four new URLs
Screened the 282 existing guide owners and route map before adding:

1. `/guides/carolina-herrera-vs-prada` ↔ `/es/guias/carolina-herrera-frente-a-prada`: **Carolina Herrera vs. Prada: Designer Fragrance Lineup Comparison** / **Carolina Herrera frente a Prada: Comparativa de Fragancias**. Twelve verified catalog listings: two each from Good Girl, Bad Boy and 212; three each from Paradoxe and Luna Rossa. Fragrance formats only, no deodorant padding.
2. `/guides/extrait-vs-elixir-vs-eau-de-parfum` ↔ `/es/guias/extrait-frente-a-elixir-y-eau-de-parfum`: **Extrait de Parfum vs. Elixir vs. Eau de Parfum: Catalog & Price Guide** / **Extrait de Parfum frente a Elixir y Eau de Parfum: Guía de Catálogo y Precios**. Twelve verified catalog listings: four per literal format-label group, deterministic precedence Elixir→Extrait→EDP. Name-only Elixir does not qualify. Explicitly explains that Elixir is not a universal concentration/strength scale and can coexist with EDP wording.

The three-way label intent differs from existing general concentration/format and Extrait-only owners, which remain unchanged. Maximum Jaccard overlaps against existing catalog/guide owners **0.115385** and **0.2**, below 0.8. No duplicate intent or forced doorway padding. Search priorities are owner-supplied, not independently measured Ads/GSC volumes. See `cycle76-guide-coverage.json` and `cycle76-contextual-links.json`.

Every EN/ES article has ≥12 distinct eligible SKUs, visible brand/format/literal oz/price/tier table, direct buyer Q&A, standalone Article headline matching H1, ItemList and FAQPage, reciprocal EN/ES/x-default hreflang, and contextual backlinks. Notes remain **Not verified / No verificadas**; no concentration-derived longevity, inferred oz/mL conversion, house-wide performance or authenticity claim. Free US shipping remains **$50.00+**, **$7.95 under $50.00**; one under-$50 listing does not qualify alone.

## Read-only conversion audit
Deliverable: **reports/cycle76-conversion-audit.md**, with source hashes/local response observations in `.json`.

- GA4 `G-JDKC89837Y`, Ads `AW-734504524` and conversion label `teDYCPeB-ZMdEMzMnt4C` are wired. Completed PayPal captures, succeeded inline Stripe payments and verified Stripe-return recovery have purchase hooks. Do not repeat obsolete claims that these hooks are absent.
- Local EN/ES shop responses have eager Google loading; local PDP responses remove the eager loader and retain explicit Accept-only startup via the inert pixels placeholder. gtag presence can be only a queue, not receipt.
- Enhanced-conversion adapter starts denied and requires an explicit `GoogleAdsPurchase.setConsent` grant; no production grant caller found. Plain Google consent update does not grant that adapter. Synthetic non-network checks confirm this. Ordinary events still delegate without enhanced customer data.
- No complete Google Consent Mode v2 lifecycle bridge found in inspected wiring. Dedup claims persist before transport acknowledgement and blocked persistent storage can suppress claims. These are source-confirmed measurement risks, not proof of incident causality.
- No demonstrated application-level click-ID continuity or server-side analytics upload fallback in inspected checkout/order paths; absence of custom code does not prove Google's automatic attribution is broken. New standalone guide pages have no Google loader; actual Ads landing URLs unknown.
- **2,613 clicks → 1 recorded conversion ≈0.0383% is owner-reported, not independently verified**. Without paid-order reconciliation, time window, account/action/linking settings, consent distributions or Tag Assistant/DebugView receipts, the cause cannot be established. Recommendations documented, none executed.

No real payments/orders/conversions submitted, no Google endpoints called, no customer data accessed, no Gmail/account lookup. All inspected conversion/checkout source files were byte-compared to the merge baseline and are unchanged. No consent, checkout, payment, order, auth or analytics production edits.

## One clean build, then strict sequential release verification
**One uninterrupted clean build PASS**, never repeated. Then a single sequential release audit invocation completed successfully, in order:

1. **25,000 canonicals = 12,500 EN + 12,500 ES**, four published XML shards of **10,000 + 2,500 per language** under the two master sitemap indexes. All **24,996 baseline canonical URLs retained**. **25,000 canonical GETs all direct HTTP200**, reciprocal hreflang, no canonical/noindex failures. **4,780,748 internal anchors**, zero malformed or remaining public internal redirect/error targets.
2. **209,995 historical patterns**, preserving all 209,987 prior patterns plus eight additive slash/case variants: **1,426 HTTP200 + 208,569 HTTP301**; **4,106 final-target checks**, zero failures.
3. **158 Chromium route/viewport checks** at 390×844 and 1440×1000, including all four new guide pages and Spanish Versace: PASS, one visible H1 and no viewport overflow. **23 protected hashes PASS**, exact approved historical Worker-boundary reversals PASS, **entire Worker byte-identical to PR188 merge**, PDP startup **88,893 bytes unchanged**.

The prior-cycle shallow-clone problem was prevented by fetching the exact historical PR185 object before the build/audit. No interrupted/resumed release phase this cycle. Reports: `cycle76-verification.json`, `cycle76-mobile.json`.

Scoped prebuild checks **19/19 PASS**. After release phases: **481/481 CI-profile tests PASS**, **28/28 additional guide/discovery tests PASS**, plus focused conversion-report test **1/1 PASS** (also included in CI profile). No assertion weakening, dependency/workflow/secrets/billing changes or paid indexing/submissions.

## Original checkout preservation
All **26,063 original workspace file hashes**, local HEAD **8ad88faa8aa8162e7b4dbdf26f96732caaa833f8**, and original Git index bytes reverified unchanged. Isolated commit-tree parent is merged PR188; push only the fixed active branch. No unrelated original edits staged/committed. Original commerce/admin/auth/Shorts/protected boundaries preserved. `cycle76-preservation.json` also lists inspected conversion-source files unchanged byte-for-byte against the merged baseline.

Recovery stash remains absent; historical PR181-only waiver is not extended and no stash restoration/preservation is claimed. Local results are not live deployment/field CWV/payment/ranking/CTR or analytics-receipt certification.

**Delivery is draft PR only. Outstanding: remote CI for this new head; actual production marker/hub propagation to PR188 and live hydrated brand H1; owner-authorized Ads/GA4 receipt/account reconciliation. Do not merge Cycle76 without review and green remote CI.**
