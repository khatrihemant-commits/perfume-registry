# Cycle83 — structured factual answers and visible/schema parity

## Base, CI and live propagation
PR195 regression run47248295657 completed SUCCESS before ready/merge. Product-CLS skipped. Merged main baseline: `b8a5b8832a703c3a7ed7cd4fb18a409bd042c3cc`.

Post-merge live GET attempts for /guides, /es/guias, /es/marca/versace and /.well-known/indexing-deployment.txt failed TLS EOF in this sandbox. Exact errors: cycle83-live-parity.json. Live status, deployed marker and propagation are unverified, not findings of failed deployment. No forced deploy.

## Audit and scope decisions
Inspected existing guide rendering/finalizers, Cycle82 intent/link coverage, shared PDP cue/shard generation, Product/schema facts, Spanish product-title localization and catalog-policy visible FAQ rendering before edits.

Eight existing EN/ES guide owners: batch codes; tester/unboxed packaging; EDT/EDP/Parfum; bottle sizes/testers/sets; Versace Crystal editions; perfume-vs-cologne; Lattafa-vs-Armaf; Burberry-vs-Montblanc. Five existing quick-win SKUs:535123Absolu,537553Layton4.2oz,572725Scentora327,572890IdolePeachNRoses3.4oz,566403Maryam3.4oz. Use retained verified current Layton route, not the previously unrecorded .17oz input. No new URLs, slugs, owner/cohort selection or padded SKU list.

Before: these pages had existing long-form guidance, tables, FAQ content and Cycle81/82 material, but no dedicated Cycle83 lead answer block. They are not described as previously empty or unstructured. After:
- Guides: answer section immediately after existing H1, before byline/long-form material; direct definition, evidence/limit table and three explicitly visible Q&As. Crystal table compares exact original EDT1oz with Absolu EDP1oz. House tables state comparison scope/limits, not a performance winner; existing full catalog comparisons remain intact.
- PDPs: short factual block at the start of the existing verified-cues region (after availability, before long-form cues), literal catalog name/brand/format/size, notes evidence, explicit packaging limits, and two visible Q&As. Spanish includes the known localized catalog name as well as literal supplier identity; no catalog fact or Product schema is rewritten.

## JSON-LD alignment
On the eight modified guides only, older FAQPage markup is removed (including FAQ nodes in graphs, leaving unrelated Article/schema facts intact). Exactly one new FAQPage is generated from the same question/answer array used for visible dt/dd text. Existing visible legacy questions remain readable but are not falsely represented as part of the new structured subset. All other guide schema, titles, H1s and metadata remain unchanged.

PDP answer Q&As do **not** emit a second FAQPage. Product schema and existing FAQ generation are unchanged. Browser audit checks any retained PDP FAQPage against visible #pdFaqAccordion text and rejects duplicates. Product name/SKU must be visible/aligned; new tables use original literal catalog fields, plus the existing deterministic Spanish title translator. No invented Product properties, ratings or merchant claims.

## Guardrails
Only Absolu notes explicitly supplied in its description are reproduced. Other selected PDP notes stay Not verified / No verificadas; names do not establish notes. Batch code matching/decoders cannot prove authenticity, storage, provenance or exact manufacture date. Labels do not rank longevity/projection, prove a common formula or guarantee workplace suitability. No oz-to-mL conversions. Packaging absence is explicitly unverified, not retail-box evidence.

New sections state **Free US shipping at $50.00+; $7.95 under $50.00.** Spanish matches thresholds. Single below50itemneverqualifies. Existing30dayunopenedreturns/commerce logic untouched.

All prior canonical links remain; new blocks introduce no anchors or destination changes. Canonical/link audits still cover all page HTML. No paid indexing/services/submissions, new workflows/dependencies, or Worker/adapter/analytics/consent/admin/auth/Shorts/config/commerce exception. Existing eight guide owners and all canonical slugs retained. Readiness here means parseable, visible, evidence-limited answers—not guaranteed snippets, rich-result eligibility, AI citations or ranking improvement.

## Exact before/after records
- cycle83-before-after.json: generated in the single build, exact per-language title/H1 before/after, removed FAQ JSON-LD, complete new guide answer HTML and visible-derived QA arrays.
- cycle83-pdp-before-after.json: exact ten route/SKU-language records with before block absence and full new data/HTML, without altering catalog/schema facts.

