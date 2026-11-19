# Reddit informed customer guide series

## Completion and restoration

All **20 topics, 40 English and Spanish articles** are present. Each language independently has 1,000 to 1,200 body words with no dash punctuation in article prose. The complete rendered articles also meet the same limit, including editorial copy and source labels but excluding scripts and site navigation.

The first 12 bilingual topics were merged in [PR 127](https://github.com/khatrihemant-commits/perfume-registry/pull/127), commit `610cef61e1e1af9d38d6564a7c176bf625b265c5`. The remaining eight had been written in the prior conversation but not committed or pushed before the new checkout was created. They were restored from that earlier text on branch `arena/15acff66-perfume-registry` after the user explicitly requested restoration and merge. All eight use the same previously selected English and Spanish slugs.

Restoration is being committed and pushed before merging; do not infer production deployment from a successful merge. The separate Cloudflare check failed on PR 127 despite successful regression and CLS checks; its cause was not established here.

## Source and regeneration

Edit `scripts/data/reddit-customer-guides.json`, run `node scripts/sync-reddit-customer-guides.cjs`, then `node scripts/generate-spanish-routes.js`, then `bash build.sh`. The importer uses the existing lazy guide dataset and exact translation dictionary. It adds no script dependency, browser request or eager article rendering. The existing dataset grows with the authored content.

## Word counts

Body counts include section headings and paragraphs. Rendered counts also include article metadata, editorial text and source labels. Actual full rendered range: **1108 to 1200 words**.

| Topic | EN body | ES body | EN rendered | ES rendered | Origin |
| --- | ---: | ---: | ---: | ---: | --- |
| How to choose a tea perfume without dessert sweetness | 1053 | 1072 | 1151 | 1177 | PR 127 baseline |
| Why does your perfume sample smell different from the full bottle? | 1051 | 1092 | 1153 | 1200 | PR 127 baseline |
| Choosing a skin scent without expecting an unscented product | 1025 | 1020 | 1112 | 1108 | PR 127 baseline |
| Milky or creamy perfume: how to compare descriptions before buying | 1047 | 1030 | 1142 | 1127 | PR 127 baseline |
| Is that fragrance discovery set right for your actual preferences? | 1048 | 1044 | 1148 | 1144 | PR 127 baseline |
| Build a perfume sample budget that includes delivery | 1042 | 1055 | 1137 | 1155 | PR 127 baseline |
| Turn a fragrance wish list into a realistic purchase plan | 1048 | 1049 | 1144 | 1153 | PR 127 baseline |
| Audit similar perfumes before buying another bottle | 1058 | 1051 | 1149 | 1147 | PR 127 baseline |
| Exploring gourmand perfume when you dislike sugary vanilla | 1061 | 1071 | 1156 | 1169 | PR 127 baseline |
| Plan a fragrance buying pause without replacing bottles with sample orders | 1074 | 1064 | 1174 | 1167 | PR 127 baseline |
| Travel spray or full bottle: choose by real use, not unit price | 1078 | 1066 | 1179 | 1169 | PR 127 baseline |
| Build a perfume sample journal that helps you reject the wrong bottle | 1067 | 1076 | 1166 | 1178 | PR 127 baseline |
| How to compare conflicting perfume reviews without choosing a winner | 1047 | 1042 | 1144 | 1140 | Restored with approval |
| You can admire a perfume without wanting to wear it | 1048 | 1050 | 1147 | 1146 | Restored with approval |
| Revisit a classic perfume without age stereotypes | 1035 | 1027 | 1128 | 1123 | Restored with approval |
| Does a new perfume flanker add anything to your collection? | 1036 | 1049 | 1134 | 1149 | Restored with approval |
| Do you need a backup perfume bottle or just a pause from urgency? | 1040 | 1052 | 1140 | 1155 | Restored with approval |
| The real cost of buying several inexpensive perfumes | 1030 | 1034 | 1124 | 1129 | Restored with approval |
| Make a perfume store visit useful without feeling obliged to buy | 1045 | 1031 | 1141 | 1130 | Restored with approval |
| Write a personal scent brief before asking for recommendations | 1039 | 1018 | 1137 | 1117 | Restored with approval |

## Canonical URL pairs

### 1. How to choose a tea perfume without dessert sweetness

* `/guides/choose-tea-perfume-without-dessert-sweetness`
* `/es/guias/elegir-perfume-de-te-sin-dulzor-de-postre`

### 2. Why does your perfume sample smell different from the full bottle?

* `/guides/perfume-sample-smells-different-from-full-bottle-checklist`
* `/es/guias/muestra-de-perfume-huele-distinto-al-frasco-comprobaciones`

### 3. Choosing a skin scent without expecting an unscented product

* `/guides/choose-skin-scent-without-expecting-unscented`
* `/es/guias/elegir-perfume-intimo-sin-esperar-ausencia-de-aroma`

### 4. Milky or creamy perfume: how to compare descriptions before buying

* `/guides/compare-milky-creamy-perfume-descriptions`
* `/es/guias/comparar-descripciones-perfumes-lacteos-cremosos`

### 5. Is that fragrance discovery set right for your actual preferences?

* `/guides/choose-discovery-set-for-your-preferences`
* `/es/guias/elegir-estuche-descubrimiento-segun-tus-gustos`

### 6. Build a perfume sample budget that includes delivery

* `/guides/perfume-sample-budget-including-delivery`
* `/es/guias/presupuesto-muestras-perfume-incluyendo-envio`

### 7. Turn a fragrance wish list into a realistic purchase plan

* `/guides/turn-fragrance-wishlist-into-purchase-plan`
* `/es/guias/convertir-lista-deseos-perfumes-en-plan-compra`

### 8. Audit similar perfumes before buying another bottle

* `/guides/audit-similar-perfumes-before-buying-another`
* `/es/guias/revisar-perfumes-parecidos-antes-de-comprar-otro`

### 9. Exploring gourmand perfume when you dislike sugary vanilla

* `/guides/gourmand-perfume-when-you-dislike-sugary-vanilla`
* `/es/guias/perfume-gourmand-si-no-te-gusta-vainilla-azucarada`

### 10. Plan a fragrance buying pause without replacing bottles with sample orders

* `/guides/fragrance-buying-pause-without-more-sample-orders`
* `/es/guias/pausa-compras-perfumes-sin-mas-pedidos-muestras`

### 11. Travel spray or full bottle: choose by real use, not unit price

* `/guides/travel-spray-or-full-bottle-real-use`
* `/es/guias/formato-viaje-o-frasco-segun-uso-real`

### 12. Build a perfume sample journal that helps you reject the wrong bottle

* `/guides/perfume-sample-journal-that-prevents-wrong-purchases`
* `/es/guias/diario-muestras-perfume-para-evitar-compras-equivocadas`

### 13. How to compare conflicting perfume reviews without choosing a winner

* `/guides/compare-conflicting-perfume-reviews`
* `/es/guias/comparar-opiniones-contradictorias-perfumes`

### 14. You can admire a perfume without wanting to wear it

* `/guides/admire-perfume-without-wanting-to-wear-it`
* `/es/guias/admirar-perfume-sin-querer-usarlo`

### 15. Revisit a classic perfume without age stereotypes

* `/guides/revisit-classic-perfume-without-age-stereotypes`
* `/es/guias/probar-perfume-clasico-sin-prejuicios-edad`

### 16. Does a new perfume flanker add anything to your collection?

* `/guides/does-new-perfume-flanker-add-to-collection`
* `/es/guias/nueva-version-perfume-aporta-a-tu-coleccion`

### 17. Do you need a backup perfume bottle or just a pause from urgency?

* `/guides/backup-perfume-bottle-without-urgency-pressure`
* `/es/guias/frasco-reserva-perfume-sin-presion-urgencia`

### 18. The real cost of buying several inexpensive perfumes

* `/guides/real-cost-of-several-inexpensive-perfumes`
* `/es/guias/coste-real-varias-compras-perfumes-economicos`

### 19. Make a perfume store visit useful without feeling obliged to buy

* `/guides/useful-perfume-store-visit-without-pressure-to-buy`
* `/es/guias/visita-perfumeria-util-sin-presion-comprar`

### 20. Write a personal scent brief before asking for recommendations

* `/guides/write-personal-scent-brief-before-recommendations`
* `/es/guias/definir-preferencias-perfume-antes-pedir-recomendaciones`

## Research and factual limits

The original topic research used Reddit thread descriptions and comments for qualitative customer question discovery. This restoration reuses the earlier researched references; it does not claim a fresh crawl or an API dataset. Threads include older recurring questions, not proof of new marketwide trends, search volume or sales. Reddit supplies question context, not verified product, manufacturing, clinical or inventory evidence. No usernames, copied comments or endorsements are used in article prose. No human authorship, firsthand wear testing or guaranteed performance is claimed. Monetary examples are explicitly fictional. Transport, resale and policy discussions direct readers to current applicable requirements rather than promising universal permissions.

Scope labeled sources in the restored eight:

* https://www.reddit.com/r/fragrance/comments/1i9khso/i_enjoy_smelling_most_fragrances_just_dont_want/: Reddit discussion about enjoying a smell without wanting to wear it.
* https://www.reddit.com/r/fragrance/comments/1gb9h62/state_an_og_fragrance_and_a_flanker_you_prefer/: Reddit preferences for originals and flankers: individual comparisons, not verified upgrades.
* https://www.reddit.com/r/fragrance/comments/1b1bv9x/what_are_your_favorite_fragrances_purely_in_terms/: Reddit discussion about perfume as art: individual appreciation, not product verification.
* https://www.reddit.com/r/fragrance/comments/1jj6bcg/forgotten_oldfashioned_perfumes_that_may_feel/: Reddit discussion about rediscovering older perfume styles: personal impressions.
* https://www.reddit.com/r/fragrance/comments/1rvtkb7/anyone_wearing_chanel_no_5_in_2026/: Reddit discussion about wearing a classic in 2026: individual preferences.
* https://www.reddit.com/r/fragrance/comments/xqd6kr/which_flankers_of_popular_frags_do_you_enjoy_more/: Reddit discussion of favorite flankers: subjective choices, not formula evidence.
* https://www.reddit.com/r/fragrance/comments/1pxl5t0/anyone_love_a_fragrance_so_much_they_bought_a/: Reddit discussion about immediate backup purchases: personal choices, not verified supply claims.
* https://www.reddit.com/r/fragrance/comments/1g7izlf/whats_a_fragrance_that_is_so_good_it_made_you_get/: Reddit backup bottle discussion: experiences including changed preferences.
* https://www.reddit.com/r/fragrance/comments/1m1ks0e/what_are_your_super_cheapies_that_reset/: Reddit affordable fragrance discussion: individual recommendations, not current price verification.
* https://www.reddit.com/r/fragrance/comments/1tru9bu/what_are_your_top_3_cheapies_of_all_time/: Reddit favorite inexpensive perfumes: personal preferences, not guaranteed value.
* https://www.reddit.com/r/fragrance/comments/17yzk49/sampling_is_so_much_fun/: Reddit sampling discussion: experiences including pressure to purchase in stores.
* https://www.reddit.com/r/fragrance/comments/xcamw7/what_advice_would_you_have_for_someone_just/: Reddit beginner advice: sampling and personal preferences rather than universal favorites.
* https://www.reddit.com/r/fragrance/comments/1s6l3d3/daily_discussion_advice_post_here_to_follow_rules/: Reddit advice questions: context for making a more specific fragrance request.

## Validation

* `bash build.sh`: passed after restoration, including bilingual guide route, sitemap and AI resource audits.
* `node --test --test-concurrency=2 scripts/test/*.test.js`: **298 passed, zero failed**.
* Exactly 20 unique bilingual topics required by regression test. Other tests check independent body and rendered word counts, dash punctuation, exact Spanish text, source links in HTML, canonical sitemap membership, reciprocal alternates and resolver stability.
* No exact body paragraph duplication across the series. This is not a claim of an external plagiarism scan.
* Generic Worker tests exercise all reviewed slugs for browser and bot GET, HEAD and trailing slash redirects.
* All 255 previous route mappings remain unchanged. The original twelve source entries are equivalent as parsed JSON. Eight new pairs were appended.
* Repeated importer output compared using SHA256 hashes: idempotent.
* No changes to product records, checkout, fonts, tracking or image assets.
* The build retains its preexisting warning about unknown OpenAI feed stock; this work makes no inventory claim.
