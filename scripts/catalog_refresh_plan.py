"""Fail closed on supplier identity loss and preserve the full published URL set.

No stock, price, translation, routing or protected-source policy is changed here.
This module plans only; callers decide when to write an accepted plan.
"""
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path
from xml.sax.saxutils import escape

NS = 'http://www.sitemaps.org/schemas/sitemap/0.9'
BASE = 'https://www.perfumeregistry.com'
SAFE = re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')


class IdentityLoss(ValueError):
    def __init__(self, report):
        self.report = report
        super().__init__('Supplier publication blocked before writes: ' +
                         json.dumps(report, ensure_ascii=False))


def identity_map(records):
    result, slugs = {}, set()
    for row in records:
        item, slug = str(row.get('id') or ''), row.get('slug')
        if (not item or not isinstance(slug, str) or not SAFE.fullmatch(slug)
                or item in result or slug in slugs):
            raise ValueError('Empty, duplicate or unsafe catalog identity')
        result[item] = slug
        slugs.add(slug)
    if not result:
        raise ValueError('Empty catalog is not a refresh')
    return result


def ensure_identity_continuity(previous, incoming, supplier_audit=None):
    before, after = identity_map(previous), identity_map(incoming)
    audit = supplier_audit or {}
    raw_ids = set(audit.get('supplier_ids', []))
    excluded = audit.get('excluded_ids', {})
    changes = []
    for item, slug in before.items():
        if after.get(item) == slug:
            continue
        reason = ('renamed_slug' if item in after else
                  excluded.get(item) or
                  ('absent_from_supplier_snapshot' if 'supplier_ids' in audit and item not in raw_ids
                   else 'absent_from_candidate'))
        changes.append({'id': item, 'published_slug': slug,
                        'candidate_slug': after.get(item), 'reason': reason})
    report = {'complete': not changes, 'previous_count': len(before),
              'candidate_count': len(after), 'removed_or_renamed': changes,
              'supplier_rows': audit.get('supplier_rows'),
              'translations_checked': False}
    if changes:
        raise IdentityLoss(report)
    return report


def sitemap_with_products(file, records):
    """Append new product entries while retaining ALL existing bytes and metadata.

    Never use the active supplier list as an allowlist for historical, guide,
    brand or category URLs. Invalid/ambiguous source XML fails before writing.
    """
    identities = identity_map(records)
    raw = Path(file).read_bytes()
    # Explicitly require UTF-8, the repository's source sitemap encoding.
    text = raw.decode('utf-8')
    root = ET.fromstring(text)
    if root.tag != '{' + NS + '}urlset':
        raise ValueError('Expected published source sitemap urlset, not an index')
    elements = root.findall('{' + NS + '}url')
    urls = []
    for element in elements:
        locs = element.findall('{' + NS + '}loc')
        if len(locs) != 1 or not locs[0].text or not locs[0].text.startswith(BASE + '/'):
            raise ValueError('Invalid published sitemap entry')
        urls.append(locs[0].text)
    if not urls or len(set(urls)) != len(urls):
        raise ValueError('Empty or duplicate published sitemap entries')
    existing = set(urls)
    additions = [BASE + '/products/' + slug for slug in identities.values()
                 if BASE + '/products/' + slug not in existing]
    if not additions:
        return text
    closing = list(re.finditer(r'</(?:[A-Za-z_][\w.-]*:)?urlset\s*>', text))
    if len(closing) != 1:
        raise ValueError('Ambiguous sitemap closing element')
    # A local default namespace makes additions correct even if the source uses
    # prefixed sitemap elements. Existing xhtml alternates remain byte-identical.
    payload = ''.join('  <url xmlns="' + NS + '"><loc>' + escape(url) +
                      '</loc><changefreq>weekly</changefreq><priority>0.5</priority></url>\n'
                      for url in additions)
    pos = closing[0].start()
    planned = text[:pos] + payload + text[pos:]
    final = ET.fromstring(planned)
    actual = [x.text for x in final.findall('.//{' + NS + '}loc')]
    if len(actual) != len(urls) + len(additions) or not existing.issubset(actual):
        raise ValueError('Sitemap plan failed continuity validation')
    return planned
