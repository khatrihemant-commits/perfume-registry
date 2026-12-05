# Cycle96 — Table404 and Position>50 review

**PASS: one clean build and uninterrupted sequential release audit.** Only the explicitly approved32exact GET/HEAD redirects were implemented. The56other404s and all140query dispositions remain untouched; no query-content/ranking improvement is claimed. Separate CI safety tier passed560/560.

## Base and propagation
PR206 remote regression run47548759322 SUCCESS;optional CLS skipped. Merged main SHA `bef669451da978accf3ff5f4789d13612bed3851`. Five live GETs returned TLS EOF: propagation unverified. No forced deployment. Isolated snapshot/temp index; original26,063 hashes/HEAD/index preservation recorded separately.

## Baseline Table inventory — all196 supplied URLs
22 direct200;86 existing301 redirects (1 to canonical sitemap target,85 to existing non-sitemap archive/reference targets, all direct200);88 currently404. Existing valid URLs/redirects unchanged.32exact-owner/brand candidates were explicitly approved and are now implemented;56remaining404s are protected, unsupported, attribution-conflicted or unrelated. No fuzzy SKU replacement, format conversion or false archive identity is introduced. The prior complete initial-HTML anchor audit observed no broken/redirect targets; this does not prove undocumented external URLs never existed. Fresh full-site verification remains unrun.

### Explicitly approved routing exception
An exact GET/HEAD-only path allowlist for the32candidates below, each301directly to its verified canonical200target;no wildcard normalization, no query-to-SKU inference, no change to existing rule ordering, Product objects or protected canonical HTML. The user explicitly approved the exact restoration contract for this one allowlist. No broader routing exception is authorized.

|Row|Approved source|Direct canonical target|SKU|
|---:|---|---|---|
|20|`/shop/hermes-24-faubourg-eau-de-toilette-spray-tester-3-4-oz`|`/products/hermes-24-faubourg-eau-de-toilette-spray-tester-3-4-oz`|446042|
|56|`/shop/max-deville-camera-long-lasting-eau-de-toilette-spray-3-4-oz`|`/products/max-deville-camera-long-lasting-eau-de-toilette-spray-3-4-oz`|516068|
|57|`/shop/marmol-son-icarly-click-gift-set-3-4-oz-eau-de-toilette-spray-8-oz-body-lotion`|`/products/marmol-son-icarly-click-gift-set-3-4-oz-eau-de-toilette-spray-8-oz-body-lotion`|545947|
|58|`/shop/calvin-klein-obsession-eau-de-parfum-spray-tester-3-4-oz`|`/products/calvin-klein-obsession-eau-de-parfum-spray-tester-3-4-oz`|447164|
|60|`/shop/clive-christian-crab-apple-blossom-perfume-spray-unisex-1-6-oz`|`/products/clive-christian-crab-apple-blossom-perfume-spray-unisex-1-6-oz`|555701|
|61|`/shop/azzaro-wanted-tonic-eau-de-toilette-spray-1-7-oz`|`/products/azzaro-wanted-tonic-eau-de-toilette-spray-1-7-oz`|553344|
|87|`/shop/orto-parisi-seminalis-parfum-spray-unisex-1-7-oz`|`/products/orto-parisi-seminalis-parfum-spray-unisex-1-7-oz`|539721|
|90|`/shop/gucci-guilty-pour-homme-parfum-spray-3-oz`|`/products/gucci-guilty-pour-homme-parfum-spray-3-oz`|563024|
|94|`/shop/maria-candida-gentile-luberon-pure-perfume-1-oz`|`/products/maria-candida-gentile-luberon-pure-perfume-1-oz`|518394|
|95|`/shop/calvin-klein-ck-all-eau-de-toilette-spray-unisex-tester-3-4-oz`|`/products/calvin-klein-ck-all-eau-de-toilette-spray-unisex-tester-3-4-oz`|547234|
|96|`/shop/victorias-secret-just-a-kiss-eau-de-parfum-spray-3-4-oz`|`/products/victorias-secret-just-a-kiss-eau-de-parfum-spray-3-4-oz`|568896|
|100|`/shop/yves-saint-laurent-black-opium-eau-de-parfum-spray-tester-3-oz`|`/products/yves-saint-laurent-black-opium-eau-de-parfum-spray-tester-3-oz`|530519|
|107|`/shop/yves-saint-laurent-lhomme-eau-de-toilette-spray-3-4-oz`|`/products/yves-saint-laurent-lhomme-eau-de-toilette-spray-3-4-oz`|428971|
|111|`/shop/hugo-boss-baldessarini-eau-de-cologne-concentree-spray-2-5-oz`|`/products/hugo-boss-baldessarini-eau-de-cologne-concentree-spray-2-5-oz`|439949|
|116|`/shop/jennifer-lopez-live-luxe-eau-de-parfum-spray-tester-3-4-oz`|`/products/jennifer-lopez-live-luxe-eau-de-parfum-spray-tester-3-4-oz`|451335|
|117|`/shop/jesus-del-pozo-halloween-my-wish-eau-de-parfum-spray-3-4-oz`|`/products/jesus-del-pozo-halloween-my-wish-eau-de-parfum-spray-3-4-oz`|569891|
|118|`/shop/atkinsons-24-old-bond-street-triple-extract-eau-de-cologne-concentree-spray-3-3-oz`|`/products/atkinsons-24-old-bond-street-triple-extract-eau-de-cologne-concentree-spray-3-3-oz`|529909|
|119|`/shop/narciso-rodriguez-narciso-poudree-eau-de-parfum-spray-unboxed-3-oz`|`/products/narciso-rodriguez-narciso-poudree-eau-de-parfum-spray-unboxed-3-oz`|551662|
|121|`/shop/dumont-paris-dumont-nitro-intense-eau-de-parfum-spray-5-oz`|`/products/dumont-paris-dumont-nitro-intense-eau-de-parfum-spray-5-oz`|573630|
|124|`/shop/quicksilver-slopeside-eau-de-parfum-spray-3-4-oz`|`/products/quicksilver-slopeside-eau-de-parfum-spray-3-4-oz`|571752|
|126|`/shop/ahmed-al-maghribi-peachy-peach-eau-de-parfum-spray-unisex-3-4-oz`|`/products/ahmed-al-maghribi-peachy-peach-eau-de-parfum-spray-unisex-3-4-oz`|573971|
|130|`/shop/vince-camuto-terra-eau-de-toilette-spray-3-4-oz`|`/products/vince-camuto-terra-eau-de-toilette-spray-3-4-oz`|537219|
|132|`/shop/cigar-aficionado-after-shave-3-4-oz`|`/products/cigar-aficionado-after-shave-3-4-oz`|403150|
|133|`/shop/azzaro-the-most-wanted-eau-de-parfum-intense-spray-3-4-oz`|`/products/azzaro-the-most-wanted-eau-de-parfum-intense-spray-3-4-oz`|559047|
|134|`/shop/al-zaafaran-ard-al-zaafaran-fidaetak-ya-roohi-eau-de-parfum-spray-unisex-3-4-oz`|`/products/al-zaafaran-ard-al-zaafaran-fidaetak-ya-roohi-eau-de-parfum-spray-unisex-3-4-oz`|566550|
|135|`/shop/tiffany-love-eau-de-toilette-spray-1-6-oz`|`/products/tiffany-love-eau-de-toilette-spray-1-6-oz`|549396|
|136|`/shop/nicole-miller-mystique-eau-de-parfum-spray-3-4-oz`|`/products/nicole-miller-mystique-eau-de-parfum-spray-3-4-oz`|564871|
|146|`/shop/victorias-secret-bombshell-eau-de-parfum-spray-1-7-oz`|`/products/victorias-secret-bombshell-eau-de-parfum-spray-1-7-oz`|489575|
|151|`/brand/ysl`|`/brand/yves-saint-laurent`|brand alias|
|165|`/brands/calvin-klein`|`/brand/calvin-klein`|brand alias|
|170|`/brands/creed`|`/brand/creed`|brand alias|
|172|`/brands/tom-ford`|`/brand/tom-ford`|brand alias|

