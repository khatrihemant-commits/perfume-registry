# Cycles97–101: additive existing-URL review and audit

## Release state
PR207 was inspected, remote regression green (run47558098137), marked ready and merged into main9f164756. Optional product-cls job skipped. CLI live checks for /guides,/es/guias,/brand/boucheron,/es/marca/boucheron and the correct public marker /.well-known/indexing-deployment.txt all returned TLS EOF: propagation unverified, no forced deployment. An initial guessed /deployment-marker.json probe also failed transport and is not used as marker evidence. The isolated local build marker inherited immutable localHEAD8ad88faa, so it is fixture metadata, not a release/live commit assertion; the normal deployment workflow supplies its actual GITHUB_SHA/CF_PAGES_COMMIT_SHA. Generated fixture marker is not included as a hand-edited deployment artifact.

Owner resolved Cycle100 scope: existing URLs only, no new canonical guides. All edits are non-destructive additions, no title/H1/schema/merchant/catalog/Worker edits. Cycles97,98,99,100 reviewed in order before one consolidated Cycle101 build/verification pass. No paid indexing. Original checkout files/HEAD/index remain isolated from this snapshot.

Scoped units and mobile/desktop Chromium passed on retained PR207 built components with additive overlays. These are scoped fixture checks, not fresh-build or live certification. An initial unit fixture searched for a dollar sign in a Spanish price rendered as USD; corrected to visible-text matching, with the failed log retained. No production assertion was relaxed and no clean build was consumed by scoped checks.

**One clean build and sequential release verification: PASS.** Separate CI565/565passed;all26,063original files/localHEAD/rawindex preserved. No ranking gain claimed.

## Cycle97 — high-signal Position >50 hub-to-spoke review
Positions are user-provided priorities, not newly measured ranks. Contextual-only article links are recorded separately from full source links in cycle97-link-review.json. A source-context review is not a site-wide final hydrated-DOM inventory. Full initial-HTML transport inventory and changed-route final hydrated-DOM checks follow in the release audit. Unprovided landing-URL/click mappings cannot certify route-level absence of clicks.

|Cluster|Language|Source|Destination|Decision|
|---|---|---|---|---|
|winter fragrances for women|EN|/guides/top-winter-fragrances-for-women|/guides/top-winter-fragrances-for-women|carried-existing; no duplicate links or content|
|winter fragrances for women|ES|/es/guias/mejores-fragancias-de-invierno-para-mujer|/es/guias/mejores-fragancias-de-invierno-para-mujer|carried-existing; no duplicate links or content|
|pdm althair / parfums de marly althair|EN|/guides/parfums-de-marly-perfume-questions-and-buying-guide|/products/parfums-de-marly-althair|add exact catalog-inspection link; no scent/performance claim|
|pdm althair / parfums de marly althair|ES|/es/guias/perfumes-parfums-de-marly-preguntas-y-como-elegir|/es/productos/parfums-de-marly-althair|add exact catalog-inspection link; no scent/performance claim|
|dune perfume / dior dune|EN|/guides/dior-perfume-miss-dior-versions-and-buying-guide|/products/christian-dior-dune-eau-de-toilette-spray-3-4-oz|add exact catalog-inspection link; no scent/performance claim|
|dune perfume / dior dune|ES|/es/guias/perfumes-dior-miss-dior-versiones-y-como-elegir|/es/productos/christian-dior-dune-eau-de-toilette-spray-3-4-oz|add exact catalog-inspection link; no scent/performance claim|
|elizabeth taylor perfumes list|EN|/brand/elizabeth-taylor|/brand/elizabeth-taylor|carried-existing; no duplicate links or content|
|elizabeth taylor perfumes list|ES|/es/brand/elizabeth-taylor|/es/brand/elizabeth-taylor|carried-existing; no duplicate links or content|
|tom ford perfumes|EN|/guides/tom-ford-perfume-scents-value-and-buying-guide|/guides/tom-ford-perfume-scents-value-and-buying-guide|carried-existing; no duplicate links or content|
|tom ford perfumes|ES|/es/guias/perfumes-tom-ford-aromas-precio-y-como-elegir|/es/guias/perfumes-tom-ford-aromas-precio-y-como-elegir|carried-existing; no duplicate links or content|
|naxos xerjoff|EN|/brand/xerjoff|/products/xerjoff-xj-1861-naxos-eau-de-parfum-spray-unisex-3-4-oz|carried-existing; no duplicate links or content|
|naxos xerjoff|ES|/es/brand/xerjoff|/es/productos/xerjoff-xj-1861-naxos-eau-de-parfum-spray-unisex-3-4-oz|carried-existing; no duplicate links or content|
|jimmy choo i want choo|EN|/brand/jimmy-choo|/products/jimmy-choo-i-want-choo-eau-de-parfum-spray-1-3-oz|carried-existing; no duplicate links or content|
|jimmy choo i want choo|ES|/es/brand/jimmy-choo|/es/productos/jimmy-choo-i-want-choo-eau-de-parfum-spray-1-3-oz|carried-existing; no duplicate links or content|
|how to spot fake cologne / how to spot fake perfume|EN|/guides/how-to-spot-fake-perfume|/guides/how-to-spot-fake-perfume|carried-existing; no duplicate links or content|
|how to spot fake cologne / how to spot fake perfume|ES|/es/guias/como-detectar-perfumes-falsos|/es/guias/como-detectar-perfumes-falsos|carried-existing; no duplicate links or content|

Four new links (Althair and Dior Dune, each EN/ES); six other clusters retain already clean existing paths. No speculative perfume notes, wear time, concentrations or conversions. Exact product fields are displayed literally with Not verified / No verificadas. Links from Dior’s broader house guide identify Dune as a separate same-house listing, not as a Miss Dior edition.

## Cycle98 — all held items rechecked
All28GSC and8paid holds retained. Current products.json is byte-identical to merged PR207; no new verified manufacturer, wholesale, supplier-refresh or alias evidence overrides earlier holds. Linkability/canonical evidence for exact catalog probes is in cycle98-held-review.json. Broad identity searches are evidence probes, never inferred landing mappings. Protected/ambiguous intent remains a hold even where catalog rows exist.

