import hashlib
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location('guard', Path(__file__).resolve().parents[1]/'catalog_continuity_guard.py')
guard = importlib.util.module_from_spec(spec)
spec.loader.exec_module(guard)

class Continuity(unittest.TestCase):
    def test_destructive_refresh_fails_without_reintroducing_stock(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root/'scripts').mkdir()
            (root/'locked.js').write_text('protected')
            (root/'_worker.js').write_text('worker')
            (root/'scripts/cycle58-protected.json').write_text(json.dumps({'locked.js': hashlib.sha256(b'protected').hexdigest()}))
            xml = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://www.perfumeregistry.com/published-one</loc></url></urlset>'
            for file in ['sitemap.xml','sitemap-es.xml']: (root/file).write_text(xml)
            old = [{'id':'1','slug':'published-one'},{'id':'2','slug':'published-two'}]
            def catalog(rows): (root/'products.json').write_text(json.dumps(rows))
            catalog(old)
            snapshot = guard.capture(root)
            self.assertTrue(guard.check(root, snapshot)['complete'])
            catalog(old+[{'id':'3','slug':'new-product'}])
            self.assertTrue(guard.check(root, snapshot)['complete'])
            catalog(old[1:])
            result = guard.check(root, snapshot)
            self.assertFalse(result['complete'])
            self.assertEqual(result['removed_or_renamed'][0]['published_slug'], 'published-one')
            self.assertEqual(json.loads((root/'products.json').read_text()), old[1:])
            catalog([dict(old[0], slug='renamed'),old[1]])
            self.assertFalse(guard.check(root, snapshot)['complete'])
            catalog(old)
            for file in ['locked.js','_worker.js']:
                original = (root/file).read_text()
                (root/file).write_text('changed')
                self.assertIn(file, guard.check(root, snapshot)['protected_changes'])
                (root/file).write_text(original)
            (root/'sitemap.xml').write_text(xml.replace('published-one','another-url'))
            (root/'sitemap-es.xml').write_text(xml.replace('published-one','another-url'))
            self.assertEqual(guard.check(root, snapshot)['removed_urls'], ['https://www.perfumeregistry.com/published-one'])
            for file in ['sitemap.xml','sitemap-es.xml']: (root/file).write_text(xml)
            (root/'locked.js').write_text('drift')
            with self.assertRaises(ValueError): guard.capture(root)

    def test_empty_and_ambiguous_identities_fail_closed(self):
        for rows in [[],[{'id':'1','slug':'a'},{'id':'1','slug':'b'}],
                     [{'id':'1','slug':'a'},{'id':'2','slug':'a'}], [{'id':'','slug':'a'}]]:
            with self.assertRaises(ValueError): guard.identities(rows)

if __name__ == '__main__': unittest.main()