## Verification status
Scoped units19/19 and bilingual mobile/desktop answer fixtures52/52 passed before build. Fixtures exercise visible Q&A/schema equality, graph FAQ deduplication with Article preservation, literal five-SKU facts, shipping, missing notes, table semantics and viewport fit. They are not built Worker certification. One clean build and strictly sequential release audits pending. No live citation/ranking certification.

## First clean-build finding; replacement permission required
The single initial clean build completed.25004canonical GETs all200 and210003history checks zero failures; retained browser phases194+16+44+48passed. New schema parity audit stopped at English Absolu: Product.name from existing merchant projection (`Versace Bright Crystal Absolu Spray · Eau de Parfum · 1 oz · Women`) was not present as one visible string outside scripts. Literal fields were visible separately; the stricter new test was not weakened. Remaining protected/postbuild phases were not run. Raw first-run verification/build/audit logs retained as cycle83-first-*.

Narrow proposed correction adds a visible merchant-identity row for the five explicit PDPs, using the existing unchanged merchantTitle projection (EN/ES), verified by an additional projection-parity unit test. Product schema, catalog, Worker and commerce logic remain untouched. Fixed identity snapshots are protected by a catalog-parity test; feed changes must pass that assertion, not silently drift. One replacement clean build awaits explicit approval.

## Authorized replacement1 finding; further build not yet authorized
The approved replacement1 build completed. Fresh25004canonical GETs and210003history checks passed; retained browser phases194+16+44+48passed. New strict parity audit then caught Spanish Absolu: actual Product.name was `Versace Bright Crystal Absolu vaporizador · Eau de Parfum · 1 oz · Mujer`, whereas the first snapshot used unlocalized `Spray`. Implementation error: the Worker localizes product.title using SpanishProductTitle before merchantTitle; the first snapshot/test modeled only merchantTitle's Spanish gender option. No assertion weakened; full release certification and postbuild CI still not completed. Raw reports: cycle83-replacement1-*.

Corrected pending source applies the exact existing route-localized title pipeline. A scoped diagnostic extracted actual built Product.name for **all10PDP/language combinations**, asserted each equals the localized pipeline, substituted only the pending source answer block in memory and passed strict visible identity/schema checks for all10. See cycle83-identity-diagnostic.json and its explicit non-release scope. Scoped units20/20 and Chromium fixtures52/52 passed again. Product/schema/Worker/commerce logic remain unchanged. Another clean build requires separate explicit approval; none started automatically.

## Exact guide before/after answer text

For every route below, before there was no Cycle83 lead block. Titles and H1 remain identical (shown below). The exact removed FAQ JSON-LD and complete new HTML/table are in cycle83-before-after.json. The following are the exact visible Q&A strings and the exact FAQPage Question/acceptedAnswer pairs, not paraphrases.

### /guides/how-to-read-batch-codes

- Title before = after: `Perfume Batch Codes: Where to Look & Verification Limits`
- H1 before = after: `Perfume Batch Codes: Where to Look & Verification Limits`
- Older FAQ script/graph nodes cleaned: 0. Other schema retained.

**What can a perfume batch code verify?**

A batch code is a production-batch marking, not a barcode or catalog SKU. Inspect the bottle base and any outer carton for markings; the location and code on a particular unit are not verified here.

**What does this information not establish?**

A matching code or decoder result cannot prove authenticity, storage conditions, provenance or an exact manufacture date. Ask the manufacturer or seller to clarify discrepancies.

**What does US shipping cost?**

Free US shipping at $50.00+; $7.95 under $50.00.
### /es/guias/como-leer-el-codigo-de-lote-de-un-perfume

- Title before = after: `Códigos de lote de perfumes: dónde mirar y límites`
- H1 before = after: `Códigos de lote de perfumes: dónde mirar y límites`
- Older FAQ script/graph nodes cleaned: 0. Other schema retained.

**¿Qué puede verificar un código de lote?**

Un código de lote identifica un lote de producción, no es un código de barras ni un SKU. Examina la base del frasco y la caja exterior, si la hay; aquí no se verifican la ubicación ni el código de una unidad concreta.

**¿Qué no demuestra esta información?**

La coincidencia de un código o el resultado de un decodificador no prueba autenticidad, conservación, procedencia ni fecha exacta de fabricación. Consulta discrepancias con el fabricante o vendedor.

