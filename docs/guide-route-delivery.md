# All-guide Spanish delivery and 404 investigation

## Findings

The user reported a Spanish Creed guide 404 after PR #80. During investigation, the public page retrieval tool returned rendered Creed and Calvin Klein articles. It did not expose raw HTTP headers/status or establish that a persistent 404 was reproducible. Rendered output contained mixed English headings, SPA shell content, and client-rendered product cards rather than only the complete translated article. Do not interpret that fetch as a successful audit of every public guide or as proof of the original 404's cause.

The earlier PR checks showed Cloudflare failures. A newer GitHub check on merged main commit `a7042756c5cb353e96a3247a8fe5950ce1de406d` reports Cloudflare **success**, build `f510bdac-b908-42a2-a522-8b2d164ee962`, version `5c02ee5a-deea-4f09-a3ba-bf5b86c46682`. This supersedes the prior assumption that no successful main build existed. It still does not verify route ownership, an external SEO Worker version, or all live HTTP responses. Cloudflare dashboard build logs and live route configuration were not available here; the original failure cause is not established.

## Delivery hardening for every guide

- Build generates **190 standalone Spanish articles plus the Spanish guide listing**, with translated HTML, Spanish self-canonical, reciprocal alternates, Article/FAQ schema where present, original source dates, and localized internal links. No SPA/client scripts can replace the article after load.
- Assets live at `public/guide-content-es/{english-slug}.html` and are retrieved internally by extensionless asset URLs, matching the existing English guide asset convention. Public canonical URLs remain `/es/guias/{localized-slug}`.
- The shared adapter looks up the translated route/alias record, then serves the standalone Spanish guide asset instead of hydrating an English shell. It verifies status, content type, Spanish language marker, exact route marker and self-canonical. Missing/corrupt assets and homepage/other-guide fallbacks yield **503/noindex/no-store**, not a false success. Truly unknown URLs remain 404/noindex/no-store. Known aliases retain canonical redirects. HEAD returns the same status/headers without a body.
- The origin `_worker.js` imports this adapter. The reviewed separate SEO-SSR candidate and isolated staging candidate were regenerated using the same adapter. This does **not** deploy or overwrite any separate production SEO Worker.
- The 24-brand footer uses Spanish destinations on Spanish documents, retaining the required “Shop Authentic [Brand] Fragrances” labels. All other Spanish guide navigation, shopping and policy links remain Spanish except the explicit English-language switch.
- The build audit checks **all 442 canonical English/Spanish article assets**, their presence in their respective language sitemaps, and every Spanish internal destination (including footer links). Build fails on incomplete assets or discovery entries.

## Reproduction and release checks

```sh
npm ci --prefix scripts
npm test --prefix scripts
bash build.sh
node scripts/audit-guide-routes.cjs
# Only after the new revision has deployed, from a network-enabled environment:
node scripts/audit-guide-routes.cjs --origin https://www.perfumeregistry.com
```

The live audit fetches GET and HEAD for all 380 guide URLs (760 requests), checks HTML/canonicals/language, and rejects Spanish SPA fallback or hydration scripts. It requires the built assets as the local expected inventory. It exits nonzero on the first failure rather than claiming all routes passed. The main-push indexing workflow runs it after its deployment-marker wait and before sitemap collection/submission. It is not run as a claimed production success from this restricted session.

Local workerd tests read generated Spanish article files for all 190 guides, execute production Worker GET/HEAD, check full HTML, no hydration scripts, localized footer/navigation, all 131 legacy localized redirects, unknown URL behavior, and deliberate missing/SPA/wrong-guide asset failures. The staging/candidate tests also exercise the new static guide path. Existing English guide tests remain intact.

## Deployment configuration gate

`wrangler.jsonc` already points production at `_worker.js`, binds `public` as `ASSETS` and runs the Worker first. `build.sh` now produces and audits the Spanish assets. Keep this configuration; do not replace it with the website-only preview Worker or deploy the staging Worker to production.

If another manually managed SEO Worker owns `/es/*` or `/es/guias/*`, merging the origin code alone is insufficient to guarantee behavior through that route. Review/reconcile its live source, use the regenerated candidate's shared handling or explicitly pass guide routes through to the origin, and deploy the matching assets together. Do not blindly replace live-only SEO changes. Run the complete live audit through the public domain, not only a workers.dev endpoint. A successful build/merge is not proof of a resolved public 404.

This changes delivery, not editorial validation: 184 legacy guides and 115 template candidates remain in the review backlog. No indexing, ranking or AI citation guarantee.
