import importlib.util
import os
from pathlib import Path
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('catalog_email_safety', ROOT/'scripts/normalize-support-email.py')
normalizer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(normalizer)


class CatalogEmailSafety(unittest.TestCase):
    def test_rewrites_only_literal_matching_files_and_preserves_bytes(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            match = root/'match.html'
            untouched = root/'untouched.js'
            match.write_bytes(b'before\r\nsupport@PerfumeRegistry.com\r\nsupport@PerfumeRegistry.com\n')
            untouched.write_bytes(b'support@perfumeregistry.com\nsupport@PerfumeRegistryXcom\n')
            os.utime(untouched, ns=(1_000_000_000, 1_000_000_000))
            before = untouched.stat().st_mtime_ns
            self.assertEqual(normalizer.normalize([os.fsencode(match), untouched]), 1)
            self.assertEqual(match.read_bytes(), b'before\r\nsupport@perfumeregistry.com\r\nsupport@perfumeregistry.com\n')
            self.assertEqual(untouched.stat().st_mtime_ns, before)
            self.assertEqual(normalizer.normalize([match, untouched]), 0)

    def test_skips_missing_paths_and_symlinks(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            target = root/'target.html'
            link = root/'link.html'
            target.write_bytes(b'support@PerfumeRegistry.com')
            link.symlink_to(target)
            self.assertEqual(normalizer.normalize([root/'missing.html', link]), 0)
            self.assertEqual(target.read_bytes(), b'support@PerfumeRegistry.com')


if __name__ == '__main__':
    unittest.main()