|Set|Query|Decision/reason|
|---|---|---|
|gsc|armaf verificador|untouched: Protected Armaf topic/route family; no changes, including strike-zone variants.|
|gsc|como saber si un armaf es original|untouched: Protected Armaf topic/route family; no changes, including strike-zone variants.|
|gsc|como saber si un perfume armaf es original|untouched: Protected Armaf topic/route family; no changes, including strike-zone variants.|
|gsc|como saber si mi perfume armaf es original|untouched: Protected Armaf topic/route family; no changes, including strike-zone variants.|
|gsc|armaf como saber si es original|untouched: Protected Armaf topic/route family; no changes, including strike-zone variants.|
|gsc|como saber si mi armaf es original|untouched: Protected Armaf topic/route family; no changes, including strike-zone variants.|
|gsc|best manual cologne|untouched: Ambiguous intent; no high-confidence mapping.|
|gsc|cual es mejor versace eros toilette o eau de parfum|untouched: Protected Chanel/Eros topic overlap; leave as-is.|
|gsc|bleu de chanel diferencia entre eau de parfum y parfum|untouched: Protected Chanel/Eros topic overlap; leave as-is.|
|gsc|diferencia entre bleu de chanel parfum y eau de parfum|untouched: Protected Chanel/Eros topic overlap; leave as-is.|
|gsc|chanel under 50|untouched: Protected Chanel/Eros topic overlap; leave as-is.|
|gsc|dherm|untouched: Ambiguous entity or exact catalog name absent; no substitution.|
|gsc|jessica mcclintock|untouched: No approved existing canonical brand hub for this exact identity; PDP-only change withheld under conservative rule.|
|gsc|perfumistry|untouched: Ambiguous entity or exact catalog name absent; no substitution.|
|gsc|risala zenith ayla|untouched: Exact requested catalog identity not found; no near-match substitution.|
|gsc|escada magnetic dream|untouched: Exact requested catalog identity not found; no near-match substitution.|
|gsc|are dior's exclusive fragrances available online, or do i need to visit a specific store?|untouched: Exclusive-range manufacturer online/store availability not verified; no retail-availability claim.|
|gsc|forever 21 vanilla sunrise perfume precio|untouched: No approved existing canonical brand hub for this exact identity; PDP-only change withheld under conservative rule.|
|gsc|maison alhambra luminous gris|untouched: Protected Luminous Gris topic; leave as-is.|
|gsc|victoria's secret temptation fragrance official website|untouched: Official/manufacturer navigation intent is not merchant-catalog equivalence; no official-site claim.|
|gsc|udv-555|untouched: Ambiguous entity or exact catalog name absent; no substitution.|
|gsc|hamidi fondue pista kunafa|untouched: Exact feed record fails existing canonical/linkability gate; no link or availability claim.|
|gsc|precio|untouched: Generic price query; no product identity.|
|gsc|glacier heaven maison alhambra|untouched: Conservative hold: same Maison Alhambra hub as protected Luminous Gris; no alternate landing-page invention.|
|gsc|armaf craze noir|untouched: Protected Armaf topic/route family; no changes, including strike-zone variants.|
|gsc|yara wholesale|untouched: Wholesale terms not verified; no wholesale landing-page or price claim.|
|gsc|glacier heaven|untouched: Conservative hold: same Maison Alhambra hub as protected Luminous Gris; no alternate landing-page invention.|
|gsc|michael malone cartoonist|untouched: Unrelated/ambiguous entity; no perfume mapping.|
|paid|canoe cologne|untouched: Feed has Canoe aftershave, not verified cologne; no format substitution.|
|paid|canoe cologne for men|untouched: Feed has Canoe aftershave, not verified cologne; no format substitution.|
|paid|arabian crest perfume|untouched: No approved existing canonical brand hub for this exact identity; PDP-only change withheld under conservative rule.|
|paid|la vida es bella perfume|untouched: Spanish alias not verified as exact catalog name; no inferred translation to La Vie Est Belle.|
|paid|light blue versace cologne|untouched: Brand/product combination ambiguous; no substitution with Dolce & Gabbana.|
|paid|club de nuit|untouched: Protected Armaf family; leave hub and PDPs untouched.|
|paid|scandal perfume|untouched: Ambiguous brand/variant and protected Jean Paul Gaultier route-family overlap; leave as-is.|
|paid|paris hilton perfume|untouched: Conservative hold: Paris Hilton hub may support protected converting Rose Rush term; leave route family unchanged.|

## Cycle99 — attachment reconciliation and legacy continuity
New attachment:198unique URLs. Previous input:196. Two protected Rose Rush paths are now included, both direct200 and unchanged. The literal B.A.D Homme CSV field has an embedded space/newline; URL parsing retains the space as %20. It replaces the earlier normalized no-space transcription, which was an existing301. We do not infer a new redirect for the malformed protected-family spelling.

Attached198results:24direct200 /117redirects to direct200 /57held404. The original196results remain22direct200 /118redirects /56held404. These denominators must not be conflated. No new routing exceptions; all original56holds unchanged. External entry redirects to archive/reference pages are continuity behavior, not permission to emit internal redirect links. Fresh full canonical-anchor inventory passed with zero public internal redirects; all210,003historical patterns are retained. All118original external entry redirects were checked to direct200destinations:33canonical/85existing non-sitemap archive-reference targets, recorded separately in cycle99-legacy-target-review.json. Source registry references are not mistaken for public anchors.

