# Cycles102–106: existing-URL Q&A batch2 and hygiene audit

## State and scope
PR208 remote regression47570152450passed;optional product-cls skipped;marked ready and merged cleanly at5e7d5d8a before this work. Five CLI live probes (/guides,/es/guias,/brand/boucheron,/es/marca/boucheron,/.well-known/indexing-deployment.txt) returned TLS EOF. Live edge propagation unverified;no forced deployment.

Cycles102,103,104 reviewed in order;Cycle105consistency and Cycle106consolidated release verification use one clean production build after scoped checks. All mutations are additive blocks on existing unprotected routes. No new canonical URLs,slug,title,H1,working-block,schema,merchant,catalog or Worker edits. Original26,063files/localHEAD/rawindex are isolated from this snapshot. No paid indexing.

**Single clean build and strictly sequential release audit:PASS.** Scoped15/15units and16browserviews passed;separate CI569/569passed;all26,063originalfiles/HEAD/rawindex preserved. Missing query-to-clicking-URL mappings prevent an independent claim of complete route-level click detection;all known protected families remain untouched.

## Cycle102 — second cluster-link pass
No safe missing links remain. All requested clusters retain verified existing source/hub-to-canonical paths. The supplementary Althair carryover is audited read-only too;no duplicate links added.

|Cluster|Language|Source|Existing target|Decision|
|---|---|---|---|---|
|winter fragrances for women|EN|/guides/top-winter-fragrances-for-women|/guides/top-winter-fragrances-for-women|carried-existing;unchanged|
|winter fragrances for women|ES|/es/guias/mejores-fragancias-de-invierno-para-mujer|/es/guias/mejores-fragancias-de-invierno-para-mujer|carried-existing;unchanged|
|pdm althair / parfums de marly althair|EN|/guides/parfums-de-marly-perfume-questions-and-buying-guide|/products/parfums-de-marly-althair|carried-existing;unchanged|
|pdm althair / parfums de marly althair|ES|/es/guias/perfumes-parfums-de-marly-preguntas-y-como-elegir|/es/productos/parfums-de-marly-althair|carried-existing;unchanged|
|dune perfume / dior dune|EN|/guides/dior-perfume-miss-dior-versions-and-buying-guide|/products/christian-dior-dune-eau-de-toilette-spray-3-4-oz|carried-existing;unchanged|
|dune perfume / dior dune|ES|/es/guias/perfumes-dior-miss-dior-versiones-y-como-elegir|/es/productos/christian-dior-dune-eau-de-toilette-spray-3-4-oz|carried-existing;unchanged|
|elizabeth taylor perfumes list|EN|/brand/elizabeth-taylor|/brand/elizabeth-taylor|carried-existing;unchanged|
|elizabeth taylor perfumes list|ES|/es/brand/elizabeth-taylor|/es/brand/elizabeth-taylor|carried-existing;unchanged|
|tom ford perfumes|EN|/guides/tom-ford-perfume-scents-value-and-buying-guide|/guides/tom-ford-perfume-scents-value-and-buying-guide|carried-existing;unchanged|
|tom ford perfumes|ES|/es/guias/perfumes-tom-ford-aromas-precio-y-como-elegir|/es/guias/perfumes-tom-ford-aromas-precio-y-como-elegir|carried-existing;unchanged|
|naxos xerjoff|EN|/brand/xerjoff|/products/xerjoff-xj-1861-naxos-eau-de-parfum-spray-unisex-3-4-oz|carried-existing;unchanged|
|naxos xerjoff|ES|/es/brand/xerjoff|/es/productos/xerjoff-xj-1861-naxos-eau-de-parfum-spray-unisex-3-4-oz|carried-existing;unchanged|
|jimmy choo i want choo|EN|/brand/jimmy-choo|/products/jimmy-choo-i-want-choo-eau-de-parfum-spray-1-3-oz|carried-existing;unchanged|
|jimmy choo i want choo|ES|/es/brand/jimmy-choo|/es/productos/jimmy-choo-i-want-choo-eau-de-parfum-spray-1-3-oz|carried-existing;unchanged|
|how to spot fake cologne / how to spot fake perfume|EN|/guides/how-to-spot-fake-perfume|/guides/how-to-spot-fake-perfume|carried-existing;unchanged|
|how to spot fake cologne / how to spot fake perfume|ES|/es/guias/como-detectar-perfumes-falsos|/es/guias/como-detectar-perfumes-falsos|carried-existing;unchanged|

