"""Conservative exact metadata comparison, not redirect approval."""
import collections
import hashlib
import json
import re
import unicodedata
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def norm(value):
    value = unicodedata.normalize('NFKC', str(value)).casefold()
    return ' '.join(re.sub(r'[^\w.]+', ' ', value).split())


def compare(row, product):
    variant = row['variants'][0]
    vendor = row['vendor']
    title = row['title']
    suffix = ' by ' + vendor
    title_suffix_present = title.casefold().endswith(suffix.casefold())
    base = title[:-len(suffix)] if title_suffix_present else title
    option = variant['optionValues'][0]
    # Never translate units, round bottle sizes, or equate tester and retail.
    size_match = re.match(r'^(\d+(?:\.\d+)?\s*(?:oz|ml))\b', option, re.I)
    size = size_match.group(1) if size_match else None
    checks = {
        'sku': variant['sku'] == str(product['id']),
        'brand': norm(vendor) == norm(product.get('brand', '')),
        'sourceTitleStructure': title_suffix_present,
        'size': bool(size) and norm(size) == norm(product.get('size', '')),
        'fullProductName': bool(size) and norm(vendor + ' ' + base + ' ' + size) == norm(product.get('name', '')),
        'typeWithSize': bool(size) and norm(row['type'] + ' ' + size) == norm(product.get('type', '')),
    }
    return checks


def main():
    with zipfile.ZipFile(ROOT / 'deliverables/rangoutlet-perfume-reconciliation-v1.zip') as archive:
        rows = [json.loads(line) for line in archive.read('single_sku_current_candidate.jsonl').splitlines()]
    current = {str(p['id']): p for p in json.loads((ROOT / 'products.json').read_text())}
    groups = {'exact_metadata_candidates': [], 'metadata_exceptions': []}
    failures = collections.Counter()
    for row in rows:
        product = current[row['variants'][0]['sku']]
        checks = compare(row, product)
        failures.update(k for k, value in checks.items() if not value)
        exact = all(checks.values())
        row['metadataChecks'] = checks
        row['metadataResult'] = 'exact_normalized_match_not_approved' if exact else 'manual_review_required'
        groups['exact_metadata_candidates' if exact else 'metadata_exceptions'].append(row)
    summary = {'reviewOnly': True, 'deployable': False, 'approvedRows': 0,
               'reviewedSingleSkuHandles': len(rows), 'counts': {k: len(v) for k, v in groups.items()},
               'failedCheckCounts': dict(failures), 'liveRequestsMade': 0,
               'limitations': ['Exact normalized metadata is not live identity or canonical verification.',
                              'Punctuation and case normalized only; no unit conversion or fuzzy matching.',
                              'Multi-SKU, historical-only and unresolved handles remain in the preceding reconciliation.',
                              'No clothing ledger collision clearance or source-domain publication verification.'],
               'inputSha256': {p: hashlib.sha256((ROOT / p).read_bytes()).hexdigest() for p in ['products.json', 'deliverables/rangoutlet-perfume-reconciliation-v1.zip']}}
    live = []
    for row in groups['exact_metadata_candidates']:
        product = current[row['variants'][0]['sku']]
        live.append({'sourcePath': row['shopifyPath'], 'expectedSku': str(product['id']),
                     'expectedName': product['name'], 'expectedCanonical': 'https://www.perfumeregistry.com/products/' + product['slug'],
                     'requiredChecks': ['HTTP 200 without redirect', 'self canonical', 'rendered exact product identity', 'no soft 404'],
                     'status': 'not_checked', 'approval': 'not_approved'})
    with zipfile.ZipFile(ROOT / 'deliverables/rangoutlet-perfume-metadata-review-v1.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
        archive.writestr('manifest.json', json.dumps(summary, indent=2) + '\n')
        for name, data in {**groups, 'live_validation_queue': live}.items():
            archive.writestr(name + '.jsonl', ''.join(json.dumps(r) + '\n' for r in data))
    (ROOT / 'deliverables/rangoutlet-perfume-metadata-summary.json').write_text(json.dumps(summary, indent=2) + '\n')
    print(json.dumps(summary, indent=2))


if __name__ == '__main__':
    main()
