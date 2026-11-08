# Creed buying guide: scope and source review

## Published routes (after deployment)

- English: `/guides/creed-aventus-scent-price-and-buying-guide`
- Spanish: `/es/guias/perfumes-creed-aventus-aroma-precio-y-como-elegir`

Eight original question-led sections cover Aventus scent, value, other Creed names, longevity, batch discussions, wearers, application/storage, and work/evening selection. Spanish prose was written alongside the English content in exact-text overrides; no model/runtime is required to build this article. Fragrance names remain unchanged. The article uses Article schema; it does not add duplicate FAQPage questions already owned by brand hubs.

## Primary sources consulted

- https://www.creedfragrance.com/c/journal/aventus-your-questions-answered/ — scent direction, gender positioning, skin-dependent longevity and sampling advice. The article's marketing descriptions are not independent testing or proof of personality traits.
- https://creedboutique.com/products/aventus — current US note list (bergamot/lemon/blackcurrant leaf accord; pineapple accord/pink pepper/jasmine accord; birch/patchouli/musk accord), packaging notice, and the brand navigation's “Most Requested” selection. This differs from the supplied older/composite note pyramid; the guide does not merge those lists. A merchandising selection is not worldwide sales evidence.
- https://creedboutique.com/pages/faqs — manufacturer application and storage guidance. No unsupported numerical wear-time guarantee, manufacturing-cost allocation, ingredient superiority claim or batch ranking is inferred.

Sources are linked as manufacturer references, not shopping calls to action. No Google Shopping tracking links, Reddit excerpts, competitor-retailer links or copied supplied passages were included. No external plagiarism scanner or search-volume study was run. Exact paragraph non-reuse against the repository is tested, but that does not certify external uniqueness.

## Commerce and claim safeguards

Own catalog examples: Aventus bottle 546573 and sample 497875; Green Irish Tweed sample 420986; Silver Mountain Water bottle 550225 and sample 421614; Viking bottle 534785; Aventus Cologne listing 547513. Catalog prices are rendered at build time and explicitly labeled as snapshots; product pages/checkout remain the current reference. Mentioning Absolu Aventus does not imply it is stocked. No universal $300–$600 range or guaranteed outlet discount is claimed.

Spanish shopping links use `/es/productos/…`; the Creed hub and shipping policy links use their Spanish canonical paths. The explicit language switch is the only English internal link in the Spanish article. The two new canonical URLs are in both XML sitemap files with reciprocal alternates, consistent with PR #79's bilingual sitemap design. `/sitemap` remains an alias to `/sitemap.xml`.

Five existing Creed brand FAQ answers were corrected without changing question ownership: removed unverified manufacturing-cost causation, fixed 8–12-hour/newer-batch promises, numerical clone-equivalence claims, fixed outlet price/value claims, and blanket sealed-packaging/batch-code authenticity claims. The edge FAQ module was regenerated to match. Spanish answer overrides are supplied for translated UI use; this change does not invent FAQ content in the Spanish brand SSR record.

## Validation and remaining limitations

The library now has 190 guides in each language (187 config plus three legacy), six focused content-reviewed guides and the existing 184-guide factual-review backlog. The 115 template candidates remain. Translation coverage and technical retrieval are not factual verification of those legacy articles, proof of hands-on testing, or a promise of rankings/AI citations.

All 3,578 collected guide strings are covered by the dictionary/overrides. Full build passed: 190 readable English guides and the 24-brand directory across 11,554 HTML pages. The regression suite covers new bilingual content, own product links, both sitemaps, exact paragraph reuse, existing FAQ ownership, and all Spanish guide internal destinations. Deployment must be checked separately; the previous Cloudflare failure is not resolved by a local build.