Source contextual-only article navigation is recorded separately from full source-link presence. Neither is a site-wide final hydratedDOMinventory. The release audit measures site-wide initialHTMLhref transport and separately raw/hydratedDOMvisibility on modified routes.

## Cycle103 —10 net-new bilingual topics,8 existing routes
All10question pairs are new relative to Batch1 and existing owner-visible content. Prior20Batch1topic dispositions (10carried/10new) and fourCycle97links remain untouched. Related general cautions necessarily overlap;the new decision questions below are distinct. Removed proposed refill-vs-refillable,fragrance-sensitive-gift,and shipping-not-tax topics because earlier cycles already answered those issues. No claim that a question is unique across the internet.

|Key|EN question|Existing owner (ES via paired route map)|Disposition|
|---|---|---|---|
|sample-dispensing|Does a sample or mini listing necessarily include a spray?|/guides/bottle-size-tester-gift-set-buying-checklist|new EN/ES answer sections|
|blocked-nozzle|What should I do if a bottle will not spray?|/guides/bottle-size-tester-gift-set-buying-checklist|new EN/ES answer sections|
|arrival-leak|What information is useful if a fragrance arrives leaking?|/guides/bottle-size-tester-gift-set-buying-checklist|new EN/ES answer sections|
|safe-spray-direction|What should I check before the first spray?|/guides/bottle-size-tester-gift-set-buying-checklist|new EN/ES answer sections|
|percent-unsupplied|Can I calculate the fragrance-oil percentage from an EDP label?|/guides/edt-vs-edp-vs-parfum|new EN/ES answer sections|
|spray-output|Does a concentration label tell me how much liquid one spray dispenses?|/guides/edt-vs-edp-vs-parfum|new EN/ES answer sections|
|gift-handling|How should I choose packaging when the recipient has handling preferences?|/guides/how-to-choose-a-perfume-gift|new EN/ES answer sections|
|checkout-mismatch|What should I do if the listing price and checkout total differ?|/guides/blind-buying-reviews-shipping-returns-checklist|new EN/ES answer sections|
|address-review|Which delivery details should I review before submitting an order?|/guides/blind-buying-reviews-shipping-returns-checklist|new EN/ES answer sections|
|us-not-international|Does the US shipping threshold establish the rate for another country?|/guides/blind-buying-reviews-shipping-returns-checklist|new EN/ES answer sections|

Safety/format answers are conditional editorial buying/handling guidance,not manufacturer-specific tests or proof of formula,packing,skin tolerance,refund eligibility or international delivery. Supplied product instructions and support clarification take precedence. Missing percentages remain unverified;no notes invented,no spray-to-volume or oz/mL conversion,no concentration-only wear claims. Product/FAQobjects are not added or rewritten;all existing entities must remain aligned with visible text. Shipping remains Free US shipping at $50.00+;$7.95 under $50.00.

### Changed route pairs
- `/guides/blind-buying-reviews-shipping-returns-checklist` and `/es/guias/compra-sin-probar-resenas-envios-devoluciones`
- `/guides/bottle-size-tester-gift-set-buying-checklist` and `/es/guias/tamanos-testers-sets-lista-compra`
- `/guides/edt-vs-edp-vs-parfum` and `/es/guias/edt-frente-a-edp-vs-parfum`
- `/guides/how-to-choose-a-perfume-gift` and `/es/guias/como-elegir-un-perfume-de-regalo`

