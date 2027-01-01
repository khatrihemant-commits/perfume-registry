#!/bin/bash
set -euo pipefail
source scripts/lib/build-steps.sh
# Install the nested build dependency on clean Cloudflare checkouts too.
if ! node -e "require('./scripts/node_modules/jsdom')" >/dev/null 2>&1; then
  npm ci --prefix scripts --include=dev --ignore-scripts --no-audit --no-fund
fi
# Build an allowlisted public directory; admin authoring HTML is isolated behind the Worker gate.
rm -rf public
mkdir -p public/_private .well-known
# Worker gates every /_private path; admin HTML is served only after signed login.
cp admin.html public/_private/admin.html
step node scripts/write-deployment-marker.js .
step node scripts/generate-spanish-routes.js
step node scripts/apply-cycle18-brands.cjs
step node scripts/apply-priority-brands.cjs
step node scripts/apply-cycle50-faqs.cjs
step node scripts/revise-legacy-guide-content.cjs
step node scripts/reconcile-guide-products.cjs
step node scripts/sync-guide-translations.cjs
step node scripts/generate-llms-guides.js
step node scripts/generate-llms-full.js
step node scripts/sync-feed-prices.cjs
step node scripts/generate-openai-feed.cjs
step node scripts/generate-product-url-aliases.cjs
test -s public/feed.csv
test -s public/feed.csv.gz
test -s public/feed-status.json
test -s public/feed-es.csv
test -s public/feed-es.csv.gz
test -s public/feed-es-status.json
step node scripts/generate-brand-faq-worker.cjs
step node scripts/generate-seo-presentation.cjs
step node scripts/generate-brand-page-artifacts.cjs
step node scripts/generate-featured-picks.cjs
parallel_steps scripts/generate-pdp-depth.cjs scripts/generate-spanish-seo.js
# Canonical pairs must use this build, not stale tracked translation shards.
parallel_steps scripts/add-guides-to-sitemap.js scripts/build-product-pages.cjs
# Index bloat: drop not-orderable and boilerplate-short product URLs from the source sitemaps.
step node scripts/prune-sitemap-products.cjs
step node scripts/normalize-sitemap-dates.cjs
step node scripts/sync-ai-manifests.cjs
for required in index.html products.json sitemap.xml sitemap-es.xml robots.txt feed.xml llms.txt llms-full.txt ai.html ai-catalog.json; do
  test -f "$required" || { echo "Missing required asset: $required" >&2; exit 1; }
  if [ "$required" != ai.html ]; then cp "$required" public/; fi
done
mkdir -p public/_private/ai
cp ai.html public/_private/ai/index.html
cp -r assets .well-known public/
# Explicitly allowlist only the configured public IndexNow verification file.
step node scripts/publish-indexnow-key.cjs
step node scripts/generate-product-config.cjs
step node scripts/generate-checkout-page.cjs
step node scripts/audit-guide-library.cjs --check
step node scripts/generate-citation-guides.cjs
step node scripts/generate-spanish-guide-pages.cjs
step node scripts/generate-daily-guides.cjs
step node scripts/generate-link-assets.cjs
step node scripts/generate-catalog-hubs.cjs
step node scripts/generate-curated-collections.cjs
step node scripts/generate-catalog-scale.cjs
step node scripts/build-contextual-navigation.cjs
step node scripts/generate-cycle78-strike-links.cjs
step node scripts/generate-cycle80-strikezone.cjs
# Separate process bounds memory; additive-only, verified existing owners.
step node scripts/generate-consolidated-93-95.cjs
# Cycles97–100: additive existing-URL links and deduplicated bilingual Q&A only.
step node scripts/generate-cycles-97-101.cjs
# Cycle103: ten additional deduplicated bilingual Q&A topics on existing guides.
step node scripts/generate-cycles-102-106.cjs
# Feeds are real build assets, never SPA fallback pages.
for rss in feed.xml feed-es.xml guides-feed.xml guides-es-feed.xml guides-es.xml; do test -s "public/$rss"; done
for entry in shop; do
  if [ -d "$entry" ]; then cp -r "$entry" public/; fi
done
for page in about-us faq privacy terms shipping-and-returns track-order wishlist shop; do
  if [ -f "$page.html" ]; then cp "$page.html" public/; fi
done
cp _headers _redirects public/
if [ -f sw.js ]; then cp sw.js public/; fi
if [ -f manifest.webmanifest ]; then cp manifest.webmanifest public/; fi
step node scripts/inject-brand-directory.cjs public
step node scripts/canonicalize-internal-links.cjs
step node scripts/audit-guide-routes.cjs
# Normalize every shipped HTML shell, including any legacy inputs; then fail on
# placeholder identity in ALL publishable HTML, JS, translations and metadata.
step node scripts/normalize-page-headings.cjs public
step node scripts/normalize-business-identity.cjs public
step node scripts/inject-google-consent.cjs public
step node scripts/inject-openai-ads.cjs public
step node scripts/audit-business-identity.cjs public
step node scripts/audit-ai-resources.cjs public
echo 'Public directory prepared (admin isolated behind Worker; source files excluded).'

# Catch incomplete merchant entities before deployment, including Spanish records.
step node scripts/audit-merchant-schema.cjs public
step node scripts/audit-cycle10b.cjs public
step node scripts/audit-catalog-offers.cjs public

# Validate the exact three shipped feed files together, not just their generators.
step node scripts/audit-product-feeds.cjs

# Approved articles and hub links after existing article writers, before sitemap checks/sharding.
step node scripts/integrate-approved-guide-batches.cjs
# Five route pilot owns its answer after all historical editorial additions.
step node scripts/finalize-answer-first-pilot.cjs
step node scripts/finalize-brand-template-rewrites.cjs

# Canonical/indexable route inventory only; exhaustive local/live HTTP is separate.
step node scripts/audit-sitemap-purity.cjs --inventory-only
# Deploy language-organized shards and a master index; source urlsets are inputs only.
parallel_steps scripts/generate-sitemap-shards.cjs scripts/minify-public-assets.cjs
