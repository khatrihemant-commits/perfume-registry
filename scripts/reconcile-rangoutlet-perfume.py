"""Offline identity reconciliation; never emits approved routing configuration."""
import collections
import hashlib
import json
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def reconcile(row, current, historical):
    variants = []
    for variant in row['variants']:
        sku = variant['sku']
        product = current.get(sku)
        variants.append({**variant,
            'identityEvidence': 'current_catalog_id' if product else 'historical_url_owner_id' if sku in historical else 'no_repository_id_match',
            'repositoryProduct': {k: product.get(k) for k in ('id', 'name', 'brand', 'size', 'type', 'slug')} if product else None,
            'historicalSlugs': historical.get(sku, []),
            'candidateDestination': 'https://www.perfumeregistry.com/products/' + product['slug'] if product else None,
            'identityReview': 'required', 'liveStatus': 'not_checked'})
    skus = {v['sku'] for v in variants}
    state = ('multi_sku_requires_review' if len(skus) > 1 else
             'single_sku_current_candidate' if variants and variants[0]['repositoryProduct'] else
             'single_sku_historical_only' if variants and variants[0]['historicalSlugs'] else
             'unresolved')
    return {**row, 'variants': variants, 'reconciliation': state,
            'approval': 'not_approved', 'selectedDestination': None,
            'queryPolicy': 'unresolved_no_shopify_variant_ids',
            'sourceEvidence': 'shopify_csv_handle_not_independent_http_publication_proof'}


def main():
    source = ROOT / 'rangoutlet-perfume-handles-v1.0.0.zip'
    with zipfile.ZipFile(source) as archive:
        manifest = json.loads(archive.read('manifest.json'))
        payload = archive.read('handles.jsonl')
    assert hashlib.sha256(payload).hexdigest() == manifest['payload']['sha256']
    rows = [json.loads(line) for line in payload.splitlines()]
    assert len(rows) == len({r['handle'] for r in rows}) == manifest['counts']['perfumeHandles']
    assert sum(len(r['variants']) for r in rows) == manifest['counts']['variantRecords']
    current = {}
    for product in json.loads((ROOT / 'products.json').read_text()):
        key = str(product['id'])
        assert key not in current, 'Duplicate current product ID'
        current[key] = product
    historical = collections.defaultdict(list)
    for slug, owners in json.loads((ROOT / 'scripts/data/product-url-history.json').read_text())['owners'].items():
        for owner in owners:
            historical[str(owner)].append(slug)
    results = [reconcile(row, current, historical) for row in rows]
    counts = dict(collections.Counter(r['reconciliation'] for r in results))
    summary = {'reviewOnly': True, 'deployable': False, 'approvedRows': 0,
               'handles': len(results), 'variantRecords': sum(len(r['variants']) for r in results),
               'counts': counts, 'liveRequestsMade': 0,
               'sourceZipSha256': hashlib.sha256(source.read_bytes()).hexdigest(),
               'inputSha256': {p: hashlib.sha256((ROOT / p).read_bytes()).hexdigest() for p in ['products.json', 'scripts/data/product-url-history.json']},
               'limitations': ['SKU equality requires title, brand, concentration, size and tester/set identity review.',
                              'No preferred SKU selected for multi-SKU handles.',
                              'Historical aliases do not establish a working destination or authorize redirects.',
                              'No live destination verification; outbound network does not allow production hosts.',
                              'Full 632-handle clothing exclusion ledger and original CSV not revalidated here.',
                              'No inferred host, Spanish source URL, nested collection URL or Shopify variant ID.']}
    out = ROOT / 'deliverables/rangoutlet-perfume-reconciliation-v1.zip'
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as archive:
        archive.writestr('manifest.json', json.dumps(summary, indent=2) + '\n')
        for state in counts:
            archive.writestr(state + '.jsonl', ''.join(json.dumps(r) + '\n' for r in results if r['reconciliation'] == state))
    (ROOT / 'deliverables/rangoutlet-perfume-reconciliation-summary.json').write_text(json.dumps(summary, indent=2) + '\n')
    print(json.dumps(summary, indent=2))


if __name__ == '__main__':
    main()