**¿Cuánto cuesta el envío en EE. UU.?**

Envío EE. UU.: gratis $50.00+; $7.95 por debajo de $50.00.
### /guides/are-tester-bottles-worth-it

- Title before = after: `Tester vs Retail Perfume: Packaging & Buying Checks`
- H1 before = after: `Tester vs Retail Perfume: Packaging & Buying Checks`
- Older FAQ script/graph nodes cleaned: 1. Other schema retained.

**What do tester and unboxed mean?**

Tester and unboxed describe explicitly supplied listing or packaging information, not concentration. Unboxed indicates a listing without its box; neither label alone proves previous use or authenticity.

**What does this information not establish?**

Do not assume a cap, seal, retail box, identical formula, better value or reduced performance. A listing without a packaging label is not automatically retail-boxed.

**What does US shipping cost?**

Free US shipping at $50.00+; $7.95 under $50.00.
### /es/guias/merecen-los-frascos-tester

- Title before = after: `Perfume tester y caja de venta: qué comprobar`
- H1 before = after: `Perfume tester y caja de venta: qué comprobar`
- Older FAQ script/graph nodes cleaned: 1. Other schema retained.

**¿Qué significan tester y sin caja?**

Tester y sin caja describen información explícita de la ficha o del embalaje, no concentración. Sin caja indica una ficha sin su caja; ninguna etiqueta prueba por sí sola uso previo ni autenticidad.

**¿Qué no demuestra esta información?**

No presupongas tapón, precinto, caja de venta, fórmula idéntica, mejor valor ni menor rendimiento. Una ficha sin etiqueta de embalaje no implica caja de venta.

**¿Cuánto cuesta el envío en EE. UU.?**

Envío EE. UU.: gratis $50.00+; $7.95 por debajo de $50.00.
### /guides/edt-vs-edp-vs-parfum

- Title before = after: `EDT vs EDP vs Parfum: Compare Labels, Not Wear Time`
- H1 before = after: `EDT vs EDP vs Parfum: Compare Labels, Not Wear Time`
- Older FAQ script/graph nodes cleaned: 0. Other schema retained.

**Does concentration tell you wear time?**

EDT, EDP and Parfum are labeled formulation categories attached to exact editions. They are not a verified ranking of hours, projection or value.

**What does this information not establish?**

Read the complete edition name, size and packaging. Shared names do not establish identical formulas or scent similarity. Missing notes remain Not verified.

**What does US shipping cost?**

Free US shipping at $50.00+; $7.95 under $50.00.
### /es/guias/edt-frente-a-edp-vs-parfum

- Title before = after: `EDT, EDP y Parfum: comparar etiquetas, no duración`
- H1 before = after: `EDT, EDP y Parfum: comparar etiquetas, no duración`
- Older FAQ script/graph nodes cleaned: 0. Other schema retained.

**¿La concentración indica la duración?**

EDT, EDP y Parfum son categorías de formulación indicadas en ediciones exactas. No son una clasificación verificada de horas, proyección ni valor.

**¿Qué no demuestra esta información?**

Lee el nombre completo, tamaño y embalaje. Un nombre compartido no establece fórmula idéntica ni similitud aromática. Notas ausentes: No verificadas.

**¿Cuánto cuesta el envío en EE. UU.?**

Envío EE. UU.: gratis $50.00+; $7.95 por debajo de $50.00.
### /guides/bottle-size-tester-gift-set-buying-checklist

- Title before = after: `Perfume Bottle Sizes, Testers & Gift Sets: Buying Checklist`
- H1 before = after: `Perfume Bottle Sizes, Testers & Gift Sets: Buying Checklist`
- Older FAQ script/graph nodes cleaned: 0. Other schema retained.

**How should you compare bottle sizes and sets?**

Compare the literal catalog size, exact edition and named set components separately. Do not infer an oz-to-mL conversion unless the catalog explicitly supplies both units.

**What does this information not establish?**

Do not combine set components into one bottle size. A single item below $50.00 never qualifies for free US shipping by itself; applicable tax is separate.

**What does US shipping cost?**

Free US shipping at $50.00+; $7.95 under $50.00.
### /es/guias/tamanos-testers-sets-lista-compra