|Attached row|Literal URL (whitespace escaped)|HTTP|Location|Disposition|
|---:|---|---:|---|---|
|1|https://www.perfumeregistry.com/products/maison-alhambra-maison-alhambra-your-touch-by-maison-alhambra-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-568932|retained continuity redirect to direct200; not a public internal link target|
|2|https://www.perfumeregistry.com/es/productos/lionel-richie-hello-eau-de-toilette-spray-unboxed-3-4-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-572661|retained continuity redirect to direct200; not a public internal link target|
|3|https://www.perfumeregistry.com/products/calvin-klein-euphoria-by-calvin-klein-1-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|4|https://www.perfumeregistry.com/products/karl-lagerfeld-karl-lagerfeld-by-karl-lagerfeld-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-526643|retained continuity redirect to direct200; not a public internal link target|
|5|https://www.perfumeregistry.com/es/productos/nu-parfums-black-is-black-2|301|https://www.perfumeregistry.com/es/productos/archived-sku-568481|retained continuity redirect to direct200; not a public internal link target|
|6|https://www.perfumeregistry.com/products/ahmed-al-maghribi-aayah-extrait-de-parfum-spray-1-69-oz|301|https://www.perfumeregistry.com/products/archived-sku-570263|retained continuity redirect to direct200; not a public internal link target|
|7|https://www.perfumeregistry.com/products/ariana-grande-ariana-grande-cloud-pink-by-ariana-grande-8-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|8|https://www.perfumeregistry.com/products/philosophy-amazing-grace-by-philosophy-2-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|9|https://www.perfumeregistry.com/products/kilian-voulez-vous-coucher-avec-moi-by-kilian-1-7-oz-2|301|https://www.perfumeregistry.com/products/archived-sku-538947|retained continuity redirect to direct200; not a public internal link target|
|10|https://www.perfumeregistry.com/products/banana-republic-cordovan-by-banana-republic-3-4-oz-2|200|none|already valid; unchanged|
|11|https://www.perfumeregistry.com/products/paul-sebastian-paul-sebastian-by-paul-sebastian-4-oz-3|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|12|https://www.perfumeregistry.com/products/thomas-kosmala-thomas-kosmala-no-10-desir-du-coeur-by-thomas-kosmala-3-4-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|13|https://www.perfumeregistry.com/products/sarah-jessica-parker-lovely-you-by-sarah-jessica-parker-1-7-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|14|https://www.perfumeregistry.com/products/jean-paul-gaultier-jean-paul-gaultier-scandal-by-jean-paul-gaultier-2-7-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|15|https://www.perfumeregistry.com/products/hermes-terre-dhermes-by-hermes-2-5-oz-2|200|none|already valid; unchanged|
|16|https://www.perfumeregistry.com/products/elizabeth-arden-red-door-by-elizabeth-arden-1-5-oz|200|none|already valid; unchanged|
|17|https://www.perfumeregistry.com/products/aubusson-aubusson-25-by-aubusson-3-4-oz-2|301|https://www.perfumeregistry.com/products/archived-sku-554881|retained continuity redirect to direct200; not a public internal link target|
|18|https://www.perfumeregistry.com/products/calvin-klein-obsession-by-calvin-klein-6-7-oz-3|301|https://www.perfumeregistry.com/products/archived-sku-533144|retained continuity redirect to direct200; not a public internal link target|
|19|https://www.perfumeregistry.com/products/dubai-garden-dubai-garden-flower-by-dubai-garden-3-3-oz-2|200|none|already valid; unchanged|
|20|https://www.perfumeregistry.com/shop/hermes-24-faubourg-eau-de-toilette-spray-tester-3-4-oz|301|https://www.perfumeregistry.com/products/hermes-24-faubourg-eau-de-toilette-spray-tester-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|21|https://www.perfumeregistry.com/products/armaf-club-de-nuit-precieux-iv-by-armaf-1-85-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|22|https://www.perfumeregistry.com/products/demeter-demeter-cannabis-flower-by-demeter-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-549059|retained continuity redirect to direct200; not a public internal link target|
|23|https://www.perfumeregistry.com/products/paris-hilton-paris-hilton-rose-rush-by-paris-hilton-3-4-oz|200|none|already valid; unchanged|
|24|https://www.perfumeregistry.com/products/hamidi-hamidi-maison-luxe-gypsy-rose-by-hamidi-3-8-oz|301|https://www.perfumeregistry.com/products/archived-sku-573246|retained continuity redirect to direct200; not a public internal link target|
|25|https://www.perfumeregistry.com/products/bodycology-lavender-vanilla-fragrance-mist-spray-tester-8-oz|301|https://www.perfumeregistry.com/products/archived-sku-570464|retained continuity redirect to direct200; not a public internal link target|
|26|https://www.perfumeregistry.com/products/jeanne-arthes-most-by-jeanne-arthes-3-3-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|27|https://www.perfumeregistry.com/products/calvin-klein-obsession-eau-de-toilette-spray-unboxed-6-7-oz|301|https://www.perfumeregistry.com/products/archived-sku-533144|retained continuity redirect to direct200; not a public internal link target|
|28|https://www.perfumeregistry.com/products/4711-4711-by-4711|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|29|https://www.perfumeregistry.com/products/paloma-picasso-paloma-picasso-by-paloma-picasso-1-7-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|30|https://www.perfumeregistry.com/products/avon-perceive-cologne-spray-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-563080|retained continuity redirect to direct200; not a public internal link target|
|31|https://www.perfumeregistry.com/products/al-malakia-al-malakia-mystery-of-love-by-al-malakia-3-3-oz|301|https://www.perfumeregistry.com/products/archived-sku-570894|retained continuity redirect to direct200; not a public internal link target|
|32|https://www.perfumeregistry.com/products/chloe-chloe-nomade-by-chloe-2-5-oz-2|200|none|already valid; unchanged|
|33|https://www.perfumeregistry.com/es/productos/nina-ricci-premier-jour-eau-de-parfum-spray-unboxed-3-4-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|34|https://www.perfumeregistry.com/es/productos/prada-paradoxe-eau-de-parfum-refillable-spray-unboxed-3-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-573292|retained continuity redirect to direct200; not a public internal link target|
|35|https://www.perfumeregistry.com/products/lorientale-lorientale-night-de-paris-motion-by-lorientale-3-3-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|36|https://www.perfumeregistry.com/products/maison-de-lavenir-aurora-opulence-eau-de-parfum-spray-unisex-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-567605|retained continuity redirect to direct200; not a public internal link target|
|37|https://www.perfumeregistry.com/es/productos/vera-wang-eau-de-parfum-spray-unboxed-3-4-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-458869|retained continuity redirect to direct200; not a public internal link target|
|38|https://www.perfumeregistry.com/products/orientica-orientica-royal-amber-by-orientica-5-0-oz|301|https://www.perfumeregistry.com/products/archived-sku-572687|retained continuity redirect to direct200; not a public internal link target|
|39|https://www.perfumeregistry.com/products/calvin-klein-obsession-by-calvin-klein-6-7-oz|200|none|already valid; unchanged|
|40|https://www.perfumeregistry.com/products/christian-dior-sauvage-eau-de-parfum-spray-unboxed-6-8-oz|301|https://www.perfumeregistry.com/products/archived-sku-546289|retained continuity redirect to direct200; not a public internal link target|
|41|https://www.perfumeregistry.com/products/risala-risala-hope-by-risala-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-570010|retained continuity redirect to direct200; not a public internal link target|
|42|https://www.perfumeregistry.com/products/maison-alhambra-b-a-d-homme-by-maison- \nalhambra-3-4-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|43|https://www.perfumeregistry.com/products/versace-dreamer-by-versace-1-7-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|44|https://www.perfumeregistry.com/products/christian-dior-miss-dior-blooming-bouquet-by-christian-dior-07-oz|301|https://www.perfumeregistry.com/products/archived-sku-572060|retained continuity redirect to direct200; not a public internal link target|
|45|https://www.perfumeregistry.com/products/al-haramain-al-haramain-le-reve-deve-white-orchid-by-al-haramain-3-33-oz-2|200|none|already valid; unchanged|
|46|https://www.perfumeregistry.com/products/chloe-new-eau-de-parfum-spray-tester-2-5-oz|301|https://www.perfumeregistry.com/products/archived-sku-492970|retained continuity redirect to direct200; not a public internal link target|
|47|https://www.perfumeregistry.com/products/jimmy-choo-ice-eau-de-toilette-spray-unboxed-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-550718|retained continuity redirect to direct200; not a public internal link target|
|48|https://www.perfumeregistry.com/products/sarah-jessica-parker-sarah-jessica-parker-stash-by-sarah-jessica-parker-1-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|49|https://www.perfumeregistry.com/products/parfums-de-marly-althair-by-parfums-de-marly-4-2-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|50|https://www.perfumeregistry.com/products/lattafa-lattafa-teriaq-intense-by-lattafa-3-4-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|51|https://www.perfumeregistry.com/products/victorias-secret-spring-poppies-fragrance-mist-spray-tester-8-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-565673|retained continuity redirect to direct200; not a public internal link target|
|52|https://www.perfumeregistry.com/de/products/rebelle-perfume-by-rihanna-body-mist|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|53|https://www.perfumeregistry.com/products/jimmy-choo-jimmy-choo-i-want-choo-by-jimmy-choo-1-3-oz|200|none|already valid; unchanged|
|54|https://www.perfumeregistry.com/es/productos/al-malakia-mystery-of-happiness-eau-de-parfum-spray-unboxed-3-3-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-574480|retained continuity redirect to direct200; not a public internal link target|
|55|https://www.perfumeregistry.com/products/salvador-dali-salvador-dali-by-salvador-dali-1-oz|301|https://www.perfumeregistry.com/products/archived-sku-570653|retained continuity redirect to direct200; not a public internal link target|
|56|https://www.perfumeregistry.com/products/sapil-sapil-caresse-by-sapil-2-7-oz|301|https://www.perfumeregistry.com/products/archived-sku-563686|retained continuity redirect to direct200; not a public internal link target|
|57|https://www.perfumeregistry.com/shop/max-deville-camera-long-lasting-eau-de-toilette-spray-3-4-oz|301|https://www.perfumeregistry.com/products/max-deville-camera-long-lasting-eau-de-toilette-spray-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|58|https://www.perfumeregistry.com/shop/marmol-son-icarly-click-gift-set-3-4-oz-eau-de-toilette-spray-8-oz-body-lotion|301|https://www.perfumeregistry.com/products/marmol-son-icarly-click-gift-set-3-4-oz-eau-de-toilette-spray-8-oz-body-lotion|retained continuity redirect to direct200; not a public internal link target|
|59|https://www.perfumeregistry.com/shop/calvin-klein-obsession-eau-de-parfum-spray-tester-3-4-oz|301|https://www.perfumeregistry.com/products/calvin-klein-obsession-eau-de-parfum-spray-tester-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|60|https://www.perfumeregistry.com/products/afnan-afnan-supremacy-not-only-intense-by-afnan-3-4-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|61|https://www.perfumeregistry.com/shop/clive-christian-crab-apple-blossom-perfume-spray-unisex-1-6-oz|301|https://www.perfumeregistry.com/products/clive-christian-crab-apple-blossom-perfume-spray-unisex-1-6-oz|retained continuity redirect to direct200; not a public internal link target|
|62|https://www.perfumeregistry.com/shop/azzaro-wanted-tonic-eau-de-toilette-spray-1-7-oz|301|https://www.perfumeregistry.com/products/azzaro-wanted-tonic-eau-de-toilette-spray-1-7-oz|retained continuity redirect to direct200; not a public internal link target|
|63|https://www.perfumeregistry.com/es/productos/riiffs-momento-liquid-gold-extrait-de-parfum-spray-unisex-3-4-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-574284|retained continuity redirect to direct200; not a public internal link target|
|64|https://www.perfumeregistry.com/es/productos/jean-paul-gaultier-eau-de-parfum-spray-3-3-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-414371|retained continuity redirect to direct200; not a public internal link target|
|65|https://www.perfumeregistry.com/products/sapil-caresse-eau-de-parfum-spray-2-7-oz|301|https://www.perfumeregistry.com/products/archived-sku-563686|retained continuity redirect to direct200; not a public internal link target|
|66|https://www.perfumeregistry.com/products/christian-dior-sauvage-by-christian-dior-3-4-oz-3|200|none|already valid; unchanged|
|67|https://www.perfumeregistry.com/products/nautica-nautica-voyage-by-nautica-3-4-oz-3|301|https://www.perfumeregistry.com/products/archived-sku-500459|retained continuity redirect to direct200; not a public internal link target|
|68|https://www.perfumeregistry.com/products/azha-azha-intisar-by-azha-3-3-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|69|https://www.perfumeregistry.com/products/christian-dior-eau-sauvage-by-christian-dior-2-5-oz|301|https://www.perfumeregistry.com/products/archived-sku-464027|retained continuity redirect to direct200; not a public internal link target|
|70|https://www.perfumeregistry.com/products/brioni-brioni-eclat-by-brioni-2-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|71|https://www.perfumeregistry.com/products/david-beckham-intimately-beckham-by-david-beckham-2-5-oz-2|200|none|already valid; unchanged|
|72|https://www.perfumeregistry.com/products/kenneth-cole-kenneth-cole-rsvp-by-kenneth-cole-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-432179|retained continuity redirect to direct200; not a public internal link target|
|73|https://www.perfumeregistry.com/products/bois-1920-itruk-eau-de-parfum-spray-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-542162|retained continuity redirect to direct200; not a public internal link target|
|74|https://www.perfumeregistry.com/products/sapil-sapil-elixir-of-dubai-by-sapil-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-568664|retained continuity redirect to direct200; not a public internal link target|
|75|https://www.perfumeregistry.com/products/dark-pink-and-cyan-cotton-printed-salwar-kameez-dress-material|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|76|https://www.perfumeregistry.com/products/victorinox-swiss-army-classic-sport-by-victorinox-3-4-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|77|https://www.perfumeregistry.com/products/in-full-bloom-by-kate-spade-eau-de-parfum-spray-1-oz-for-women|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|78|https://www.perfumeregistry.com/products/ajmal-ajmal-chivalry-by-ajmal-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-550589|retained continuity redirect to direct200; not a public internal link target|
|79|https://www.perfumeregistry.com/products/ralph-lauren-ralphs-club-elixir-eau-de-parfum-spray-2-5-oz|301|https://www.perfumeregistry.com/products/archived-sku-570670|retained continuity redirect to direct200; not a public internal link target|
|80|https://www.perfumeregistry.com/products/byredo-super-cedar-eau-de-parfum-spray-unboxed-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-550776|retained continuity redirect to direct200; not a public internal link target|
|81|https://www.perfumeregistry.com/products/moncler-le-solstice-eau-de-parfum-spray-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-573544|retained continuity redirect to direct200; not a public internal link target|
|82|https://www.perfumeregistry.com/es/productos/azzaro-chrome-eau-de-toilette-spray-unboxed-6-8-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-489454|retained continuity redirect to direct200; not a public internal link target|
|83|https://www.perfumeregistry.com/products/umbro-umbro-ice-by-umbro-5-oz|301|https://www.perfumeregistry.com/products/archived-sku-541633|retained continuity redirect to direct200; not a public internal link target|
|84|https://www.perfumeregistry.com/products/guerlain-idylle-by-guerlain-2-5-oz|301|https://www.perfumeregistry.com/products/archived-sku-564290|retained continuity redirect to direct200; not a public internal link target|
|85|https://www.perfumeregistry.com/products/adnan-b-adnan-noir-eau-de-toilette-spray-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-541360|retained continuity redirect to direct200; not a public internal link target|
|86|https://www.perfumeregistry.com/products/versace-bright-crystal-by-versace-3-oz-3|301|https://www.perfumeregistry.com/products/archived-sku-567315|retained continuity redirect to direct200; not a public internal link target|
|87|https://www.perfumeregistry.com/products/ariana-grande-ari-by-ariana-grande-3-4-oz-3|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|88|https://www.perfumeregistry.com/shop/orto-parisi-seminalis-parfum-spray-unisex-1-7-oz|301|https://www.perfumeregistry.com/products/orto-parisi-seminalis-parfum-spray-unisex-1-7-oz|retained continuity redirect to direct200; not a public internal link target|
|89|https://www.perfumeregistry.com/es/productos/tom-ford-cafe-rose-eau-de-parfum-spray-unisex-33-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-574302|retained continuity redirect to direct200; not a public internal link target|
|90|https://www.perfumeregistry.com/products/michael-malul-michael-malul-west-loop-by-michael-malul-3-4-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|91|https://www.perfumeregistry.com/shop/gucci-guilty-pour-homme-parfum-spray-3-oz|301|https://www.perfumeregistry.com/products/gucci-guilty-pour-homme-parfum-spray-3-oz|retained continuity redirect to direct200; not a public internal link target|
|92|https://www.perfumeregistry.com/de/products/bella-nina-ricci-perfume-by-nina-ricci-eau-de-toilette-spray|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|93|https://www.perfumeregistry.com/products/carven-carven-le-parfum-by-carven-6-7-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|94|https://www.perfumeregistry.com/products/marmol-son-glee-preppy-chic-by-marmol-son-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-540603|retained continuity redirect to direct200; not a public internal link target|
|95|https://www.perfumeregistry.com/shop/maria-candida-gentile-luberon-pure-perfume-1-oz|301|https://www.perfumeregistry.com/products/maria-candida-gentile-luberon-pure-perfume-1-oz|retained continuity redirect to direct200; not a public internal link target|
|96|https://www.perfumeregistry.com/shop/calvin-klein-ck-all-eau-de-toilette-spray-unisex-tester-3-4-oz|301|https://www.perfumeregistry.com/products/calvin-klein-ck-all-eau-de-toilette-spray-unisex-tester-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|97|https://www.perfumeregistry.com/shop/victorias-secret-just-a-kiss-eau-de-parfum-spray-3-4-oz|301|https://www.perfumeregistry.com/products/victorias-secret-just-a-kiss-eau-de-parfum-spray-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|98|https://www.perfumeregistry.com/products/forever-21-forever-21-vanilla-sunrise-by-forever-21-3-4-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|99|https://www.perfumeregistry.com/products/joop-joop-by-joop-4-2-oz|200|none|already valid; unchanged|
|100|https://www.perfumeregistry.com/products/maison-alhambra-coastal-pour-femme-eau-de-parfum-spray-unboxed-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-573364|retained continuity redirect to direct200; not a public internal link target|
|101|https://www.perfumeregistry.com/shop/yves-saint-laurent-black-opium-eau-de-parfum-spray-tester-3-oz|301|https://www.perfumeregistry.com/products/yves-saint-laurent-black-opium-eau-de-parfum-spray-tester-3-oz|retained continuity redirect to direct200; not a public internal link target|
|102|https://www.perfumeregistry.com/de/products/sumatera-perfume-by-coquillete-eau-de-parfum-spray|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|103|https://www.perfumeregistry.com/products/coty-lady-stetson-by-coty-1-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|104|https://www.perfumeregistry.com/brands/versace|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|105|https://www.perfumeregistry.com/products/demeter-cannabis-flower-cologne-spray-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-549059|retained continuity redirect to direct200; not a public internal link target|
|106|https://www.perfumeregistry.com/es/productos/armaf-odyssey-homme-white-edition-eau-de-parfum-spray-unboxed-6-8-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-574465|retained continuity redirect to direct200; not a public internal link target|
|107|https://www.perfumeregistry.com/products/fariis-parfum-fariis-rosalina-by-fariis-parfum-3-4-oz|200|none|already valid; unchanged|
|108|https://www.perfumeregistry.com/shop/yves-saint-laurent-lhomme-eau-de-toilette-spray-3-4-oz|301|https://www.perfumeregistry.com/products/yves-saint-laurent-lhomme-eau-de-toilette-spray-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|109|https://www.perfumeregistry.com/products/roberto-vizzari-vizzari-white-eau-de-parfum-spray-unboxed-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-545631|retained continuity redirect to direct200; not a public internal link target|
|110|https://www.perfumeregistry.com/products/air-val-international-fc-barcelona-by-air-val-international-3-4-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|111|https://www.perfumeregistry.com/products/anfar-anfar-florella-by-anfar-0-1-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|112|https://www.perfumeregistry.com/shop/hugo-boss-baldessarini-eau-de-cologne-concentree-spray-2-5-oz|301|https://www.perfumeregistry.com/products/hugo-boss-baldessarini-eau-de-cologne-concentree-spray-2-5-oz|retained continuity redirect to direct200; not a public internal link target|
|113|https://www.perfumeregistry.com/products/nina-ricci-lair-du-temps-eau-de-toilette-spray-with-bird-cap-unboxed-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-498968|retained continuity redirect to direct200; not a public internal link target|
|114|https://www.perfumeregistry.com/products/ajmal-entice-eau-de-parfum-spray-2-5-oz|301|https://www.perfumeregistry.com/products/archived-sku-538915|retained continuity redirect to direct200; not a public internal link target|
|115|https://www.perfumeregistry.com/products/revlon-charlie-blue-by-revlon-3-4-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|116|https://www.perfumeregistry.com/shop/maison-alhambra-victorioso-nero-eau-de-parfum-spray-3-4-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|117|https://www.perfumeregistry.com/shop/jennifer-lopez-live-luxe-eau-de-parfum-spray-tester-3-4-oz|301|https://www.perfumeregistry.com/products/jennifer-lopez-live-luxe-eau-de-parfum-spray-tester-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|118|https://www.perfumeregistry.com/shop/jesus-del-pozo-halloween-my-wish-eau-de-parfum-spray-3-4-oz|301|https://www.perfumeregistry.com/products/jesus-del-pozo-halloween-my-wish-eau-de-parfum-spray-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|119|https://www.perfumeregistry.com/shop/atkinsons-24-old-bond-street-triple-extract-eau-de-cologne-concentree-spray-3-3-oz|301|https://www.perfumeregistry.com/products/atkinsons-24-old-bond-street-triple-extract-eau-de-cologne-concentree-spray-3-3-oz|retained continuity redirect to direct200; not a public internal link target|
|120|https://www.perfumeregistry.com/shop/narciso-rodriguez-narciso-poudree-eau-de-parfum-spray-unboxed-3-oz|301|https://www.perfumeregistry.com/products/narciso-rodriguez-narciso-poudree-eau-de-parfum-spray-unboxed-3-oz|retained continuity redirect to direct200; not a public internal link target|
|121|https://www.perfumeregistry.com/es/productos/assala-prime-fakhama-eau-de-parfum-spray-tester-3-3-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-571036|retained continuity redirect to direct200; not a public internal link target|
|122|https://www.perfumeregistry.com/shop/dumont-paris-dumont-nitro-intense-eau-de-parfum-spray-5-oz|301|https://www.perfumeregistry.com/products/dumont-paris-dumont-nitro-intense-eau-de-parfum-spray-5-oz|retained continuity redirect to direct200; not a public internal link target|
|123|https://www.perfumeregistry.com/products/giorgio-beverly-hills-red-by-giorgio-beverly-hills-3-oz-2|200|none|already valid; unchanged|
|124|https://www.perfumeregistry.com/products/estee-lauder-beautiful-by-estee-lauder-1-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|125|https://www.perfumeregistry.com/shop/quicksilver-slopeside-eau-de-parfum-spray-3-4-oz|301|https://www.perfumeregistry.com/products/quicksilver-slopeside-eau-de-parfum-spray-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|126|https://www.perfumeregistry.com/products/sisley-soir-dorient-by-sisley-1-7-oz|301|https://www.perfumeregistry.com/products/archived-sku-533852|retained continuity redirect to direct200; not a public internal link target|
|127|https://www.perfumeregistry.com/shop/ahmed-al-maghribi-peachy-peach-eau-de-parfum-spray-unisex-3-4-oz|301|https://www.perfumeregistry.com/products/ahmed-al-maghribi-peachy-peach-eau-de-parfum-spray-unisex-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|128|https://www.perfumeregistry.com/products/moschino-moschino-toy-2-by-moschino-1-7-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|129|https://www.perfumeregistry.com/products/marc-ecko-ecko-by-marc-ecko-3-4-oz|200|none|already valid; unchanged|
|130|https://www.perfumeregistry.com/products/le-bonheur-le-bonheur-xi-black-cavalier-by-le-bonheur-3-4-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|131|https://www.perfumeregistry.com/shop/vince-camuto-terra-eau-de-toilette-spray-3-4-oz|301|https://www.perfumeregistry.com/products/vince-camuto-terra-eau-de-toilette-spray-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|132|https://www.perfumeregistry.com/products/creed-spring-flower-by-creed-1-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|133|https://www.perfumeregistry.com/shop/cigar-aficionado-after-shave-3-4-oz|301|https://www.perfumeregistry.com/products/cigar-aficionado-after-shave-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|134|https://www.perfumeregistry.com/shop/azzaro-the-most-wanted-eau-de-parfum-intense-spray-3-4-oz|301|https://www.perfumeregistry.com/products/azzaro-the-most-wanted-eau-de-parfum-intense-spray-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|135|https://www.perfumeregistry.com/shop/al-zaafaran-ard-al-zaafaran-fidaetak-ya-roohi-eau-de-parfum-spray-unisex-3-4-oz|301|https://www.perfumeregistry.com/products/al-zaafaran-ard-al-zaafaran-fidaetak-ya-roohi-eau-de-parfum-spray-unisex-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|136|https://www.perfumeregistry.com/shop/tiffany-love-eau-de-toilette-spray-1-6-oz|301|https://www.perfumeregistry.com/products/tiffany-love-eau-de-toilette-spray-1-6-oz|retained continuity redirect to direct200; not a public internal link target|
|137|https://www.perfumeregistry.com/shop/nicole-miller-mystique-eau-de-parfum-spray-3-4-oz|301|https://www.perfumeregistry.com/products/nicole-miller-mystique-eau-de-parfum-spray-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|138|https://www.perfumeregistry.com/products/swiss-arabian-swiss-arabian-musk-07-by-swiss-arabian-1-7-oz-2|301|https://www.perfumeregistry.com/products/archived-sku-564421|retained continuity redirect to direct200; not a public internal link target|
|139|https://www.perfumeregistry.com/products/clinique-happy-by-clinique-1-oz|301|https://www.perfumeregistry.com/products/archived-sku-413911|retained continuity redirect to direct200; not a public internal link target|
|140|https://www.perfumeregistry.com/shop/hugo-boss-ck-everyone-eau-de-toilette-spray-1-6-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|141|https://www.perfumeregistry.com/products/swiss-arabian-casablanca-by-swiss-arabian-3-4-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|142|https://www.perfumeregistry.com/es/productos/byredo-super-cedar-eau-de-parfum-spray-unboxed-3-4-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-550776|retained continuity redirect to direct200; not a public internal link target|
|143|https://www.perfumeregistry.com/products/arabiyat-arabiyat-sugar-lemon-sorbet-by-arabiyat-3-4-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|144|https://www.perfumeregistry.com/de/products/entebaa-perfume-by-rasasi-eau-de-parfum-spray|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|145|https://www.perfumeregistry.com/products/yardley-london-english-rose-yardley-body-mist-spray-tester-6-8-oz|301|https://www.perfumeregistry.com/products/archived-sku-564559|retained continuity redirect to direct200; not a public internal link target|
|146|https://www.perfumeregistry.com/products/coach-love-eau-de-parfum-spray-red-packaging-unboxed-1-7-oz|301|https://www.perfumeregistry.com/products/archived-sku-570593|retained continuity redirect to direct200; not a public internal link target|
|147|https://www.perfumeregistry.com/shop/victorias-secret-bombshell-eau-de-parfum-spray-1-7-oz|301|https://www.perfumeregistry.com/products/victorias-secret-bombshell-eau-de-parfum-spray-1-7-oz|retained continuity redirect to direct200; not a public internal link target|
|148|https://www.perfumeregistry.com/products/al-haramain-al-haramain-farasha-by-al-haramain-0-41-oz|301|https://www.perfumeregistry.com/products/archived-sku-570842|retained continuity redirect to direct200; not a public internal link target|
|149|https://www.perfumeregistry.com/es/productos/victorias-secret-love-is-heavenly-eau-de-parfum-spray-1-7-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-537952|retained continuity redirect to direct200; not a public internal link target|
|150|https://www.perfumeregistry.com/products/valentino-valentino-donna-by-valentino-1-7-oz|301|https://www.perfumeregistry.com/products/archived-sku-535872|retained continuity redirect to direct200; not a public internal link target|
|151|https://www.perfumeregistry.com/es/productos/versace-pour-homme-eau-de-toilette-spray-unboxed-3-4-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-497616|retained continuity redirect to direct200; not a public internal link target|
|152|https://www.perfumeregistry.com/brand/ysl|301|https://www.perfumeregistry.com/brand/yves-saint-laurent|retained continuity redirect to direct200; not a public internal link target|
|153|https://www.perfumeregistry.com/products/versace-bright-crystal-absolu-by-versace-3-oz|200|none|already valid; unchanged|
|154|https://www.perfumeregistry.com/es/productos/lapidus-sensual-hero-eau-de-toilette-spray-tester-3-33-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-570086|retained continuity redirect to direct200; not a public internal link target|
|155|https://www.perfumeregistry.com/products/adnan-b-adnan-noir-by-adnan-b-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-541360|retained continuity redirect to direct200; not a public internal link target|
|156|https://www.perfumeregistry.com/products/hamidi-maison-luxe-gypsy-rose-parfum-spray-unboxed-3-8-oz|301|https://www.perfumeregistry.com/products/archived-sku-573246|retained continuity redirect to direct200; not a public internal link target|
|157|https://www.perfumeregistry.com/products/jacomo-de-jacomo-eau-de-parfum-spray-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-426311|retained continuity redirect to direct200; not a public internal link target|
|158|https://www.perfumeregistry.com/products/paco-rabanne-1-million-royal-parfum-spray-6-8-oz|301|https://www.perfumeregistry.com/products/archived-sku-569574|retained continuity redirect to direct200; not a public internal link target|
|159|https://www.perfumeregistry.com/products/armaf-special-amber-oud-parfum-spray-unboxed-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-574464|retained continuity redirect to direct200; not a public internal link target|
|160|https://www.perfumeregistry.com/products/acqua-di-parma-acqua-di-parma-peonia-nobile-by-acqua-di-parma-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-535320|retained continuity redirect to direct200; not a public internal link target|
|161|https://www.perfumeregistry.com/products/maison-alhambra-maison-alhambra-avant-silk-by-maison-alhambra-3-4-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|162|https://www.perfumeregistry.com/products/moschino-cheap-chic-by-moschino-3-4-oz|200|none|already valid; unchanged|
|163|https://www.perfumeregistry.com/products/lancome-la-vie-est-belle-by-lancome-3-4-oz|200|none|already valid; unchanged|
|164|https://www.perfumeregistry.com/de/products/joseph-abboud-cologne-by-euroitalia-mini-edt|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|165|https://www.perfumeregistry.com/products/burberry-burberry-london-new-by-burberry-1-oz|301|https://www.perfumeregistry.com/products/archived-sku-424688|retained continuity redirect to direct200; not a public internal link target|
|166|https://www.perfumeregistry.com/brands/calvin-klein|301|https://www.perfumeregistry.com/brand/calvin-klein|retained continuity redirect to direct200; not a public internal link target|
|167|https://www.perfumeregistry.com/products/pascal-morabito-red-amber-eau-de-toilette-spray-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-539237|retained continuity redirect to direct200; not a public internal link target|
|168|https://www.perfumeregistry.com/products/ralph-lauren-polo-sport-by-ralph-lauren-4-2-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|169|https://www.perfumeregistry.com/products/azzaro-mademoiselle-eau-de-toilette-spray-1-oz|301|https://www.perfumeregistry.com/products/archived-sku-564666|retained continuity redirect to direct200; not a public internal link target|
|170|https://www.perfumeregistry.com/products/coach-coach-platinum-by-coach-3-3-oz|301|https://www.perfumeregistry.com/products/archived-sku-542703|retained continuity redirect to direct200; not a public internal link target|
|171|https://www.perfumeregistry.com/brands/creed|301|https://www.perfumeregistry.com/brand/creed|retained continuity redirect to direct200; not a public internal link target|
|172|https://www.perfumeregistry.com/es/productos/christina-aguilera-eau-de-parfum-spray-unboxed-2-5-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-549439|retained continuity redirect to direct200; not a public internal link target|
|173|https://www.perfumeregistry.com/brands/tom-ford|301|https://www.perfumeregistry.com/brand/tom-ford|retained continuity redirect to direct200; not a public internal link target|
|174|https://www.perfumeregistry.com/es/productos/halston-z-14-hair-body-wash-3-4-oz|301|https://www.perfumeregistry.com/es/productos/archived-sku-567418|retained continuity redirect to direct200; not a public internal link target|
|175|https://www.perfumeregistry.com/products/paco-rabanne-1-million-night-elixir-by-paco-rabanne-3-4-oz|301|https://www.perfumeregistry.com/products/paco-rabanne-1-million-night-elixir-parfum-elixir-spray-3-4-oz|retained continuity redirect to direct200; not a public internal link target|
|176|https://www.perfumeregistry.com/products/escentric-molecules-escentric-01-by-escentric-molecules-1-05-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|177|https://www.perfumeregistry.com/de/products/roja-enigma-cologne-by-roja-parfums-extrait-de-parfum-spray|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|178|https://www.perfumeregistry.com/products/versace-versace-eros-flame-by-versace-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-544913|retained continuity redirect to direct200; not a public internal link target|
|179|https://www.perfumeregistry.com/products/paco-rabanne-black-xs-eau-de-parfum-spray-unboxed-2-7-oz|301|https://www.perfumeregistry.com/products/archived-sku-548093|retained continuity redirect to direct200; not a public internal link target|
|180|https://www.perfumeregistry.com/products/assala-prime-fakhama-eau-de-parfum-spray-tester-3-3-oz|301|https://www.perfumeregistry.com/products/archived-sku-571036|retained continuity redirect to direct200; not a public internal link target|
|181|https://www.perfumeregistry.com/products/carolina-herrera-ch-sport-by-carolina-herrera-3-4-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|182|https://www.perfumeregistry.com/products/al-zaafaran-ard-al-zaafaran-bab-al-hamra-by-al-zaafaran-3-4-oz-2|200|none|already valid; unchanged|
|183|https://www.perfumeregistry.com/products/roja-parfums-roja-elysium-pour-homme-eau-intense-by-roja-parfums-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-573755|retained continuity redirect to direct200; not a public internal link target|
|184|https://www.perfumeregistry.com/products/moschino-moschino-toy-2-bubble-gum-by-moschino-1-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|185|https://www.perfumeregistry.com/products/al-haramain-al-haramain-le-reve-deve-white-orchid-by-al-haramain-3-33-oz|200|none|already valid; unchanged|
|186|https://www.perfumeregistry.com/products/arabian-crest-yaar-eau-de-parfum-spray-unisex-tester-3-4-oz|301|https://www.perfumeregistry.com/products/archived-sku-571673|retained continuity redirect to direct200; not a public internal link target|
|187|https://www.perfumeregistry.com/products/paris-hilton-paris-hilton-rose-rush-by-paris-hilton-3-4-oz-2|200|none|already valid; unchanged|
|188|https://www.perfumeregistry.com/products/calvin-klein-obsession-by-calvin-klein-3-4-oz-3|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|189|https://www.perfumeregistry.com/products/goldfield-banks-goldfield-banks-wood-infusion-by-goldfield-banks-3-4-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|190|https://www.perfumeregistry.com/products/coach-coach-by-coach-3-3-oz-2|200|none|already valid; unchanged|
|191|https://www.perfumeregistry.com/products/hermes-eau-des-merveilles-bleue-by-hermes-3-4-oz-2|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|192|https://www.perfumeregistry.com/de/products/hayari-only-for-her-perfume-by-hayari-eau-de-parfum-spray|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|193|https://www.perfumeregistry.com/products/christina-aguilera-eau-de-parfum-spray-unboxed-2-5-oz|301|https://www.perfumeregistry.com/products/archived-sku-549439|retained continuity redirect to direct200; not a public internal link target|
|194|https://www.perfumeregistry.com/products/antonio-banderas-blue-seduction-deodorant-spray-5-1-oz|301|https://www.perfumeregistry.com/products/archived-sku-557332|retained continuity redirect to direct200; not a public internal link target|
|195|https://www.perfumeregistry.com/products/burberry-her-parfum-spray-1-oz|301|https://www.perfumeregistry.com/products/archived-sku-573505|retained continuity redirect to direct200; not a public internal link target|
|196|https://www.perfumeregistry.com/products/hugo-boss-hugo-deep-red-eau-de-parfum-spray-tester-3-oz|404|none|held: unmapped/conflicted/unsupported; no inferred redirect|
|197|https://www.perfumeregistry.com/products/perry-ellis-360-purple-body-mist-tester-8-oz|200|none|already valid; unchanged|
|198|https://www.perfumeregistry.com/products/dana-loves-baby-soft-whisper-soft-body-mist-spray-2-5-oz|200|none|already valid; unchanged|

