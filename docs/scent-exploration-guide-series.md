# Scent exploration series

## Scope and status

Requested scope: twenty additional bilingual topics, separate from the existing twenty customer buying guides. Completed: twenty topics, forty articles. The remaining sixteen topics are now included. The existing twenty customer buying topics and the first four scent topics remain unchanged.

Completed topics:

| English route | Spanish route |
| --- | --- |
| /guides/rice-perfume-steamed-grain-or-sweet-pudding | /es/guias/perfume-arroz-grano-vapor-o-postre-dulce |
| /guides/savory-perfume-without-smelling-like-dinner | /es/guias/perfume-salado-sin-oler-a-comida-preparada |
| /guides/tomato-leaf-perfume-garden-not-sauce | /es/guias/perfume-hoja-tomate-jardin-no-salsa |
| /guides/mint-perfume-leaf-cocktail-or-toothpaste | /es/guias/perfume-menta-hoja-bebida-o-dentifrico |
| /guides/fig-perfume-green-leaf-or-ripe-fruit | /es/guias/perfume-higo-hoja-verde-o-fruto-maduro |
| /guides/greenhouse-perfume-leaves-humidity-or-flowers | /es/guias/perfume-invernadero-hojas-humedad-o-flores |
| /guides/rain-perfume-wet-earth-pavement-or-air | /es/guias/perfume-lluvia-tierra-pavimento-o-aire |
| /guides/aquatic-perfume-freshwater-or-salty-sea | /es/guias/perfume-acuatico-agua-dulce-o-mar-salado |
| /guides/coconut-perfume-water-flesh-or-sunscreen | /es/guias/perfume-coco-agua-pulpa-o-protector-solar |
| /guides/iris-perfume-lipstick-powder-or-root | /es/guias/perfume-iris-labial-polvo-o-raiz |
| /guides/violet-perfume-petals-candy-or-green-leaf | /es/guias/perfume-violeta-petalos-caramelo-u-hoja-verde |
| /guides/rose-perfume-green-stems-or-jammy-petals | /es/guias/perfume-rosa-tallos-verdes-o-petalos-dulces |
| /guides/orange-blossom-perfume-flower-cologne-or-soap | /es/guias/perfume-azahar-flor-colonia-o-jabon |
| /guides/lavender-perfume-herbal-barbershop-or-sweet | /es/guias/perfume-lavanda-herbal-barberia-o-dulce |
| /guides/vetiver-perfume-clean-citrus-or-earthy-roots | /es/guias/perfume-vetiver-citrico-limpio-o-raices-terrosas |
| /guides/patchouli-perfume-earthy-herbal-or-chocolate | /es/guias/perfume-pachuli-tierra-hierbas-o-chocolate |
| /guides/sandalwood-perfume-creamy-dry-or-savory | /es/guias/perfume-sandalo-cremoso-seco-o-salado |
| /guides/incense-perfume-resin-church-or-campfire | /es/guias/perfume-incienso-resina-iglesia-o-hoguera |
| /guides/leather-perfume-soft-suede-or-smoky-jacket | /es/guias/perfume-cuero-ante-suave-o-chaqueta-ahumada |
| /guides/coffee-perfume-roasted-beans-or-sweet-latte | /es/guias/perfume-cafe-granos-tostados-o-latte-dulce |

## Editorial boundaries

Sources are linked in each article and retained in `scripts/data/scent-exploration-guides.json`. Reddit discussions inform preference questions and vocabulary, not measured market trends, verified ingredients or product performance. Research for this batch used search excerpts, not complete thread verification. No copied comments, invented product tests or claims of human authorship. Descriptive scent associations are not formula or safety claims.

Each language independently meets the 1000 to 1200 word requirement for both heading plus body text and the rendered article including editorial notices. Article prose excludes dash punctuation. Only completed bilingual entries receive routes and sitemap URLs.

## Regeneration

```sh
node scripts/sync-reddit-customer-guides.cjs
node scripts/sync-scent-exploration-guides.cjs
node scripts/generate-spanish-routes.js
bash build.sh
node --test --test-concurrency=2 scripts/test/*.test.js
```

The shared importer defaults retain the original customer series. The new wrapper uses an independent config marker and dataset. Route collisions fail rather than remapping established URLs. Original twenty topic source data must remain unchanged.

## Validation of the completed series

* Local build passed.
* Full regression suite: 311 tests passed, zero failures.
* All forty new language articles independently satisfy the limits: heading plus body 1006 to 1097 words; rendered article 1079 to 1195 words, including notices.
* All twenty English URLs appear once in sitemap.xml and their twenty Spanish counterparts once in sitemap-es.xml, with reciprocal language routes.
* Every one of the 267 established language mappings from the first scent batch is protected by a regression fixture.
* Original twenty customer topic source file and first four scent entries are protected by SHA256 assertions.
* Existing individual Spanish SEO records in changed shards were unchanged; only new records and the two guide index aliases were added or updated.
* No merge or deployment is implied. Validation is local, not a live production audit.

The subsequent content quality pass replaces the sixteen later guides’ shared request section with topic-specific comparisons. See `catalog-regression-and-guide-quality-pass.md` for scope and remaining editorial work.
