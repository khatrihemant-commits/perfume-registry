# 27-brand bilingual question-led guide expansion

## Scope

Foundation: main merge `54d37f377c31b0b81f81e82d804cc9155078af31` (PR #83), verified against fetched main. Work branch: `arena/1660c4bc-perfume-registry`.

All 27 requested brands have an independently written eight-answer English article and a separate manually authored Spanish counterpart: **54 new standalone HTML pages**, 216 answers per language. The supplied outlines were research leads, not verified source material. Articles do not copy forum prose or competitor retailer guides.

The authoritative article objects remain in `assets/config.js`; exact translations are in `assets/spanish-ui-overrides.json`. The maintenance manifest `scripts/brand-question-guide-manifest.json` enumerates all 27 brands, canonical pairs, primary references, catalog brand spelling and selected SKU IDs. The normal generators produce English/Spanish HTML and discovery assets; ignored `public/` build output is not the source of truth.

Each article separates exact edition descriptions from preference decisions, performance uncertainty, format or packaging checks and commercial catalog examples. Sources support their specifically identified descriptions, not every SKU or assertion about a house. Manufacturer marketing does not become controlled wear evidence, universal compliments, allergy safety, ingredient-cost analysis or independent authenticity certification.

## Editorial decisions

- No fixed wear-hour ranges, guaranteed office safety, universally liked blind buys or current worldwide sales leaders. No invented surveys, hands-on trials, measured clone percentages or formula equivalence.
- Bright Crystal EDT has its own floral reference; Eros versions and Crystal Noir concentrations cannot inherit one another’s descriptions. A Medusa logo, bottle weight or code cannot certify authenticity.
- YSL Libre EDP and Black Opium EDP are described separately. Opium is not treated as merely an older coffee-floral Black Opium. Application follows the actual package, not a universal pulse-point performance formula.
- Chanel N°5 EDP is distinct from its other formats. Notes do not establish nut exclusion; the cited sprays include alcohol, which does not characterize every body product. Portable refills do not fit every standard bottle, and engraving is not promised by this store.
- Baccarat Rouge EDP/Extrait are distinct; almond and ambergris accords do not certify food content or animal materials. Official sample offers do not become this store’s services. No global color-change or counterfeit diagnosis from color alone.
- Delina and Althaïr references support rose/fruit versus vanilla/spice directions. No universal Marly expiry rule, celebrity endorsement or body-cream-to-perfume performance inference.
- Armaf and Afnan comparisons remain subjective; no unverified marketing-cost explanation, maceration ritual or fixative-based hour guarantee. The old Afnan 9PM/YSL Y equivalence was removed from the existing hub answer.
- New Light Blue EDP references are not conflated with Eau Intense. Men’s and women’s The One references remain distinct. Higher collection positioning does not prove Velvet quality superiority.
- Goddess EDP, Intense and Parfum are distinct; its refill claim does not extend to every Burberry bottle. Gucci Bloom EDP’s floral reference is not applied to every Flora or Guilty version.
- Prada Paradoxe/Intense descriptions and refill systems are checked separately; hypothetical or newly mentioned names do not establish launch facts or stock. A packaging comparison is not a lifecycle certification.
- Acqua di Giò is not Acqua di Gioia. Acqua di Giò Parfum’s current refill statement is not extended automatically to every older bottle. Armani sub-lines are not wearer-age rules, and an unverified release name is not adopted as fact.
- Catalog Paco Rabanne naming and current Rabanne branding are not themselves authentication evidence. 1 Million EDT does not supply every flanker’s formula or guarantee that an assumed EDP is an upgrade.
- Flowerbomb/Spicebomb flankers remain separate. Missing codes do not explain provenance, and decoded stock is not endorsed. Age labels and headache claims are not recommendations or safety evidence.
- Omnia Crystalline EDT has a manufacturer-described floral/woody accord structure, not an unverified tea ingredient claim. An Aqva spelling/concentration error in the old Bvlgari hub was qualified.
- Very Good Girl uses the official redcurrant/lychee/rose reference, not a cherry/almond description transferred from another flanker. Stiletto design is separate from gift preference or handling ease.
- Current L’Interdit EDP cannot identify every vintage bottle. Gentleman suffixes are retained, and an underappreciated reputation is not a quality measure.
- Jo Malone Cologne/Cologne Intense labels do not establish a tested hourly scale. Pairing suggestions are suggestions, not necessary purchases or allergy assurances. Home formats are not skin perfume.
- Gold Couture’s gourmand description is not applied to every Viva La Juicy. Playful packaging does not restrict age or guarantee the supplied accessories.
- Lancôme original La Vie Est Belle/Idôle references do not describe all flankers. Refillable packaging must be checked on the actual bottle. Manufacturer compliment guarantees are not repeated as verified results.
- Explorer does not inherit an Aventus pineapple/birch description. Legend suffixes identify different choices, and official sensitive-skin marketing is not individual clinical certification.
- Nautica Voyage’s official green/apple/aquatic description does not prove a universal nonoffensive scent, a live $12–$20 price or a replacement for hygiene after exercise.
- Ralph’s Club EDP is separate from Parfum/New York. A missing Lauren listing does not prove manufacturer discontinuation. No generic Polo or concentration-based hour guarantee.
- Quatre’s jewelry design does not establish perfume identity. A women’s Quatre EDP description is not transferred to our EDT card; historic civet/ambergris notes do not prove current animal materials.
- BOSS Bottled EDT has its own apple/cinnamon/wood reference. HUGO and BOSS Bottled are not one family; Parfum is not assumed to be the original with extra strength.
- Mancera Cedrat Boisé and Amore Caffè references are distinct. Niche is not natural-ingredient certification; large bottles do not automatically provide personal value. Founder/perfumer and sister-house claims were not repeated without independent verification.
- Montale’s aluminum rationale is attributed to the manufacturer, not presented as heat-proof storage or a guarantee of improvement by aging. Intense Café and Arabians Tonka are distinct; an opaque bottle cannot by itself establish fill volume.

## Catalog and route boundaries

Selected **85 unique actual catalog products**, with no invented SKU or purchase URL. Discussion of another reference does not imply inventory. Notably, Hypnôse, original Idôle EDP, Supremacy Not Only Intense and Turathi Blue were not matched as normal catalog selections; actual listings such as Trésor, Idôle Peach ’N Roses, Supremacy Silver and Turathi Brown were selected instead. A BOSS Bottled Parfum selection does not imply stock of the original EDT discussed in the manufacturer reference. A broad matcher was tightened rather than using Bottled Night as the original.

Catalog brand aliases are explicit: `Lancome`, `Mont Blanc`, both case variants of `Parfums de Marly`, and `Paco Rabanne`. Catalog identity does not verify that an older bottle matches a new manufacturer formula.

Nineteen requested brands already have canonical hubs. Parfums de Marly, Viktor & Rolf, Jo Malone, Juicy Couture, Lancôme, Nautica, Ralph Lauren and Boucheron do not; their CTAs lead to the existing shop, with precise own product links in the article. No nonexistent brand hubs were added. Spanish links use Spanish destinations, including product paths and the shop; external primary-source links retain their original publisher language.

## FAQ ownership and limitations

Preserved every existing brand question: 24 canonical owners and 120 questions, including the nonenumerable MFK alias behavior. Rewrote 95 answers only within the 19 requested existing owners, with exact Spanish overrides and regenerated Worker data. The other five owners were not changed. No new article repeats an existing question exactly; audit reports zero exact within-page or cross-page duplicates.

All 191 pre-existing config guide objects were compared against the branch baseline and preserved unchanged; the three legacy articles are untouched. Existing 184-guide factual-review and 115-template-candidate backlog remains. Shared rendering, navigation and editorial-method boilerplate are not unique prose claims. Local paragraph comparison is not an external plagiarism check, and Spanish has no independent native-speaker certification. This work is not a full review of every older hub or site statement.

## Final local validation

- `npm test --prefix scripts`: **135/135 passed**, including 27 bilingual page checks, prose/question/route uniqueness, version/safety/stock boundaries and all 95 translated hub answer checks.
- `bash build.sh`: passed with 221 English and 221 Spanish guides, 37 focused content-reviewed guides, 442 canonical guide URLs checked in both XML sitemap files, and 24-brand directory across 11,807 HTML files.
- Guide collector: **4,357 strings**, zero missing dictionary/override entries. Repeat synchronization gives identical shards and Spanish sitemap.
- All **22,777 unrelated non-guide/non-listing shard records** unchanged against baseline. Both language canonicals and alternates remain in discovery; `/sitemap` retains its XML redirect.
- New FAQ synchronization tests caught and corrected an initial overly broad text replacement that could affect older guide copies. Final code serializes only the canonical FAQ map, with original guides verified unchanged. Early failed tests are not represented as final results.
- Generated deployment timestamp restored before commit. Local tests/build do not establish deployed availability, indexing, search ranking, rich results or AI citations. No merge authorization yet for this expansion.

## Exact route, SKU and primary-reference inventory

### Versace

- English: `/guides/versace-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-versace-preguntas-y-como-elegir`
- Shopping destination: `/brand/versace`
- Actual catalog selections:
  - `427251`: Versace Bright Crystal Eau De Toilette Spray 3 oz
  - `420446`: Versace Crystal Noir Eau De Parfum Spray 3 oz
  - `439640`: Versace Man Eau Fraiche Eau De Toilette Spray (Blue) 3.4 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.versace.com/us/en/women/accessories/fragrances-body-care/bright-crystal/SET_Fragrances_BrightCrystal.html

### Yves Saint Laurent

- English: `/guides/yves-saint-laurent-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-yves-saint-laurent-preguntas-y-como-elegir`
- Shopping destination: `/brand/yves-saint-laurent`
- Actual catalog selections:
  - `547531`: Yves Saint Laurent Libre Eau De Parfum Spray 3 oz
  - `517436`: Yves Saint Laurent Black Opium Eau De Parfum Spray 3 oz
  - `546045`: Yves Saint Laurent Y Eau De Parfum Spray 3.3 oz
  - `400105`: Yves Saint Laurent Opium Eau De Toilette Spray 3.3 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.yslbeautyus.com/fragrance/womens-fragrances/libre/libre-eau-de-parfum/109YSL.html
  - https://www.yslbeautyus.com/fragrance/womens-fragrances/black-opium/black-opium-eau-de-parfum/252YSL.html

### Chanel

- English: `/guides/chanel-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-chanel-preguntas-y-como-elegir`
- Shopping destination: `/brand/chanel`
- Actual catalog selections:
  - `532708`: Chanel Coco Mademoiselle Eau De Parfum Spray 1.7 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.chanel.com/us/fragrance/p/125430/n5-eau-de-parfum-spray/
  - https://www.chanel.com/us/fragrance/p/116670/coco-mademoiselle-eau-de-parfum-intense-spray/
  - https://www.chanel.com/lv/fragrance/p/116610/coco-mademoiselle-twist-and-spray-refill-set-eau-de-parfum-intense/

### Maison Francis Kurkdjian

- English: `/guides/maison-francis-kurkdjian-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-maison-francis-kurkdjian-preguntas-y-como-elegir`
- Shopping destination: `/brand/maison-francis-kurkdjian`
- Actual catalog selections:
  - `539149`: Maison Francis Kurkdjian Baccarat Rouge 540 Eau De Parfum Spray 2.4 oz
  - `547890`: Maison Francis Kurkdjian Baccarat Rouge 540 Extrait De Parfum Spray 2.4 oz
  - `543569`: Maison Francis Kurkdjian Grand Soir Eau De Parfum Spray (Unisex) 2.4 oz
  - `539142`: Maison Francis Kurkdjian Petit Matin Eau De Parfum Spray 2.4 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.franciskurkdjian.com/int-en/p/baccarat-rouge-540-extrait-de-parfum-RA14231.html

### Parfums de Marly

- English: `/guides/parfums-de-marly-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-parfums-de-marly-preguntas-y-como-elegir`
- Shopping destination: `/shop`
- Actual catalog selections:
  - `540333`: Parfums De Marly Delina
  - `537553`: Parfums De Marly Layton Royal Essence
  - `542157`: Parfums De Marly Carlisle
- Manufacturer references (scope as discussed in the article):
  - https://us.parfums-de-marly.com/products/delina
  - https://us.parfums-de-marly.com/products/althair

### Armaf

- English: `/guides/armaf-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-armaf-preguntas-y-como-elegir`
- Shopping destination: `/brand/armaf`
- Actual catalog selections:
  - `535900`: Armaf Club De Nuit Intense Eau De Toilette Spray 3.6 oz
  - `551416`: Armaf Club De Nuit Intense Eau De Parfum Spray 6.8 oz
  - `569808`: Armaf Club De Nuit Intense Parfum Spray 5.07 oz
- Manufacturer references (scope as discussed in the article):
  - https://armafperfume.com/collections/for-men/products/armaf-club-de-nuit-intense-eau-de-toilette-for-man-105ml

### Dolce & Gabbana

- English: `/guides/dolce-gabbana-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-dolce-gabbana-preguntas-y-como-elegir`
- Shopping destination: `/brand/dolce-gabbana`
- Actual catalog selections:
  - `538035`: Dolce & Gabbana Light Blue Eau Intense Eau De Parfum Spray 1.6 oz
  - `531952`: Dolce & Gabbana The One Eau De Parfum Spray 3.3 oz
  - `462271`: Dolce & Gabbana L'Imperatrice 3 Eau De Toilette Spray 3.3 oz
  - `543321`: Dolce & Gabbana The Only One Eau De Parfum Spray 3.3 oz
- Manufacturer references (scope as discussed in the article):
  - https://world.dolcegabbana.com/beauty/dolce-gabbana-light-blue-vittoria-ceretti-theo-james-fragrances-man-woman-2025
  - https://www.dolcegabbana.com/en-us/beauty/light-blue/

### Burberry

- English: `/guides/burberry-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-burberry-preguntas-y-como-elegir`
- Shopping destination: `/brand/burberry`
- Actual catalog selections:
  - `515828`: Burberry My Burberry Eau De Parfum Spray 3 oz
  - `538638`: Burberry My Burberry Blush Eau De Parfum Spray 3 oz
  - `424727`: Burberry London (New) Eau De Toilette Spray 3.4 oz
- Manufacturer references (scope as discussed in the article):
  - https://us.burberry.com/c/burberry-goddess/
  - https://us.burberry.com/burberry-goddess-eau-de-parfum-for-women-50ml-p40835971

### Gucci

- English: `/guides/gucci-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-gucci-preguntas-y-como-elegir`
- Shopping destination: `/brand/gucci`
- Actual catalog selections:
  - `543798`: Gucci Bloom Eau De Parfum Spray 1 oz
  - `563393`: Gucci Flora Gorgeous Gardenia Eau De Parfum Spray 3.4 oz
  - `571208`: Gucci Guilty Parfum Spray 1.6 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.gucci.com/us/en/pr/beauty/fragrances/fragrances-for-women/gucci-bloom-gift-set-p-856632999990099

### Prada

- English: `/guides/prada-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-prada-preguntas-y-como-elegir`
- Shopping destination: `/brand/prada`
- Actual catalog selections:
  - `561562`: Prada Paradoxe Eau De Parfum Refillable Spray 3 oz
  - `492296`: Prada Candy Eau De Parfum Spray 1.7 oz
  - `535823`: Prada L'homme Eau De Toilette Spray 3.4 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.prada-beauty.com/paradoxe.html
  - https://www.prada-beauty.com/fragrance/paradoxe/paradoxe-intense-eau-de-parfum/3614273961653.html

### Giorgio Armani

- English: `/guides/giorgio-armani-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-giorgio-armani-preguntas-y-como-elegir`
- Shopping destination: `/brand/giorgio-armani`
- Actual catalog selections:
  - `416544`: Giorgio Armani Acqua Di Gio Eau De Toilette Spray 3.3 oz
  - `566784`: Giorgio Armani Armani Code Eau De Toilette Spray Refillable 6.7 oz
  - `550661`: Giorgio Armani Stronger With You Eau De Toilette Spray 5.1 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.giorgioarmanibeauty-usa.com/fragrances/mens-cologne/acqua-di-gio/acqua-di-gio-parfum/A2608.html
  - https://www.armani.com/en-us/giorgio-armani/parfum-acqua-di-gio-100-ml-cod-LE311500-NLP-100ML/

### Paco Rabanne

- English: `/guides/paco-rabanne-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-paco-rabanne-preguntas-y-como-elegir`
- Shopping destination: `/brand/paco-rabanne`
- Actual catalog selections:
  - `489386`: Paco Rabanne 1 Million Eau De Toilette Spray 6.7 oz
  - `555499`: Paco Rabanne Invictus Eau De Toilette Spray 6.8 oz
  - `467077`: Paco Rabanne Lady Million Eau De Parfum Spray 1.7 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.rabanne.com/ww/en/fragrance/p/1-million--000000000065135969

### Viktor & Rolf

- English: `/guides/viktor-rolf-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-viktor-rolf-preguntas-y-como-elegir`
- Shopping destination: `/shop`
- Actual catalog selections:
  - `429839`: Viktor & Rolf Flowerbomb Eau De Parfum Spray 3.4 oz
  - `573485`: Viktor & Rolf Spicebomb Eau De Toilette Spray .33 oz
  - `533525`: Viktor & Rolf Spicebomb Extreme Eau De Parfum Spray 3.04 oz
- Manufacturer references (scope as discussed in the article):
  - https://us.viktor-rolf.com/fragrance/spicebomb-extreme-eau-de-parfum-VKR_034.html
  - https://www.viktor-rolf.com/pages/spicebomb-perfume

### Bvlgari

- English: `/guides/bvlgari-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-bvlgari-preguntas-y-como-elegir`
- Shopping destination: `/brand/bvlgari`
- Actual catalog selections:
  - `571082`: Bvlgari Omnia Crystalline Eau De Toilette Refillable Spray 1.7 oz
  - `530747`: Bvlgari Man In Black Eau De Parfum Spray 2 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.bulgari.com/en-sg/fragrances/omnia/42056.html

### Carolina Herrera

- English: `/guides/carolina-herrera-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-carolina-herrera-preguntas-y-como-elegir`
- Shopping destination: `/brand/carolina-herrera`
- Actual catalog selections:
  - `537623`: Carolina Herrera Good Girl Eau De Parfum Spray 1 oz
  - `558702`: Carolina Herrera Very Good Girl Eau De Parfum Spray 1.7 oz
  - `414604`: Carolina Herrera 212 Eau De Toilette Spray (New Packaging) 3.4 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.carolinaherrera.com/us/en/p-fragrance/very-good-girl
  - https://www.carolinaherrera.com/ww/en/editorial/very-good-girl-landing

### Givenchy

- English: `/guides/givenchy-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-givenchy-preguntas-y-como-elegir`
- Shopping destination: `/brand/givenchy`
- Actual catalog selections:
  - `546493`: Givenchy L'interdit Eau De Parfum Spray 2.6 oz
  - `567962`: Givenchy Gentleman Eau De Parfum Spray 2 oz
  - `400595`: Givenchy Pi Eau De Toilette Spray 1.7 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.givenchybeauty.com/us/p/l-interdit-F10100099.html

### Jo Malone

- English: `/guides/jo-malone-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-jo-malone-preguntas-y-como-elegir`
- Shopping destination: `/shop`
- Actual catalog selections:
  - `557317`: Jo Malone English Pear & Freesia Cologne Spray (Unisex) 3.4 oz
  - `572429`: Jo Malone Wood Sage & Sea Salt Cologne Spray (Unisex) 1 oz
  - `566889`: Jo Malone Pomegranate Noir Cologne Spray (Unisex) 1 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.jomalone.com/scents/fruity/english-pear-freesia
  - https://www.jomalone.com/our-stories/pear-of-mystery

### Juicy Couture

- English: `/guides/juicy-couture-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-juicy-couture-preguntas-y-como-elegir`
- Shopping destination: `/shop`
- Actual catalog selections:
  - `454661`: Juicy Couture Viva La Juicy Eau De Parfum Spray 1.7 oz
  - `554046`: Juicy Couture Viva La Juicy Duo Roller Ball Viva La Juicy + Viva La Juicy Gold Couture .33 oz
  - `551142`: Juicy Couture Viva La Juicy Noir Eau De Parfum Spray 1 oz
- Manufacturer references (scope as discussed in the article):
  - https://juicycouture.com/products/juicy-couture-viva-la-juicy-gold-couture-eau-de-parfum-spray-3-4oz

### Lancôme

- English: `/guides/lancome-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-lancome-preguntas-y-como-elegir`
- Shopping destination: `/shop`
- Actual catalog selections:
  - `497824`: Lancome La Vie Est Belle Eau De Parfum Spray 1.7 oz
  - `572889`: Lancome Idole Peach 'N Roses Eau De Parfum Spray 1.7 oz
  - `402113`: Lancome Tresor Eau De Parfum Spray 1.7 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.lancome-usa.com/beauty-magazine/fragrance/best-la-vie-est-belle-perfume-for-you.html
  - https://www.lancome-usa.com/beauty-magazine/fragrance/how-to-select-the-best-idole-perfume-for-you.html
  - https://www.lancome-usa.com/gifts-and-sets/la-vie-est-belle-eau-de-parfum-holiday-2025/01255-LAC.html

### Montblanc

- English: `/guides/montblanc-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-montblanc-preguntas-y-como-elegir`
- Shopping destination: `/brand/montblanc`
- Actual catalog selections:
  - `545976`: Mont Blanc Montblanc Explorer Eau De Parfum Spray 3.4 oz
  - `497589`: Mont Blanc MontBlanc Legend Eau De Toilette Spray 3.4 oz
  - `533327`: Mont Blanc Montblanc Legend Spirit Eau De Toilette Spray 3.3 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.montblanc.com/en-ad/collection/fragrances/explorer
  - https://www.montblanc.com/en-bg/fragrances/collection/explorer

### Nautica

- English: `/guides/nautica-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-nautica-preguntas-y-como-elegir`
- Shopping destination: `/shop`
- Actual catalog selections:
  - `425075`: Nautica Voyage Eau De Toilette Spray 3.4 oz
  - `445526`: Nautica Blue Eau De Toilette Spray 3.4 oz
  - `460226`: Nautica Classic Eau De Toilette Spray 3.4 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.nautica.com/nautica-voyage-3.4-oz.-eau-de-toilette/99350078119.html
  - https://www.nautica.com/nautica-voyage-fragrance-1.7oz-123/32251060000.html

### Ralph Lauren

- English: `/guides/ralph-lauren-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-ralph-lauren-preguntas-y-como-elegir`
- Shopping destination: `/shop`
- Actual catalog selections:
  - `558298`: Ralph Lauren Ralph's Club Eau De Parfum Spray 3.4 oz
  - `402820`: Ralph Lauren Polo Blue Eau De Toilette Spray 4.2 oz
  - `401098`: Ralph Lauren Romance Eau De Parfum Spray 3.4 oz
  - `400725`: Ralph Lauren Polo Eau De Toilette / Cologne Spray 4 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.ralphlaurenfragrances.com/en_US/men-ralphs-club/ralphs-club-eau-de-parfum/RLFE007.html
  - https://www.ralphlauren.com/men-accessories-fragrance/ralph%E2%80%99s-club-eau-de-parfum/602581.html

### Boucheron

- English: `/guides/boucheron-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-boucheron-preguntas-y-como-elegir`
- Shopping destination: `/shop`
- Actual catalog selections:
  - `563106`: Boucheron Quatre Iconic Eau De Parfum Spray 3.3 oz
  - `518671`: Boucheron Quatre Eau De Toilette Spray 3.4 oz
  - `414270`: Boucheron Jaipur Eau De Parfum Spray 3.4 oz
  - `417593`: Boucheron Eau De Parfum Spray 3.4 oz
- Manufacturer references (scope as discussed in the article):
  - https://fr.boucheron.com/en_fr/the-creations/fragrances/quatre.html
  - https://www.interparfums.fr/en/a-truly-iconic-boucheron-perfume/

### Hugo Boss

- English: `/guides/hugo-boss-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-hugo-boss-preguntas-y-como-elegir`
- Shopping destination: `/brand/hugo-boss`
- Actual catalog selections:
  - `565033`: Hugo Boss Boss Bottled Parfum Spray 3.4 oz
  - `414057`: Hugo Boss Hugo Eau De Toilette Spray 3.4 oz
  - `440210`: Hugo Boss Boss Femme Eau De Parfum Spray 2.5 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.hugoboss.com/us/boss-bottled-eau-de-toilette-50-ml/hbna58000035_999.html

### Afnan

- English: `/guides/afnan-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-afnan-preguntas-y-como-elegir`
- Shopping destination: `/brand/afnan`
- Actual catalog selections:
  - `560304`: Afnan 9pm Eau De Parfum Spray (Unisex) 3.4 oz
  - `538121`: Afnan Supremacy Silver Eau De Parfum Spray 3.4 oz
  - `560307`: Afnan Turathi Brown Eau De Parfum Spray 3 oz
- Manufacturer references (scope as discussed in the article):
  - https://us.afnan.com/blogs/news/why-afnan-9pm-is-one-of-the-most-popular-mens-fragrances-in-usa
  - https://us.afnan.com/products/supremacy-not-only-intense

### Mancera

- English: `/guides/mancera-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-mancera-preguntas-y-como-elegir`
- Shopping destination: `/brand/mancera`
- Actual catalog selections:
  - `536468`: Mancera Cedrat Boise Eau De Parfum Spray (Unisex) 4 oz
  - `541673`: Mancera Red Tobacco Eau De Parfum Spray (Unisex) 4 oz
  - `550811`: Mancera Instant Crush Eau De Parfum Spray (Unisex) 4 oz
  - `526690`: Mancera Roses Vanille Eau De Parfum Spray 4 oz
- Manufacturer references (scope as discussed in the article):
  - https://manceraparfums.us/products/cedrat-boise
  - https://manceraparfums.us/products/amore-caffe
  - https://www.manceraparfums.com/civ/en/3-all-fragrances

### Montale

- English: `/guides/montale-perfume-questions-and-buying-guide`
- Spanish: `/es/guias/perfumes-montale-preguntas-y-como-elegir`
- Shopping destination: `/brand/montale`
- Actual catalog selections:
  - `551003`: Montale Ristretto Intense Cafe Eau De Parfum Spray (Unisex) 3.4 oz
  - `550540`: Montale Arabians Tonka Eau De Parfum Spray (Unisex) 3.4 oz
  - `536038`: Montale Chocolate Greedy Eau De Parfum Spray (Unisex) 3.4 oz
  - `535801`: Montale Roses Musk Eau De Parfum Spray 3.4 oz
- Manufacturer references (scope as discussed in the article):
  - https://www.montaleparfums.com/en/gourmand/176-intense-cafe.html
  - https://www.montaleparfums.com/en/oriental/282-arabians-tonka.html
  - https://www.montaleparfums.com/en/