### Every Table URL baseline and final disposition
|Row|URL|Baseline HTTP|Final HTTP|Final Location|Disposition|
|---:|---|---:|---:|---|---|
|1|`/products/maison-alhambra-maison-alhambra-your-touch-by-maison-alhambra-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-568932|existing continuity redirect to direct200 non-sitemap target; unchanged|
|2|`/es/productos/lionel-richie-hello-eau-de-toilette-spray-unboxed-3-4-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-572661|existing continuity redirect to direct200 non-sitemap target; unchanged|
|3|`/products/calvin-klein-euphoria-by-calvin-klein-1-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|4|`/products/karl-lagerfeld-karl-lagerfeld-by-karl-lagerfeld-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-526643|existing continuity redirect to direct200 non-sitemap target; unchanged|
|5|`/es/productos/nu-parfums-black-is-black-2`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-568481|existing continuity redirect to direct200 non-sitemap target; unchanged|
|6|`/products/ahmed-al-maghribi-aayah-extrait-de-parfum-spray-1-69-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-570263|existing continuity redirect to direct200 non-sitemap target; unchanged|
|7|`/products/ariana-grande-ariana-grande-cloud-pink-by-ariana-grande-8-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|8|`/products/philosophy-amazing-grace-by-philosophy-2-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|9|`/products/kilian-voulez-vous-coucher-avec-moi-by-kilian-1-7-oz-2`|301|301|https://www.perfumeregistry.com/products/archived-sku-538947|existing continuity redirect to direct200 non-sitemap target; unchanged|
|10|`/products/banana-republic-cordovan-by-banana-republic-3-4-oz-2`|200|200|none|already-valid; unchanged|
|11|`/products/paul-sebastian-paul-sebastian-by-paul-sebastian-4-oz-3`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|12|`/products/thomas-kosmala-thomas-kosmala-no-10-desir-du-coeur-by-thomas-kosmala-3-4-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|13|`/products/sarah-jessica-parker-lovely-you-by-sarah-jessica-parker-1-7-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|14|`/products/jean-paul-gaultier-jean-paul-gaultier-scandal-by-jean-paul-gaultier-2-7-oz-2`|404|404|none|Protected family/topic overlap; retain404 and do not mutate.|
|15|`/products/hermes-terre-dhermes-by-hermes-2-5-oz-2`|200|200|none|already-valid; unchanged|
|16|`/products/elizabeth-arden-red-door-by-elizabeth-arden-1-5-oz`|200|200|none|already-valid; unchanged|
|17|`/products/aubusson-aubusson-25-by-aubusson-3-4-oz-2`|301|301|https://www.perfumeregistry.com/products/archived-sku-554881|existing continuity redirect to direct200 non-sitemap target; unchanged|
|18|`/products/calvin-klein-obsession-by-calvin-klein-6-7-oz-3`|301|301|https://www.perfumeregistry.com/products/archived-sku-533144|existing continuity redirect to direct200 non-sitemap target; unchanged|
|19|`/products/dubai-garden-dubai-garden-flower-by-dubai-garden-3-3-oz-2`|200|200|none|already-valid; unchanged|
|20|`/shop/hermes-24-faubourg-eau-de-toilette-spray-tester-3-4-oz`|404|301|https://www.perfumeregistry.com/products/hermes-24-faubourg-eau-de-toilette-spray-tester-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|21|`/products/armaf-club-de-nuit-precieux-iv-by-armaf-1-85-oz-2`|404|404|none|Protected family/topic overlap; retain404 and do not mutate.|
|22|`/products/demeter-demeter-cannabis-flower-by-demeter-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-549059|existing continuity redirect to direct200 non-sitemap target; unchanged|
|23|`/products/hamidi-hamidi-maison-luxe-gypsy-rose-by-hamidi-3-8-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-573246|existing continuity redirect to direct200 non-sitemap target; unchanged|
|24|`/products/bodycology-lavender-vanilla-fragrance-mist-spray-tester-8-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-570464|existing continuity redirect to direct200 non-sitemap target; unchanged|
|25|`/products/jeanne-arthes-most-by-jeanne-arthes-3-3-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|26|`/products/calvin-klein-obsession-eau-de-toilette-spray-unboxed-6-7-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-533144|existing continuity redirect to direct200 non-sitemap target; unchanged|
|27|`/products/4711-4711-by-4711`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|28|`/products/paloma-picasso-paloma-picasso-by-paloma-picasso-1-7-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|29|`/products/avon-perceive-cologne-spray-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-563080|existing continuity redirect to direct200 non-sitemap target; unchanged|
|30|`/products/al-malakia-al-malakia-mystery-of-love-by-al-malakia-3-3-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-570894|existing continuity redirect to direct200 non-sitemap target; unchanged|
|31|`/products/chloe-chloe-nomade-by-chloe-2-5-oz-2`|200|200|none|already-valid; unchanged|
|32|`/es/productos/nina-ricci-premier-jour-eau-de-parfum-spray-unboxed-3-4-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|33|`/es/productos/prada-paradoxe-eau-de-parfum-refillable-spray-unboxed-3-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-573292|existing continuity redirect to direct200 non-sitemap target; unchanged|
|34|`/products/lorientale-lorientale-night-de-paris-motion-by-lorientale-3-3-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|35|`/products/maison-de-lavenir-aurora-opulence-eau-de-parfum-spray-unisex-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-567605|existing continuity redirect to direct200 non-sitemap target; unchanged|
|36|`/es/productos/vera-wang-eau-de-parfum-spray-unboxed-3-4-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-458869|existing continuity redirect to direct200 non-sitemap target; unchanged|
|37|`/products/orientica-orientica-royal-amber-by-orientica-5-0-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-572687|existing continuity redirect to direct200 non-sitemap target; unchanged|
|38|`/products/calvin-klein-obsession-by-calvin-klein-6-7-oz`|200|200|none|already-valid; unchanged|
|39|`/products/christian-dior-sauvage-eau-de-parfum-spray-unboxed-6-8-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-546289|existing continuity redirect to direct200 non-sitemap target; unchanged|
|40|`/products/risala-risala-hope-by-risala-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-570010|existing continuity redirect to direct200 non-sitemap target; unchanged|
|41|`/products/maison-alhambra-b-a-d-homme-by-maison-alhambra-3-4-oz`|301|301|https://www.perfumeregistry.com/products/maison-alhambra-b-a-d-homme-eau-de-parfum-spray-3-4-oz|existing continuity redirect to direct200 non-sitemap target; unchanged|
|42|`/products/versace-dreamer-by-versace-1-7-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|43|`/products/christian-dior-miss-dior-blooming-bouquet-by-christian-dior-07-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-572060|existing continuity redirect to direct200 non-sitemap target; unchanged|
|44|`/products/al-haramain-al-haramain-le-reve-deve-white-orchid-by-al-haramain-3-33-oz-2`|200|200|none|already-valid; unchanged|
|45|`/products/chloe-new-eau-de-parfum-spray-tester-2-5-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-492970|existing continuity redirect to direct200 non-sitemap target; unchanged|
|46|`/products/jimmy-choo-ice-eau-de-toilette-spray-unboxed-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-550718|existing continuity redirect to direct200 non-sitemap target; unchanged|
|47|`/products/sarah-jessica-parker-sarah-jessica-parker-stash-by-sarah-jessica-parker-1-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|48|`/products/parfums-de-marly-althair-by-parfums-de-marly-4-2-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|49|`/products/lattafa-lattafa-teriaq-intense-by-lattafa-3-4-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|50|`/products/victorias-secret-spring-poppies-fragrance-mist-spray-tester-8-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-565673|existing continuity redirect to direct200 non-sitemap target; unchanged|
|51|`/de/products/rebelle-perfume-by-rihanna-body-mist`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|52|`/products/jimmy-choo-jimmy-choo-i-want-choo-by-jimmy-choo-1-3-oz`|200|200|none|already-valid; unchanged|
|53|`/es/productos/al-malakia-mystery-of-happiness-eau-de-parfum-spray-unboxed-3-3-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-574480|existing continuity redirect to direct200 non-sitemap target; unchanged|
|54|`/products/salvador-dali-salvador-dali-by-salvador-dali-1-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-570653|existing continuity redirect to direct200 non-sitemap target; unchanged|
|55|`/products/sapil-sapil-caresse-by-sapil-2-7-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-563686|existing continuity redirect to direct200 non-sitemap target; unchanged|
|56|`/shop/max-deville-camera-long-lasting-eau-de-toilette-spray-3-4-oz`|404|301|https://www.perfumeregistry.com/products/max-deville-camera-long-lasting-eau-de-toilette-spray-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|57|`/shop/marmol-son-icarly-click-gift-set-3-4-oz-eau-de-toilette-spray-8-oz-body-lotion`|404|301|https://www.perfumeregistry.com/products/marmol-son-icarly-click-gift-set-3-4-oz-eau-de-toilette-spray-8-oz-body-lotion|Approved exact redirect fixed; canonical direct200 target|
|58|`/shop/calvin-klein-obsession-eau-de-parfum-spray-tester-3-4-oz`|404|301|https://www.perfumeregistry.com/products/calvin-klein-obsession-eau-de-parfum-spray-tester-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|59|`/products/afnan-afnan-supremacy-not-only-intense-by-afnan-3-4-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|60|`/shop/clive-christian-crab-apple-blossom-perfume-spray-unisex-1-6-oz`|404|301|https://www.perfumeregistry.com/products/clive-christian-crab-apple-blossom-perfume-spray-unisex-1-6-oz|Approved exact redirect fixed; canonical direct200 target|
|61|`/shop/azzaro-wanted-tonic-eau-de-toilette-spray-1-7-oz`|404|301|https://www.perfumeregistry.com/products/azzaro-wanted-tonic-eau-de-toilette-spray-1-7-oz|Approved exact redirect fixed; canonical direct200 target|
|62|`/es/productos/riiffs-momento-liquid-gold-extrait-de-parfum-spray-unisex-3-4-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-574284|existing continuity redirect to direct200 non-sitemap target; unchanged|
|63|`/es/productos/jean-paul-gaultier-eau-de-parfum-spray-3-3-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-414371|existing continuity redirect to direct200 non-sitemap target; unchanged|
|64|`/products/sapil-caresse-eau-de-parfum-spray-2-7-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-563686|existing continuity redirect to direct200 non-sitemap target; unchanged|
|65|`/products/christian-dior-sauvage-by-christian-dior-3-4-oz-3`|200|200|none|already-valid; unchanged|
|66|`/products/nautica-nautica-voyage-by-nautica-3-4-oz-3`|301|301|https://www.perfumeregistry.com/products/archived-sku-500459|existing continuity redirect to direct200 non-sitemap target; unchanged|
|67|`/products/azha-azha-intisar-by-azha-3-3-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|68|`/products/christian-dior-eau-sauvage-by-christian-dior-2-5-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-464027|existing continuity redirect to direct200 non-sitemap target; unchanged|
|69|`/products/brioni-brioni-eclat-by-brioni-2-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|70|`/products/david-beckham-intimately-beckham-by-david-beckham-2-5-oz-2`|200|200|none|already-valid; unchanged|
|71|`/products/kenneth-cole-kenneth-cole-rsvp-by-kenneth-cole-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-432179|existing continuity redirect to direct200 non-sitemap target; unchanged|
|72|`/products/bois-1920-itruk-eau-de-parfum-spray-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-542162|existing continuity redirect to direct200 non-sitemap target; unchanged|
|73|`/products/sapil-sapil-elixir-of-dubai-by-sapil-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-568664|existing continuity redirect to direct200 non-sitemap target; unchanged|
|74|`/products/dark-pink-and-cyan-cotton-printed-salwar-kameez-dress-material`|404|404|none|Unrelated apparel URL; retain404.|
|75|`/products/victorinox-swiss-army-classic-sport-by-victorinox-3-4-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|76|`/products/in-full-bloom-by-kate-spade-eau-de-parfum-spray-1-oz-for-women`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|77|`/products/ajmal-ajmal-chivalry-by-ajmal-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-550589|existing continuity redirect to direct200 non-sitemap target; unchanged|
|78|`/products/ralph-lauren-ralphs-club-elixir-eau-de-parfum-spray-2-5-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-570670|existing continuity redirect to direct200 non-sitemap target; unchanged|
|79|`/products/byredo-super-cedar-eau-de-parfum-spray-unboxed-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-550776|existing continuity redirect to direct200 non-sitemap target; unchanged|
|80|`/products/moncler-le-solstice-eau-de-parfum-spray-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-573544|existing continuity redirect to direct200 non-sitemap target; unchanged|
|81|`/es/productos/azzaro-chrome-eau-de-toilette-spray-unboxed-6-8-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-489454|existing continuity redirect to direct200 non-sitemap target; unchanged|
|82|`/products/umbro-umbro-ice-by-umbro-5-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-541633|existing continuity redirect to direct200 non-sitemap target; unchanged|
|83|`/products/guerlain-idylle-by-guerlain-2-5-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-564290|existing continuity redirect to direct200 non-sitemap target; unchanged|
|84|`/products/adnan-b-adnan-noir-eau-de-toilette-spray-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-541360|existing continuity redirect to direct200 non-sitemap target; unchanged|
|85|`/products/versace-bright-crystal-by-versace-3-oz-3`|301|301|https://www.perfumeregistry.com/products/archived-sku-567315|existing continuity redirect to direct200 non-sitemap target; unchanged|
|86|`/products/ariana-grande-ari-by-ariana-grande-3-4-oz-3`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|87|`/shop/orto-parisi-seminalis-parfum-spray-unisex-1-7-oz`|404|301|https://www.perfumeregistry.com/products/orto-parisi-seminalis-parfum-spray-unisex-1-7-oz|Approved exact redirect fixed; canonical direct200 target|
|88|`/es/productos/tom-ford-cafe-rose-eau-de-parfum-spray-unisex-33-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-574302|existing continuity redirect to direct200 non-sitemap target; unchanged|
|89|`/products/michael-malul-michael-malul-west-loop-by-michael-malul-3-4-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|90|`/shop/gucci-guilty-pour-homme-parfum-spray-3-oz`|404|301|https://www.perfumeregistry.com/products/gucci-guilty-pour-homme-parfum-spray-3-oz|Approved exact redirect fixed; canonical direct200 target|
|91|`/de/products/bella-nina-ricci-perfume-by-nina-ricci-eau-de-toilette-spray`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|92|`/products/carven-carven-le-parfum-by-carven-6-7-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|93|`/products/marmol-son-glee-preppy-chic-by-marmol-son-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-540603|existing continuity redirect to direct200 non-sitemap target; unchanged|
|94|`/shop/maria-candida-gentile-luberon-pure-perfume-1-oz`|404|301|https://www.perfumeregistry.com/products/maria-candida-gentile-luberon-pure-perfume-1-oz|Approved exact redirect fixed; canonical direct200 target|
|95|`/shop/calvin-klein-ck-all-eau-de-toilette-spray-unisex-tester-3-4-oz`|404|301|https://www.perfumeregistry.com/products/calvin-klein-ck-all-eau-de-toilette-spray-unisex-tester-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|96|`/shop/victorias-secret-just-a-kiss-eau-de-parfum-spray-3-4-oz`|404|301|https://www.perfumeregistry.com/products/victorias-secret-just-a-kiss-eau-de-parfum-spray-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|97|`/products/forever-21-forever-21-vanilla-sunrise-by-forever-21-3-4-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|98|`/products/joop-joop-by-joop-4-2-oz`|200|200|none|already-valid; unchanged|
|99|`/products/maison-alhambra-coastal-pour-femme-eau-de-parfum-spray-unboxed-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-573364|existing continuity redirect to direct200 non-sitemap target; unchanged|
|100|`/shop/yves-saint-laurent-black-opium-eau-de-parfum-spray-tester-3-oz`|404|301|https://www.perfumeregistry.com/products/yves-saint-laurent-black-opium-eau-de-parfum-spray-tester-3-oz|Approved exact redirect fixed; canonical direct200 target|
|101|`/de/products/sumatera-perfume-by-coquillete-eau-de-parfum-spray`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|102|`/products/coty-lady-stetson-by-coty-1-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|103|`/brands/versace`|404|404|none|Protected family/topic overlap; retain404 and do not mutate.|
|104|`/products/demeter-cannabis-flower-cologne-spray-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-549059|existing continuity redirect to direct200 non-sitemap target; unchanged|
|105|`/es/productos/armaf-odyssey-homme-white-edition-eau-de-parfum-spray-unboxed-6-8-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-574465|existing continuity redirect to direct200 non-sitemap target; unchanged|
|106|`/products/fariis-parfum-fariis-rosalina-by-fariis-parfum-3-4-oz`|200|200|none|already-valid; unchanged|
|107|`/shop/yves-saint-laurent-lhomme-eau-de-toilette-spray-3-4-oz`|404|301|https://www.perfumeregistry.com/products/yves-saint-laurent-lhomme-eau-de-toilette-spray-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|108|`/products/roberto-vizzari-vizzari-white-eau-de-parfum-spray-unboxed-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-545631|existing continuity redirect to direct200 non-sitemap target; unchanged|
|109|`/products/air-val-international-fc-barcelona-by-air-val-international-3-4-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|110|`/products/anfar-anfar-florella-by-anfar-0-1-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|111|`/shop/hugo-boss-baldessarini-eau-de-cologne-concentree-spray-2-5-oz`|404|301|https://www.perfumeregistry.com/products/hugo-boss-baldessarini-eau-de-cologne-concentree-spray-2-5-oz|Approved exact redirect fixed; canonical direct200 target|
|112|`/products/nina-ricci-lair-du-temps-eau-de-toilette-spray-with-bird-cap-unboxed-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-498968|existing continuity redirect to direct200 non-sitemap target; unchanged|
|113|`/products/ajmal-entice-eau-de-parfum-spray-2-5-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-538915|existing continuity redirect to direct200 non-sitemap target; unchanged|
|114|`/products/revlon-charlie-blue-by-revlon-3-4-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|115|`/shop/maison-alhambra-victorioso-nero-eau-de-parfum-spray-3-4-oz`|404|404|none|Protected family/topic overlap; retain404 and do not mutate.|
|116|`/shop/jennifer-lopez-live-luxe-eau-de-parfum-spray-tester-3-4-oz`|404|301|https://www.perfumeregistry.com/products/jennifer-lopez-live-luxe-eau-de-parfum-spray-tester-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|117|`/shop/jesus-del-pozo-halloween-my-wish-eau-de-parfum-spray-3-4-oz`|404|301|https://www.perfumeregistry.com/products/jesus-del-pozo-halloween-my-wish-eau-de-parfum-spray-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|118|`/shop/atkinsons-24-old-bond-street-triple-extract-eau-de-cologne-concentree-spray-3-3-oz`|404|301|https://www.perfumeregistry.com/products/atkinsons-24-old-bond-street-triple-extract-eau-de-cologne-concentree-spray-3-3-oz|Approved exact redirect fixed; canonical direct200 target|
|119|`/shop/narciso-rodriguez-narciso-poudree-eau-de-parfum-spray-unboxed-3-oz`|404|301|https://www.perfumeregistry.com/products/narciso-rodriguez-narciso-poudree-eau-de-parfum-spray-unboxed-3-oz|Approved exact redirect fixed; canonical direct200 target|
|120|`/es/productos/assala-prime-fakhama-eau-de-parfum-spray-tester-3-3-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-571036|existing continuity redirect to direct200 non-sitemap target; unchanged|
|121|`/shop/dumont-paris-dumont-nitro-intense-eau-de-parfum-spray-5-oz`|404|301|https://www.perfumeregistry.com/products/dumont-paris-dumont-nitro-intense-eau-de-parfum-spray-5-oz|Approved exact redirect fixed; canonical direct200 target|
|122|`/products/giorgio-beverly-hills-red-by-giorgio-beverly-hills-3-oz-2`|200|200|none|already-valid; unchanged|
|123|`/products/estee-lauder-beautiful-by-estee-lauder-1-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|124|`/shop/quicksilver-slopeside-eau-de-parfum-spray-3-4-oz`|404|301|https://www.perfumeregistry.com/products/quicksilver-slopeside-eau-de-parfum-spray-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|125|`/products/sisley-soir-dorient-by-sisley-1-7-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-533852|existing continuity redirect to direct200 non-sitemap target; unchanged|
|126|`/shop/ahmed-al-maghribi-peachy-peach-eau-de-parfum-spray-unisex-3-4-oz`|404|301|https://www.perfumeregistry.com/products/ahmed-al-maghribi-peachy-peach-eau-de-parfum-spray-unisex-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|127|`/products/moschino-moschino-toy-2-by-moschino-1-7-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|128|`/products/marc-ecko-ecko-by-marc-ecko-3-4-oz`|200|200|none|already-valid; unchanged|
|129|`/products/le-bonheur-le-bonheur-xi-black-cavalier-by-le-bonheur-3-4-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|130|`/shop/vince-camuto-terra-eau-de-toilette-spray-3-4-oz`|404|301|https://www.perfumeregistry.com/products/vince-camuto-terra-eau-de-toilette-spray-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|131|`/products/creed-spring-flower-by-creed-1-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|132|`/shop/cigar-aficionado-after-shave-3-4-oz`|404|301|https://www.perfumeregistry.com/products/cigar-aficionado-after-shave-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|133|`/shop/azzaro-the-most-wanted-eau-de-parfum-intense-spray-3-4-oz`|404|301|https://www.perfumeregistry.com/products/azzaro-the-most-wanted-eau-de-parfum-intense-spray-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|134|`/shop/al-zaafaran-ard-al-zaafaran-fidaetak-ya-roohi-eau-de-parfum-spray-unisex-3-4-oz`|404|301|https://www.perfumeregistry.com/products/al-zaafaran-ard-al-zaafaran-fidaetak-ya-roohi-eau-de-parfum-spray-unisex-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|135|`/shop/tiffany-love-eau-de-toilette-spray-1-6-oz`|404|301|https://www.perfumeregistry.com/products/tiffany-love-eau-de-toilette-spray-1-6-oz|Approved exact redirect fixed; canonical direct200 target|
|136|`/shop/nicole-miller-mystique-eau-de-parfum-spray-3-4-oz`|404|301|https://www.perfumeregistry.com/products/nicole-miller-mystique-eau-de-parfum-spray-3-4-oz|Approved exact redirect fixed; canonical direct200 target|
|137|`/products/swiss-arabian-swiss-arabian-musk-07-by-swiss-arabian-1-7-oz-2`|301|301|https://www.perfumeregistry.com/products/archived-sku-564421|existing continuity redirect to direct200 non-sitemap target; unchanged|
|138|`/products/clinique-happy-by-clinique-1-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-413911|existing continuity redirect to direct200 non-sitemap target; unchanged|
|139|`/shop/hugo-boss-ck-everyone-eau-de-toilette-spray-1-6-oz`|404|404|none|Catalog attribution conflicts with name context (Hugo Boss / CK Everyone); no inferred correction or redirect.|
|140|`/products/swiss-arabian-casablanca-by-swiss-arabian-3-4-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|141|`/es/productos/byredo-super-cedar-eau-de-parfum-spray-unboxed-3-4-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-550776|existing continuity redirect to direct200 non-sitemap target; unchanged|
|142|`/products/arabiyat-arabiyat-sugar-lemon-sorbet-by-arabiyat-3-4-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|143|`/de/products/entebaa-perfume-by-rasasi-eau-de-parfum-spray`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|144|`/products/yardley-london-english-rose-yardley-body-mist-spray-tester-6-8-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-564559|existing continuity redirect to direct200 non-sitemap target; unchanged|
|145|`/products/coach-love-eau-de-parfum-spray-red-packaging-unboxed-1-7-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-570593|existing continuity redirect to direct200 non-sitemap target; unchanged|
|146|`/shop/victorias-secret-bombshell-eau-de-parfum-spray-1-7-oz`|404|301|https://www.perfumeregistry.com/products/victorias-secret-bombshell-eau-de-parfum-spray-1-7-oz|Approved exact redirect fixed; canonical direct200 target|
|147|`/products/al-haramain-al-haramain-farasha-by-al-haramain-0-41-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-570842|existing continuity redirect to direct200 non-sitemap target; unchanged|
|148|`/es/productos/victorias-secret-love-is-heavenly-eau-de-parfum-spray-1-7-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-537952|existing continuity redirect to direct200 non-sitemap target; unchanged|
|149|`/products/valentino-valentino-donna-by-valentino-1-7-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-535872|existing continuity redirect to direct200 non-sitemap target; unchanged|
|150|`/es/productos/versace-pour-homme-eau-de-toilette-spray-unboxed-3-4-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-497616|existing continuity redirect to direct200 non-sitemap target; unchanged|
|151|`/brand/ysl`|404|301|https://www.perfumeregistry.com/brand/yves-saint-laurent|Approved exact redirect fixed; canonical direct200 target|
|152|`/products/versace-bright-crystal-absolu-by-versace-3-oz`|200|200|none|already-valid; unchanged|
|153|`/es/productos/lapidus-sensual-hero-eau-de-toilette-spray-tester-3-33-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-570086|existing continuity redirect to direct200 non-sitemap target; unchanged|
|154|`/products/adnan-b-adnan-noir-by-adnan-b-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-541360|existing continuity redirect to direct200 non-sitemap target; unchanged|
|155|`/products/hamidi-maison-luxe-gypsy-rose-parfum-spray-unboxed-3-8-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-573246|existing continuity redirect to direct200 non-sitemap target; unchanged|
|156|`/products/jacomo-de-jacomo-eau-de-parfum-spray-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-426311|existing continuity redirect to direct200 non-sitemap target; unchanged|
|157|`/products/paco-rabanne-1-million-royal-parfum-spray-6-8-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-569574|existing continuity redirect to direct200 non-sitemap target; unchanged|
|158|`/products/armaf-special-amber-oud-parfum-spray-unboxed-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-574464|existing continuity redirect to direct200 non-sitemap target; unchanged|
|159|`/products/acqua-di-parma-acqua-di-parma-peonia-nobile-by-acqua-di-parma-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-535320|existing continuity redirect to direct200 non-sitemap target; unchanged|
|160|`/products/maison-alhambra-maison-alhambra-avant-silk-by-maison-alhambra-3-4-oz-2`|404|404|none|Protected family/topic overlap; retain404 and do not mutate.|
|161|`/products/moschino-cheap-chic-by-moschino-3-4-oz`|200|200|none|already-valid; unchanged|
|162|`/products/lancome-la-vie-est-belle-by-lancome-3-4-oz`|200|200|none|already-valid; unchanged|
|163|`/de/products/joseph-abboud-cologne-by-euroitalia-mini-edt`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|164|`/products/burberry-burberry-london-new-by-burberry-1-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-424688|existing continuity redirect to direct200 non-sitemap target; unchanged|
|165|`/brands/calvin-klein`|404|301|https://www.perfumeregistry.com/brand/calvin-klein|Approved exact redirect fixed; canonical direct200 target|
|166|`/products/pascal-morabito-red-amber-eau-de-toilette-spray-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-539237|existing continuity redirect to direct200 non-sitemap target; unchanged|
|167|`/products/ralph-lauren-polo-sport-by-ralph-lauren-4-2-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|168|`/products/azzaro-mademoiselle-eau-de-toilette-spray-1-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-564666|existing continuity redirect to direct200 non-sitemap target; unchanged|
|169|`/products/coach-coach-platinum-by-coach-3-3-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-542703|existing continuity redirect to direct200 non-sitemap target; unchanged|
|170|`/brands/creed`|404|301|https://www.perfumeregistry.com/brand/creed|Approved exact redirect fixed; canonical direct200 target|
|171|`/es/productos/christina-aguilera-eau-de-parfum-spray-unboxed-2-5-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-549439|existing continuity redirect to direct200 non-sitemap target; unchanged|
|172|`/brands/tom-ford`|404|301|https://www.perfumeregistry.com/brand/tom-ford|Approved exact redirect fixed; canonical direct200 target|
|173|`/es/productos/halston-z-14-hair-body-wash-3-4-oz`|301|301|https://www.perfumeregistry.com/es/productos/archived-sku-567418|existing continuity redirect to direct200 non-sitemap target; unchanged|
|174|`/products/paco-rabanne-1-million-night-elixir-by-paco-rabanne-3-4-oz`|301|301|https://www.perfumeregistry.com/products/paco-rabanne-1-million-night-elixir-parfum-elixir-spray-3-4-oz|existing continuity redirect to direct canonical200; unchanged|
|175|`/products/escentric-molecules-escentric-01-by-escentric-molecules-1-05-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|176|`/de/products/roja-enigma-cologne-by-roja-parfums-extrait-de-parfum-spray`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|177|`/products/versace-versace-eros-flame-by-versace-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-544913|existing continuity redirect to direct200 non-sitemap target; unchanged|
|178|`/products/paco-rabanne-black-xs-eau-de-parfum-spray-unboxed-2-7-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-548093|existing continuity redirect to direct200 non-sitemap target; unchanged|
|179|`/products/assala-prime-fakhama-eau-de-parfum-spray-tester-3-3-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-571036|existing continuity redirect to direct200 non-sitemap target; unchanged|
|180|`/products/carolina-herrera-ch-sport-by-carolina-herrera-3-4-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|181|`/products/al-zaafaran-ard-al-zaafaran-bab-al-hamra-by-al-zaafaran-3-4-oz-2`|200|200|none|already-valid; unchanged|
|182|`/products/roja-parfums-roja-elysium-pour-homme-eau-intense-by-roja-parfums-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-573755|existing continuity redirect to direct200 non-sitemap target; unchanged|
|183|`/products/moschino-moschino-toy-2-bubble-gum-by-moschino-1-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|184|`/products/al-haramain-al-haramain-le-reve-deve-white-orchid-by-al-haramain-3-33-oz`|200|200|none|already-valid; unchanged|
|185|`/products/arabian-crest-yaar-eau-de-parfum-spray-unisex-tester-3-4-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-571673|existing continuity redirect to direct200 non-sitemap target; unchanged|
|186|`/products/calvin-klein-obsession-by-calvin-klein-3-4-oz-3`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|187|`/products/goldfield-banks-goldfield-banks-wood-infusion-by-goldfield-banks-3-4-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|188|`/products/coach-coach-by-coach-3-3-oz-2`|200|200|none|already-valid; unchanged|
|189|`/products/hermes-eau-des-merveilles-bleue-by-hermes-3-4-oz-2`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|190|`/de/products/hayari-only-for-her-perfume-by-hayari-eau-de-parfum-spray`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|191|`/products/christina-aguilera-eau-de-parfum-spray-unboxed-2-5-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-549439|existing continuity redirect to direct200 non-sitemap target; unchanged|
|192|`/products/antonio-banderas-blue-seduction-deodorant-spray-5-1-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-557332|existing continuity redirect to direct200 non-sitemap target; unchanged|
|193|`/products/burberry-her-parfum-spray-1-oz`|301|301|https://www.perfumeregistry.com/products/archived-sku-573505|existing continuity redirect to direct200 non-sitemap target; unchanged|
|194|`/products/hugo-boss-hugo-deep-red-eau-de-parfum-spray-tester-3-oz`|404|404|none|Unregistered/unsupported external URL; no verified exact target; retain404, no fuzzy replacement.|
|195|`/products/perry-ellis-360-purple-body-mist-tester-8-oz`|200|200|none|already-valid; unchanged|
|196|`/products/dana-loves-baby-soft-whisper-soft-body-mist-spray-2-5-oz`|200|200|none|already-valid; unchanged|

