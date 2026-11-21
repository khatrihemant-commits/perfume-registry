"""Consolidated offline migration review; deliberately not deployable routing."""
import collections
import hashlib
import json
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def exception_reason(checks):
    if not checks['brand']:
        return 'brand_conflict'
    if not checks['size']:
        return 'size_or_composite_format_requires_review'
    if not checks['typeWithSize']:
        return 'type_tester_set_or_packaging_difference'
    return 'product_name_difference'


def build():
    with zipfile.ZipFile(ROOT / 'deliverables/rangoutlet-perfume-variant-review-v1.zip') as archive:
        singles = [json.loads(line) for line in archive.read('single_sku_second_pass.jsonl').splitlines()]
        multis = [json.loads(line) for line in archive.read('multi_sku_variants.jsonl').splitlines()]
    with zipfile.ZipFile(ROOT / 'deliverables/rangoutlet-perfume-reconciliation-v1.zip') as archive:
        history = [json.loads(line) for line in archive.read('single_sku_historical_only.jsonl').splitlines()]
        unresolved = [json.loads(line) for line in archive.read('unresolved.jsonl').splitlines()]
    queue, ledger, exceptions = [], [], []
    for row in singles:
        review = row['secondPassReview']
        exact = review['result'] == 'exact_metadata_candidate'
        product = row['variants'][0]['repositoryProduct']
        state = 'awaiting_live_checks_and_collision_clearance' if exact else exception_reason(review['checks'])
        ledger.append({'handle': row['handle'], 'sourcePath': row['shopifyPath'], 'state': state, 'approval': 'not_approved'})
        if exact:
            queue.append({'sourcePath': row['shopifyPath'], 'expectedSku': str(product['id']), 'expectedName': product['name'],
                          'expectedCanonical': review['candidateDestination'], 'status': 'not_checked', 'approval': 'not_approved'})
        else:
            exceptions.append({**row, 'exceptionCategory': state})
    for state, rows in [('multi_sku_strategy_required', multis), ('historical_only_destination_unresolved', history), ('identity_unresolved', unresolved)]:
        ledger.extend({'handle': row['handle'], 'sourcePath': row['shopifyPath'], 'state': state, 'approval': 'not_approved'} for row in rows)
    assert len(ledger) == len({r['handle'] for r in ledger}) == 8138
    assert len(queue) == 3749
    queue_text = ''.join(json.dumps(row) + '\n' for row in queue)
    manifest = {'schemaVersion': 2, 'reviewOnly': True, 'deployable': False, 'approvedRows': 0,
                'handleCount': len(ledger), 'liveQueueCount': len(queue),
                'liveQueueSha256': hashlib.sha256(queue_text.encode()).hexdigest(),
                'states': dict(collections.Counter(r['state'] for r in ledger)), 'liveRequestsMade': 0,
                'limitations': ['No source redirects or query policies approved.', 'All multi-SKU handles held regardless of variant matches.',
                               'Historical-only and unknown identities require further evidence.',
                               'Full 632-clothing-handle exclusion ledger is still required for independent clearance.',
                               'Live queue supersedes the earlier 1,809-entry queue; do not combine them.']}
    with zipfile.ZipFile(ROOT / 'deliverables/rangoutlet-perfume-readiness-v2.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
        archive.writestr('manifest.json', json.dumps(manifest, indent=2) + '\n')
        archive.writestr('live_validation_queue.jsonl', queue_text)
        archive.writestr('handle_readiness.jsonl', ''.join(json.dumps(r) + '\n' for r in ledger))
        archive.writestr('metadata_exceptions.jsonl', ''.join(json.dumps(r) + '\n' for r in exceptions))
    (ROOT / 'deliverables/rangoutlet-perfume-readiness-summary.json').write_text(json.dumps(manifest, indent=2) + '\n')
    print(json.dumps(manifest, indent=2))


if __name__ == '__main__':
    build()
