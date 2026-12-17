#!/usr/bin/env python3
"""Check the reviewed Spanish cache without loading the offline model."""
import argparse
import json
from pathlib import Path

try:
    from . import translate_catalog_es as translation
except ImportError:
    import translate_catalog_es as translation

ROOT = Path(__file__).resolve().parent.parent


def status(products, existing=None, overrides=None):
    groups = translation.groups_for(products)
    old = (existing or {}).get('products', {})
    shared = {entry['source_hash']: entry['description'] for entry in old.values()
              if isinstance(entry, dict) and isinstance(entry.get('description'), str)
              and entry.get('source_hash')}
    pending, missing, available = [], [], {}
    for source, group in groups.items():
        key = translation.digest(source)
        value = (overrides or {}).get(key) or shared.get(key, '')
        if (not value or translation.numbers(source) != translation.numbers(value)
                or not all(translation.includes(term, value) for term in group['terms'])):
            pending.extend(group['ids'])
            continue
        for identifier in group['ids']:
            available[identifier] = {'source_hash': key, 'description': value}
            if old.get(identifier) != available[identifier]:
                missing.append(identifier)
    for product in products:
        identifier = str(product.get('id') or '').strip()
        if identifier not in available and identifier not in pending:
            pending.append(identifier)  # Blank sources cannot be translated safely.
    return {'complete': not pending, 'pending': pending, 'missing': missing,
            'available': available, 'cached': len(available), 'catalog': len(products)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--catalog', type=Path, default=ROOT/'products.json')
    parser.add_argument('--output', type=Path, default=ROOT/'assets/spanish-catalog-progress.json')
    parser.add_argument('--overrides', type=Path, default=ROOT/'scripts/spanish-catalog-overrides.json')
    parser.add_argument('--github-output', type=Path)
    parser.add_argument('--apply', action='store_true', help='Materialize available overrides without the model; never write when translation is pending')
    args = parser.parse_args()
    if args.github_output and (args.github_output.resolve() == ROOT or ROOT in args.github_output.resolve().parents):
        parser.error('GitHub output must be outside the repository')
    products = json.loads(args.catalog.read_text(encoding='utf-8'))
    previous = json.loads(args.output.read_text(encoding='utf-8')) if args.output.exists() else None
    overrides = json.loads(args.overrides.read_text(encoding='utf-8')) if args.overrides.exists() else {}
    result = status(products, previous, overrides)
    if args.apply and result['complete'] and (not previous or not previous.get('complete') or previous.get('skipped') or previous.get('products') != result['available']):
        translation.atomic_save(args.output, {'format': 1, 'language': 'es', 'products': result['available'], 'skipped': [], 'complete': True})
    summary = {key: value for key, value in result.items() if key != 'available'}
    if args.github_output:
        with args.github_output.open('a', encoding='utf-8') as output:
            output.write('needs_translation=' + str(not result['complete']).lower() + '\n')
    print(json.dumps(summary, ensure_ascii=False))


if __name__ == '__main__':
    main()
