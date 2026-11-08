# Complete English/Spanish guide sitemap audit

## Requested organization

All current guides, including the 27-brand expansion and the three legacy articles, are covered:

| File | Guide `<loc>` entries | Opposite-language guide `<loc>` entries |
| --- | ---: | ---: |
| `sitemap.xml` | 221 English | 0 Spanish |
| `sitemap-es.xml` | 221 Spanish | 0 English |

Total: **442 canonical guide URLs**, with no missing, duplicate or extra guide locations relative to the authoritative guide library and Spanish route map. Before this change, all guides were already present, but both languages were listed in each file. No guide was missing from discovery; this change organizes their locations by language as requested.

Each guide entry retains two `xhtml:link rel="alternate"` elements identifying the exact English and Spanish canonicals. Alternates intentionally reference both languages even though each `<loc>` resides only in its respective sitemap. Legacy Spanish aliases are not canonical entries. Non-guide entries are preserved exactly; this is not a migration of every product, brand or other page to language-exclusive sitemaps.

## Maintenance safeguards

- `scripts/add-guides-to-sitemap.js` emits English guide locations only into `sitemap.xml`, retaining both alternates.
- `scripts/sync-guide-translations.cjs` emits Spanish guide locations only into `sitemap-es.xml`, retaining both alternates. Regeneration removes older mixed guide entries first.
- `scripts/audit-guide-routes.cjs` checks every standalone guide asset against the appropriate sitemap and rejects a guide location in the opposite-language file.
- `scripts/test/guide-sitemaps.test.js` parses actual XML namespaces, compares exact canonical location lists, rejects duplicate/extra/alias guide entries, checks reciprocal alternates and confirms both sitemap URLs are declared in robots.txt.
- Existing bilingual, Creed, 27-brand and Spanish SEO tests were updated to enforce this new location policy, not the earlier mixed-guide policy. Non-guide pair coverage remains checked separately.

## Validation

- Full build passed: 221 English + 221 Spanish guide HTML assets and 442 canonical guide routes audited.
- Final regression suite: **137/137 passed**. The initial run exposed an old test assuming both languages in every sitemap; that assumption was updated while preserving its non-guide coverage assertion.
- Both sitemap files parse as XML and match the generated `public/` copies byte-for-byte.
- Repeat synchronization and sitemap regeneration produce identical files.
- All non-guide `<url>` entries compared against the branch baseline and unchanged.
- Build-generated deployment timestamp restored before committing.

These are repository/local-build checks, not public HTTP or deployment validation. A successful merge does not establish a successful Cloudflare deployment, and the preceding PR had a failed Cloudflare PR build. Confirm the deployed XML and page availability before treating this change as live. No crawling, indexing or search-rank guarantee is made.

## Google Search Console submission

After deployment is confirmed, submit these two sitemap URLs in the site's Google Search Console property under **Sitemaps**:

- `https://www.perfumeregistry.com/sitemap.xml`
- `https://www.perfumeregistry.com/sitemap-es.xml`

If the interface asks only for the path under the selected site, enter `sitemap.xml` and `sitemap-es.xml`. Both are already advertised in `robots.txt`. The existing `/sitemap` redirect points to the main XML; submit the actual `.xml` URLs. No Search Console submission has been performed by this change.
