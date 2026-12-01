# Cycle 65–66 — historical continuity, supported expansion and deployed sitemap index

## Authorized scope and baseline repair

User approved the genuinely supported count instead of forcing 50K+ URLs, then explicitly approved **only the historical/archived-product routing function and its expected Worker fingerprint update**. All 23 protected files, commerce/payment/shipping/auth/admin handlers, www canonical origin and recovery stash remain locked.

Session checkout initially reappeared at old shallow commit 8ad88faa with the 157-path workspace. Preserved it, unapplied, in stash **7e00ea338812076e2b404dca6687cfb8f9c3917f**. The previously documented stash object dea8f7ce466f70b7bcb303287d856519e70386f2 was not available in this restored checkout; no false certification of that missing object. Fast-forwarded this same fixed branch to main 7d3828c3a (supplier-bot commit after PR178). That bot snapshot had dropped 778 baseline URLs and modified protected config. Checkpoint **bcd42b8b9** restores the accepted PR178 catalog, translations/shards, config, URL history, feeds and sitemaps without rewriting history. All 24,114 baseline URLs are preserved again. Restored accepted data is a catalog snapshot, not real-time warehouse inventory.

## Fail-closed supplier refresh publication

The existing workflow snapshots published ID-to-slug identities, the complete source sitemap URL union, and protected hashes before ingestion, rejects removed/renamed IDs or duplicate/empty identities immediately afterward, and rechecks before any commit/push. Post-generation loss of any prior canonical URL (including a hub/slice) also blocks publication. All 23 locked files plus the entire Worker are covered. Failed snapshots cannot publish; diagnostic evidence uses the existing failure artifact directory. No synthesized stock, new dependency, paid service or new GitHub Actions workflow. Future deletions are blocked rather than assuming archives alone satisfy the immutable-current-URL contract.

## Historical URL continuity and truthfulness

The persisted cross-cycle history contains **10,241 exact aliases for active SKUs, 1,902 aliases for absent SKUs, and 712 ambiguous slugs**. The built registry now also contains 1,422 absent SKU archive identities. Exact aliases resolve by SKU to the active current canonical when available; verified absent IDs resolve once to `/products/archived-sku-ID` or `/es/productos/archived-sku-ID`. These archive pages return truthful **200**, `noindex, follow`, self/www canonicals and reciprocal language links. They explicitly state the reference is not in the active catalog and provide no verified stock, current price, Offer, cart button or purchase action. Missing from a feed is not asserted to prove manufacturer discontinuation. The previously reviewed B.A.D. Homme archive remains unchanged.

Ambiguous verified paths return neutral **200** search assistance in the correct language, `noindex, follow`; no replacement SKU is guessed. All 712 slugs are exported in `docs/ambiguous-slugs-review.md`. Genuine unknown/unpublished paths remain real 404s, and asset/catalog dependency failures remain fail-closed 503s. Unsafe targets are rejected. Numeric routes, `/product.html?id=`, `/products.html?id=`, both Spanish query-ID formats, registered public route case/slash variants and `/es/products/` resolve to exact canonical destinations. Existing apex-to-www host normalization remains unchanged; the single-hop route audit starts at the canonical www host, not an apex-plus-alias combination.

Runtime registry loading is capped at 2,000,000 characters and cached for five minutes; lookups use own-property maps and catalog indexes. This is bounded runtime catalog work, not startup configuration or a heap certification. No new full-catalog dependency on active prepared PDP rendering.

`cycle65-worker-boundary.json` locks the SHA-256 of every Worker byte **outside `handleRetiredProductURL`** to bcd42b8b9. That stricter boundary test passes. The existing fingerprint machinery was not weakened; only its expected digest was updated with permission to **a868de0e6d1c07cd367c6c1b5b52cb357510c9bc20de72e03298413e6fb536fc**. The old digest is retained as metadata. The older whole-Worker source-hash fixture is updated for the same explicitly tested exception.

## Supported additive expansion and discovery graph

Added **372 bilingual canonical slice pairs /744 URLs**, using verified brand plus labeled concentration, literal oz size, explicit packaging, or brand/concentration/literal-size intersections. No guessed fragrance families, note/performance/dupe claims, size conversions or retail packaging assumptions. Every new slice has at least **12** eligible catalog listings. The deterministic review reuses **87** exact-membership owners, rejects **111** near-duplicates (Jaccard overlap >=0.80 against existing/previously accepted owners), and defers **4,980** undersized candidates. These are the implemented conservative predicate family, not a claim to exhaust every conceivable future intersection.

Each new page has unique native EN/ES title/H1, self canonical, reciprocal en/es/x-default, factual concentration/size/packaging count tables, complete variant anchors and complete CollectionPage membership JSON-LD. Existing owners and all baseline paths are retained. Home -> existing scale index -> every collection -> exact PDP supplies the <=3-click discovery path without adding a mega-menu. Forward-only same-brand sibling links add discovery; existing parent/breadcrumb return links are deliberately retained, so the **entire site's navigation is not falsely claimed to be a DAG**. Directed outward discovery paths are bounded and orphan-free; global breadcrumb links naturally create navigation cycles.

