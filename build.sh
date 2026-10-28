#!/bin/bash
set -e

rm -rf public
mkdir -p public
mkdir -p .well-known

# Generate a small deployment marker (< 100 bytes)
if git rev-parse HEAD >/dev/null 2>&1; then
  git rev-parse HEAD > .well-known/indexing-deployment.txt
else
  echo "OK" > .well-known/indexing-deployment.txt
fi

echo "Copying web assets to public/..."
cp -r index.html products.json sitemap.xml feed.xml llms.txt ai-catalog.json assets .well-known public/ 2>/dev/null || true

echo "Public directory prepared successfully with web assets."
