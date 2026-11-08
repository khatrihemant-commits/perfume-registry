# Sitemap count decrease and full canonical coverage

## Why the reported counts decreased

Compared PR #84 main (`3c9458bf332468e28332671283e7ff3fbf1e0fd5`) with PR #85 main (`ecf3352f5627bd398c1227f6cc5964507e2df1ff`) using complete parsed XML location sets:

| Sitemap | Before language separation | After PR #85 / screenshot | Removed from this file |
| --- | ---: | ---: | --- |
| sitemap.xml | 11,828 | 11,607 | 221 Spanish guide locations |
| sitemap-es.xml | 23,216 | 22,995 | 221 English guide locations |

Each removed guide remains in its respective language sitemap, and each guide entry retains reciprocal language alternates. **The combined unique URL set remained 23,220 before and after PR #85: zero URLs lost across both files.** No product URLs were removed. The decrease was caused by our requested language organization, not evidence of Google deindexing pages.

The supplied Search Console screenshot reports both sitemaps as **Success**, with counts matching the committed XML exactly. “Discovered pages” in this view is not a count of pages confirmed indexed.

## Complete inventory checks

Before the follow-up fix:

- Main sitemap: 11,350 English product URLs + 221 English guides + 36 other URLs = 11,607 unique locations.
- Spanish sitemap: 11,350 Spanish products + 11,350 English products + 221 Spanish guides + 74 other URLs = 22,995 unique locations.
- All 11,350 catalog products are listed in the correct language files.
- All 221 guide pairs are listed in their respective language files, without missing/duplicate/extra guide locations.
- The Spanish sitemap retains the pre-existing bilingual product and non-guide organization. It is therefore larger; this investigation does not remove that coverage or inflate counts with opposite-language guides.
- Comparing both sitemap sets with every indexable canonical pair in the Spanish SEO records found **zero indexable canonical URLs absent from both files**.

## Five English-file omissions corrected

Five English canonical locations were already discoverable in sitemap-es.xml but absent from sitemap.xml:

1. `/guides`
2. `/privacy`
3. `/terms`
4. `/brand/dolce-and-gabbana`
5. `/brand/mont-blanc`

Added these to the main sitemap, with both language alternates. The generator now derives canonical route pairs from the committed indexable SEO records and fills any English omissions on future regeneration. Existing location coverage is preserved; Spanish sitemap content is unchanged. The main sitemap now contains **11,612 unique locations**, pending deployment; the Spanish file remains **22,995**. No URLs are removed by this follow-up, and the combined unique set remains 23,220 because all five already existed in the Spanish file.

The brand-directory builder maps both newly listed canonical spellings to their existing configuration keys. It continues to emit exactly 24 brand tiles, not duplicate tiles or invented hubs. The first build identified this alias assumption; it was corrected before final passing validation.

## Verification and deployment boundaries

- Full build passed, generating all 442 standalone guide assets.
- **138/138 tests passed**. Coverage now includes every indexable canonical English/Spanish route and every catalog product, not only guides. Earlier guide-specific exact XML/namespace/alternate guards remain in place.
- Complete XML parsed locally, with no duplicate locations. Repeated sitemap generation is stable after normalization.
- Retrieved both public sitemap URLs successfully using the page-retrieval tool. That tool returns extracted/chunked content, not a full raw XML snapshot; exhaustive set/count comparisons above are against committed/local build XML, not a claimed byte-for-byte comparison with the entire public response. The screenshot independently matches the pre-fix counts.
- GitHub now reports the PR #85 merge commit’s Cloudflare production build as **success**. Its separate search-submission workflow failed at **Verify every English and Spanish guide after deployment**. Detailed logs could not be retrieved through the available GitHub log endpoint (EOF), so no failure cause or universal live-page health is asserted. A successful sitemap parse does not establish every listed page returns the correct content or is indexed.
- This follow-up has not been merged/deployed or submitted through Search Console. No indexing guarantee or claim that the separate deployment audit has been fixed.
