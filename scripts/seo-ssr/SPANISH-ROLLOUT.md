# Spanish SEO — review and rollout notes

Nothing here deploys or merges a Worker. The user identified `SEO-SSR.js` as the repository source. However, the separately deployed beginner-guide pilot is not present in that file, so parity with the currently deployed Worker is **not verified**. `SEO-SSR-spanish.js` is a complete review candidate generated from the repository source, with a reconstructed beginner-guide pilot and the Spanish adapter. Compare it with the live deployment before replacing anything.

## What is prepared

- The Spanish catalog is produced offline. `scripts/spanish-catalog-overrides.json` contains reviewed translations for descriptions that failed automated safety checks. Translations remain machine-generated overall and require quality review.
- `node scripts/generate-spanish-seo.js` (after `npm ci --prefix scripts`) validates all product source hashes and generates 256 route-data shards under `assets/spanish-seo/`, plus `sitemap-es.xml`. It refuses to generate if any catalog entry is missing or stale.
- The sitemap includes a reciprocal English/Spanish pair for every indexable SEO record. Wishlist and order tracking are not indexed. Query-string Spanish URLs receive `noindex` in the adapter.
- `spanish-seo-adapter.js` is **not connected to production**. It serves the same server-rendered Spanish content and SPA shell to visitors and crawlers, provides Spanish canonicals and language tags, and adds reciprocal tags to recognized English responses without changing their canonical or French hreflang links. Unknown Spanish routes are 404; missing route-data assets return 503 and noindex.
- The existing catalog workflow has been prepared to regenerate translations and SEO data offline. If an automatic translation fails validation, the workflow fails before publishing either catalog instead of silently publishing a missing Spanish product. This requires human review and a source-hash override before the next successful run. Private GitHub Actions runner quotas still apply.

## Local review preview

Run `npm ci --prefix scripts` followed by `node scripts/preview-spanish-seo.cjs`. This uses the repository's local Worker as a **stand-in** for the separate live Worker, binds to port 8769, and blocks orders and external tracking/payment requests. It is noindex and is not proof of the live Worker's behavior. Set `PORT` to use a different port.

## Audit findings requiring a release decision

- The existing storefront code generates deterministic rating counts and a template review rather than loading verified review records. The user chose to retain the existing behavior; it remains an unresolved accuracy and structured-data risk. Local SEO tests do not establish that these reviews are genuine.
- The branch now keeps the existing sitemap category URLs `/shop/mens-cologne` and `/shop/womens-perfume` as their rendered English canonicals. Local regression tests pass, but the current production Worker and deployed site still need verification before release.
- The preview uses a local stand-in Worker and disables real orders and provider scripts. It cannot establish actual checkout or current production Worker compatibility.

For the division of responsibilities, staging configuration and rollback sequence, see `scripts/seo-ssr/DEPLOYMENT-CHECKLIST.md`.

## Before release

1. Review Spanish text, especially product names, prices and numerical/commercial claims. Review the generated Spanish pages and source-data licenses. Source descriptions that end with an ellipsis remain incomplete in both languages.
2. Confirm that Spanish assets, `sitemap-es.xml`, `robots.txt`, and storefront changes will be deployed together. Do not submit the sitemap before the corresponding Worker integration is deployed. Confirm the Pages routing and asset binding in the actual environment; the branch preview is not production.
3. Compare the complete `SEO-SSR-spanish.js` candidate against the **actual current deployed SEO-SSR source**, including the previously deployed beginner-guide pilot. Preserve any live-only changes before release. As a review aid, the wrapping script can generate a combined file from an explicitly supplied current source: `node scripts/seo-ssr/wrap-spanish-worker.cjs /path/to/current-live-worker.js /path/to/review-worker.js`. The paths must differ. The script refuses unexpected source structure; inspect the output and test it, do not deploy blindly. The adapter uses that Worker's existing `getFetcher(env)`.
4. Test against a staging environment using the actual Worker and Pages bindings: Spanish and English home, category, brand, guide, product, unknown and query-string URLs; no-JavaScript source and rendered content; canonical/hreflang in both directions; sitemap and robots; `/fr/`; checkout and existing English SEO. Verify no Worker fetch loops, asset failures, caching mistakes or SEO regressions. Existing Worker policies (for example apex redirects or security headers) should be checked on Spanish responses too.
5. Only after explicit approval and a release decision, deploy the site and the reviewed Worker in a coordinated rollout; then use Search Console live URL tests and submit the sitemap. Indexing or ranking is not guaranteed.

## Recovery

Checkpoints are pushed to the current Arena branch. To reconstruct the local translation runtime after a reset, create a Python environment and install `ctranslate2==4.8.5` and `sentencepiece==0.2.2`, then run `python scripts/extract_translation_model.py /tmp/argos-model` and `python scripts/translate_catalog_es.py --model-dir /tmp/argos-model/en_es`. The model checksum is verified on extraction. The current catalog cache and manual overrides are in Git; translation checks source hashes and resumes rather than starting over.
