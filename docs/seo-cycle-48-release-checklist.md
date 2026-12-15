# Cycle48 release verification checklist

Local verification completed 2026-11-07. This is not evidence of a production deployment.

## 1. Before commit/release — completed locally

- [x] Work remains on `arena/d0da5aa2-perfume-registry`; do not switch branches or overwrite private backend sources.
- [x] `bash build.sh` passes with fresh public assets.
- [x] `node scripts/run-tests.cjs ci` passes: **241/241 tests,48 files**, preserving236 prior tests.
- [x] `node scripts/verify-cycle48-release.cjs docs/seo-cycle-48-evidence.json` passes. This command is offline only; it accepts no production origin and uses actual local Worker routes.
- [x] All22 EN/ES guide/hub pages have matching visible product links, ItemList/BreadcrumbList, one self canonical, reciprocal en/es/x-default, and language-correct sitemap entries. No FAQPage added.
- [x] Generated eligible sister destinations resolve directly200 locally; GET/HEAD checked on guide/hub pages. Relevant available priority products resolve locally in both languages (24 routes).
- [x] All11240 Merchant items per language pass title/label/highlight/identifier/availability/condition/retail checks. Catalog SKU is Merchant `id`; no invented MPN/GTIN. Zero catalog video links emitted where absent.
- [x] Canonical retailer entity/Trustpilot sameAs verified on guide/hub and priority-product routes. OnlineStore/Store is accepted as the existing retail Organization subtype, not replaced with a second business identity.
- [x] Existing and new real local D1 tests prove approved-only review XML, matching domain/product/SKU, GET/HEAD behavior, no customer email, approved-only Product rating/review schema and zero-approved omission.
- [x] `git diff --check` passes. Protected commerce/payment/auth/admin/policy/stock/pricing/backend/tracking/Actions source owners remain unchanged.
- [x] No new dependencies, paid services, workflow/jobs, production calls, test payments, email sends, migrations or flag changes.

## 2. Commit and merge — NOT performed in Cycle48

- [ ] Review the diff and evidence/handover. Ensure no private exports, credentials or backend backups are staged.
- [ ] Commit and push only the current Arena branch after owner instruction.
- [ ] Open/review PR; check actual GitHub status/check results. Local test results are not remote CI evidence.
- [ ] Merge only after approval. Record PR URL, source SHA and merge SHA.
- [ ] Observe the existing automatic storefront deployment; record deployment ID/status and deployed commit. Do not infer deployment success from a successful merge.
- [ ] Do not add a new Actions workflow or change billing to run this checklist.

## 3. Post-deployment read-only verification — NOT performed locally

Perform only against the confirmed deployed version. Do not submit payments, reviews, newsletter forms, email dispatches or historical-sync/import operations.

- [ ] Verify GET/HEAD for `/guides`, `/es/guias`, all three buying-guide pairs and sample EN/ES concentration/price hubs using the paths in `seo-cycle-48-evidence.json` and the previous guide handover.
- [ ] Confirm canonical/hreflang/robots and sitemap coverage from deployed HTML, not just client-rendered DOM. Check slash redirects and query noindex behavior; no redirect chains on canonical product links.
- [ ] Follow available priority SKU links and sister hubs. Confirm price/stock/condition match the deployed catalog snapshot and no reviewed page links to a below-threshold hub.
- [ ] Inspect `/feed.xml`, `/feed-es.xml` and `/feeds/product-reviews.xml` response types/statuses without changing moderation or flags. A review-feed503 can indicate missing/disabled bindings; investigate configuration, do not invent reviews or publish pending rows to make it nonempty.
- [ ] Confirm only approved reviews publish, customer email is absent, and product/review URLs use `https://www.perfumeregistry.com/products/<catalog-slug>`. An empty approved feed or no AggregateRating is valid when no approved reviews exist.
- [ ] Recheck current Merchant product-data ingestion/diagnostics in the owner's Google account. Generated XML, syntactic video validation and local tests are not Google approval or video-reachability proof.
- [ ] Check structured data from deployed pages: catalog Product brand/SKU/price/availability, matching ItemList links, visible BreadcrumbList, canonical retailer identity/Trustpilot sameAs. No invented AggregateRating, Review or identifiers.
- [ ] Check consent behavior without a purchase: Enhanced Conversions must remain default-deny until genuine explicit consent wiring exists; revocation clears customer state. Do not configure `pr_purchase_ready` as another purchase/conversion event. No live Ads acceptance or attribution claim without separate evidence.

## 4. Hold / rollback

- [ ] If local verification fails, stop before release. If deployment is unconfirmed, report it as unconfirmed.
- [ ] If a deployed regression is verified, preserve evidence and use the existing deployment rollback procedure with explicit owner approval. Do not change checkout, store policies, consent flags, review moderation or historical receipts as a workaround.
- [ ] Never resend/replay Stripe events, AFS messages or review invitations to validate a release.
