# Reddit informed customer guide series

## Scope and progress

Requested: 20 topics, each with English and Spanish articles of 1,000 to 1,200 words. No dash punctuation in article prose. Existing URL identities must remain stable. Each language has its own sitemap and reciprocal alternates.

**Completed in this branch: 12 of 20 topics, 24 of 40 articles. Eight topics remain unwritten. Do not describe the series as complete. Nothing has been merged or deployed.**

## Editable source and generation

The bilingual source is `scripts/data/reddit-customer-guides.json`. Run `node scripts/sync-reddit-customer-guides.cjs`, then `node scripts/generate-spanish-routes.js`, then `bash build.sh` after changing it. The importer updates the existing lazy guide dataset, translation dictionary and route map. No browser network requests, script dependencies or eager article rendering were added.

## Article body word counts

These counts include section headings and body paragraphs, independently for each language. Separate tests also count all rendered article headings, paragraphs and list entries, including editorial copy and source labels but excluding scripts. All 24 rendered articles meet the same 1,000 to 1,200 limit.

| Topic | English body | Spanish body |
| --- | ---: | ---: |
| How to choose a tea perfume without dessert sweetness | 1053 | 1072 |
| Why does your perfume sample smell different from the full bottle? | 1051 | 1092 |
| Choosing a skin scent without expecting an unscented product | 1025 | 1020 |
| Milky or creamy perfume: how to compare descriptions before buying | 1047 | 1030 |
| Is that fragrance discovery set right for your actual preferences? | 1048 | 1044 |
| Build a perfume sample budget that includes delivery | 1042 | 1055 |
| Turn a fragrance wish list into a realistic purchase plan | 1048 | 1049 |
| Audit similar perfumes before buying another bottle | 1058 | 1051 |
| Exploring gourmand perfume when you dislike sugary vanilla | 1061 | 1071 |
| Plan a fragrance buying pause without replacing bottles with sample orders | 1074 | 1064 |
| Travel spray or full bottle: choose by real use, not unit price | 1078 | 1066 |
| Build a perfume sample journal that helps you reject the wrong bottle | 1067 | 1076 |

## Implemented canonical URL pairs

* `/guides/choose-tea-perfume-without-dessert-sweetness`
* `/es/guias/elegir-perfume-de-te-sin-dulzor-de-postre`

* `/guides/perfume-sample-smells-different-from-full-bottle-checklist`
* `/es/guias/muestra-de-perfume-huele-distinto-al-frasco-comprobaciones`

* `/guides/choose-skin-scent-without-expecting-unscented`
* `/es/guias/elegir-perfume-intimo-sin-esperar-ausencia-de-aroma`

* `/guides/compare-milky-creamy-perfume-descriptions`
* `/es/guias/comparar-descripciones-perfumes-lacteos-cremosos`

* `/guides/choose-discovery-set-for-your-preferences`
* `/es/guias/elegir-estuche-descubrimiento-segun-tus-gustos`

* `/guides/perfume-sample-budget-including-delivery`
* `/es/guias/presupuesto-muestras-perfume-incluyendo-envio`

* `/guides/turn-fragrance-wishlist-into-purchase-plan`
* `/es/guias/convertir-lista-deseos-perfumes-en-plan-compra`

* `/guides/audit-similar-perfumes-before-buying-another`
* `/es/guias/revisar-perfumes-parecidos-antes-de-comprar-otro`

* `/guides/gourmand-perfume-when-you-dislike-sugary-vanilla`
* `/es/guias/perfume-gourmand-si-no-te-gusta-vainilla-azucarada`

* `/guides/fragrance-buying-pause-without-more-sample-orders`
* `/es/guias/pausa-compras-perfumes-sin-mas-pedidos-muestras`

* `/guides/travel-spray-or-full-bottle-real-use`
* `/es/guias/formato-viaje-o-frasco-segun-uso-real`

* `/guides/perfume-sample-journal-that-prevents-wrong-purchases`
* `/es/guias/diario-muestras-perfume-para-evitar-compras-equivocadas`

## Research method and limitations

Research performed November 7, 2026. Search results exposed thread descriptions and comments. This is qualitative topic discovery, not an API dataset, representative survey, search volume analysis or sales trend measurement. Some threads are older and recur around enduring customer questions. Do not call every topic a new 2026 trend. No Reddit sentences, usernames or purported endorsements are republished. No personal wear testing, clinical verification or human authorship is claimed. Reddit links identify questions, not evidence for product specifications. General guidance avoids unverified manufacturer claims, live price claims and guaranteed performance. Monetary examples are explicitly fictional.

Sources surfaced during research and assigned to the relevant articles:

