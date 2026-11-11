# Dedicated pages for every homepage screenshot brand

## Scope
The supplied Shop by Brand screenshot contains 32 brands. Of those, seven previously lacked supported shopping hubs: Demeter, Al Haramain, Fragluxe, Maison Alhambra, Rasasi, Hermes and Guess. They now use the existing shared brand layout in both English and Spanish, bringing the total to 32 canonical brands / 64 language editions.

New English URLs and catalog record counts at validation:
- `/brand/demeter`: 302
- `/brand/al-haramain`: 251
- `/brand/fragluxe`: 198
- `/brand/maison-alhambra`: 155
- `/brand/rasasi`: 144
- `/brand/hermes`: 122
- `/brand/guess`: 120

Spanish equivalents use `/es/marca/` with the same slugs. Counts are catalog listing counts, not unique scent counts or a promise of permanent stock availability.

## Content and navigation
- Each new hub has an authored introduction, concentration/format/condition buying advice and five new brand-specific FAQ pairs, all translated into Spanish.
- Product distinctions come from actual catalog titles: Demeter Cologne Spray/testers; Al Haramain Amber Oud editions; Fragluxe CUBA EDT/mini/body spray; Maison Alhambra named editions/unboxed listings; Rasasi Hawas variants; Hermes perfume versus deodorant formats; Guess Seductive EDT/mist/deodorant variants.
- No unsupported note lists, hands-on testing, fixed wear times, brand authorization, authenticity certifications, discounts or bestseller claims introduced.
- The existing detailed Hermes guide links to the new Hermes hub, and the hub links back. No fake brand guides were created for the other six brands; their buying advice and FAQ content live on the actual shopping page.
- Registered all seven in the shared browser/production Worker configuration, exact bilingual route map, generated edge brand indexes, sitemaps and site-wide directories. Generated product/guide pages receive the expanded directory during builds.
- Existing homepage brand pill logic now recognizes each of the seven and opens its dedicated hub instead of falling back to the shop filter. Existing 25 hubs and redirect aliases remain intact.
- Unsupported brand URLs still return 404; no unrelated-product fallback was added.

## Validation
- **222/222 tests passed**. Shared route tests cover all 32 brand pairs, exact catalog-only lists/counts, five visible/schema-matching FAQs, styling, canonical language handling and localized content. Additional tests explicitly account for every brand shown in the screenshot.
- Production build passed, with zero merchant-schema errors. Existing supplier-image warnings remain unchanged (927).
- **63 Chromium checks passed**: seven new hubs in two languages, two widths (390/1440), and JavaScript on/off (56 combinations), plus actual homepage pill clicks for all seven (7 checks). Verified CSS grids without JS, interactive cards with JS, five FAQ controls, no horizontal document overflow and correct homepage navigation paths.
- Browser requests were served from the local production Worker and built assets; third-party font/image/analytics availability and live deployment were not tested.
- Results outside Git: `/home/user/seven-brand-browser-results.json`, `/home/user/seven-brand-browser.log`, `/home/user/seven-brands-final-tests.log`, `/home/user/seven-brands-final-build.log`. Browser binaries/dependencies are outside the repository.
- After build validation, unrelated supplier feed, product translation and date churn were restored. Only affected brand/Hermes guide Spanish records and the new sitemap URLs are retained.

This is a source revision, not a deployment or search-ranking guarantee. Merge and successful deployment are required before the new public URLs are expected to work live.

## Separate language URLs confirmed

Every one of the 32 brand pairs is now regression-tested for self-canonical URLs, reciprocal English/Spanish hreflang and visible direct language navigation, in addition to the shared Cartier-style layout checks. Fixed Spanish Montblanc and Dolce & Gabbana language links to go directly to the English canonical URLs rather than through their redirects. Full validation remains 222/222 tests and a successful production build.

These are intended production URLs after deployment, not a claim that the unpublished revision is currently live.

| Brand | English URL | Spanish URL |
|---|---|---|
| Afnan | `/brand/afnan` | `/es/marca/afnan` |
| Al Haramain | `/brand/al-haramain` | `/es/marca/al-haramain` |
| Armaf | `/brand/armaf` | `/es/marca/armaf` |
| Burberry | `/brand/burberry` | `/es/marca/burberry` |
| Bvlgari | `/brand/bvlgari` | `/es/marca/bvlgari` |
| Calvin Klein | `/brand/calvin-klein` | `/es/marca/calvin-klein` |
| Carolina Herrera | `/brand/carolina-herrera` | `/es/marca/carolina-herrera` |
| Cartier | `/brand/cartier` | `/es/marca/cartier` |
| Chanel | `/brand/chanel` | `/es/marca/chanel` |
| Creed | `/brand/creed` | `/es/marca/creed` |
| Demeter | `/brand/demeter` | `/es/marca/demeter` |
| Dior | `/brand/dior` | `/es/marca/dior` |
| Dolce & Gabbana | `/brand/dolce-and-gabbana` | `/es/marca/dolce-gabbana` |
| Fragluxe | `/brand/fragluxe` | `/es/marca/fragluxe` |
| Giorgio Armani | `/brand/giorgio-armani` | `/es/marca/giorgio-armani` |
| Givenchy | `/brand/givenchy` | `/es/marca/givenchy` |
| Gucci | `/brand/gucci` | `/es/marca/gucci` |
| Guess | `/brand/guess` | `/es/marca/guess` |
| Hermes | `/brand/hermes` | `/es/marca/hermes` |
| Hugo Boss | `/brand/hugo-boss` | `/es/marca/hugo-boss` |
| Lattafa | `/brand/lattafa` | `/es/marca/lattafa` |
| Maison Alhambra | `/brand/maison-alhambra` | `/es/marca/maison-alhambra` |
| Maison Francis Kurkdjian | `/brand/maison-francis-kurkdjian` | `/es/marca/maison-francis-kurkdjian` |
| Mancera | `/brand/mancera` | `/es/marca/mancera` |
| Montale | `/brand/montale` | `/es/marca/montale` |
| Montblanc | `/brand/mont-blanc` | `/es/marca/montblanc` |
| Paco Rabanne | `/brand/paco-rabanne` | `/es/marca/paco-rabanne` |
| Prada | `/brand/prada` | `/es/marca/prada` |
| Rasasi | `/brand/rasasi` | `/es/marca/rasasi` |
| Tom Ford | `/brand/tom-ford` | `/es/marca/tom-ford` |
| Versace | `/brand/versace` | `/es/marca/versace` |
| Yves Saint Laurent | `/brand/yves-saint-laurent` | `/es/marca/yves-saint-laurent` |
