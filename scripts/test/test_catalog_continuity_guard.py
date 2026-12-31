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

    def test_committed_protected_baseline_can_be_snapshotted(self):
        snapshot = guard.capture(guard.ROOT)
        self.assertTrue(guard.check(guard.ROOT, snapshot)['complete'])
        expected = json.loads((guard.ROOT/'scripts/cycle58-protected.json').read_text())
        self.assertEqual(len(expected), 23)
        for file in ['assets/core.js', 'assets/checkout-gateways.js', 'wrangler.jsonc']:
            self.assertTrue(guard.protected_matches(guard.ROOT, file, expected[file], snapshot['hashes'][file]))
        self.assertEqual(snapshot['hashes']['wrangler.jsonc'], hashlib.sha256((guard.ROOT/'wrangler.jsonc').read_bytes()).hexdigest())

    def test_approved_purchase_sources_still_reject_drift(self):
        # Mutate disposable copies of real pinned sources, not repository files.
        import shutil
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            expected = json.loads((guard.ROOT/'scripts/cycle58-protected.json').read_text())
            for file in [*expected, '_worker.js', 'products.json', 'sitemap.xml',
                         'sitemap-es.xml', 'scripts/cycle58-protected.json']:
                target = root/file
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(guard.ROOT/file, target)
            snapshot = guard.capture(root)
            for file in ['assets/core.js', 'assets/checkout-gateways.js', 'wrangler.jsonc']:
                with self.subTest(file=file):
                    target = root/file
                    original = target.read_bytes()
                    try:
                        target.write_bytes(original + b'\n// unauthorized drift\n')
                        with self.assertRaisesRegex(ValueError, 'Protected baseline already drifted'):
                            guard.capture(root)
                        result = guard.check(root, snapshot)
                        self.assertFalse(result['complete'])
                        self.assertEqual(result['protected_changes'], [file])
                    finally:
                        target.write_bytes(original)
            self.assertTrue(guard.check(root, snapshot)['complete'])

    def test_exact_keep_vars_advance_and_runtime_lock(self):
        import shutil
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            expected = json.loads((guard.ROOT/'scripts/cycle58-protected.json').read_text())
            for file in [*expected, '_worker.js', 'products.json', 'sitemap.xml',
                         'sitemap-es.xml', 'scripts/cycle58-protected.json']:
                target = root/file
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(guard.ROOT/file, target)
            pin = root/'scripts/cycle58-protected.json'
            baseline = json.loads(pin.read_text())
            baseline['wrangler.jsonc'] = guard.WRANGLER_SHARED_SHA256
            pin.write_text(json.dumps(baseline))
            target = root/'wrangler.jsonc'
            original = target.read_bytes()
            addition = b'  "keep_vars": true,\n'
            historical = original.replace(addition, b'')
            self.assertEqual(hashlib.sha256(historical).hexdigest(), guard.WRANGLER_SHARED_SHA256)
            approved = historical.replace(b'  "main": "_worker.js",\n',
                                          b'  "main": "_worker.js",\n' + addition)
            self.assertEqual(hashlib.sha256(approved).hexdigest(), guard.WRANGLER_KEEP_VARS_SHA256)
            for valid in [historical, approved]:
                target.write_bytes(valid)
                snapshot = guard.capture(root)
                self.assertEqual(snapshot['hashes']['wrangler.jsonc'], hashlib.sha256(valid).hexdigest())
                self.assertTrue(guard.check(root, snapshot)['complete'])
                target.write_bytes(approved if valid == historical else historical)
                self.assertEqual(guard.check(root, snapshot)['protected_changes'], ['wrangler.jsonc'])
            for invalid in [approved + b'\n', approved.replace(addition, addition * 2),
                            approved.replace(b'"keep_vars": true', b'"keep_vars": false'),
                            approved.replace(b'"run_worker_first": true', b'"run_worker_first": false'),
                            approved.replace(b'0 0,13,18 * * *', b'0 1 * * *'),
                            approved.replace(b'"keep_vars"', b'"keepVars"')]:
                target.write_bytes(invalid)
                with self.assertRaisesRegex(ValueError, 'Protected baseline already drifted: wrangler.jsonc'):
                    guard.capture(root)
            self.assertFalse(guard.protected_matches(root, 'wrangler.jsonc', '0'*64,
                                                     guard.WRANGLER_KEEP_VARS_SHA256))

    def test_empty_and_ambiguous_identities_fail_closed(self):
        for rows in [[],[{'id':'1','slug':'a'},{'id':'1','slug':'b'}],
                     [{'id':'1','slug':'a'},{'id':'2','slug':'a'}], [{'id':'','slug':'a'}]]:
            with self.assertRaises(ValueError): guard.identities(rows)

if __name__ == '__main__': unittest.main()
