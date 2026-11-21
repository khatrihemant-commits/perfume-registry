import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('metadata', Path(__file__).resolve().parents[1] / 'review-rangoutlet-metadata.py')
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)


class MetadataTests(unittest.TestCase):
    def fixtures(self):
        return ({'vendor': 'Brand', 'title': 'Scent Eau De Parfum By Brand', 'type': 'Eau De Parfum', 'variants': [{'sku': '1', 'optionValues': ['3.4 oz Eau De Parfum', '', '']}]}, {'id': '1', 'brand': 'Brand', 'name': 'Brand Scent Eau De Parfum 3.4 oz', 'size': '3.4 oz', 'type': 'Eau De Parfum 3.4 oz'})

    def test_exact(self):
        self.assertTrue(all(m.compare(*self.fixtures()).values()))

    def test_tester_not_equivalent(self):
        row, p = self.fixtures()
        p['name'] += ' Tester'
        self.assertFalse(m.compare(row, p)['fullProductName'])

    def test_size_not_rounded(self):
        row, p = self.fixtures()
        p['size'] = '3.3 oz'
        self.assertFalse(m.compare(row, p)['size'])

    def test_brand_mismatch(self):
        row, p = self.fixtures()
        p['brand'] = 'Other'
        self.assertFalse(m.compare(row, p)['brand'])

    def test_set_not_equivalent(self):
        row, p = self.fixtures()
        p['type'] = 'Gift Set 3.4 oz'
        self.assertFalse(m.compare(row, p)['typeWithSize'])
