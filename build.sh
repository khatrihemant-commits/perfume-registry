#!/bin/bash
rm -rf public
mkdir -p public
cp -r index.html products.json sitemap.xml feed.xml llms.txt ai-catalog.json assets .well-known public/ 2>/dev/null || true
echo "Public directory prepared successfully with web assets."
