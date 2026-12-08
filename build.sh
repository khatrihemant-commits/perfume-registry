#!/bin/bash
set -euo pipefail
# Install the nested build dependency on clean Cloudflare checkouts too.
if ! node -e "require('./scripts/node_modules/jsdom')" >/dev/null 2>&1; then
  npm ci --prefix scripts --include=dev --ignore-scripts --no-audit --no-fund
fi
# Build an allowlisted public directory; admin authoring HTML is isolated behind the Worker gate.
rm -rf public
mkdir -p public/_private .well-known
# Worker gates every /_private path; admin HTML is served only after signed login.
cp admin.html public/_private/admin.html
node scripts/write-deployment-marker.js .
node scripts/generate-spanish-routes.js
node scripts/apply-cycle18-brands.cjs
node scripts/apply-priority-brands.cjs
node scripts/apply-cycle50-faqs.cjs
node scripts/revise-legacy-guide-content.cjs
node scripts/reconcile-guide-products.cjs
node scripts/sync-guide-translations.cjs
node scripts/generate-llms-guides.js
node scripts/generate-llms-full.js
node scripts/sync-feed-prices.cjs
node scripts/generate-openai-feed.cjs
node scripts/generate-product-url-aliases.cjs
test -s public/feed.csv
test -s public/feed.csv.gz
test -s public/feed-status.json
test -s public/feed-es.csv
test -s public/feed-es.csv.gz
test -s public/feed-es-status.json
node scripts/generate-brand-faq-worker.cjs
node scripts/generate-seo-presentation.cjs
node scripts/generate-brand-page-artifacts.cjs
node scripts/generate-featured-picks.cjs
node scripts/generate-pdp-depth.cjs
node scripts/generate-spanish-seo.js
# Canonical pairs must use this build, not stale tracked translation shards.
node scripts/add-guides-to-sitemap.js
node scripts/normalize-sitemap-dates.cjs
node scripts/sync-ai-manifests.cjs
PRODUCTS_OUTPUT_DIR=public/products node scripts/generate-product-pages.js
PRODUCTS_OUTPUT_DIR=public/products node scripts/fix-product-identifiers.js
for required in index.html products.json sitemap.xml sitemap-es.xml robots.txt feed.xml llms.txt llms-full.txt ai.html ai-catalog.json; do
  test -f "$required" || { echo "Missing required asset: $required" >&2; exit 1; }
  if [ "$required" != ai.html ]; then cp "$required" public/; fi
done
mkdir -p public/_private/ai
cp ai.html public/_private/ai/index.html
cp -r assets .well-known public/
# Explicitly allowlist only the configured public IndexNow verification file.
node scripts/publish-indexnow-key.cjs
node scripts/generate-product-config.cjs
node scripts/generate-checkout-page.cjs
node scripts/audit-guide-library.cjs --check
node scripts/generate-citation-guides.cjs
node scripts/generate-spanish-guide-pages.cjs
node scripts/generate-link-assets.cjs
node scripts/generate-catalog-hubs.cjs
node scripts/generate-curated-collections.cjs
node scripts/generate-catalog-scale.cjs
node scripts/generate-cycle71-navigation.cjs
node scripts/generate-cycle74-navigation.cjs
node scripts/generate-cycle75-navigation.cjs
node scripts/generate-cycle76-navigation.cjs
node scripts/generate-cycle78-navigation.cjs
node scripts/generate-cycle78-strike-links.cjs
node scripts/generate-cycle80-strikezone.cjs
# Separate process bounds memory; additive-only, verified existing owners.
node scripts/generate-consolidated-93-95.cjs
# Cycles97–100: additive existing-URL links and deduplicated bilingual Q&A only.
node scripts/generate-cycles-97-101.cjs
# Cycle103: ten additional deduplicated bilingual Q&A topics on existing guides.
node scripts/generate-cycles-102-106.cjs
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
node scripts/inject-brand-directory.cjs public
node scripts/canonicalize-internal-links.cjs
node scripts/audit-guide-routes.cjs
# Normalize every shipped HTML shell, including any legacy inputs; then fail on
# placeholder identity in ALL publishable HTML, JS, translations and metadata.
node scripts/normalize-page-headings.cjs public
node scripts/normalize-business-identity.cjs public
node scripts/inject-google-consent.cjs public
node scripts/audit-business-identity.cjs public
node scripts/audit-ai-resources.cjs public
echo 'Public directory prepared (admin isolated behind Worker; source files excluded).'

# Catch incomplete merchant entities before deployment, including Spanish records.
node scripts/audit-merchant-schema.cjs public
node scripts/audit-cycle10b.cjs public
node scripts/audit-catalog-offers.cjs public

# Validate the exact three shipped feed files together, not just their generators.
node scripts/audit-product-feeds.cjs

# Canonical/indexable route inventory only; exhaustive local/live HTTP is separate.
node scripts/audit-sitemap-purity.cjs
# Deploy language-organized shards and a master index; source urlsets are inputs only.
node scripts/generate-sitemap-shards.cjs

# Cycle58: presentation-only trivia minification, checked for AST equivalence.
node scripts/minify-public-assets.cjs

# Add only the approved 33 bilingual guide pairs after all asset writers.
# No routing, sitemap, existing-guide or cache-policy changes.
node deliverables/guide-asset-integration/integrate.cjs \
  --public "$PWD/public" \
  --package "$PWD/deliverables/fragrance-guides-publication" \
  --write
