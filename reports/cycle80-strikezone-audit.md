# Cycle80 strike-zone metadata and internal-link audit

## Baseline and data limits

PR192 regression CI [47104196843](https://github.com/khatrihemant-commits/perfume-registry/actions/runs/47104196843) passed (product-cls skipped). It was marked ready and merged at **`99befe08557886d4d43e0795620900518dc502c9`**. Isolated archive/temporary-index work is based on that exact merged commit; original local HEAD is still `8ad88faa8aa8162e7b4dbdf26f96732caaa833f8`.

The URLs are owner-supplied priorities, not independently verified top performers. **No GSC query, impressions, clicks, positions or CTR export was supplied/accessed.** The Search Console connector lookup returned unsupported in this environment. These are editorial CTR-oriented snippet improvements, not measured CTR gains or ranking forecasts. No paid indexing or indexing submissions.

Requested `/guides/extrait-de-parfum-vs-elixir-vs-eau-de-parfum` is not the registered owner. We use existing canonical **`/guides/extrait-vs-elixir-vs-eau-de-parfum`**, with its registered Spanish counterpart. No canonical/slug/redirect is added.

## Build history and explicit replacement authorization

The first single clean build succeeded, as did its then-written audits. A final review found a **coverage-classification defect**: two explicitly MFK-branded guides were wrongly treated as brand-neutral because the matcher did not resolve `/brand/mfk`. The output was not accepted as complete. The owner explicitly selected **approve** for `cycle80-replacement-build`: fix that matcher, run scoped tests, one replacement clean build, and fresh strictly sequential audits.

After that approval pause, the temporary `.git/cycle80-source` and its raw evidence files were no longer present. We reconstructed the implementation from merged PR192 and the conversation, adding the explicit alias fix. `cycle80-first-pass-observations.json` records the first run's observed results **from the conversation**, not as recovered raw files. No claim is made that the missing first-run files were preserved. The authoritative release evidence is the new authorized replacement run. No other clean build was run after approval.

Regression tests now require both `best-mfk-for-the-office` and `best-mfk-fragrances-under-50` to match `maison-francis-kurkdjian`; generation itself also fails if either is missed. Public links use only canonical `/brand/maison-francis-kurkdjian` and `/es/marca/maison-francis-kurkdjian`, never `/brand/mfk`.

## Guide reachability and matching-brand coverage

Both language hubs already directly linked all **286 owners**; initial hub-orphan count was zero. We preserve **286/286 EN + 286/286 ES** native direct hub links, without JavaScript.

The corrected replacement build matches **236 guide owners** to **378 source associations per language** across **51 matching brand-hub pairs**. Before: **77 links per language** existed, **301 were missing**. After: all **378 EN + 378 ES** evidence-backed associations have native canonical links; existing links are not duplicated.

Evidence is explicit guide slug/comparison house, existing editorial relatedBrandUrl (now alias-aware), in-article brand destination, or a real catalog product already linked in the article. Global directories/footers are not treated as evidence; at most four relevant brand sources are selected per guide.

**50 owners have no evidence-backed matching brand source.** They remain brand-neutral and directly reachable from the guide hubs. Brand sections also link the all-guides directory, providing a two-hop path to those checklists. We do **not** claim every guide has a direct brand-specific backlink: 100% direct matching-brand coverage is for the 236 evidence-matched guides, not invented associations for the other 50. Zero orphan guides is achieved separately. The complete neutral list and per-source reasons appear in the JSON ledger.

## Targeted title/meta changes: 16 language URLs

Titles focus on edition/format/size/price comparison and verification limits. Descriptions state actual shipping terms. No new notes, wear-time guarantees, authenticity-proof claims, country-of-manufacture claims or oz/mL conversions are added. H1, Article/FAQ schema, catalog facts and publication dates remain unchanged.

### `/guides/is-armaf-authentic-how-to-verify`

- **title before:** Armaf authenticity: bottle, seller and batch-code checks | PerfumeRegistry
- **title after:** Armaf Authenticity: Seller, Bottle & Batch-Code Checks
- **description before:** Armaf authenticity: bottle, seller and batch-code checks. No batch code, photograph, packaging feature or price proves authenticity alone. Check seller identity, request
- **description after:** Check seller, bottle and batch-code limits. No single sign proves authenticity. Free US shipping at $50.00+; $7.95 under $50.00.

### `/es/guias/como-comprobar-fragancias-de-armaf`

- **title before:** Armaf: cómo comprobar frasco, vendedor y código de lote
- **title after:** Armaf auténtico: vendedor, frasco y código de lote
- **description before:** Armaf: cómo comprobar frasco, vendedor y código de lote. Ningún código de lote, foto, embalaje o precio prueba por sí solo la autenticidad. Comprueba la identidad del ven
- **description after:** Revisa vendedor, frasco y lote. Ninguna señal aislada prueba autenticidad. Envío EE. UU.: gratis $50.00+; $7.95 por debajo.

### `/guides/versace-eros-edt-vs-edp-vs-parfum`

- **title before:** Versace Eros EDT vs EDP vs Parfum: compare bottles and prices | PerfumeRegistry
- **title after:** Versace Eros EDT vs EDP vs Parfum: Editions & Prices
- **description before:** Versace Eros EDT vs EDP vs Parfum: compare bottles and prices. Compare the exact edition before deciding: a line name does not guarantee notes, scent equivalence or perfo
- **description after:** Compare exact Eros editions, labeled sizes and prices; concentration is not a wear-time ranking. Free US shipping at $50.00+; $7.95 under $50.00.

### `/es/guias/versace-eros-edt-frente-a-edp-vs-parfum`

- **title before:** Versace Eros EDT, EDP y Parfum: compara frascos y precios
- **title after:** Versace Eros EDT, EDP y Parfum: versiones y precios
- **description before:** Versace Eros EDT, EDP y Parfum: compara frascos y precios. Compara la misma edición antes de decidir: el nombre de la línea no garantiza notas, equivalencia aromática ni
- **description after:** Compara ediciones Eros, tamaños y precios; la concentración no clasifica la duración. Envío EE. UU.: gratis $50.00+; $7.95 por debajo.

### `/guides/lattafa-vs-armaf`

- **title before:** Lattafa vs. Armaf: Middle Eastern Fragrance Houses Compared
- **title after:** Lattafa vs Armaf: Compare Formats, Sizes & Prices
- **description before:** Lattafa vs. Armaf: Middle Eastern Fragrance Houses Compared. Compare the exact edition before deciding: a line name does not guarantee notes, scent equivalence or perform
- **description after:** Compare 12 exact Lattafa and Armaf listings by format, size and price. Free US shipping at $50.00+; $7.95 under $50.00.

### `/es/guias/lattafa-frente-a-armaf`

- **title before:** Lattafa frente a Armaf: Comparativa de Casas Árabes
- **title after:** Lattafa frente a Armaf: formatos, tamaños y precios
- **description before:** Lattafa frente a Armaf: Comparativa de Casas Árabes. Compara la misma edición antes de decidir: el nombre de la línea no garantiza notas, equivalencia aromática ni rendim
- **description after:** Compara 12 fichas de Lattafa y Armaf por formato, tamaño y precio. Envío EE. UU.: gratis $50.00+; $7.95 por debajo.

### `/guides/giorgio-armani-vs-paco-rabanne`

- **title before:** Giorgio Armani vs. Paco Rabanne: Designer Fragrance Comparison
- **title after:** Giorgio Armani vs Paco Rabanne: Editions & Prices
- **description before:** Giorgio Armani vs. Paco Rabanne: Designer Fragrance Comparison. Compare the exact edition before deciding: a line name does not guarantee notes, scent equivalence or perf
- **description after:** Compare six listings per house by labeled format, literal size and price. Free US shipping at $50.00+; $7.95 under $50.00.

### `/es/guias/giorgio-armani-frente-a-paco-rabanne`

- **title before:** Giorgio Armani frente a Paco Rabanne: Comparativa de Fragancias
- **title after:** Giorgio Armani frente a Paco Rabanne: ediciones y precios
- **description before:** Giorgio Armani frente a Paco Rabanne: Comparativa de Fragancias. Compara la misma edición antes de decidir: el nombre de la línea no garantiza notas, equivalencia aromáti
- **description after:** Compara seis fichas por marca según formato, tamaño indicado y precio. Envío EE. UU.: gratis $50.00+; $7.95 por debajo.

### `/guides/burberry-vs-montblanc`

- **title before:** Burberry vs. Montblanc: Everyday & Office Fragrances Compared
- **title after:** Burberry vs Montblanc: Everyday & Office Buying Guide
- **description before:** Burberry vs. Montblanc: Everyday & Office Fragrances Compared. Compare the exact edition before deciding: a line name does not guarantee notes, scent equivalence or perfo
- **description after:** Compare exact listings, sizes and prices. Office suitability is not verified by a brand label. Free US shipping at $50.00+; $7.95 under $50.00.

### `/es/guias/burberry-frente-a-montblanc`

- **title before:** Burberry frente a Montblanc: Comparativa de Fragancias
- **title after:** Burberry frente a Montblanc: compra para diario y oficina
- **description before:** Burberry frente a Montblanc: Comparativa de Fragancias. Compara la misma edición antes de decidir: el nombre de la línea no garantiza notas, equivalencia aromática ni ren
- **description after:** Compara fichas, tamaños y precios. La marca no verifica la idoneidad para oficina. Envío EE. UU.: gratis $50.00+; $7.95 por debajo.

### `/guides/carolina-herrera-vs-prada`

- **title before:** Carolina Herrera vs. Prada: Designer Fragrance Lineup Comparison
- **title after:** Carolina Herrera vs Prada: Lines, Sizes & Prices
- **description before:** Carolina Herrera vs. Prada: Designer Fragrance Lineup Comparison. Compare the exact edition before deciding: a line name does not guarantee notes, scent equivalence or pe
- **description after:** Compare Good Girl, Bad Boy, 212, Paradoxe and Luna Rossa listings, not whole-brand performance. Free US shipping at $50.00+; $7.95 under $50.00.

### `/es/guias/carolina-herrera-frente-a-prada`

- **title before:** Carolina Herrera frente a Prada: Comparativa de Fragancias
- **title after:** Carolina Herrera frente a Prada: líneas, tamaños y precios
- **description before:** Carolina Herrera frente a Prada: Comparativa de Fragancias. Compara la misma edición antes de decidir: el nombre de la línea no garantiza notas, equivalencia aromática ni
- **description after:** Compara fichas Good Girl, Bad Boy, 212, Paradoxe y Luna Rossa, no rendimiento de marcas. Envío EE. UU.: gratis $50.00+; $7.95 por debajo.

### `/guides/extrait-vs-elixir-vs-eau-de-parfum`

- **title before:** Extrait de Parfum vs. Elixir vs. Eau de Parfum: Catalog & Price Guide
- **title after:** Extrait vs Elixir vs Eau de Parfum: Labels & Prices
- **description before:** Extrait de Parfum vs. Elixir vs. Eau de Parfum: Catalog & Price Guide. Compare the exact edition before deciding: a line name does not guarantee notes, scent equivalence
- **description after:** Compare literal catalog labels and prices. Elixir is not a standardized concentration rank. Free US shipping at $50.00+; $7.95 under $50.00.

### `/es/guias/extrait-frente-a-elixir-y-eau-de-parfum`

- **title before:** Extrait de Parfum frente a Elixir y Eau de Parfum: Guía de Catálogo y Precios
- **title after:** Extrait, Elixir y Eau de Parfum: etiquetas y precios
- **description before:** Extrait de Parfum frente a Elixir y Eau de Parfum: Guía de Catálogo y Precios. Compara la misma edición antes de decidir: el nombre de la línea no garantiza notas, equiva
- **description after:** Compara etiquetas y precios del catálogo. Elixir no es un grado normalizado de concentración. Envío EE. UU.: gratis $50.00+; $7.95 por debajo.

### `/guides`

- **title before:** Fragrance Buying Guides: Compare, Verify and Choose | Perfume Registry
- **title after:** Fragrance Guides: Compare Editions & Verify Listings
- **description before:** Search fragrance guides by brand, edition, occasion or concern. Compare catalog facts and understand verification limits.
- **description after:** Browse 286 guides by brand and edition. Check listings and evidence limits. Free US shipping at $50.00+; $7.95 under $50.00.

### `/es/guias`

- **title before:** Guías de fragancias | PerfumeRegistry
- **title after:** Guías de perfumes: comparar versiones y comprobar fichas
- **description before:** Busca por marca, edición o duda de compra.
- **description after:** Explora 286 guías por marca y edición. Comprueba fichas y límites. Envío EE. UU.: gratis $50.00+; $7.95 por debajo.

## Pre-purchase paths

Seven bilingual guide pairs gain a localized buying-checklist section linking up to two already-evidenced brand sources, the catalog, and shipping/returns. It asks readers to verify edition, literal size, packaging and current price. US shipping is free at **$50.00+ order total**, **$7.95 under $50.00**; a single under-$50 item does not qualify alone. Returns remain unopened, 30 days from delivery, customer-paid return postage; policy links are unchanged. No cart/checkout/tracking changes or auto-add behavior.

Only a build-time output postprocessor is added after existing Cycle78 navigation. It changes existing standalone guide HTML, existing Spanish source records, and existing brand artifacts. Worker, adapter, PDP cleanup, analytics/consent/payment/order/auth/admin/Shorts/dependency sources are not modified. The one build-script invocation is exactly reversed before checking the historical approved analytics-injector hash; previous Cycle78 exceptions remain exact.

## Live observations after merging PR192

Initial live fetches succeeded for all six requested URLs. EN/ES guide hubs showed **286** each. Marker was initially PR191 `6b0e571b2c41a188adf37db77129c2d617f456d6`; English Jacques Bogart title still contained sentinel/duplicate terms. Spanish Versace had a brand-specific title but extracted generic storefront body; no independent live hydrated brand-H1 check.

A later fetch, before replacement approval, returned marker **`99befe08557886d4d43e0795620900518dc502c9`**. The EN Jacques Bogart response then showed:

- title `Buy Jacques Bogart One Man Show Body Spray 6.6 oz · SKU 564278`;
- H1 `Jacques Bogart One Man Show Body Spray 6.6 oz · SKU 564278`;
- breadcrumb without sentinel fillers and size label `Body Spray 6.6 oz` once.

The ES response showed H1 `Jacques Bogart One Man Show espray corporal 6.6 oz · Referencia SKU 564278`, cleaned breadcrumb, and size label `Body Spray 6.6 oz` once. Its document title was `Jacques Bogart One Man Show espray corporal · 6.6 oz 564278`, not the local rich-title shape. Remaining Unspecified/No especificado in factual specification-table cells is intentional, distinct from optional packaging badges. Recommendation/storefront cards may still show duplicated sizes; Cycle79's target was the PDP's own labels.

Thus marker propagation and the sampled cleanup text were observed, but this is **not** full 25,004-URL live parity, exact Spanish-title parity, a live browser-hydration/badge-selector test, or field CWV/payment/tag receipt/ranking/warehouse certification. No deployment was forced.

## Replacement verification

Pre-build reconstructed scoped checks: **10 passed, 0 failed, 1 built-output test deferred**; **28 Chromium shared metadata/CTA fixtures passed**. These fixtures are not Worker certification. Replacement build/audit results and final preservation are appended below when complete. Prior successful first-run results are historical only and superseded.

### Authoritative authorized replacement results

The authorized replacement clean build completed uninterrupted, exit **0** (`cycle80-replacement-build.txt`). It was followed strictly sequentially, with no concurrent release phases, by:

| Phase | Replacement result |
| --- | --- |
| Sitemap shard/MIME inventory | 25,004 URLs; 12,502 EN + 12,502 ES; four shards (10,000 + 2,502 per language) |
| Canonical GETs | All 25,004 direct HTTP200; all prior URLs preserved; canonical, robots, reciprocal hreflang checks passed |
| Internal links | 4,793,790 initial HTML anchors; zero public internal redirect/error targets or malformed links |
| Historical/variant continuity | 210,003, zero failures; 1,426 HTTP200 + 208,577 HTTP301; 4,106 target checks |
| Mobile/desktop Chromium | 194 route/viewport checks passed, including live DOM metadata assertions for targeted routes and MFK routes |
| PDP raw HTML + hydration | 16 checks passed; inherited cleanup retained |
| Source-link/metadata coverage | 286 owner pairs directly hub reachable; 0 orphans; 236 evidence-matched owners / 50 neutral; 102 matching-brand source GETs and all 16 targeted metadata routes passed; both MFK regressions passed |
| Protected files | All 23 pinned hashes exact |
| Worker/adapter/analytics | Entire sources byte-identical to merged PR192; earlier approved restoration boundaries also passed |
| PDP startup config | Exactly **88,893 bytes** |

All 25,004 canonical responses had nonempty title and description tags. Raw escaped HTML length heuristics flagged 18,626 titles over 65 characters and 16 descriptions over 170; these are not browser-pixel/CTR measurements or automatic defects. Rich PDP identities retain literal attributes and SKU uniqueness rather than being blindly truncated. The 16 revised guide/hub metadata routes use bounded factual copy (titles <=65, descriptions <=155), verified against direct Worker responses and browser DOM.

Post-build scoped regression selection: **40/40 passed**, no skips. No runtime or built-output edits occurred after the replacement build. Full local CI profile was not rerun; remote draft PR CI remains pending. All 26,063 original workspace file hashes, original local HEAD and original index bytes verified unchanged. Catalog, sitemap source XML, Worker, adapter, inherited PDP code and approved analytics sources are byte-identical to merged PR192. Generated source deployment-marker mutation is excluded; the local build log names the unchanged outer HEAD because this is an isolated archive, not a deployment assertion.

See `cycle80-verification.json`, `cycle80-coverage.json`, `cycle80-mobile.json`, `cycle80-pdp.json`, `cycle80-preservation.json`, and replacement build/audit text evidence. Recovery stash is not certified restored/preserved; the historical PR181-only waiver is not extended. No paid indexing, submissions, production dependencies, workflows, payments/orders/auth/admin/Shorts changes, or forced deployment. Draft only; no Cycle80 merge authorized.
