#!/bin/bash
set -euo pipefail
# Build an allowlisted public directory; never publish admin or source tooling.
rm -rf public
mkdir -p public .well-known
node scripts/write-deployment-marker.js .
node scripts/add-guides-to-sitemap.js
node scripts/generate-llms-guides.js
node scripts/generate-llms-full.js
PRODUCTS_OUTPUT_DIR=public/products node scripts/generate-product-pages.js
PRODUCTS_OUTPUT_DIR=public/products node scripts/fix-product-identifiers.js
for required in index.html products.json sitemap.xml sitemap-es.xml robots.txt feed.xml llms.txt llms-full.txt ai.html ai-catalog.json; do
  test -f "$required" || { echo "Missing required asset: $required" >&2; exit 1; }
  cp "$required" public/
done
cp -r assets .well-known public/
for entry in shop; do
  if [ -d "$entry" ]; then cp -r "$entry" public/; fi
done
for page in about-us faq privacy terms shipping-and-returns track-order wishlist shop; do
  if [ -f "$page.html" ]; then cp "$page.html" public/; fi
done
cp _headers _redirects public/
node scripts/inject-brand-directory.cjs public
echo 'Public directory prepared (admin and source files excluded).'