Before: **12,057 EN +12,057 ES =24,114** canonical URLs.
After: **12,429 EN +12,429 ES =24,858** canonical URLs.
No 50K/55K/66K attainment or quota padding is claimed. Exact active routes/counts and cross-cycle source provenance are in `docs/seo-cycle-65-66-route-sources.json`. The test universe is persisted canonical/identity/redirect registries; arbitrary speculative URLs appearing in prose are not invented as published routes.

## Master index and language shards

The **deployed `public/sitemap.xml` is a sitemap index**, listing all four shards. `public/sitemap-es.xml` is a compatibility language index listing the ES shards. Public robots continues to point to the www master. Root source `sitemap.xml` and `sitemap-es.xml` remain generator-compatible urlset inputs; they are **not** the deployed master. This separation preserves existing generation, indexing tooling and historical-inventory tests while shipping the requested index. Cloudflare deploys public/ via existing configuration.

Generator partitions at **10,000 URLs or20,000,000 bytes**, whichever comes first, and rejects oversized entries. Strict hard limits remain <50,000 URLs and <50,000,000 bytes/file. No need to inflate total URLs for sharding.

| Deployed shard | URLs | Uncompressed bytes |
|---|---:|---:|
| sitemap-en-1.xml | 10,000 | 6,157,895 |
| sitemap-en-2.xml | 2,429 | 1,376,116 |
| sitemap-es-1.xml | 10,000 | 5,619,655 |
| sitemap-es-2.xml | 2,429 | 1,327,230 |

## Sequential local verification

1. Domain-scoped iteration only; **one clean production build PASS**. Final sequential scoped suite: **46 passed,0 failed,0 skipped**,56,185.365082 ms. An additional17 routing/boundary tests pass after introducing the bounded registry cache; no second full build or local full-suite sweep. Targeted sitemap asset generation was rerun to include registered legacy public-route variant mappings.
2. **All24,114 baseline URLs direct GET200**, self/www canonical and language alternates checked,0 errors. Report: `docs/seo-cycle-65-66-active-verification.json`.
3. Sequential historical audit: **209,711 HEAD cases**,12,855 registered historical tokens,12,870 known numeric IDs; statuses **1,426 direct200 /208,285 redirects301**, **0 errors**. Verified **4,850 additional direct200 destinations**; already-audited baseline targets were reused as evidence, not crawled repeatedly. Includes additive sitemap routes, registered public case/slash variants, all persisted historical aliases/ambiguous slugs, three product-locale prefixes, and four query-ID formats. Report: `docs/seo-cycle-65-66-historical-verification.json`. This is not certification of undocumented/unpublished URLs or live production.
4. Master, ES compatibility index and all four shards: **HTTP200**, exact built XML, parsed using Python ElementTree; canonical www inventory equals source union, no duplicates, all24,858 URLs and reciprocal alternates, strict byte/URL limits PASS. Canonical route status coverage is supplied by steps2–3. Report: `docs/seo-cycle-65-66-sitemap-verification.json`.
5. **23 protected hashes PASS**, stricter outside-handler Worker byte lock PASS, updated fingerprint PASS, recovery stash object unchanged. PDP startup **88,893<220,000 bytes**;256 prepared shards, max921,779 bytes. Report: `docs/seo-cycle-65-66-protected-verification.json`.

## CI compatibility follow-up

The first final-head safety run (46721176242) exposed legacy audits/tests assuming public sitemap entry points were flat urlsets, plus an isolated packaging fixture missing the newly added generator stub. These were integration failures, not ignored or reclassified as success. Added a bounded, file-stamp-invalidated language inventory reader that follows the actual local deployed index/shards, preserving all old brand-count, URL-ownership, reciprocity and AI/feed assertions. The read-only post-merge HTTP audit now recursively follows same-origin index children and rejects cycles/foreign targets. Updated only the packaging stub list, not its missing-asset/isolated-admin assertions. **22 affected audit/routing tests and9 selected compatibility tests passed**, with no second production build or repeated exhaustive URL sweep. Earlier run46720901872 was superseded/cancelled for malformed-archive-ID hardening. Safety run46724107381 then passed (11m43s); first full dispatch46726397284 was deliberately cancelled before merge to add an exact-returning-SKU archive canonical regression. Returning SKUs now resolve old generic archive URLs to their own current canonical even after archive-registry regeneration, rather than losing that historical route. Eight targeted Cycle65 tests pass on this final routing change. The final head must pass safety CI again before the authoritative full-suite dispatch; no stale-head green result is used.

## Remote release gate

Push one PR from the fixed session branch; wait for PR safety CI, then dispatch the existing full_suite=true regression sequentially. Merge only after both succeed. PR comments/check/merge records are authoritative for remote run IDs and merge SHA. No local full-suite rerun, paid service, new workflow, live deployment, real-payment, field-CWV or ranking certification claimed.

### Full-suite follow-up
Safety46726980231 passed on bf8439b2b. Full46728976419 failed with five legacy-test failures: two exposed query-string loss in the newly added historical slash normalization, now fixed inside the approved routing boundary; three retained superseded removed-SKU404 expectations. Historical tests now require exact registered SKU→archive301→noindex200, canonical/no-Offer/no-cart and GET/HEAD assertions, retaining404 for the independently unverified Boucheron route. All14 affected tests pass sequentially. Final-head safety and then full regression remain required; no failed or stale-head run permits merge.