- Title before = after: `Tamaños de perfumes, testers y sets: lista de compra`
- H1 before = after: `Tamaños de perfumes, testers y sets: lista de compra`
- Older FAQ script/graph nodes cleaned: 0. Other schema retained.

**¿Cómo comparar tamaños y sets?**

Compara por separado tamaño literal, edición y componentes indicados del set. No deduzcas equivalencias de oz a mL salvo que el catálogo suministre ambas unidades.

**¿Qué no demuestra esta información?**

No combines componentes de un set como un solo frasco. Un artículo por debajo de $50.00 nunca alcanza por sí solo el envío gratis en EE. UU.; los impuestos aplicables son aparte.

**¿Cuánto cuesta el envío en EE. UU.?**

Envío EE. UU.: gratis $50.00+; $7.95 por debajo de $50.00.
### /guides/versace-perfume-questions-and-buying-guide

- Title before = after: `Versace Perfumes: Bright Crystal, Absolu & Bottle Checks`
- H1 before = after: `Versace Perfumes: Bright Crystal, Absolu & Bottle Checks`
- Older FAQ script/graph nodes cleaned: 1. Other schema retained.

**Is Bright Crystal Absolu the same as Bright Crystal?**

Bright Crystal Eau de Toilette and Bright Crystal Absolu Eau de Parfum are separately named catalog editions. The compared listings below each state 1 oz; that does not make their formulas identical.

**What does this information not establish?**

The Absolu catalog description mentions raspberry, pomegranate, yuzu, peony and lotus. Do not transfer that note list to the original or infer longer wear from EDP.

**What does US shipping cost?**

Free US shipping at $50.00+; $7.95 under $50.00.
### /es/guias/perfumes-versace-preguntas-y-como-elegir

- Title before = after: `Perfumes Versace: Bright Crystal, Absolu y comprobaciones`
- H1 before = after: `Perfumes Versace: Bright Crystal, Absolu y comprobaciones`
- Older FAQ script/graph nodes cleaned: 1. Other schema retained.

**¿Bright Crystal Absolu es igual que Bright Crystal?**

Bright Crystal Eau de Toilette y Bright Crystal Absolu Eau de Parfum son ediciones distintas del catálogo. Las fichas comparadas indican 1 oz cada una; eso no demuestra fórmulas idénticas.

**¿Qué no demuestra esta información?**

La descripción de Absolu menciona frambuesa, granada, yuzu, peonía y loto. No atribuyas esas notas al original ni deduzcas mayor duración por EDP.

**¿Cuánto cuesta el envío en EE. UU.?**

Envío EE. UU.: gratis $50.00+; $7.95 por debajo de $50.00.
### /guides/perfume-vs-cologne

- Title before = after: `Perfume vs Cologne: EDC, EDT, EDP & Parfum Labels`
- H1 before = after: `Perfume vs Cologne: EDC, EDT, EDP & Parfum Labels`
- Older FAQ script/graph nodes cleaned: 0. Other schema retained.

**Does cologne always mean Eau de Cologne?**

Cologne can mean fragrance in everyday language or the specific Eau de Cologne label. Use the supplied concentration field rather than the informal word alone.

**What does this information not establish?**

The word alone does not establish gender, concentration, scent notes or longevity. Missing note information remains Not verified.

**What does US shipping cost?**

Free US shipping at $50.00+; $7.95 under $50.00.
### /es/guias/perfume-vs-cologne-vs-eau-de-toilette

- Title before = after: `Perfume y colonia: etiquetas EDC, EDT, EDP y Parfum`
- H1 before = after: `Perfume y colonia: etiquetas EDC, EDT, EDP y Parfum`
- Older FAQ script/graph nodes cleaned: 0. Other schema retained.

**¿Colonia siempre significa Eau de Cologne?**

Colonia puede significar fragancia en lenguaje cotidiano o la etiqueta Eau de Cologne. Usa la concentración suministrada, no solo la palabra informal.

**¿Qué no demuestra esta información?**

La palabra por sí sola no establece género, concentración, notas ni duración. Notas ausentes: No verificadas.

**¿Cuánto cuesta el envío en EE. UU.?**

Envío EE. UU.: gratis $50.00+; $7.95 por debajo de $50.00.
### /guides/lattafa-vs-armaf

- Title before = after: `Lattafa vs Armaf: Compare Formats, Sizes & Prices`
- H1 before = after: `Lattafa vs. Armaf: Middle Eastern Fragrance Houses Compared`
- Older FAQ script/graph nodes cleaned: 1. Other schema retained.

