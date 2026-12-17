#!/usr/bin/env python3
"""Normalize only matching tracked/untracked source files, without touching ignored output."""
import os
from pathlib import Path
import subprocess

OLD = b'support@PerfumeRegistry.com'
NEW = b'support@perfumeregistry.com'


def normalize(paths):
    changed = 0
    for raw in paths:
        file = Path(os.fsdecode(raw))
        if not file.is_file() or file.is_symlink():
            continue
        content = file.read_bytes()
        if OLD in content:
            file.write_bytes(content.replace(OLD, NEW))
            changed += 1
    return changed


def main():
    paths = subprocess.check_output([
        'git', 'ls-files', '-z', '--cached', '--others', '--exclude-standard',
        '--', '*.html', '*.js', '*.json',
    ]).split(b'\0')
    print(f'Normalized support email in {normalize(p for p in paths if p)} source files.')


if __name__ == '__main__':
    main()
