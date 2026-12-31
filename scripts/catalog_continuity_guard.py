#!/usr/bin/env python3
"""Fail closed before publication; never synthesize stock or identity mappings."""
import argparse
import hashlib
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def identities(products):
    result = {}
    slugs = set()
    for p in products:
        identifier, slug = str(p.get('id') or ''), p.get('slug')
        if not identifier or not isinstance(slug, str) or not slug or identifier in result or slug in slugs:
            raise ValueError('Invalid or duplicate product identity')
        result[identifier] = slug
        slugs.add(slug)
    if not result:
        raise ValueError('Empty catalog')
    return result

def published_urls(root):
    urls = set()
    for file in ['sitemap.xml', 'sitemap-es.xml']:
        tree = ET.parse(root/file)
        if tree.getroot().tag != '{http://www.sitemaps.org/schemas/sitemap/0.9}urlset':
            raise ValueError('Expected source urlset, not deployed sitemap index')
        rows = [node.text for node in tree.findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
        if not rows or any(not url or not url.startswith('https://www.perfumeregistry.com/') for url in rows):
            raise ValueError('Invalid published sitemap identity')
        urls.update(rows)
    return urls

# PR 74 preserves dashboard variables. Authenticate the entire approved file,
# then reverse only its unique addition to verify the unchanged shared pin.
WRANGLER_KEEP_VARS_SHA256 = '2ec999eb63f9118f497ed83951a963c0e9be8ff2037691f7c02a90b4754ffd05'
WRANGLER_SHARED_SHA256 = '1c939f886e712dd0f633efb0076841c917f3c310f7bd95d6634626aba0edac7b'

def protected_matches(root, file, expected, actual):
    if actual == expected:
        return True
    if (file != 'wrangler.jsonc' or expected != WRANGLER_SHARED_SHA256
            or actual != WRANGLER_KEEP_VARS_SHA256):
        return False
    source = (root/file).read_bytes()
    addition = b'  "keep_vars": true,\n'
    return (source.count(addition) == 1
            and hashlib.sha256(source.replace(addition, b'', 1)).hexdigest() == expected)

def capture(root):
    expected = json.loads((root/'scripts/cycle58-protected.json').read_text())
    # The complete Worker is locked as well as the 23 source files. This avoids
    # requiring Node dependencies during the early, pre-translation check.
    # Store actual bytes, not normalized hashes: check() rejects all later drift.
    hashes = {p: hashlib.sha256((root/p).read_bytes()).hexdigest() for p in [*expected, '_worker.js']}
    for p, value in expected.items():
        if not protected_matches(root, p, value, hashes[p]):
            raise ValueError('Protected baseline already drifted: '+p)
    return {'version': 1, 'products': identities(json.loads((root/'products.json').read_text())), 'hashes': hashes, 'urls': sorted(published_urls(root))}

def check(root, before):
    if before.get('version') != 1 or not before.get('products') or not before.get('hashes') or not before.get('urls'):
        raise ValueError('Invalid continuity snapshot')
    after = identities(json.loads((root/'products.json').read_text()))
    failures = [{'id': identifier, 'published_slug': slug, 'current_slug': after.get(identifier)}
                for identifier, slug in before['products'].items() if after.get(identifier) != slug]
    protected = [p for p, value in before['hashes'].items()
                 if hashlib.sha256((root/p).read_bytes()).hexdigest() != value]
    live_slugs = set(after.values())
    product_url = re.compile(r'^https://www\.perfumeregistry\.com/(?:products|es/productos)/([a-z0-9-]+)$')
    def still_live(url):
        match = product_url.match(url)
        return bool(match and match.group(1) in live_slugs)
    removed_urls = sorted(url for url in set(before['urls']) - published_urls(root)
                          if not still_live(url))
    return {'complete': not failures and not protected and not removed_urls, 'removed_or_renamed': failures, 'protected_changes': protected, 'removed_urls': removed_urls}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=['snapshot', 'check'])
    parser.add_argument('snapshot', type=Path)
    parser.add_argument('--diagnostics', type=Path)
    args = parser.parse_args()
    # Workflow state belongs outside the source tree, preventing accidental
    # overwrites of product data, protected sources or registries.
    for target in [args.snapshot, args.diagnostics]:
        if target and (target.resolve() == ROOT or ROOT in target.resolve().parents):
            parser.error('Guard state and diagnostics must be outside the repository')
    if args.mode == 'snapshot':
        args.snapshot.parent.mkdir(parents=True, exist_ok=True)
        args.snapshot.write_text(json.dumps(capture(ROOT)))
    else:
        result = check(ROOT, json.loads(args.snapshot.read_text()))
        if args.diagnostics:
            args.diagnostics.parent.mkdir(parents=True, exist_ok=True)
            args.diagnostics.write_text(json.dumps(result, indent=2)+'\n')
        print(json.dumps(result))
        if not result['complete']:
            raise SystemExit('Catalog publication blocked: published identities or protected sources changed')

if __name__ == '__main__':
    main()