**Can Lattafa and Armaf be ranked as whole houses?**

Lattafa and Armaf identify separate catalog houses, not single scent profiles. Compare exact editions, labeled concentration, literal size and packaging in the existing catalog comparison.

**What does this information not establish?**

House names do not verify scent similarity, authenticity or longer wear. No whole-house winner or controlled wear test is established here.

**What does US shipping cost?**

Free US shipping at $50.00+; $7.95 under $50.00.
### /es/guias/lattafa-frente-a-armaf

- Title before = after: `Lattafa frente a Armaf: formatos, tamaños y precios`
- H1 before = after: `Lattafa frente a Armaf: Comparativa de Casas Árabes`
- Older FAQ script/graph nodes cleaned: 1. Other schema retained.

**¿Se puede clasificar Lattafa y Armaf como marcas enteras?**

Lattafa y Armaf identifican marcas distintas del catálogo, no perfiles aromáticos únicos. Compara ediciones, concentración indicada, tamaño literal y embalaje en la comparación existente.

**¿Qué no demuestra esta información?**

Los nombres de marca no verifican similitud aromática, autenticidad ni mayor duración. Aquí no se establece una marca ganadora ni una prueba controlada de uso.

**¿Cuánto cuesta el envío en EE. UU.?**

Envío EE. UU.: gratis $50.00+; $7.95 por debajo de $50.00.
### /guides/burberry-vs-montblanc

- Title before = after: `Burberry vs Montblanc: Everyday & Office Buying Guide`
- H1 before = after: `Burberry vs. Montblanc: Everyday & Office Fragrances Compared`
- Older FAQ script/graph nodes cleaned: 1. Other schema retained.

**Does a house name prove office suitability?**

Burberry and Mont Blanc are catalog house identities, not certification that a fragrance suits a workplace. Start with the setting’s fragrance restrictions, then compare exact editions.

**What does this information not establish?**

No brand label guarantees discretion, comfort for others, longevity or projection. The existing catalog table compares listings, not tested office winners.

**What does US shipping cost?**

Free US shipping at $50.00+; $7.95 under $50.00.
### /es/guias/burberry-frente-a-montblanc

- Title before = after: `Burberry frente a Montblanc: compra para diario y oficina`
- H1 before = after: `Burberry frente a Montblanc: Comparativa de Fragancias`
- Older FAQ script/graph nodes cleaned: 1. Other schema retained.

**¿La marca demuestra idoneidad para la oficina?**

Burberry y Mont Blanc son identidades de marcas del catálogo, no certifican idoneidad para el trabajo. Empieza por las restricciones del lugar y después compara ediciones exactas.

**¿Qué no demuestra esta información?**

Ninguna marca garantiza discreción, comodidad para otros, duración ni proyección. La tabla existente compara fichas, no ganadores probados para oficina.

**¿Cuánto cuesta el envío en EE. UU.?**

Envío EE. UU.: gratis $50.00+; $7.95 por debajo de $50.00.

## Exact five-PDP table and answer changes

Before: no Cycle83 PDP answer block. After: the exact rows and Q&A below; complete HTML in cycle83-pdp-before-after.json. Product JSON-LD and all original literal catalog fields are unchanged. The merchant identity is the existing Worker projection, including its deterministic Spanish title localization, not a newly inferred name.

### /products/versace-bright-crystal-absolu-eau-de-parfum-spray-1-oz

- Literal catalog name: `Versace Bright Crystal Absolu Eau De Parfum Spray 1 oz`
- Merchant listing identity: `Versace Bright Crystal Absolu Spray · Eau de Parfum · 1 oz · Women`
- Brand: `Versace`
- Literal format: `Eau De Parfum Spray 1 oz`
- Labeled concentration: `Eau De Parfum`
- Literal size: `1 oz`
- Notes verified in this listing: `Raspberry, pomegranate, yuzu, peony and lotus (catalog description)`
- Packaging: `Not verified in the listing`

**What does this listing verify?**

Versace Bright Crystal Absolu Eau De Parfum Spray 1 oz is listed as Eau De Parfum Spray 1 oz; literal size: 1 oz. Concentration does not verify wear time or projection.

**What are the limits of this information?**

