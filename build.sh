#!/bin/bash
set -e

rm -rf public
mkdir -p public
mkdir -p .well-known

if git rev-parse HEAD >/dev/null 2>&1; then
  git rev-parse HEAD > .well-known/indexing-deployment.txt
else
  echo "ok" > .well-known/indexing-deployment.txt
fi

echo "Copying web assets to public/..."
# Added admin.html to the list below:
cp -r index.html admin.html products.json sitemap.xml feed.xml llms.txt ai-catalog.json assets .well-known public/ 2>/dev/null || true

# Multilingual SEO discovery must be included in the deployed asset directory.
# Fail the build instead of silently publishing a missing sitemap or robots file.
for required in robots.txt sitemap-es.xml; do
  if [ ! -f "$required" ]; then
    echo "Missing required SEO asset: $required" >&2
    exit 1
  fi
  cp "$required" public/
done

echo "Public directory prepared successfully with web assets."