## All140 supplied Position>50 rows
140rows/139unique queries are retained without merging duplicate metrics. Solar Blaze rows61and119 differ in supplied GSC impressions; both remain as supplied. Row85 has no GSC impressions and no paid signal, so its threshold qualification is unknown, not fabricated. All GSC clicks0 are user supplied, not independently measured. No landing-URL export exists; unknown active-click URLs cannot be certified. Protected/previously covered routes must remain untouched. Moving under30 is an optimization goal, not a guarantee or measured gain.

The initial review dispositions below are retained verbatim as requested. Approval was narrowed to routing only: eligible rows were not used to justify any additional content edit. No production query changes have been made.

|Row|Query|GSC position|GSC impressions|GSC clicks|Paid impressions|Paid clicks|Disposition|
|---:|---|---:|---:|---:|---:|---:|---|
|1|winter fragrances for women|76.85|26|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|2|pdm althair|90.35|20|0|12|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|3|dune perfume|85.95|19|0|8|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|4|elizabeth taylor perfumes list|88.67|18|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|5|tom ford perfumes|66.71|14|0|3|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|6|dior dune|69.38|13|0|4|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|7|mis perfumes|66.85|13|0|0|0|Ambiguous intent, unsupported commercial/edition claim or entity; no inferred facts. Untouched.|
|8|calvin klein perfume|57.08|12|0|24|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|9|hermes fragrance|56.55|11|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|10|victoria secret profumo pure seduction|60.82|11|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|11|jimmy choo i want choo|62.89|9|0|24|1|Already supported in PR206; unchanged.|
|12|cologne|66.33|9|0|13|1|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|13|parfums de marly althair|88.11|9|0|13|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|14|winter cologne|62.11|9|0|2|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|15|christian dior fragrances|80.67|9|0|1|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|16|jo malone vainilla|52.78|9|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|17|limited edition perfume|57.89|9|0|0|0|Ambiguous intent, unsupported commercial/edition claim or entity; no inferred facts. Untouched.|
|18|pure platinum|58.33|9|0|0|0|Ambiguous intent, unsupported commercial/edition claim or entity; no inferred facts. Untouched.|
|19|oriental spicy perfume|60.67|9|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|20|longest lasting summer fragrance|64.89|9|0|0|0|No verified wear ranking; retained factual guide evidence only. No new longevity claim.|
|21|black perry|65.44|9|0|0|0|Ambiguous intent, unsupported commercial/edition claim or entity; no inferred facts. Untouched.|
|22|oriental spicy perfumes|70.78|9|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|23|jimmy choo by jimmy choo|78.22|9|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|24|cristiano ronaldo cologne|66.25|8|0|8|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|25|missoni perfume|66|8|0|7|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|26|colognes|60.38|8|0|1|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|27|english laundry midnight gold|60.5|8|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|28|dolce and gabbana dg vibe womens sale|62|8|0|0|0|Ambiguous intent, unsupported commercial/edition claim or entity; no inferred facts. Untouched.|
|29|how to spot fake cologne|75.38|8|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|30|how to spot fake perfume|82.25|8|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|31|unisex fragrance|101.5|8|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|32|tom ford tuscan leather|77.71|7|0|16|1|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|33|swiss arabian shaghaf oud|72.71|7|0|9|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|34|herod parfums de marly|82.14|7|0|9|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|35|shaghaf oud|63.14|7|0|5|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|36|mind games checkmate|61.86|7|0|4|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|37|jovan musk perfume|52.29|7|0|1|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|38|ciao men perfume|60.43|7|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|39|modern poet michael malul london|68.43|7|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|40|best long lasting summer cologne|69.29|7|0|0|0|No verified wear ranking; retained factual guide evidence only. No new longevity claim.|
|41|spicy oriental perfumes|71|7|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|42|best seductive date night perfume for women|74|7|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|43|naxos xerjoff|66.33|6|0|45|1|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|44|nitro elixir|77.33|6|0|18|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|45|althair cologne|77.5|6|0|6|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|46|valentina green|75.17|6|0|2|0|Ambiguous intent, unsupported commercial/edition claim or entity; no inferred facts. Untouched.|
|47|unisex perfume|97.33|6|0|1|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|48|guerlain shalimar|53.33|6|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|49|the house of risala|54.83|6|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|50|inspired by perfume list|56.67|6|0|0|0|Ambiguous intent, unsupported commercial/edition claim or entity; no inferred facts. Untouched.|
|51|philosophy ballet rose|58.17|6|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|52|the perfume directory llc|58.33|6|0|0|0|Ambiguous intent, unsupported commercial/edition claim or entity; no inferred facts. Untouched.|
|53|demeter laundromat perfume|60.67|6|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|54|bello rabelo|70|6|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|55|tom ford wholesale|71.5|6|0|0|0|Ambiguous intent, unsupported commercial/edition claim or entity; no inferred facts. Untouched.|
|56|unisex fragrances|87.83|6|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|57|how can you tell if perfume is fake|89.33|6|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|58|hawas elixir|85.4|5|0|56|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|59|elizabeth taylor perfume|64.8|5|0|39|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|60|liquid brun limited edition|64.2|5|0|38|0|Ambiguous intent, unsupported commercial/edition claim or entity; no inferred facts. Untouched.|
|61|solar blaze cologne|60.6|5|0|25|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|62|perfumes versace|93.2|5|0|13|2|Protected/adjacent winning family; untouched.|
|63|parfums de marly carlisle|77.4|5|0|5|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|64|pure poison dior|82.6|5|0|5|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|65|armani cologne|59.8|5|0|4|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|66|pdm carlisle|77.2|5|0|4|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|67|falak perfume|67|5|0|3|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|68|reef 11 perfume|61.8|5|0|2|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|69|nitro elixir dumont|67.2|5|0|2|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|70|atelier des ors crepuscule des ames|54.4|5|0|1|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|71|missoni cologne|64.4|5|0|1|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|72|calvin klein cologne|66|5|0|1|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|73|afnan supremacy collectors edition|69.6|5|0|1|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|74|summer colognes|51.8|5|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|75|creed perfume & cologne|53.2|5|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|76|lovely lights sarah jessica parker price|54|5|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|77|best unisex signature niche perfume|55.4|5|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|78|best long lasting summer fragrance|56.4|5|0|0|0|No verified wear ranking; retained factual guide evidence only. No new longevity claim.|
|79|noctem arabs gritti|58.2|5|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|80|tom ford scents|58.6|5|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|81|original bvlgari omnia amethyste|63.4|5|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|82|bois 1920 oltremare|64|5|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|83|best niche unisex fragrances|64.6|5|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|84|designer cologne|66.8|5|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|85|best long lasting men's summer fragrance|69.2|Not supplied|0|0|0|Threshold not verifiable: GSC impressions missing; no qualifying paid signal. Untouched.|
|86|carolina herrera good girl jasmine absolute eau de parfum|70|5|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|87|long lasting summer cologne|72|5|0|0|0|No verified wear ranking; retained factual guide evidence only. No new longevity claim.|
|88|unisex perfumes|93.6|5|0|0|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|89|ysl perfume|57.5|4|0|651|4|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|90|afnan supremacy collector's edition|94.5|4|0|62|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|91|cr7 perfume|52.25|4|0|59|1|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|92|maison francis kurkdjian|58.75|4|0|57|0|Protected/adjacent winning family; untouched.|
|93|gucci perfume|53.5|4|0|54|1|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|94|giorgio armani cologne|61.75|4|0|13|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|95|althair|93.5|4|0|12|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|96|reef 11|65|4|0|5|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|97|creed perfume|62.67|3|0|190|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|98|xerjoff naxos|52.33|3|0|85|1|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|99|myslf le parfum|63|3|0|62|1|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|100|banana republic linen vetiver|68.33|3|0|15|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|101|shagaf oud|62.33|3|0|12|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|102|amazing grace perfume|50.67|3|0|10|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|103|baraonda nasomatto|55|3|0|8|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|104|bora bora cologne|56.33|3|0|8|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|105|games of spades full house|58.33|3|0|6|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|106|chrome body spray|60|3|0|6|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|107|roja diaghilev|80|3|0|6|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|108|prada perfume|52.5|2|0|430|2|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|109|lancome perfume|62|2|0|260|3|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|110|paco rabanne|53.5|2|0|113|1|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|111|tom ford fucking fabulous|57|2|0|110|4|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|112|yves saint laurent perfume|65|2|0|73|1|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|113|ronaldo cologne|63.5|2|0|61|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|114|latafa|73|2|0|39|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|115|ameerat al arab|81|2|0|38|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|116|dior cologne|52|2|0|30|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|117|paco rabanne perfume|77|2|0|30|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|118|armani perfume|75.5|2|0|28|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|119|solar blaze cologne|60.6|2|0|25|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|120|naxos perfume|73|2|0|22|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|121|coach sunset dreams|69.5|2|0|19|0|Protected/adjacent winning family; untouched.|
|122|sangria perfume michael malul|75|2|0|19|2|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|123|game of spades bonus|51|2|0|16|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|124|dolce & gabbana intenso|53|2|0|14|1|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|125|forever 21 perfume vanilla sunrise|73|2|0|9|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|126|aether extrait|52.5|2|0|8|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|127|coach perfumes|61|2|0|8|0|Protected/adjacent winning family; untouched.|
|128|lancome la vie est belle perfume|73.5|2|0|8|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|129|lutfah light in the heart|51|2|0|7|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|130|oxford row michael malul|72|2|0|7|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|131|elysia perfume|67|2|0|6|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|132|white shoulders|69.5|2|0|6|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|133|zimaya inekas luna|59.5|2|0|5|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|134|thomas kosmala no 5|66.5|2|0|5|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|135|safa perfume|70.5|2|0|5|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|136|swiss arabian oud|75|2|0|5|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|137|coach sunset|80|2|0|5|0|Protected/adjacent winning family; untouched.|
|138|althair perfume|80.5|2|0|5|0|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|139|black opium le parfum|65.5|2|0|2|1|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|
|140|celerio epic|63|2|0|1|1|Eligible for conservative exact-catalog/guide-gap review; no landing URL mapping, no production changes yet.|