## Cycle104 — no new facts,holds retained
products.json,product-url-history,exact32allowlist,wholeWorker,and held-plan hashes match PR208. See cycle104-fact-delta.json. No supplier refresh or new manufacturer/wholesale/identity evidence was supplied,so no inferred substitutions or overrides.28GSCqueries,8paidterms and56original404holds unchanged. Current observations are recorded without changing dispositions.

|Set|Query|Untouched reason|
|---|---|---|
|gsc|armaf verificador|Protected Armaf topic/route family; no changes, including strike-zone variants.|
|gsc|como saber si un armaf es original|Protected Armaf topic/route family; no changes, including strike-zone variants.|
|gsc|como saber si un perfume armaf es original|Protected Armaf topic/route family; no changes, including strike-zone variants.|
|gsc|como saber si mi perfume armaf es original|Protected Armaf topic/route family; no changes, including strike-zone variants.|
|gsc|armaf como saber si es original|Protected Armaf topic/route family; no changes, including strike-zone variants.|
|gsc|como saber si mi armaf es original|Protected Armaf topic/route family; no changes, including strike-zone variants.|
|gsc|best manual cologne|Ambiguous intent; no high-confidence mapping.|
|gsc|cual es mejor versace eros toilette o eau de parfum|Protected Chanel/Eros topic overlap; leave as-is.|
|gsc|bleu de chanel diferencia entre eau de parfum y parfum|Protected Chanel/Eros topic overlap; leave as-is.|
|gsc|diferencia entre bleu de chanel parfum y eau de parfum|Protected Chanel/Eros topic overlap; leave as-is.|
|gsc|chanel under 50|Protected Chanel/Eros topic overlap; leave as-is.|
|gsc|dherm|Ambiguous entity or exact catalog name absent; no substitution.|
|gsc|jessica mcclintock|No approved existing canonical brand hub for this exact identity; PDP-only change withheld under conservative rule.|
|gsc|perfumistry|Ambiguous entity or exact catalog name absent; no substitution.|
|gsc|risala zenith ayla|Exact requested catalog identity not found; no near-match substitution.|
|gsc|escada magnetic dream|Exact requested catalog identity not found; no near-match substitution.|
|gsc|are dior's exclusive fragrances available online, or do i need to visit a specific store?|Exclusive-range manufacturer online/store availability not verified; no retail-availability claim.|
|gsc|forever 21 vanilla sunrise perfume precio|No approved existing canonical brand hub for this exact identity; PDP-only change withheld under conservative rule.|
|gsc|maison alhambra luminous gris|Protected Luminous Gris topic; leave as-is.|
|gsc|victoria's secret temptation fragrance official website|Official/manufacturer navigation intent is not merchant-catalog equivalence; no official-site claim.|
|gsc|udv-555|Ambiguous entity or exact catalog name absent; no substitution.|
|gsc|hamidi fondue pista kunafa|Exact feed record fails existing canonical/linkability gate; no link or availability claim.|
|gsc|precio|Generic price query; no product identity.|
|gsc|glacier heaven maison alhambra|Conservative hold: same Maison Alhambra hub as protected Luminous Gris; no alternate landing-page invention.|
|gsc|armaf craze noir|Protected Armaf topic/route family; no changes, including strike-zone variants.|
|gsc|yara wholesale|Wholesale terms not verified; no wholesale landing-page or price claim.|
|gsc|glacier heaven|Conservative hold: same Maison Alhambra hub as protected Luminous Gris; no alternate landing-page invention.|
|gsc|michael malone cartoonist|Unrelated/ambiguous entity; no perfume mapping.|
|paid|canoe cologne|Feed has Canoe aftershave, not verified cologne; no format substitution.|
|paid|canoe cologne for men|Feed has Canoe aftershave, not verified cologne; no format substitution.|
|paid|arabian crest perfume|No approved existing canonical brand hub for this exact identity; PDP-only change withheld under conservative rule.|
|paid|la vida es bella perfume|Spanish alias not verified as exact catalog name; no inferred translation to La Vie Est Belle.|
|paid|light blue versace cologne|Brand/product combination ambiguous; no substitution with Dolce & Gabbana.|
|paid|club de nuit|Protected Armaf family; leave hub and PDPs untouched.|
|paid|scandal perfume|Ambiguous brand/variant and protected Jean Paul Gaultier route-family overlap; leave as-is.|
|paid|paris hilton perfume|Conservative hold: Paris Hilton hub may support protected converting Rose Rush term; leave route family unchanged.|