Missing notes are not inferred from the name, brand or concentration. No oz-to-mL equivalence or performance is inferred.
### /es/productos/versace-bright-crystal-absolu-eau-de-parfum-spray-1-oz

- Nombre literal del catálogo: `Versace Bright Crystal Absolu Eau De Parfum Spray 1 oz`
- Nombre localizado del catálogo: `Versace Bright Crystal Absolu Eau De Parfum vaporizador 1 oz`
- Identidad de la ficha comercial: `Versace Bright Crystal Absolu vaporizador · Eau de Parfum · 1 oz · Mujer`
- Marca: `Versace`
- Formato literal: `Eau De Parfum Spray 1 oz`
- Concentración indicada: `Eau De Parfum`
- Tamaño literal: `1 oz`
- Notas verificadas en esta ficha: `Frambuesa, granada, yuzu, peonía y loto (descripción del catálogo)`
- Embalaje: `No verificado en la ficha`

**¿Qué verifica esta ficha?**

Versace Bright Crystal Absolu Eau De Parfum Spray 1 oz figura como Eau De Parfum Spray 1 oz; tamaño literal: 1 oz. La concentración no verifica duración ni proyección.

**¿Cuáles son los límites de esta información?**

Las notas ausentes no se deducen del nombre, la marca ni la concentración. No se infieren equivalencias de oz a mL ni rendimiento.
### /products/parfums-de-marly-layton-royal-essence

- Literal catalog name: `Parfums De Marly Layton Royal Essence`
- Merchant listing identity: `Parfums De Marly Layton Royal Essence · Eau de Parfum · 4.2 oz · Men`
- Brand: `Parfums De Marly`
- Literal format: `Eau De Parfum Spray 4.2 oz`
- Labeled concentration: `Eau De Parfum`
- Literal size: `4.2 oz`
- Notes verified in this listing: `Not verified`
- Packaging: `Not verified in the listing`

**What does this listing verify?**

Parfums De Marly Layton Royal Essence is listed as Eau De Parfum Spray 4.2 oz; literal size: 4.2 oz. Concentration does not verify wear time or projection.

**What are the limits of this information?**

The batch-code location and code on this unit are not verified. A code, even a matching one, does not prove authenticity, storage conditions or an exact manufacturing date.
### /es/productos/parfums-de-marly-layton-royal-essence

- Nombre literal del catálogo: `Parfums De Marly Layton Royal Essence`
- Nombre localizado del catálogo: `Parfums De Marly Layton Royal Essence`
- Identidad de la ficha comercial: `Parfums De Marly Layton Royal Essence · Eau de Parfum · 4.2 oz · Hombre`
- Marca: `Parfums De Marly`
- Formato literal: `Eau De Parfum Spray 4.2 oz`
- Concentración indicada: `Eau De Parfum`
- Tamaño literal: `4.2 oz`
- Notas verificadas en esta ficha: `No verificadas`
- Embalaje: `No verificado en la ficha`

**¿Qué verifica esta ficha?**

Parfums De Marly Layton Royal Essence figura como Eau De Parfum Spray 4.2 oz; tamaño literal: 4.2 oz. La concentración no verifica duración ni proyección.

**¿Cuáles son los límites de esta información?**

La ubicación y el código de lote de esta unidad no están verificados. Un código, incluso coincidente, no prueba autenticidad, conservación ni fecha exacta de fabricación.
### /products/scentora-327-extrait-de-parfum-spray-1-7-oz

- Literal catalog name: `Scentora 327 Extrait De Parfum Spray 1.7 oz`
- Merchant listing identity: `Scentora 327 Spray · Extrait de Parfum · 1.7 oz · Women`
- Brand: `Scentora`
- Literal format: `Extrait De Parfum Spray 1.7 oz`
- Labeled concentration: `Extrait De Parfum`
- Literal size: `1.7 oz`
- Notes verified in this listing: `Not verified`
- Packaging: `Not verified in the listing`

**What does this listing verify?**

Scentora 327 Extrait De Parfum Spray 1.7 oz is listed as Extrait De Parfum Spray 1.7 oz; literal size: 1.7 oz. Concentration does not verify wear time or projection.

**What are the limits of this information?**

Missing notes are not inferred from the name, brand or concentration. No oz-to-mL equivalence or performance is inferred.
### /es/productos/scentora-327-extrait-de-parfum-spray-1-7-oz

