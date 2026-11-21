import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('variants', Path(__file__).resolve().parents[1] / 'review-rangoutlet-variants.py')
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)


class VariantTests(unittest.TestCase):
    def fixtures(self):
        return ({'vendor': 'Brand', 'title': 'Brand Scent Eau De Parfum By Brand', 'type': 'Eau De Parfum'}, {'sku': '1', 'optionValues': ['3.4 oz Eau De Parfum', '', '']}, {'id': '1', 'brand': 'Brand', 'name': 'Brand Scent Eau De Parfum 3.4 oz', 'size': '3.4 oz', 'type': 'Eau De Parfum 3.4 oz', 'slug': 'brand-scent'})

    def test_existing_brand_exact(self):
        self.assertEqual(m.assess(*self.fixtures())['result'], 'exact_metadata_candidate')

    def test_tester_mismatch_held(self):
        row, v, p = self.fixtures()
        p['name'] += ' Tester'
        self.assertEqual(m.assess(row, v, p)['result'], 'metadata_exception')

    def test_size_mismatch_held(self):
        row, v, p = self.fixtures()
        v['optionValues'][0] = '1.7 oz Eau De Parfum'
        self.assertEqual(m.assess(row, v, p)['result'], 'metadata_exception')

    def test_missing_identity(self):
        row, v, _ = self.fixtures()
        self.assertEqual(m.assess(row, v, None)['result'], 'no_current_catalog_match')

    def test_brand_prefix_not_substring(self):
        row, v, p = self.fixtures()
        row['vendor'] = 'Bra'
        self.assertFalse(m.assess(row, v, p)['brandAlreadyInSourceName'])