## Cycle100 —20 bilingual topics, deduplicated on existing guides
Twenty topic pairs reviewed: ten existing bilingual answers carried without rewriting; ten newly added bilingual question/answer pairs (20sections) across five existing guide pairs. With Cycle97,14distinct existing canonical routes change. New plain HTML Q&As do not require new FAQPage markup; every existing Product/FAQ/entity remains byte-preserved and must still match visible facts. No schema objects added. Existing working content remains intact.

|Topic|Existing EN owner (ES paired by route map)|Disposition|
|---|---|---|
|What does tester mean?|/guides/are-tester-bottles-worth-it|carried-existing|
|Does unboxed mean previously used?|/guides/are-tester-bottles-worth-it|carried-existing|
|Does a tester include a gift box or cap?|/guides/are-tester-bottles-worth-it|carried-existing|
|Can I infer mL from oz?|/guides/bottle-size-tester-gift-set-buying-checklist|carried-existing|
|Can gift-set contents be treated as one bottle size?|/guides/bottle-size-tester-gift-set-buying-checklist|carried-existing|
|Does EDP guarantee longer wear than EDT?|/guides/edt-vs-edp-vs-parfum|carried-existing|
|Is there a universally safe fragrance gift?|/guides/how-to-choose-a-perfume-gift|carried-existing|
|Is a gift set automatically better value?|/guides/how-to-choose-a-perfume-gift|carried-existing|
|What is the US shipping threshold?|/guides/fragrances-under-50-shipping-buying-guide-2026|carried-existing|
|Can I try a blind buy and assume I can return it?|/guides/blind-buying-reviews-shipping-returns-checklist|carried-existing|
|What if the photo and the packaging label disagree?|/guides/are-tester-bottles-worth-it|new|
|What should I ask before sending an unboxed bottle as a gift?|/guides/are-tester-bottles-worth-it|new|
|Is an aftershave a substitute for an EDT with the same name?|/guides/edt-vs-edp-vs-parfum|new|
|What should I save when comparing two concentration listings?|/guides/edt-vs-edp-vs-parfum|new|
|How can I keep a useful personal wear diary?|/guides/how-to-make-perfume-last-longer|new|
|Does a review about projection tell me how long I will notice a perfume?|/guides/how-to-make-perfume-last-longer|new|
|What should I check before choosing fragrance for a shared event?|/guides/how-to-choose-a-perfume-gift|new|
|Does a light-sounding perfume name make it a safe gift for a fragrance-sensitive person?|/guides/how-to-choose-a-perfume-gift|new|
|How does shipping change a $49.99 versus $50.00 comparison?|/guides/fragrances-under-50-shipping-buying-guide-2026|new|
|Does reaching free shipping guarantee arrival before a gift date?|/guides/fragrances-under-50-shipping-buying-guide-2026|new|