- Nombre literal del catálogo: `Scentora 327 Extrait De Parfum Spray 1.7 oz`
- Nombre localizado del catálogo: `Scentora 327 Extrait De Parfum vaporizador 1.7 oz`
- Identidad de la ficha comercial: `Scentora 327 vaporizador · Extrait de Parfum · 1.7 oz · Mujer`
- Marca: `Scentora`
- Formato literal: `Extrait De Parfum Spray 1.7 oz`
- Concentración indicada: `Extrait De Parfum`
- Tamaño literal: `1.7 oz`
- Notas verificadas en esta ficha: `No verificadas`
- Embalaje: `No verificado en la ficha`

**¿Qué verifica esta ficha?**

Scentora 327 Extrait De Parfum Spray 1.7 oz figura como Extrait De Parfum Spray 1.7 oz; tamaño literal: 1.7 oz. La concentración no verifica duración ni proyección.

**¿Cuáles son los límites de esta información?**

Las notas ausentes no se deducen del nombre, la marca ni la concentración. No se infieren equivalencias de oz a mL ni rendimiento.
### /products/lancome-idole-peach-n-roses-eau-de-parfum-spray-3-4-oz

- Literal catalog name: `Lancome Idole Peach 'N Roses Eau De Parfum Spray 3.4 oz`
- Merchant listing identity: `Lancome Idole Peach 'N Roses Spray · Eau de Parfum · 3.4 oz · Women`
- Brand: `Lancome`
- Literal format: `Eau De Parfum Spray 3.4 oz`
- Labeled concentration: `Eau De Parfum`
- Literal size: `3.4 oz`
- Notes verified in this listing: `Not verified`
- Packaging: `Not verified in the listing`

**What does this listing verify?**

Lancome Idole Peach 'N Roses Eau De Parfum Spray 3.4 oz is listed as Eau De Parfum Spray 3.4 oz; literal size: 3.4 oz. Concentration does not verify wear time or projection.

**What are the limits of this information?**

Missing notes are not inferred from the name, brand or concentration. No oz-to-mL equivalence or performance is inferred.
### /es/productos/lancome-idole-peach-n-roses-eau-de-parfum-spray-3-4-oz

- Nombre literal del catálogo: `Lancome Idole Peach 'N Roses Eau De Parfum Spray 3.4 oz`
- Nombre localizado del catálogo: `Lancome Idole Peach 'N Roses Eau De Parfum vaporizador 3.4 oz`
- Identidad de la ficha comercial: `Lancome Idole Peach 'N Roses vaporizador · Eau de Parfum · 3.4 oz · Mujer`
- Marca: `Lancome`
- Formato literal: `Eau De Parfum Spray 3.4 oz`
- Concentración indicada: `Eau De Parfum`
- Tamaño literal: `3.4 oz`
- Notas verificadas en esta ficha: `No verificadas`
- Embalaje: `No verificado en la ficha`

**¿Qué verifica esta ficha?**

Lancome Idole Peach 'N Roses Eau De Parfum Spray 3.4 oz figura como Eau De Parfum Spray 3.4 oz; tamaño literal: 3.4 oz. La concentración no verifica duración ni proyección.

**¿Cuáles son los límites de esta información?**

Las notas ausentes no se deducen del nombre, la marca ni la concentración. No se infieren equivalencias de oz a mL ni rendimiento.
### /products/al-haramain-maryam-eau-de-parfum-spray-3-4-oz

- Literal catalog name: `Al Haramain Maryam Eau De Parfum Spray 3.4 oz`
- Merchant listing identity: `Al Haramain Maryam Spray · Eau de Parfum · 3.4 oz · Women`
- Brand: `Al Haramain`
- Literal format: `Eau De Parfum Spray 3.4 oz`
- Labeled concentration: `Eau De Parfum`
- Literal size: `3.4 oz`
- Notes verified in this listing: `Not verified`
- Packaging: `Not verified in the listing`

**What does this listing verify?**

Al Haramain Maryam Eau De Parfum Spray 3.4 oz is listed as Eau De Parfum Spray 3.4 oz; literal size: 3.4 oz. Concentration does not verify wear time or projection.

**What are the limits of this information?**

Missing notes are not inferred from the name, brand or concentration. No oz-to-mL equivalence or performance is inferred.
### /es/productos/al-haramain-maryam-eau-de-parfum-spray-3-4-oz