* https://www.reddit.com/r/fragrance/comments/1nnsxq5/your_best_tea_scents/: Reddit discussion about tea scents, September 2025: individual opinions, not product verification.
* https://www.reddit.com/r/fragrance/comments/1pmj7kp/predicting_fragrance_trends_in_2026/: Reddit trend predictions: interest in gourmands, not measured sales evidence.
* https://www.reddit.com/r/fragrance/comments/1f2i4y7/are_samples_superior_in_quality_to_the_fullsize/: Reddit discussion about samples and full bottles, August 2024: anecdotes, not manufacturing evidence.
* https://www.reddit.com/r/fragrance/comments/1s6l3d3/daily_discussion_advice_post_here_to_follow_rules/: Reddit advice discussion, March 2026: customer questions, not verified performance claims.
* https://www.reddit.com/r/fragrance/comments/1hr5dmx/can_someone_explain_the_your_skin_but_better/: Reddit discussion about skin scent expectations: personal descriptions, not safety evidence.
* https://www.reddit.com/r/fragrance/comments/14rdusg/looking_for_a_milky_soft_sweet_fragrance/: Reddit requests for milky scents: subjective preferences, not verified formulas.
* https://www.reddit.com/r/fragrance/comments/si55x2/some_creamylactonic_scent_reviews/: Reddit creamy scent reviews: individual expectations and disagreements.
* https://www.reddit.com/r/fragrance/comments/1de3q3s/addicted_to_discovery_sets/: Reddit discussion about discovery set overload: customer experiences, not current offers.
* https://www.reddit.com/r/fragrance/comments/1l4e62j/what_are_your_favorite_discovery_set_where_a_full/: Reddit questions about discovery sets and bottle costs: prices require independent confirmation.
* https://www.reddit.com/r/fragrance/comments/198e4q4/did_you_ever_go_overboard_with_your_spending_on/: Reddit discussion about fragrance overspending: personal experiences, not financial advice.
* https://www.reddit.com/r/fragrance/comments/1l3nqzf/help_im_falling_deep_down_this_rabbit_hole/: Reddit discussion about smaller formats and buying restraint: personal experiences.
* https://www.reddit.com/r/fragrance/comments/1nd7zje/collections_and_a_little_talk_about_consumerism/: Reddit collection discussion: personal limits and overlapping purchases.
* https://www.reddit.com/r/fragrance/comments/1e8uor4/thoughts_and_tips_on_how_to_not_go_overboard_with/: Reddit discussion about sampling and collection evaluations: personal methods.
* https://www.reddit.com/r/fragrance/comments/1pr11c3/vanilla_reviews/: Reddit vanilla reviews: individual scent associations, not verified product specifications.
* https://www.reddit.com/r/fragrance/comments/184vbfk/excess_consumerism_debt/: Reddit questions about spending and collecting: context, not financial or clinical guidance.
* https://www.reddit.com/r/fragrance/comments/1ghzqfc/anyone_else_mostly_buy_samples/: Reddit discussion about samples, travel sizes and bottles: preferences, not current listings.
* https://www.reddit.com/r/fragrance/comments/xcamw7/what_advice_would_you_have_for_someone_just/: Reddit advice for fragrance beginners: customer questions, not verified product evidence.

## Remaining eight topics

These are proposed angles, not completed articles or eight independently measured trends. Research each further before drafting, inspect existing bodies for overlap, and obtain primary references for any product or regulatory claim.

13. Compare two conflicting perfume reviews without picking a winner. Spanish: Comparar dos opiniones contradictorias sin buscar un ganador.
14. Separate a fragrance you admire from one you want to wear. Spanish: Distinguir un perfume que admiras de uno que quieres usar.
15. Revisit a classic perfume without age stereotypes. Spanish: Volver a probar un perfume clásico sin prejuicios de edad.
16. Decide whether a new flanker adds anything to your collection. Spanish: Decidir si una nueva versión aporta algo a tu colección.
17. Recognize urgency language before buying a backup bottle. Spanish: Reconocer la presión de urgencia antes de comprar un frasco de reserva.
18. Compare the total cost of several inexpensive perfume purchases. Spanish: Comparar el coste total de varias compras económicas.
19. Make a store sampling visit useful without feeling obliged to buy. Spanish: Aprovechar una visita para probar perfumes sin sentir obligación de comprar.
20. Write a personal scent brief before asking for recommendations. Spanish: Definir tus preferencias antes de pedir recomendaciones.

## Validation results

* `bash build.sh`: passed, including full bilingual guide route and AI resource audits.
* `node --test --test-concurrency=2 scripts/test/*.test.js`: **297 passed, zero failed** after all 12 topics were integrated.
* Dedicated tests cover each language's body and rendered word counts, absence of dash punctuation, exact translation preservation, source links, sitemap membership, reciprocal metadata, unique paragraphs and route stability. Existing Worker tests include all reviewed slugs for browser and bot GET, HEAD and trailing slash redirects.
* All 243 preexisting route mappings match HEAD. Existing article URLs were not renamed.
* Repeated bilingual import compared with SHA256 hashes: idempotent.
* No product records, checkout logic, fonts, tracking code or image assets changed.
* Build warning about unknown OpenAI feed stock is preexisting; no inventory claim was introduced by this work.
