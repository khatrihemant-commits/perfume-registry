# Dior and Tom Ford bilingual guide review

## Deliverables and boundaries

Original, question-led editorial articles with eight answers each, manually written Spanish counterparts, matching visible FAQ/schema, primary-source references, own catalog links, localized hub links, and reciprocal language alternates:

- `/guides/dior-perfume-miss-dior-versions-and-buying-guide`
- `/es/guias/perfumes-dior-miss-dior-versiones-y-como-elegir`
- `/guides/tom-ford-perfume-scents-value-and-buying-guide`
- `/es/guias/perfumes-tom-ford-aromas-precio-y-como-elegir`

All four are generated as standalone HTML. Guide listings, both XML sitemaps and llms discovery are regenerated. `/sitemap` retains its existing XML redirect. Spanish shopping links use `/es/productos/` and `/es/marca/`; manufacturer reference pages retain their original languages. Both brand hubs already exist; no new hub/question owners were invented.

No hands-on testing, measured bestseller/compliment rankings, fixed wear hours, independent safety/cruelty-free certification, or external plagiarism clearance is claimed. We did not copy the supplied outline, forum prose or competitor retailer content. Local cross-guide paragraph checks are not an external plagiarism scan. Spanish text has no native-speaker certification. Technical generation does not establish deployment, search indexing or AI citations.

## Manufacturer evidence and scope

References are linked individually in both articles. Research used current manufacturer pages; descriptions must not be transferred automatically to older bottles. URLs:

### Dior

- https://www.dior.com/en_us/beauty/products/miss-dior-blooming-bouquet-Y0996612.html — Blooming Bouquet EDT: bergamot, rose/peony and white musks.
- https://www.dior.com/en_us/beauty/products/miss-dior-eau-de-parfum-Y0000393.html — current Miss Dior EDP: Centifolia rose absolute, vanilla, tonka and sandalwood; Grasse sourcing statement applies to this reference, not every Dior flower. Current page descriptions do not establish the formulation in an older catalog bottle.
- https://www.dior.com/en_us/beauty/products/miss-dior-parfum-Y0997166.html — Parfum: fruity jasmine, ambery woods and mandarin; a distinct description, not just a strength step.
- https://www.dior.com/en_us/beauty/products/miss-dior-essence-Y0000088.html — Essence: blackberry/elderflower, jasmine and oak accords; intensity positioning is not a measured projection result.
- https://www.dior.com/en_us/beauty/products/Y0996080- — Blooming Bouquet Roller-Pearl EDT: format is not a universal concentration category.
- https://www.dior.com/en_ro/beauty/folder?fid=faq-europe-fragrance-beauty — regional ingredient, hypoallergenicity, qualified gluten and animal-testing policy statements. Attributed to Dior, not independent certification or a global supply-chain audit.

Current catalog search found no matching Miss Dior EDP/Essence listings. The guide explicitly does not imply stock for those discussed references. “Miss Dior Cherie” in catalog titles does not establish a match with a newer manufacturer's edition. Existing ingredient lists/package and manufacturer contact remain the relevant references for individual concerns.

### Tom Ford

- https://www.tomfordbeauty.com/products/oud-wood-eau-de-parfum — wood/cardamom/warm note reference; manufacturer Best Seller badge is not worldwide sales evidence.
- https://www.tomfordbeauty.com/products/black-orchid-eau-de-parfum — dark floral EDP reference, distinct from Parfum/body products.
- https://www.tomfordbeauty.com/products/tobacco-vanille-eau-de-parfum — tobacco, vanilla, tonka/cocoa/dry-fruit accords; reference only, no matching own SKU found.
- https://www.tomfordbeauty.com/products/neroli-portofino-eau-de-parfum — citrus/neroli direction; not proof of cooling or short wear.
- https://www.tomfordbeauty.com/products/lost-cherry-eau-de-parfum — cherry/almond, floral/woody description; ingredients and safety information can change, so consult the received package.
- https://www.tomfordbeauty.com/products/fragrance — Private Blend and Signature navigation; no audited ingredient-cost, quality or value ranking.

Fixed dollar ranges are not presented as current market prices. Actual own SKU prices render as build snapshots with product/checkout verification instructions. Gender labels are merchandising, not wearer restrictions; no unmeasured claim that most of the range is marketed gender-neutral. Compliments are subjective; no study or forum survey was invented. Fashion history was not added to a fragrance buying article.

## Own catalog evidence

Dior (`Christian Dior` brand in products.json): 513451 Blooming Bouquet EDT; 573483 Miss Dior/Miss Dior Cherie Parfum (edition caution); 414254 J’adore EDP; 405021 Addict EDP; 400707 Poison EDT; 542014 Sauvage EDP; 423278 Dior Homme EDT; 413209 Fahrenheit EDT. Eau Sauvage and Sauvage are not conflated.

Tom Ford: 526215 Oud Wood EDP; 450237 Black Orchid EDP; 526216 Neroli Portofino EDP; 557090 Lost Cherry EDP; 542130 Ombré Leather EDP Unisex; 528953 Noir Extreme EDP; 533568 Tuscan Leather EDP. No Tobacco Vanille card or invented stock link.

Catalog identity supports listing/format examples, not independent formula, wear, provenance or safety testing.

## Existing FAQ ownership

Preserved all 24 brand owners and 120 questions. Qualified the ten existing Dior/Tom Ford hub answers to remove unverified fixed hours, own-bestseller claims, concentration/value hierarchies, tester discount/formula equivalence and batch-code/sealed-box authentication assumptions. Regenerated `assets/brand-faqs-worker.mjs`. Manual Spanish overrides cover these revised answers.

General fake-bottle advice remains owned by `/guides/how-to-spot-fake-perfume`; the Dior article links to that answer rather than duplicating its canonical question in FAQ schema. Related Dior concentration and Tom Ford popularity questions link back to their existing brand owners. New article question phrasing is distinct; audit reports zero exact cross-page or within-page question duplicates. This does not certify semantic uniqueness of the entire legacy library.

## Validation

- `npm test --prefix scripts`: **105/105 passed**, including new bilingual HTML/schema, own-SKU/brand, reference-host, claim-boundary and cross-guide prose tests.
- `bash build.sh`: passed; 194 English + 194 Spanish guides, 388 canonical guide routes in both XMLs, 24-brand directory across 11,753 HTML files.
- Collector: 3,714 guide strings, zero missing dictionary/override entries. Repeat synchronization produces identical shards/sitemap. All 22,777 unrelated shard records remain unchanged against branch baseline.
- FAQ audit: 24 owners, 120 questions, zero exact duplicates. Ten focused guides now source-reviewed; remaining 184-guide factual review and 115-template-candidate backlog unchanged.
- Generated deployment timestamp restored before commit; no claim that a local build deploys or fixes public URLs.
