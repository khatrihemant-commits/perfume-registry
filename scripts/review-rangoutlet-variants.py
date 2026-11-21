"""Second-pass exact naming review and variant-level comparison. No route approval."""
import collections
import importlib.util
import json
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('metadata', ROOT / 'scripts/review-rangoutlet-metadata.py')
metadata = importlib.util.module_from_spec(spec)
spec.loader.exec_module(metadata)


def assess(row, variant, product):
    if product is None:
        return {'result': 'no_current_catalog_match', 'checks': None}
    checks = metadata.compare({**row, 'variants': [variant]}, product)
    # Some product names already begin with their brand; require an exact
    # complete name including variant type/size instead of adding it twice.
    suffix = ' by ' + row['vendor']
    title = row['title']
    base = title[:-len(suffix)] if title.casefold().endswith(suffix.casefold()) else ''
    brand = metadata.norm(row['vendor'])
    already_branded = bool(brand) and (metadata.norm(base) + ' ').startswith(brand + ' ')
    alternative = (already_branded and checks['size'] and
                   metadata.norm(base + ' ' + product.get('size', '')) == metadata.norm(product.get('name', '')))
    checks['fullProductName'] = checks['fullProductName'] or bool(alternative)
    return {'result': 'exact_metadata_candidate' if all(checks.values()) else 'metadata_exception',
            'checks': checks, 'brandAlreadyInSourceName': bool(alternative),
            'candidateDestination': 'https://www.perfumeregistry.com/products/' + product['slug'],
            'approval': 'not_approved', 'liveStatus': 'not_checked'}


def main():
    current = {str(p['id']): p for p in json.loads((ROOT / 'products.json').read_text())}
    with zipfile.ZipFile(ROOT / 'deliverables/rangoutlet-perfume-reconciliation-v1.zip') as archive:
        singles = [json.loads(line) for line in archive.read('single_sku_current_candidate.jsonl').splitlines()]
        multis = [json.loads(line) for line in archive.read('multi_sku_requires_review.jsonl').splitlines()]
    single_results = []
    for row in singles:
        v = row['variants'][0]
        single_results.append({**row, 'secondPassReview': assess(row, v, current.get(v['sku']))})
    multi_results = []
    for row in multis:
        variants = [{**v, 'metadataReview': assess(row, v, current.get(v['sku']))} for v in row['variants']]
        multi_results.append({**row, 'variants': variants, 'selectedDestination': None,
                              'routingDecision': 'hold_requires_variant_selection_strategy', 'approval': 'not_approved'})
    summary = {'reviewOnly': True, 'deployable': False, 'approvedRows': 0,
               'singleSkuHandleResults': dict(collections.Counter(r['secondPassReview']['result'] for r in single_results)),
               'brandAlreadyPresentExactMatches': sum(r['secondPassReview']['brandAlreadyInSourceName'] and r['secondPassReview']['result'] == 'exact_metadata_candidate' for r in single_results),
               'multiSkuHandles': len(multi_results),
               'multiSkuVariantResults': dict(collections.Counter(v['metadataReview']['result'] for r in multi_results for v in r['variants'])),
               'multiSkuHandlesAllVariantsExact': sum(all(v['metadataReview']['result'] == 'exact_metadata_candidate' for v in r['variants']) for r in multi_results),
               'liveRequestsMade': 0,
               'limitations': ['No multi-SKU handle has a selected destination, even if every variant matches.',
                              'Shopify numeric variant IDs are absent; SKU/options are not a query redirect policy.',
                              'Single-SKU second-pass matches are offline metadata leads, not routing approvals.',
                              'The preceding 1,809-entry live queue is unchanged; additional candidates require a new queue.',
                              'No live destination checks, full clothing-ledger clearance or migration cutover.']}
    with zipfile.ZipFile(ROOT / 'deliverables/rangoutlet-perfume-variant-review-v1.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
        archive.writestr('manifest.json', json.dumps(summary, indent=2) + '\n')
        for name, data in [('single_sku_second_pass', single_results), ('multi_sku_variants', multi_results)]:
            archive.writestr(name + '.jsonl', ''.join(json.dumps(r) + '\n' for r in data))
    (ROOT / 'deliverables/rangoutlet-perfume-variant-summary.json').write_text(json.dumps(summary, indent=2) + '\n')
    print(json.dumps(summary, indent=2))


if __name__ == '__main__':
    main()