## Guardrails and verification plan
Keep original1,376canonical protected-family initial HTML byte-identical; explicit Rose Rush URLs untouched. Preserve25,004canonicals/12,502perlanguage/fourshards,210,003baselinehistoricalpatterns,23pins,Worker/analytics/consent boundaries,commerce/auth/admin/Shorts,88,893-byte PDP config. No paid indexing. Notes remain Not verified / No verificadas; no concentration-only wear ranking, batch-code authenticity proof, inferred size conversion or Product/FAQ mismatch. Free US shipping at $50.00+;$7.95 under $50.00.

The approved plan was scoped units/Chromium, then one uninterrupted clean build and strictly sequential full release audits, followed by draft PR. Executed results are recorded below.

## Approved implementation and scoped verification
Only one exact inline32path allowlist is added to the Worker after existing host normalization, before normal routing. Only GET/HEAD can match; targets are literal canonical paths, queries preserved verbatim, no wildcard or SKU inference. The precise block and its SHA256 are recorded in scripts/data/cycle96-worker-allowlist.json. Exact removal restores the complete merged PR206 Worker SHA256; all legacy boundary restorations retain their original baseline hashes.

Scoped unit/boundary regression18/18; focused Cycle96 units3/3. Direct Worker HTTP checks64/64; nonGET/case/slash/suffix/encoded-path parity288/288;64canonical-destination Chromium views390/1440 passed. An initial mocked-redirect browser navigation encountered a connection-closed fixture error; redirects are independently checked by direct Worker HTTP and Chromium checks the canonical destinations using retained PR206 assets. No production assertion was relaxed and no clean build was consumed during scoped checks. Final fresh-build audits passed; see final results below.

