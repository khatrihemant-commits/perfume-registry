# Cycle36 — merchant feed and link-magnet assets

Read the ledger before work; Cycles1–35 remain implemented rather than repeated. This pass adds distribution assets, not another merchant feed, checkout integration or external syndication service.

## Existing merchant feed: `/feed.xml`

- Retained `scripts/sync-feed-prices.cjs` invoked by `build.sh`; no duplicate merchant endpoint. RSS `version="2.0"`, merchant namespace `http://base.google.com/ns/1.0`, required g:id/title/description/link/image_link/price/availability/brand/condition and existing taxonomy are verified against shipped bytes.
- Found **eight** current titles exceeding the 150-character merchant limit. Feed-only shared normalization now caps titles at150; English XML and CSV remain consistent. Full storefront titles, product data and prices are not edited. Resulting CSV SHA256: `64b3f42cf124d8c68b911ec95fa24246d7b37e21a609d84ceabe860df04b7360`.
- Reused existing checksum/length-validated identifier presentation. All-zero, malformed or bad-checksum GTINs are omitted; a real supplied MPN is retained within the existing70-character bound. Internal SKU is never recast as GTIN/MPN. **Current catalog has no supplied GTIN/MPN**, so XML does not fabricate either or assert `identifier_exists=false`.
- Feed generation now fails closed on missing required merchant fields (including unknown availability), invalid positive USD prices/identity/HTTPS URLs, and undated/nonfuture preorder/backorder. This is output validation: the underlying stock/orderability policy, availability function and retail-price function are unchanged. Existing explicit out-of-stock handling remains covered. One old test expected incomplete XML with missing availability; updated it to expect rejection, not invented stock.
- Independent byte audit now checks RSS version/namespace/channel, all mandatory fields, condition enumeration, text limits and GTIN checksum as well as existing XML/CSV/gzip/Spanish parity.
- **11,240 eligible records PASS**, 208 missing-photo/brand exclusions retained, zero unknown availability. NewCondition/new is the existing storefront/feed policy; this audit is not warehouse inspection. Missing manufacturer identifiers can still require Merchant Center review; no Google/Microsoft ingestion/approval or image availability was established.

## Buying-guide RSS: `/guides-feed.xml`

Product RSS is strictly offers, so added a separate RSS2.0 guide feed: **261** nonwithdrawn canonical English guide excerpts with stable permalink GUIDs, title, description and an Atom self link. No copied full articles, fabricated publication/update timestamps or product offers. Every item link is in the canonical English sitemap.

Worker explicitly serves real RSS MIME with GET/HEAD and existing feed fail-closed/no-store behavior. `/guides` advertises the feed both as an RSS alternate and a visible link. Standard RSS can be used by an owner's distribution tooling; actual Medium/Pinterest/Substack automation, their platform-specific import support/rights and credentials are not configured or certified. No paid service, account connection, post or submission was created.

## Bilingual outlet price index

- `/fragrance-price-index`
- `/es/indice-precios-perfumes`
- Machine-readable summary: `/assets/fragrance-price-index.json`

Generated during every approved `bash build.sh` from current `products.json`, using the unchanged storefront retail-price function. Current snapshot:

| Measure | Count |
| --- | ---: |
| Catalog listings | 11,448 |
| Distinct supplied brand labels | 714 |
| Positive-price listings | 11,448 |
| Under $40 | 4,194 |
| $40–74.99 | 3,322 |
| $75–149.99 | 2,005 |
| $150+ | 1,927 |
| Labeled tester | 661 |
| Labeled unboxed (tester precedence) | 532 |
| Not labeled tester/unboxed | 10,255 |

Full brand-count table, type-based concentration/format table, price tiers and packaging-label table are published in both pages. Each record counts once, not each unique perfume, order or bottle sold; exact brand labels are not merged into inferred houses. Formats group type-field gift set, EDP, EDT, EDC, Parfum/Extrait, other. No note/performance/rating inference. “Not labeled” is not proof of factory-sealed/new packaging.