### All changed routes
- `/es/guias/como-elegir-un-perfume-de-regalo`
- `/es/guias/como-hacer-que-el-perfume-dure-mas`
- `/es/guias/edt-frente-a-edp-vs-parfum`
- `/es/guias/guia-perfumes-menos-50-envio-2026`
- `/es/guias/merecen-los-frascos-tester`
- `/es/guias/perfumes-dior-miss-dior-versiones-y-como-elegir`
- `/es/guias/perfumes-parfums-de-marly-preguntas-y-como-elegir`
- `/guides/are-tester-bottles-worth-it`
- `/guides/dior-perfume-miss-dior-versions-and-buying-guide`
- `/guides/edt-vs-edp-vs-parfum`
- `/guides/fragrances-under-50-shipping-buying-guide-2026`
- `/guides/how-to-choose-a-perfume-gift`
- `/guides/how-to-make-perfume-last-longer`
- `/guides/parfums-de-marly-perfume-questions-and-buying-guide`

## Cycle101 — verification and benchmark ledger
Frozen:25,004canonicals,12,502perlanguage,fourshards,zero slug changes;210,003historical patterns;1,376protected canonical initialHTMLresponses;23pinned hashes;88,893-byte PDPconfig. Worker/analytics/consent,checkout/payment/order/auth/admin/Shorts,merchant identities and all Product objects remain unchanged. Explicit Rose Rush and protected Top1–3/active-click families untouched. The user has not provided a query-to-clicking-URL mapping; no claim of independently complete click-route detection.

