# Guide quality audit

Scope: 502 published English guide pages and their Spanish pairs. The audit
reads the two final published rewrite sources:

- `scripts/data/brand-template-rewrites.json` (120 Brand Topic Pages).
- `scripts/data/legacy-guide-rewrites.json` (382 other readable guides).

Run `node scripts/audit-guide-quality.cjs` to write
`reports/guide-quality-audit.json`. The older `audit-guide-library.cjs` still
counts source arrays in the raw `assets/config.js` templates. Those raw
templates are not the published pages, so its 180 "source review pending"
entries do not describe the live library.

## Findings

- **Thin pages: 0.** Every published guide has at least 1,200 words in English
  and Spanish, using the same fields as the rewrite validators. The shortest
  built English articles have about 1,260 visible words. The two shortest
  rewrite records are `givenchy-vs-dior` and `versace-vs-dior`.
- **No official source: 2.** `armani-si-buying-guide` and
  `acqua-di-gio-buying-guide` cite only PerfumeRegistry product listings. Their
  pages say that official brand pages were consulted as linked sources, but no
  official brand URL is linked. All other 500 guides cite at least one official
  brand page. No guide cites an unofficial host.
- **Same-intent duplicates: 7 pairs.** Five pairs compare the same two brands
  in reverse slug order. One pair compares Dior Sauvage and Bleu de Chanel in
  reverse order. One pair both covers how to make fragrance last. The curated
  list and the stronger page for each pair are in
  `scripts/data/guide-intent-overlaps.json`.
- **Shared structure in brand families.** Within-family word 5-gram similarity
  stays highest for comparison pages (median 0.137, maximum 0.748 before brand
  names are replaced) and for office, authenticity and budget topic pages
  (median 0.28 to 0.35). These pages target different brands, so similar
  structure is a template signal, not proof of duplicate intent. A full
  pairwise content comparison of all 502 published pages found the same
  picture, with the highest raw pairs between generated buyer-intent pages.

## Not done: merge or retire

No guide URL was merged or retired in this change. Two project guards block it:

1. `scripts/url-freeze-guard.cjs` fails when a non-product URL leaves
   `sitemap.xml` or `sitemap-es.xml`. The guard test states this rule directly.
   Retiring a guide removes its URL from the sitemap and redirects it with 301.
2. Guide content changes pass through retention archives
   (`brand-template-rewrite-predecessors.json.gz`, Spanish shard evidence and
   historical guide pins). Editing a published rewrite requires regenerating
   those archives together with the shard records, as in commit `067cbf95`.

Retiring one of the 7 weaker duplicates needs an approved change to the URL
freeze policy for retired guide routes, then a build with regenerated shard and
retention records. The recommended keepers are already listed in
`scripts/data/guide-intent-overlaps.json`.

## Organic growth hubs

`scripts/test/growth-hub-sitemap.test.js` checks every product link in
`assets/organic-growth-hubs.json`. The check covers the rendered HTML, the
`links` list and ItemList schema, in both languages. Every product link must:

- resolve to a product in `products.json`;
- pass `scripts/lib/product-indexing-policy.cjs` `inSitemap(p)`;
- appear in the matching language sitemap (`sitemap.xml` or `sitemap-es.xml`);
- stay in the same language as the hub page.

The test also checks that hub guide links are live, present in the same
language sitemap and not retired. Run:

```
node --test scripts/test/growth-hub-sitemap.test.js
```
