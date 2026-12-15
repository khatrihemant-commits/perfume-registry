# Cycle38 — one raw semantic H1 per public page

Read `SEO_AUTOPILOT_LEDGER.md` first. Cycles1–37 retained; no feed, catalog-policy, auth or checkout reimplementation. Scope is public page-title markup/presentation, not a ranking guarantee or a claim that Bing has rescanned production.

## Root cause found locally

- Prior `index.html` contained **8 H1 elements**, and `page-template.html` contained **9**. All SPA views lived in the same HTML document. English SSR hid inactive views; Spanish SSR hid the original shell behind translated content. Hiding did not remove those H1 tags from raw HTML.
- Brand/guide SSR could insert another primary H1 while inactive homepage/product/policy H1s remained. Nine copied legacy public shells still contained9 H1s each.
- `assets/view.js` exposed `enforceSingleH1`, but its implementation was deliberately a no-op preserving headings in inactive views. Existing route regression asserted one *visible* H1; an old helper test explicitly expected three raw H1s to remain.
- Header logo already used an anchor/image, not H1. No fabricated logo problem was “fixed.” The new guards also prevent future header H1s from remaining headings.
- The reported approximately970 affected URLs is external Bing evidence not available in this sandbox. This establishes the shared-template mechanism, not that exact live URL count or a current Bing diagnostic state.

## Changes

- Authored shells keep only the homepage H1 at rest; other page titles become marked H2s, preserving IDs/classes/text. Wishlist/tracking page-label divs now have native marked heading elements rather than conflicting role/aria levels.
- English SSR demotes original shell H1s, then promotes only the first active page title. Injected brand/guide H1s are treated separately because HTMLRewriter does not reparse injected content. Spanish SSR demotes original shell titles; inserted translated content owns the H1, or the existing PDP `#pdName` is promoted for products.
- New `assets/page-headings.js` restores one primary title after client view switches or asynchronous content insertion. Markers make demotion reversible. It moves title child nodes and retains attributes; forms/buttons are not replaced. The existing helper delegates to this presentation-only code; no router, cart, checkout, pricing, stock or auth behavior changed.
- Existing title classes/inline styles retained. Added heading-level-independent hero/prose styles; explicit page-label styling retains its smaller font/margins after promotion. No measured browser/pixel-parity claim.
- New `scripts/normalize-page-headings.cjs` runs in the existing build. It changes **only opening/closing heading tokens** in copied static shells, never serializing scripts/forms. Route-aware primary heading selection handles static filenames; header titles become spans. Generated product/guide/index pages already having one H1 pass through. Admin HTML explicitly excluded and untouched.
- Mirrored the adapter heading patch into review-only Spanish/staging wrapper artifacts; unrelated regenerated editorial-table drift was excluded. Their staging security and deployment status are unchanged; do not deploy the staging Worker to production.

## Verification

- `bash build.sh`: PASS, including all existing feed/schema/identity/inventory gates. Static normalizer inspected **11,988 public HTML outputs**, correcting **9 legacy shells**. The regression scan confirms one raw H1 in each output (admin excluded).
- **35 representative local Worker routes** PASS: homepage, products, brands, categories, guide index/article, price index, policies, wishlist/tracking, catalog pagination, missing-page response and Spanish equivalents. Each DOM has exactly one nonempty H1, with none in the header. This is representative SSR transport coverage, not an exhaustive23k URL fetch sweep.
- Existing lean test tier **151/151 PASS**,35 files (80,095ms local final run); three small new Cycle38 tests cover static/SSR counts, client navigation/asynchronous headings and byte-preserving static normalization. Existing route helper test updated from its intentionally obsolete multiple-H1 expectation. No skipped tests.
- First lean run revealed wishlist's primary title was a styled div rather than H1/H2, leaving zero H1 after hidden titles were removed. Corrected native title semantics and reran successfully; tracking title corrected at the same source point.
- Test scan counts **raw** H1s, not just visible headings, so inactive shell tags cannot silently regress. Synthetic navigation verifies product-title ID/text restoration and preserves the same button DOM node.
- Evidence: `docs/seo-cycle38-local-headings.json`. Source check proves `assets/view.js` changed only the heading-helper body; `_worker.js` changes only page-title presentation. Unrelated generated Spanish-shard/deployment-marker churn restored before commit.

## Deployment and limitations

No production HTTP, Chromium/visual/CWV lab, Bing scan/API or deployment attempted. Local semantics checks cannot prove actual deployed HTML, third-party scripts' behavior, pixel parity or Bing's refreshed notice count. Follow Cycle37's exact-main-revision Worker+assets deployment runbook; after successful free-tier deployment, use authorized production GET/source checks and Bing's next scan to confirm the warning clears. Do not infer success from the merge alone.

Checkout/cart/retail-price/stock-policy/auth logic untouched. No `.github/workflows` changes, new CI jobs, dependencies or paid service. Keep account paid Actions cap **$0**, overages disabled. Hosted regression has been billing-blocked; accept quota/payment blocks rather than raise spend or bypass protections. Commit/push/normal PR merge authorized; final identities/status reported separately.
