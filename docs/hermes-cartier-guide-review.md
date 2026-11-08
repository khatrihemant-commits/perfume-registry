# Hermès and Cartier question-led guides

## Four standalone HTML pages

| Brand | English | Spanish |
|---|---|---|
| Hermès | `/guides/hermes-perfume-terre-h24-barenia-buying-guide` | `/es/guias/perfumes-hermes-terre-h24-barenia-como-elegir` |
| Cartier | `/guides/cartier-perfume-la-panthere-declaration-buying-guide` | `/es/guias/perfumes-cartier-la-panthere-declaration-como-elegir` |

Each article has eight original visible questions/answers, matching FAQPage schema, Article metadata, two brand-specific buying checks and a scoped source list. Spanish questions, answers, introductions, tips and source labels were manually written alongside English in the exact-text overrides. No translation model is needed during builds. Product/collection names remain identifiable; English source dates are preserved in Spanish.

The existing pipeline generates separate full HTML in both languages. Spanish guides do not rely on an English shell or SPA hydration. All four canonical URLs appear in both XML sitemaps, reciprocal alternates and their language-specific guide listings. `/sitemap` continues to redirect to `sitemap.xml`.

## Hermès coverage and source scope

Questions cover a starting shortlist versus popularity evidence; Terre EDT's actual description; longevity versus sillage; perfumer/style claims; blind-buy risks; H24 EDT/EDP versus Barénia; quality/value; and work/daily/evening selection.

Manufacturer references linked in the article:

- https://www.hermes.com/us/en/product/terre-d-hermes-eau-de-toilette-V107189V0/ — current EDT grapefruit/cedar/flint description and Ellena/Nagel credits. The supplied orange/vetiver shorthand is not presented as the definitive current EDT pyramid or transferred to all Terre editions.
- https://www.hermes.com/us/en/product/un-jardin-sur-le-nil-eau-de-toilette-V20396/ — green mango, lotus, sycamore and Jean-Claude Ellena.
- https://www.hermes.com/us/en/product/twilly-d-hermes-eau-de-parfum-V107264V0/ — original EDP ginger/tuberose/sandalwood and Christine Nagel; not the Eau Ginger edition or a hair mist/body product.
- https://www.hermes.com/us/en/product/h24-eau-de-toilette-V101561V0/ — clary sage/narcissus/rosewood/sclarene.
- https://www.hermes.com/us/en/product/h24-eau-de-parfum-V108422V0/ — sage/moss/sclarene. Moss is not transferred automatically to the EDT or Herbes Vives.
- https://www.hermes.com/us/en/product/barenia-eau-de-parfum-V110435V0/ — butterfly lily/miracle berry/oak/patchouli chypre description. No claim that an older discussion's “new” release is today's latest release.

The article does not turn house style, luxury price, a perfumer credit or natural imagery into proof of superiority or safety. No guaranteed 6–8-hour range, uniformly quiet sillage, all-natural formula or universally safe blind buy is claimed. “Blind buy” is explicitly a purchase without smelling the version, not medical advice.

Own catalog examples: Terre EDT 425072; Un Jardin sur le Nil EDT 444015; Eau des Merveilles EDT 419388; original Twilly EDP 538488; H24 EDT 555578; H24 EDP 573843; Barénia EDP 567706. Eau des Merveilles is a catalog option without an unsupported detailed note description.

## Cartier coverage and source scope

Questions cover value, La Panthère/Baiser Volé, Déclaration/Pasha editions, perceived social-media hype, reformulation claims, hot/humid settings, bestseller/preference questions and luxury identity versus suitability.

Manufacturer references linked in the article:

- https://www.cartier.com/en-gb/fragrances/fragrances/la-panthere/la-panthere-CRFS100015 — EDP gardenia/musk/chypre description and jewelry imagery, not a worldwide sales ranking.
- https://www.cartier.com/en-us/fragrances/signatures/la-panthere-eau-de-toilette-FS075007.html — EDT-specific floral/gardenia/musk description, not a longevity comparison.
- https://www.cartier.com/en-us/fragrances/signatures/baiser-vole/ — lily-centered collection. The collection reference avoids conflicting extraneous descriptors in one product-page extraction.
- https://www.cartier.com/en-us/fragrance-gift-sets/declaration-gift-set-CR66100053.html — EDT cedar/cardamom and new-bottle refill compatibility. These do not establish the separate EDP's notes or historical reformulation.
- https://www.cartier.com/en-us/fragrances/signatures/pasha-de-cartier-edition-noire-65100037.html — green freshness/woody amber.
- https://www.cartier.com/en-us/fragrances/signatures/pasha-de-cartier-edition-noire-sport-65100038.html — citrus/marine/fruity description, not controlled humidity testing.

No claimed TikTok/Reddit metrics, deliberate influencer strategy, verified worldwide bestseller, niche-equivalence score or proof that modern formulas were weakened. Packaging changes are not treated as formula changes. No incorrect attribution of an in-house Cartier role to Jean-Claude Ellena. Must EDT is a catalog reference without transferring vintage vanilla/amber descriptions; a Santos mention does not imply stock.

Own catalog examples: La Panthère EDP 503519 and EDT 566408; Baiser Volé EDP 482466; Déclaration EDT 403606 and EDP 540672; Pasha Noire EDT 513459; Pasha Noire Sport EDT 538869; Must EDT 418742.

## Commerce, uniqueness and validation

Shopping links lead to our own exact products (`/products/…` in English; `/es/productos/…` in Spanish). Neither brand currently has a configured brand hub/Spanish brand record, so the articles use the valid catalog route, not invented `/brand/hermes` or `/brand/cartier` links. Both languages label prices as build snapshots and link our actual shipping/returns policy, not manufacturer boutique terms. Supplier image origins were not modified; there are no competitor shopping backlinks.

No forum prose was copied. Exact paragraph non-reuse against all other repository guides is tested; no external plagiarism scanner, search-volume study, personal wear test, manufacturer-cost audit, controlled weather/batch study or native-speaker certification was performed. No rich-result, indexing, ranking or AI citation guarantee.

Local validation:

- **102/102 tests passed**, including English/Spanish visible FAQ/schema parity and exact own SKUs, source scope, no dead brand links, and all-guide Worker GET/HEAD/alias/asset-failure checks.
- Full build passed: **192 English and 192 standalone Spanish articles**, plus Spanish listing; **384 canonical guide URLs** verified in both sitemap files and generated assets. 24-brand directory across 11,749 HTML files.
- All **3,643** collected guide strings have exact dictionary/override coverage. Synchronization checksums remain identical on repeat generation.
- **22,777 unrelated non-guide/non-listing shard records** semantically unchanged against the branch baseline.
- Existing 24 canonical brand FAQ owners/120 brand FAQs remain unchanged; no exact within/cross-page FAQ question duplicates. The two articles add 16 guide-owned FAQ questions.
- Eight focused guides now have scoped source review; **184 legacy guides and 115 template candidates** remain in the editorial backlog.

These are local checks. Both the origin and any separate SEO Worker must use compatible delivery handling, and the complete public-domain audit must run after deployment. A merged PR is not proof the new four URLs are live.
