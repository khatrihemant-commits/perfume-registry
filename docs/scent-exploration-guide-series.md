# Scent exploration series

## Scope and status

Requested scope: twenty additional bilingual topics, separate from the existing twenty customer buying guides. Currently completed: four topics, eight articles. Sixteen topics remain. This is not the completed twenty topic delivery.

Completed topics:

| English route | Spanish route |
| --- | --- |
| /guides/rice-perfume-steamed-grain-or-sweet-pudding | /es/guias/perfume-arroz-grano-vapor-o-postre-dulce |
| /guides/savory-perfume-without-smelling-like-dinner | /es/guias/perfume-salado-sin-oler-a-comida-preparada |
| /guides/tomato-leaf-perfume-garden-not-sauce | /es/guias/perfume-hoja-tomate-jardin-no-salsa |
| /guides/mint-perfume-leaf-cocktail-or-toothpaste | /es/guias/perfume-menta-hoja-bebida-o-dentifrico |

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

Planned unexplored directions include fig, greenhouse greens, rain impressions, freshwater versus saline aquatics and coconut. Topic planning is not publication; do not add placeholder routes or sitemap URLs. Complete the remaining sixteen topics before describing the requested series as finished. No merge or deployment is implied by this batch.