The pages explicitly describe a **build-time snapshot**, not a live quote, historical trend, competitor survey, market-wide index or evidence of outlet savings. Shipping/tax excluded; invalid prices counted separately; stock not guaranteed. Fingerprint identifies the input snapshot without fabricating a modification date. Copy-paste HTML citation points to `https://www.perfumeregistry.com/fragrance-price-index`.

Exact self-canonicals and reciprocal en/es/x-default links; both new canonical pages are added to the existing bilingual sitemap pipeline. The custom standalone routes use private backing assets, not a new SPA/translation record or duplicate public .html endpoint. Missing backing assets fail503 rather than serving a storefront fallback. Public canonical-pair inventory includes this static pair; no invented translation path.

## Embeddable finder: `/embed/scent-quiz`

- Reuses the exact **five existing quiz questions** read-only from committed `assets/config.js` at build time. Does not load or modify the original quiz, storefront cart, checkout, promo/email capture, tracking or authentication code.
- Isolated native-button UI with progress, focus handling, Back/Restart, real product links and an honest empty state. Category and budget are the only factual matching criteria, as explicitly disclosed; scent/occasion/strength are prompts, not verified note/performance matching. No ranked-best or scientific personalization claim.
- First four real catalog options per existing category/budget pair are preselected locally (maximum64 distinct options), reducing widget document from1.8MB whole-catalog JSON to **11,118 bytes** in the checked build. No external API, analytics, cookies, storage, email form, account or paid dependency. Current prices remain a build snapshot; product links open the canonical storefront separately.
- Visible footer attribution links to `https://www.perfumeregistry.com/`. The widget is **noindex,follow** and excluded from sitemaps. Its isolated CSP allows cross-origin framing while disallowing forms, external connections and nonself scripts. Only this embed route drops SAMEORIGIN; regular pages/admin frame protections unchanged.
- `/guides` includes preview/data/feed links and a copy-paste iframe snippet. RSS, price pages and iframe are generated/served without a browser catalog fetch.

## Verification and cost boundary

- Fresh `bash build.sh`: PASS including existing merchant/feed/AI/identity/inventory gates.
- Lean `node scripts/run-tests.cjs ci`: **145/145 PASS**, 33 files, 39,831ms local final run. Seven new Cycle36 tests cover required fields/identifiers/failure behavior, statistics reconciliation, guide RSS, quiz completion/data minimization, route/method/frame/fail-closed contracts and independent audit corruption cases.
- `node scripts/audit-cycle36.cjs`: PASS; committed compact report `docs/seo-cycle36-local-audit.json`. Existing merchant GET/HEAD/format audits and all four new route GET/HEAD checks PASS. Both price pages have exact canonical/language pairs; widget CSP/noindex/attribution and guides discovery PASS.
- New sitemap inventory counts **11,765 EN +11,764 ES** PASS. This is generated canonical inventory, not a fresh exhaustive sitemap HTTP sweep.
- First prebuild feed test lacked packaged CSV fixtures and failed503; fresh build resolved it. The first lean run exposed the intentionally superseded incomplete-XML expectation described above; final lean run passes without skipped tests.
- Restored unrelated build-generated Spanish shards/deployment marker. Root merchant XML's eight capped titles and the two sitemap additions are intentional generated changes. New public HTML/RSS/JSON are build outputs under ignored `public/`, not thousands of committed artifacts.

**No production HTTP**, supplier import, external image downloads, real-browser embedding test, merchant submission, syndication or deployment was attempted from the network-isolated sandbox. Local headers/jsdom checks cannot establish actual third-party/browser behavior, hosted Cloudflare readiness or Merchant acceptance. Platform-specific syndication and live embedding/merchant diagnostics remain follow-ups only when owner access and free capacity permit.

No `.github/workflows` changes, new CI jobs, paid services or external runtime dependencies. Existing lean PR job gains only the small regression file. Preserve account/organization **$0 paid Actions spending limit**, no paid overage; repository changes cannot enforce billing. If hosted jobs are blocked by quota/payment limits, accept the block rather than raising spend or bypassing protection. Normal commit/push/PR/merge authorized; final GitHub status reported separately.