## Final release results
One uninterrupted clean production build followed by strictly sequential audits: PASS. No postbuild production edits or replacement build.
- All25,004canonical URLs direct200,12,502/language,fourshards,reciprocal hreflang;zero slug changes.
- 4,795,717initial HTML anchors /25,030unique targets;zero malformed/public internal redirect targets. This is an initial-HTML transport inventory, not an external live or site-wide hydrated crawl.
- All210,003historical/variant continuity patterns passed;the32newexact entries audited separately without expanding or weakening that baseline.
- Mobile/desktop194route/viewports and retained PDP16checks;all cumulative Cycle81–95 content checks passed.
- All1,376protected canonical initial HTML responses byte-identical;all256prepared merchant/PDP artifact files unchanged. Current schemas and visible identities preserved.
- All32redirects verified with GET and HEAD (64checks), plus288nonGET/near-match negative parity checks. All196Table URLs verified against baseline:22direct200,118redirects to direct200(33canonical targets/85existing archive-reference targets),56remaining404unchanged. Exactly32rows changed.
- All23pinned hashes;Worker/analytics/consent,commerce/auth/admin/Shorts boundaries passed;PDPstartup config88,893bytes. Exact96block reversal restores the merged PR206Worker;all previous boundary hashes retained.
- All140query input/review rows remain unchanged (139unique queries,missing row85impressions and both Solar Blaze rows retained). Positionunder30 remains a goal;no fresh ranking or traffic measurement.
- Separate CI safety tier560/560 passed,zero failures/skips,no production rebuild;all26,063original hashes/localHEAD/rawindex preserved;all140query input/disposition rows byte-unchanged. Draft PR publication follows.

The scoped mocked-redirect browser fixture error is retained in cycle96-allowlist-scoped-initial.log. It did not consume a clean build. HTTP redirect assertions and canonical-destination Chromium checks passed separately; no production-response failure is inferred from that fixture error.
