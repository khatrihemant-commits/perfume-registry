import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('reconciliation', Path(__file__).resolve().parents[1] / 'reconcile-rangoutlet-perfume.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class ReconciliationTests(unittest.TestCase):
    def row(self, *skus):
        return {'handle': 'example', 'variants': [{'sku': s, 'optionValues': [s]} for s in skus]}

    def test_current_candidate_not_approved(self):
        r = module.reconcile(self.row('1'), {'1': {'id': '1', 'slug': 'exact'}}, {})
        self.assertEqual(r['reconciliation'], 'single_sku_current_candidate')
        self.assertIsNone(r['selectedDestination'])
        self.assertEqual(r['approval'], 'not_approved')

    def test_multi_sku_never_selects_first(self):
        r = module.reconcile(self.row('1', '2'), {'1': {'id': '1', 'slug': 'exact'}}, {})
        self.assertEqual(r['reconciliation'], 'multi_sku_requires_review')
        self.assertEqual(len(r['variants']), 2)
        self.assertIsNone(r['selectedDestination'])

    def test_historical_does_not_invent_destination(self):
        r = module.reconcile(self.row('2'), {}, {'2': ['old-slug']})
        self.assertEqual(r['reconciliation'], 'single_sku_historical_only')
        self.assertIsNone(r['variants'][0]['candidateDestination'])

    def test_unmatched_retained(self):
        r = module.reconcile(self.row('unknown'), {}, {})
        self.assertEqual(r['reconciliation'], 'unresolved')
        self.assertEqual(r['variants'][0]['sku'], 'unknown')


if __name__ == '__main__':
    unittest.main()
