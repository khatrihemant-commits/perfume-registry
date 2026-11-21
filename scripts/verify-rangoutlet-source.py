"""Verify handoff against original CSV and separately supplied clothing CSV."""
import argparse
import collections
import csv
import hashlib
import json
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def read(path):
    with open(path, encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def groups(rows, key):
    result = []
    for number, row in enumerate(rows, 1):
        if row.get(key) and (key != 'Handle' or not result or row[key] != result[-1][0][1][key]):
            result.append([])
        if not result:
            raise ValueError('Continuation before header')
        result[-1].append((number, row))
    return result


def signature(group):
    header = group[0][1]
    variants = [(r['Variant SKU'], tuple(r.get('Option' + str(i) + ' Value', '') for i in (1, 2, 3)))
                for _, r in group if r['Variant SKU']]
    return (header['Title'], tuple(variants))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--mixed-csv', required=True)
    parser.add_argument('--clothing-csv', required=True)
    args = parser.parse_args()
    mixed = read(args.mixed_csv)
    clothing = read(args.clothing_csv)
    with zipfile.ZipFile(ROOT / 'rangoutlet-perfume-handles-v1.0.0.zip') as archive:
        manifest = json.loads(archive.read('manifest.json'))
        payload = archive.read('handles.jsonl')
        perfumes = [json.loads(line) for line in payload.splitlines()]
    assert hashlib.sha256(Path(args.mixed_csv).read_bytes()).hexdigest() == manifest['source']['sha256']
    assert hashlib.sha256(payload).hexdigest() == manifest['payload']['sha256']
    perfume_map = {r['handle']: r for r in perfumes}
    mixed_groups = groups(mixed, 'Handle')
    assert len(mixed_groups) == 8770
    clothing_groups = []
    verified_variants = 0
    for group in mixed_groups:
        handle = group[0][1]['Handle']
        if handle not in perfume_map:
            clothing_groups.append(group)
            continue
        row = perfume_map[handle]
        assert row['title'] == group[0][1]['Title']
        assert row['headerRecord'] == group[0][0]
        expected = [(n, r) for n, r in group if r['Variant SKU']]
        assert len(expected) == len(row['variants'])
        for (number, original), variant in zip(expected, row['variants']):
            assert variant['sourceRecord'] == number
            assert variant['skuRaw'] == original['Variant SKU']
            assert variant['sku'] == original['Variant SKU'].removeprefix("'")
            assert variant['optionValues'] == [original.get('Option' + str(i) + ' Value', '') for i in (1, 2, 3)]
            verified_variants += 1
    separate_groups = groups(clothing, 'Title')
    assert len(clothing_groups) == len(separate_groups) == 632
    # Counter comparison preserves duplicate signatures; no arbitrary title/SKU winner.
    assert collections.Counter(map(signature, clothing_groups)) == collections.Counter(map(signature, separate_groups))
    paths = sorted('/products/' + group[0][1]['Handle'] for group in clothing_groups)
    perfume_paths = {r['shopifyPath'] for r in perfumes}
    assert all(r['shopifyPath'] == '/products/' + r['handle'] for r in perfumes)
    collisions = sorted(set(paths) & perfume_paths)
    assert not collisions
    report = {'reviewOnly': True, 'deployable': False, 'sourceCsvChecksumVerified': True,
              'sourceRecords': len(mixed), 'perfumeHandles': len(perfumes), 'variantRecordsVerifiedAgainstSource': verified_variants,
              'clothingHandles': len(paths), 'clothingGroupsMatchedAgainstSeparateCsv': len(separate_groups),
              'exactProductPathCollisions': collisions,
              'inputSha256': {Path(p).name: hashlib.sha256(Path(p).read_bytes()).hexdigest() for p in [args.mixed_csv, args.clothing_csv]},
              'limitations': ['This reconstructs product reservations from two supplied CSVs; the other repository ledger itself was not accessed.',
                             'No independent historical HTTP publication, nested routes, query variants, collection ownership or live destination validation.']}
    (ROOT / 'deliverables/rangoutlet-source-verification.json').write_text(json.dumps(report, indent=2) + '\n')
    (ROOT / 'deliverables/rangoutlet-clothing-product-reservations.json').write_text(json.dumps({'reviewOnly': True, 'deployable': False, 'exactPaths': paths, 'source': 'CSV complement independently matched by title and ordered raw SKU/options against clothing-only CSV'}, indent=2) + '\n')
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
