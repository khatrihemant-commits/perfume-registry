# Cycles107–111: post-PR209 retention and parity audit

## State, scope and provenance
PR209 remote regression47579091808passed;optional product-cls skipped. Marked ready and merged at691726ef before audit work. Live probes for /guides,/es/guias,/brand/boucheron,/es/marca/boucheron and /.well-known/indexing-deployment.txt returned TLS EOF:edge propagation unverified;no forced deployment.

**Audit-only release.** No new links,Q&Asections,canonicalURLs,slug,title,H1,working-block,Product/FAQschema,merchant,catalog,Worker,analytics/consent or commerce edits. New audit/test/report files and one CI test-registration addition only. Previously handled cleanly means carryover,not another optimization edit.

Prior ignored built snapshots and browser tools were absent in the resumed workspace. Reinstalled test/browser dependencies in .git only;no repository dependency changes. Chromium loader smoke initially reported missing native libraries;bundled AL2023libraries restored in isolated tool folder and smoke passed. No production build was used for setup. Scoped browser fixtures are synthetic literal-block overlays,not retained site-rendered HTML. Fresh site verification follows one clean build.

All26,063original files match the retained Cycle85file-hash baseline;localHEAD is8ad88faa. The earlier Cycle96+ raw-index baseline was absent. Current raw-index bytes were first measured after read-only status inspection and differ from the older Cycle85raw-index snapshot;no restoration/rewrite attempted. We can verify stability against this first measurement,not certify historical byte identity across resumed sessions. Final preservation results will state this limitation explicitly.

## Cycle107 — anchor and carryover inventory
All44retained additive blocks from Cycles97/100/103 span18existing canonical routes(9EN/ESpairs):four catalog-link blocks,20Batch1Q&Asections,and20Batch2Q&Asections. Batch1also retains10already-covered bilingual topics without additional sections. No new content/link additions here.

Scoped units assert each key/language occurs once,each source is outside all known1,376protected routes and broader named families,each target is an existing sitemapcanonical,and no block contains duplicate target hrefs or duplicate anchor text. Exact literal catalog fields and answer text are compared,not inferred.

Repeated “All guides” and related-buying-check utility links across different answer sections are inventoried honestly. They are intentional repeated section navigation,not globally unique SEOanchors. They are retained rather than rewriting already-settled blocks. The audit does not claim every anchor phrase is unique site-wide.

|Cycle|Block count|Canonical routes in that batch|Disposition|
|---|---:|---:|---|
|97|4|4|Retain exact Althair/Dune catalog links|
|100|20|10|Retain10new bilingual topic pairs and10existing topic carryovers|
|103|20|8|Retain10additional bilingual topic pairs|

Batch route sets overlap;their union is18,not22. Source-contextual navigation,all initialHTMLhref transport,and changed-route final hydratedDOMinventory are separate methodologies. No global hydratedDOMcrawl or external backlink assessment is claimed.

### Retained routes;zero routes modified in this release
- `/es/guias/como-elegir-un-perfume-de-regalo`
- `/es/guias/como-hacer-que-el-perfume-dure-mas`
- `/es/guias/compra-sin-probar-resenas-envios-devoluciones`
- `/es/guias/edt-frente-a-edp-vs-parfum`
- `/es/guias/guia-perfumes-menos-50-envio-2026`
- `/es/guias/merecen-los-frascos-tester`
- `/es/guias/perfumes-dior-miss-dior-versiones-y-como-elegir`
- `/es/guias/perfumes-parfums-de-marly-preguntas-y-como-elegir`
- `/es/guias/tamanos-testers-sets-lista-compra`
- `/guides/are-tester-bottles-worth-it`
- `/guides/blind-buying-reviews-shipping-returns-checklist`
- `/guides/bottle-size-tester-gift-set-buying-checklist`
- `/guides/dior-perfume-miss-dior-versions-and-buying-guide`
- `/guides/edt-vs-edp-vs-parfum`
- `/guides/fragrances-under-50-shipping-buying-guide-2026`
- `/guides/how-to-choose-a-perfume-gift`
- `/guides/how-to-make-perfume-last-longer`
- `/guides/parfums-de-marly-perfume-questions-and-buying-guide`

## Cycle108 — facts and held dispositions
Current products.json,history,exact32allowlist,wholeWorker and held-plan bytes match mergedPR209. No external feed refresh or new manufacturer/wholesale/identity evidence is asserted. All28GSCqueries,8paidterms and56original404holds retained. Full machine-readable rows and exact source hashes:cycles-107-111-source.json.

