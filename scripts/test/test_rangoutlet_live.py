import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location('live', Path(__file__).resolve().parents[1] / 'validate-perfume-migration-live.py')
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)


class LiveTests(unittest.TestCase):
    row = {'expectedCanonical': 'https://www.perfumeregistry.com/products/example', 'expectedSku': '123'}

    def test_exact_product_and_canonical(self):
        html = '<link rel="canonical" href="' + self.row['expectedCanonical'] + '"><script type="application/ld+json">{"@graph":[{"@type":"Product","sku":"123"}]}</script>'
        self.assertTrue(all(m.inspect(html, self.row).values()))

    def test_unrelated_sku_not_identity(self):
        self.assertFalse(m.inspect('<script type="application/ld+json">{"@type":"Organization","sku":"123"}</script>', self.row)['productSku'])

    def test_wrong_product_fails(self):
        self.assertFalse(m.inspect('<script type="application/ld+json">{"@type":"Product","sku":"999"}</script>', self.row)['productSku'])

    def test_missing_canonical_fails(self):
        self.assertFalse(m.inspect('', self.row)['canonical'])

    def test_redirect_not_followed(self):
        self.assertIsNone(m.NoRedirect().redirect_request(None, None, 301, '', {}, 'https://example.com'))
