"""Fail closed on supplier identity loss and preserve the full published URL set.

Supplier-absent published rows retain content/URLs with explicit unavailable flags.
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


def retain_supplier_absent(previous, incoming, supplier_audit):
    """Retain only audited true omissions, never invalid or renamed supplier rows."""
    identity_map(previous)
    after = identity_map(incoming)
    audit = supplier_audit or {}
    if 'supplier_ids' not in audit:
        return list(incoming)  # unchanged guard diagnoses unaudited omissions
    raw = audit['supplier_ids']
    if (not isinstance(raw, list) or not raw
            or any(not isinstance(item, str) or not item.strip() for item in raw)
            or len(set(raw)) != len(raw)
            or not isinstance(audit.get('supplier_rows'), int)
            or audit['supplier_rows'] < len(raw)):
        raise ValueError('Invalid or empty supplier snapshot audit')
    raw_ids = set(raw)
    if not set(after).issubset(raw_ids):
        raise ValueError('Candidate ID missing from raw supplier audit')
    retained = [{**p, 'catalog_status': 'missing_from_supplier',
                 'availability': 'out_of_stock', 'in_stock': False, 'orderable': False}
                for p in previous if str(p['id']) not in after and str(p['id']) not in raw_ids]
    # FTP row order is not a publication change. Keep existing supplier rows in
    # their published order, then new rows in supplier order, then true omissions.
    incoming_by_id = {str(p['id']): p for p in incoming}
    known = {str(p['id']) for p in previous}
    ordered = [incoming_by_id[str(p['id'])] for p in previous if str(p['id']) in incoming_by_id]
    ordered.extend(p for p in incoming if str(p['id']) not in known)
    planned = ordered + retained
    ensure_identity_continuity(previous, planned, audit)
    return planned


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
    # Build scripts match the plain <url> form, so only declare a local default
    # namespace when the source uses prefixed sitemap elements.
    prefixed = not re.search(r'<urlset[\s>]', text)
    tag = '<url xmlns="' + NS + '">' if prefixed else '<url>'
    payload = ''.join('  ' + tag + '<loc>' + escape(url) +
                      '</loc><changefreq>weekly</changefreq><priority>0.5</priority></url>\n'
                      for url in additions)
    pos = closing[0].start()
    planned = text[:pos] + payload + text[pos:]
    final = ET.fromstring(planned)
    actual = [x.text for x in final.findall('.//{' + NS + '}loc')]
    if len(actual) != len(urls) + len(additions) or not existing.issubset(actual):
        raise ValueError('Sitemap plan failed continuity validation')
    return planned