### External benchmark (user-supplied Dec5,2026 label)
|Metric|Supplied baseline|Independent measurement this cycle|
|---|---:|---|
|Organic keywords|725|Not measured|
|Organic traffic|32|Not measured|
|Site Health|94%|Not measured|
|AI Visibility|14|Not measured|
|Mentions|2|Not measured|
|Backlinks|1.6K|Not measured|

This date/ledger is retained as supplied, not asserted as an independently observed current measurement. Repository/build checks do not prove Google indexing, rankings, organic growth, AI mentions or live deployment. Moving Position>50queries under30 remains a target only. Live propagation: unverified because TLS EOF blocks CLI verification.

### Release results
Single uninterrupted clean build:PASS. No postbuild production edits or replacement build. Strictly sequential release audit:PASS,zero errors/blockers.
-25,004direct200canonical GETs;12,502EN/12,502ES,fourshards,reciprocal hreflang,zero slug changes.
-All4,795,761initialHTMLanchor hrefs across25,004canonical pages;25,030unique targets;zero malformed/public internal redirect targets. Source-contextual inventories are not conflated with this initialHTMLtransport inventory or a global hydratedDOMcrawl.
-All210,003historical/variant patterns passed,without altering baseline patterns;Cycle96exact32allowlist independently64GET/HEADchecks+288negative parity checks.
-Retained194mobile/desktop routes/viewports and16PDPchecks;all cumulative Cycle81–96regressions passed.
-New24blocks on14existing routes;raw HTML and28final hydrated mobile/desktop route/viewports passed. Original titles/H1s and every JSON-LD entity unchanged;all existing FAQanswers still align with visible text. New answers and exact literal product fields visible;single H1/no overflow/direct200newtargets.
-All1,376protected canonical initialHTMLresponses byte-identical;all256prepared merchant/PDPartifact files unchanged. Explicit Rose Rush family untouched and attachment entries direct200.
-All23pinned hashes;Worker completely unchanged from mergedPR207;analytics/consent/commerce/auth/admin/Shorts boundaries passed;PDPconfig88,893bytes.
-Original196table dispositions unchanged (22/118/56);literal198attachment status/location parity passed (24/117/57). No new Cycle99redirects.
-Initial separate CI completed563/565:two stale test-harness contracts did not yet recognize the exact new build-only generator command. Updated only the Cycle77exact build-command reversal and the Spanish packaging fixture generator stub. All original23hashes and baseline source hashes remain pinned; production files untouched. Focused fixture tests8/8passed;full separate CI rerun565/565passed with zero failures/skips,without a production rebuild. Original failure log retained in cycles-97-101-separate-ci-initial.log. Final original26,063file hashes/HEAD/rawindex preservation:PASS;wholeWorker identical to mergedPR207;all140Cycle96query inputs/dispositions byte-unchanged. Draft PR follows after passing checks. Recovery patch and report copies retained outside .git snapshots.