- Nombre literal del catálogo: `Al Haramain Maryam Eau De Parfum Spray 3.4 oz`
- Nombre localizado del catálogo: `Al Haramain Maryam Eau De Parfum vaporizador 3.4 oz`
- Identidad de la ficha comercial: `Al Haramain Maryam vaporizador · Eau de Parfum · 3.4 oz · Mujer`
- Marca: `Al Haramain`
- Formato literal: `Eau De Parfum Spray 3.4 oz`
- Concentración indicada: `Eau De Parfum`
- Tamaño literal: `3.4 oz`
- Notas verificadas en esta ficha: `No verificadas`
- Embalaje: `No verificado en la ficha`

**¿Qué verifica esta ficha?**

Al Haramain Maryam Eau De Parfum Spray 3.4 oz figura como Eau De Parfum Spray 3.4 oz; tamaño literal: 3.4 oz. La concentración no verifica duración ni proyección.

**¿Cuáles son los límites de esta información?**

Las notas ausentes no se deducen del nombre, la marca ni la concentración. No se infieren equivalencias de oz a mL ni rendimiento.

## Approved build accounting and successful fresh release
- Initial build1 completed; strict visible identity check caught English merchant-name mismatch. Raw evidence retained.
- Owner separately approved replacement1; it completed and caught the Spanish title-localization mismatch. Raw evidence retained; no assertion weakened.
- Owner separately approved additional replacement2. The sandbox reset during that approval pause, so saved source and raw evidence were restored from the durable recovery patch. No raw evidence was fabricated or transcribed as a replacement for saved files.
- Additional replacement2 completed. All fresh release phases passed sequentially:25004direct200canonicals;12502/language/four shards;canonical/hreflang and zero redirect-target checks;210003history zero failures;194retained mobile/desktop +16PDP +44retainedquickwin +48Cycle82 +52newCycle83 raw/hydrated checks;23pins;existing boundaries;full Worker identical to mergedPR195;88893-bytePDP config. All facts/schema assertions retained.
- Post-build CI-profile suite pending. Three builds total so far: initial1 + two replacements individually explicitly approved. No additional build authorized or started.

## Sandbox index preservation limitation
After the second approval pause, all26063original file hashes and HEAD still matched the saved original baseline. The platform recreated the Git index: raw bytes differed, but all staged mode/object-ID/stage/path entries were byte-identical to the saved original index. The agent did not write or restore the original index. A new resumed-byte baseline is being preserved. See cycle83-platform-index-note.json. **Original raw index-byte survival cannot be certified**; original backup retained at reports/cycle83-index-backup.bin in the original workspace (not committed/published). This is not a waived invariant or a claim of restored original index bytes.

## Post-build legacy test-contract updates (no production rebuild)
The first post-build CI profile completed510/515, with five failures:
- Three call paths asserted blanket absence of FAQPage on older guide families. Cycle83 explicitly adds visible-derived FAQ markup. Replaced that blanket test only for the eight exact canonical owner routes with scripts/lib/cycle83-faq-contract.cjs: exactly one marked block, one FAQPage, exact expected Q&A and visible dt/dd equality; hidden, duplicate, tampered and unknown-route markup fails. All unmodified guides/hubs still require zero FAQPage. Existing ItemList/BreadcrumbList/product/feed/canonical/hreflang assertions remain.
- Two rendered comparison tests counted all tbody rows (12catalog+2newdefinitionrows=14). They now target the retained catalog table only and still assert exactly12rows,12uniqueSKUslugs, exact equality to the original eligible selection and six listings per house. No cohort gate or selection was changed.
Focused retest24/24passed, including negative FAQ-contract cases. These are test/offline-audit changes only; public HTML, Worker and schema output are unchanged since the approved additional replacement2 build. Full CI-profile rerun pending.

### Final post-build regression outcome
Full CI-profile rerun:512passed,0assertionfailures,1cancelled file (cycle50.test.js exceeded unchanged60000ms file timeout); process exit1. Not an all-green full run. Same file sequentially retried alone with the unchanged60000ms limit:5/5passed in58.2s. Initial515-test run510passed/5legacycontractfailures retained; focused corrected-contract run24/24passed. No fourth build occurred. Remote Cycle83CI not yet certified.
