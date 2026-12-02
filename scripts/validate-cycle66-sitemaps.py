"""Strict deployed sitemap validation; stdlib XML parser, no network or mutation."""
import json, sys, pathlib, xml.etree.ElementTree as E
BASE = 'https://www.perfumeregistry.com'
NS = '{http://www.sitemaps.org/schemas/sitemap/0.9}'
H = '{http://www.w3.org/1999/xhtml}'

def validate(directory):
    root = pathlib.Path(directory)
    manifest = json.loads((root / 'assets/sitemap-manifest.json').read_text())
    shards = manifest['shards']
    expected = [('sitemap-en-1.xml', 'en', 10000), ('sitemap-en-2.xml', 'en', 2429), ('sitemap-es-1.xml', 'es', 10000), ('sitemap-es-2.xml', 'es', 2429)]
    assert [(s['file'], s['language'], s['urls']) for s in shards] == expected, 'Published shard inventory changed'
    def parse(file):
        raw = (root / file).read_bytes()
        assert len(raw) < 50000000, 'XML exceeds strict size limit'
        assert b'<!DOCTYPE' not in raw.upper() and b'<!ENTITY' not in raw.upper(), 'DTD/entity forbidden'
        return E.fromstring(raw)
    for file, children in [('sitemap.xml', shards), ('sitemap-es.xml', [s for s in shards if s['language'] == 'es'])]:
        tree = parse(file)
        assert tree.tag == NS+'sitemapindex', 'Expected index root'
        assert all(n.tag == NS+'sitemap' and len(n) == 1 and n[0].tag == NS+'loc' for n in tree), 'Mixed or malformed index nodes'
        assert [n[0].text for n in tree] == [BASE+'/'+s['file'] for s in children], 'Index targets differ'
    pages = {}
    for shard in shards:
        tree = parse(shard['file'])
        assert tree.tag == NS+'urlset', 'Expected shard urlset root'
        assert len(tree) == shard['urls'] and 0 < len(tree) < 50000, 'Shard count differs'
        for n in tree:
            assert n.tag == NS+'url', 'Mixed shard nodes'
            locs = n.findall(NS+'loc')
            assert len(locs) == 1, 'Expected one loc'
            url = locs[0].text
            assert url.startswith(BASE+'/') and '?' not in url and '#' not in url and url not in pages, 'Noncanonical/duplicate loc'
            assert '/archived-sku-' not in url, 'Archive included'
            assert (url == BASE+'/es' or url.startswith(BASE+'/es/')) == (shard['language'] == 'es'), 'Wrong language shard'
            links = n.findall(H+'link')
            pairs = {x.attrib['hreflang']: x.attrib['href'] for x in links}
            assert len(links) == 3 and set(pairs) == {'en', 'es', 'x-default'}, 'Invalid language links'
            assert pairs[shard['language']] == url and pairs['x-default'] == pairs['en'], 'Invalid self/default alternate'
            pages[url] = pairs
    assert len(pages) == manifest['total'] == 24858, 'Total changed'
    for url, pairs in pages.items():
        for target in pairs.values():
            assert target in pages and pages[target] == pairs, 'Nonreciprocal alternate'
    return {'total': len(pages), 'languages': {'en': 12429, 'es': 12429}, 'shards': shards, 'pages': pages}

if __name__ == '__main__':
    print(json.dumps(validate(sys.argv[1])))