Original196input stays22direct200/118redirects/56held404. Literal198attachment stays24direct200/117redirects/57held404:two additional protected Rose Rush paths direct200;embedded-space/newline B.A.DHomme spelling404 instead of prior normalized301entry. These are different denominators,not a new regression or fixed URL claim. All118original redirects end at direct200(33canonical/85existing non-sitemap archive-reference destinations);archive/reference URLs are not mislabeled as canonical. Full canonical anchor audit must independently retain zero internal redirects. No new routing exceptions.

## Cycle105 — consistency methodology
Full sitemap/canonical GET/hreflang/internal-link audit then historical continuity then cumulative Chromium/protected checks,strictly sequential. Site-wide initialHTMLinventory is distinct from contextual-source review and changed-route finalDOMchecks. Exact original titles,H1s,and all JSON-LDentities are compared in raw and hydrated DOM. Existing FAQanswers must remain visible;new answers and links must be visible,single H1,no overflow;new destinations direct200. No global hydratedDOMcrawl or external backlink certification is claimed.

## Cycle106 — benchmark ledger and release results
|Metric|User-supplied Dec5,2026 baseline|Independently measured this cycle|
|---|---:|---|
|Organic keywords|725|No|
|Organic traffic|32|No|
|Site Health|94%|No|
|AI Visibility|14|No|
|Mentions|2|No|
|Backlinks|1.6K|No|

Date and figures are retained as the user supplied them,not asserted as current independently observed measurements. Repository/build verification cannot prove indexing,rankings,traffic,AIcitations or live propagation. Position>50toPosition<30 is an optimization target,not an outcome claim.

### Release results
-One uninterrupted clean local production build:PASS.No replacement build or postbuild production edits.
-Strictly sequential release audit:PASS,zero errors/blockers;25,004direct200canonicals,12,502/language,fourshards,reciprocalhreflang,zero slug changes.
-All4,795,801initialHTMLanchor hrefs/25,030uniquetargets;zero malformed/public internal redirect targets. This is not a site-wide hydratedDOMcrawl.
-All210,003historical/variant patterns passed;exact32Cycle96redirects separately64GET/HEAD+288negativeparitychecks;all196original and198attachment statuses/location parity retained.
-Retained194mobile/desktop route/viewports and16PDPchecks;all cumulative Cycle81–101checks passed. Prior24additiveblocks on14routes retained.
-New20Cycle103sections on8existingroutes passed raw HTML and16final hydratedDOMviews(390/1440px),title/H1/allJSONLDunchanged,existingFAQanswers visible,newanswers/direct200links visible,single H1/no overflow.
-All1,376protected initialHTMLresponses byte-identical;256merchant/PDPartifacts unchanged;23pinnedhashes;88,893-bytePDPconfig;wholeWorker identical to mergedPR208;analytics/consent/commerce/auth/admin/Shorts boundaries passed.
-Separate CI safety tier569/569passed,zero failures/skips,without production rebuild. Build-only exact-command reversal and packaging-stub fixtures were updated before the scoped/build pass;all original pinned source hashes retained. Final26,063original file hashes/localHEAD/rawindex preservation:PASS. Draft PR follows after these checks. Recovery patch/report copies retained outside .git snapshots.
-The isolated local build marker reflects immutable originalHEAD8ad88faa,not a release/live commit assertion. Normal CI/deployment supplies actualGITHUB_SHA/CF_PAGES_COMMIT_SHA;generated local marker is not hand-published.