|Set|Query|Retained hold reason|
|---|---|---|
|GSC|armaf verificador|Protected Armaf topic/route family; no changes, including strike-zone variants.|
|GSC|como saber si un armaf es original|Protected Armaf topic/route family; no changes, including strike-zone variants.|
|GSC|como saber si un perfume armaf es original|Protected Armaf topic/route family; no changes, including strike-zone variants.|
|GSC|como saber si mi perfume armaf es original|Protected Armaf topic/route family; no changes, including strike-zone variants.|
|GSC|armaf como saber si es original|Protected Armaf topic/route family; no changes, including strike-zone variants.|
|GSC|como saber si mi armaf es original|Protected Armaf topic/route family; no changes, including strike-zone variants.|
|GSC|best manual cologne|Ambiguous intent; no high-confidence mapping.|
|GSC|cual es mejor versace eros toilette o eau de parfum|Protected Chanel/Eros topic overlap; leave as-is.|
|GSC|bleu de chanel diferencia entre eau de parfum y parfum|Protected Chanel/Eros topic overlap; leave as-is.|
|GSC|diferencia entre bleu de chanel parfum y eau de parfum|Protected Chanel/Eros topic overlap; leave as-is.|
|GSC|chanel under 50|Protected Chanel/Eros topic overlap; leave as-is.|
|GSC|dherm|Ambiguous entity or exact catalog name absent; no substitution.|
|GSC|jessica mcclintock|No approved existing canonical brand hub for this exact identity; PDP-only change withheld under conservative rule.|
|GSC|perfumistry|Ambiguous entity or exact catalog name absent; no substitution.|
|GSC|risala zenith ayla|Exact requested catalog identity not found; no near-match substitution.|
|GSC|escada magnetic dream|Exact requested catalog identity not found; no near-match substitution.|
|GSC|are dior's exclusive fragrances available online, or do i need to visit a specific store?|Exclusive-range manufacturer online/store availability not verified; no retail-availability claim.|
|GSC|forever 21 vanilla sunrise perfume precio|No approved existing canonical brand hub for this exact identity; PDP-only change withheld under conservative rule.|
|GSC|maison alhambra luminous gris|Protected Luminous Gris topic; leave as-is.|
|GSC|victoria's secret temptation fragrance official website|Official/manufacturer navigation intent is not merchant-catalog equivalence; no official-site claim.|
|GSC|udv-555|Ambiguous entity or exact catalog name absent; no substitution.|
|GSC|hamidi fondue pista kunafa|Exact feed record fails existing canonical/linkability gate; no link or availability claim.|
|GSC|precio|Generic price query; no product identity.|
|GSC|glacier heaven maison alhambra|Conservative hold: same Maison Alhambra hub as protected Luminous Gris; no alternate landing-page invention.|
|GSC|armaf craze noir|Protected Armaf topic/route family; no changes, including strike-zone variants.|
|GSC|yara wholesale|Wholesale terms not verified; no wholesale landing-page or price claim.|
|GSC|glacier heaven|Conservative hold: same Maison Alhambra hub as protected Luminous Gris; no alternate landing-page invention.|
|GSC|michael malone cartoonist|Unrelated/ambiguous entity; no perfume mapping.|
|paid|canoe cologne|Feed has Canoe aftershave, not verified cologne; no format substitution.|
|paid|canoe cologne for men|Feed has Canoe aftershave, not verified cologne; no format substitution.|
|paid|arabian crest perfume|No approved existing canonical brand hub for this exact identity; PDP-only change withheld under conservative rule.|
|paid|la vida es bella perfume|Spanish alias not verified as exact catalog name; no inferred translation to La Vie Est Belle.|
|paid|light blue versace cologne|Brand/product combination ambiguous; no substitution with Dolce & Gabbana.|
|paid|club de nuit|Protected Armaf family; leave hub and PDPs untouched.|
|paid|scandal perfume|Ambiguous brand/variant and protected Jean Paul Gaultier route-family overlap; leave as-is.|
|paid|paris hilton perfume|Conservative hold: Paris Hilton hub may support protected converting Rose Rush term; leave route family unchanged.|

Original196input remains22direct200/118redirects/56held404. Literal198attachment remains24direct200/117redirects/57held404:two extra protected Rose Rush URLs are direct200,and the embedded-space/newline B.A.DHomme path is404 instead of the prior normalized no-space301entry. Different denominators are not a new regression/fix claim. No inference or new routing exceptions. Existing118redirects lead to direct200destinations(33canonical/85non-sitemap archive-reference targets). External-entry redirects do not justify redirecting public internal anchors.

