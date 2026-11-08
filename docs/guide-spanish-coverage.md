# Guide translation and discovery coverage

## Scope

- 221 English guides (218 config records plus three legacy articles) each have a separate Spanish canonical URL.
- Spanish records render complete article sections: introductions, item descriptions, tips, comparison tables, visible FAQs with matching FAQ schema, related-answer links, source links, and our own product listings where present.
- `/es/guias` lists all 221 translated guides. `sitemap.xml` lists the 221 English guide canonicals and `sitemap-es.xml` lists the 221 Spanish guide canonicals, 442 URLs collectively. Each entry retains reciprocal English/Spanish alternates. `/sitemap` and `/sitemap/` permanently redirect to `/sitemap.xml`.
- 131 older Spanish guide paths now redirect to localized Spanish slugs. These aliases are not listed as canonicals in either sitemap.
- English article HTML includes the Spanish alternate. Spanish SSR retains canonical, language, and reciprocal alternate handling.

Examples:

- English: `/guides/calvin-klein-perfume-best-popular-beauty-guide`
- Spanish: `/es/guias/perfumes-calvin-klein-como-elegir-y-beauty`
- English: `/guides/lattafa-ajayeb-dubai-scent-price-guide`
- Spanish: `/es/guias/lattafa-ajayeb-dubai-aroma-y-precio`

## Competitor backlinks

FragranceX references were removed from the Calvin Klein article. Beauty and CK Be passages were rewritten to avoid relying on the removed retailer's note descriptions; no replacement manufacturer note pyramid was invented. Own CK One (400500) and Beauty (476602, 465186) shopping links remain in both languages. The HTML generation policy removes links to the competitor hosts listed in `scripts/guide-link-policy.cjs`, retaining anchor text. Supplier image origins and private catalog provenance are not shopping backlinks and are not rewritten.

## Translation workflow and limitations

Translations are machine-assisted, with targeted manual overrides including the new guide titles/questions, safety advice, some fragrance names, and an existing office-guide description. They have not all received native-speaker editorial review. Translation does not validate an older article's factual claims. Thirty-seven focused guides are content-reviewed; the other 184 guides retain the factual-review warning (181 config guides plus three legacy articles). The existing audit still identifies 115 template candidates. This work does not certify uniqueness, plagiarism clearance, performance promises, or AI citations.

1. Edit the English source and maintain the Spanish canonical mapping in `scripts/spanish-route-map.json`. Keep old localized aliases in `scripts/spanish-guide-aliases.json` when changing published slugs.
2. Run `node scripts/collect-guide-translations.cjs /tmp/guide-translation-input.json` to collect all article text, including legacy HTML text and CTA fragments (run the collector for the current unique-string count).
3. Populate missing entries using the existing offline translation tooling and/or manually reviewed translations in `assets/spanish-ui-overrides.json`. Overrides take precedence. The model/runtime is not needed in a deployment build. One automatic translation failure in the safety passage was manually translated; there are no unresolved input strings.
4. Run `node scripts/generate-spanish-routes.js`, `node scripts/sync-guide-translations.cjs`, and `node scripts/add-guides-to-sitemap.js`.
5. Run `npm test --prefix scripts` and `bash build.sh`.

`sync-guide-translations.cjs` fails on missing dictionary entries instead of falling back to English. It replaces guide records and their listing only; all other shard records are preserved. The general Spanish SEO generator calls this synchronization after its own work, preventing incomplete guide output from overwriting the full translations. The build synchronizes before copying public assets.

## Local validation

- Worker GET tests cover all 221 Spanish canonical guide routes, all 221 English routes, a legacy localized redirect, sitemap redirect, unknown-guide and missing-asset guards.
- Tests check each canonical in its respective language sitemap, exact guide coverage without duplicates or aliases, reciprocal alternates, Spanish article schema, retained own CK product URLs, and absence of competitor hrefs in generated English/Spanish guide HTML.
- Deterministic regeneration verified by hashing all 256 shards and `sitemap-es.xml` before/after synchronization.
- All 22,777 non-guide/non-listing shard records compared to the branch baseline and verified unchanged.
- Full build passed: 221 readable English guides, 11,350 product pages, 24-brand directory across 11,807 HTML pages. Spanish content now has standalone translated HTML assets, delivered through the shared Spanish adapter without SPA hydration.

These are local/build checks, not proof of deployment, live crawling/indexing, search rankings, or AI citations. Production must deploy this branch's Worker and assets together. The merged PR #80 commit now has a successful Cloudflare build check; see `docs/guide-route-delivery.md` for the newer investigation and the remaining public-route verification gate.

Dior/Tom Ford source and SKU scope: `docs/dior-tom-ford-guide-review.md`. Latest local regression suite: **135/135 passed**; 4,357 collected guide strings covered, repeat synchronization identical, 22,777 unrelated shard records unchanged. Existing Dior/Tom Ford hub FAQ answers were narrowly qualified without adding question owners.

The 27-brand expansion adds 54 standalone HTML pages and 216 question/answer pairs per language, covering all requested brands. See `docs/brand-question-guides-review.md` and `scripts/brand-question-guide-manifest.json` for all routes, source URLs and actual SKU selections. The 95 existing answers for the 19 requested canonical hubs were qualified without changing question ownership. Eight requested brands without canonical hubs use the existing shop and exact own product links rather than invented hub paths.

Latest sitemap organization audit: `docs/guide-sitemap-audit.md`. Final suite: **137/137 passed**. Guide locations are separated by language; non-guide sitemap entries are unchanged. This does not establish that the updated files are deployed.