## Cycle109 — visible/schema and language parity
Enumerate actual FAQPage/Productentities on all18retained routes raw and hydrated. Every existing FAQquestion/answer must be visible;Productname/SKU must be visible if Productentities exist. Report actual entity counts,including zero;do not invent Productobjects for guides. Earlier cumulative title/H1/allJSONLD preservation and exact merchant checks remain active. EN/ES key pairs,visible answers,literal catalog fields and canonical targets checked without translating/inventing catalog facts.

No new notes or percentage/performance claims. Missing notes remain Not verified / No verificadas;no concentration-only longevity ranks,no authenticity proof by batch code,no inferred oz/mLconversions. USshipping remains Free US shipping at $50.00+;$7.95 under $50.00. All original FAQ/Productobjects,visible merchant identities and existing answer blocks retained.

## Cycle110 — transport and continuity plan
One clean build after scoped checks,then strictly sequential25,004canonicalGET/hreflang/internal-target audit,210,003historicalpatterns,and cumulative mobile/desktop/protected/PDPconfig checks. All12,502EN+12,502EScanonicals/fourshards/zero slug changes required. InitialHTMLinventory is not conflated with source-only or hydratedDOMmethods.

## Cycle111 — external benchmark ledger
|Metric|User-supplied Dec5,2026 baseline|Independent current measurement|
|---|---:|---|
|Organic keywords|725|Not measured|
|Organic traffic|32|Not measured|
|Site Health|94%|Not measured|
|AI Visibility|14|Not measured|
|Mentions|2|Not measured|
|Backlinks|1.6K|Not measured|

Date/figures are retained as supplied,not independently observed current data. Repository/build verification cannot establish live deployment,indexing,rank,traffic or AIcitation gains. Position>50to<30 remains a goal only. No paid indexing.

### Release results
-Scoped6/6units and36synthetic component overlay views passed before the build. These were not retained full-site fixtures.
-One uninterrupted clean production build:PASS.No replacement production build or postbuild production edits.
-The first release-driver invocation stopped on an unavailable historical Git baseline before canonicalGETscan. This resumed checkout was shallow. Fetched the exact99befe/cbc4f81/a7090a1baseline commits;no source/assertion edits. Retained initial precondition log/JSON. Full sequential verification then passed against the same single build,zero errors/blockers.
-All25,004canonicalGETs direct200;12,502EN/12,502ES,fourshards,reciprocalhreflang,zero slug changes.
-All4,795,801initialHTMLanchor hrefs/25,030uniquetargets;zero malformed/public internal redirect targets. Not a global hydratedDOMcrawl.
-All210,003historicalpatterns passed;exact32Cycle96redirects independently64GET/HEAD+288negativeparitychecks;original196andliteral198status/location parity retained.
-Cumulative mobile/desktop194route/viewports,16PDPchecks,and Cycle81–106content checks passed. All44retained blocks/18routes rechecked raw and36final hydratedDOMviews. Original title/H1/allJSONLDparity retained by cumulative checks;exactvisibleanswers/catalogfields/direct200links/singleH1/nooverflow passed.
-On these18guide routes:14FAQPageentities/64visibleFAQquestions verified in raw HTML and hydratedviews;0Productentities present,so no Productguidecoverage claim. PDPProduct/merchantchecks passed separately. Thirty repeated-utility-anchor groups inventoried;not silently removed or represented as unique anchors. No within-block duplicate anchor target or text.
-All1,376protected canonical initialHTMLresponses byte-identical;256merchant/PDPartifacts unchanged;23pinnedhashes;88,893-bytePDPconfig;wholeWorker identical to mergedPR209;analytics/consent/commerce/auth/admin/Shorts boundaries passed.
-All26,807preexisting nonreport sources except declared CItestregistration/generated-marker exclusions remain byte-identical to mergedPR209.No production changes.
-Separate CI safety tier572/572passed,zero failures/skips,without production rebuild. Final preservation:all26,063original file hashes and localHEAD unchanged;rawindex stable since first current-session measurement. Historical raw-index identity remains unverified,as explained above. Draft PR after checks;no forced deployment.
-Isolated local marker inherits immutable localHEAD8ad88faa,not release/live commit identity. Normal CI/deployment supplies actualGITHUB_SHA/CF_PAGES_COMMIT_SHA;local generated marker is not hand-published.
-No independent enumeration of unknown active-click landingURLs is claimed without a mapping.
