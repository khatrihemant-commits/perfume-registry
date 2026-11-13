"""Preserve exact SKU/URL identity; never infer product matches from names."""
import re

SAFE = re.compile(r"^[a-z0-9-]+$")


def merge_history(history, records):
    if history.get('version') != 1 or not isinstance(history.get('owners'), dict):
        raise ValueError('Invalid product URL history')
    result = {**history, 'owners': {slug: list(ids) for slug, ids in history['owners'].items()}}
    for p in records:
        slug, item = str(p.get('slug', '')), str(p.get('id', ''))
        if not SAFE.fullmatch(slug) or not item:
            raise ValueError('Unsafe product URL identity')
        owners = result['owners'].setdefault(slug, [])
        if item not in owners:
            owners.append(item)
            owners.sort()
    return result


class SlugAllocator:
    def __init__(self, previous, history):
        self.previous = {}
        # Reviewed canonical contracts also survive a temporary supplier omission.
        self.canonical = history.get('canonicalSlugs', {})
        if (not isinstance(self.canonical, dict)
                or any(not item or not SAFE.fullmatch(slug) for item, slug in self.canonical.items())
                or len(set(self.canonical.values())) != len(self.canonical)):
            raise ValueError('Invalid canonical product URL contracts')
        self.owners = {slug: set(ids) for slug, ids in history['owners'].items()}
        for item, slug in self.canonical.items():
            self.owners.setdefault(slug, set()).add(str(item))
        self.used = set()
        self.ids = set()
        for p in previous:
            item, slug = str(p['id']), p['slug']
            if item in self.previous or not SAFE.fullmatch(slug):
                raise ValueError('Duplicate/unsafe previous product identity')
            self.previous[item] = slug
            self.owners.setdefault(slug, set()).add(item)

    def allocate(self, item, base):
        item = str(item)
        if not item or item in self.ids or not SAFE.fullmatch(base):
            raise ValueError('Duplicate/unsafe incoming product identity')
        self.ids.add(item)
        # Preserve existing public URLs even when supplier text or row order changes.
        slug = self.canonical.get(item) or self.previous.get(item)
        if slug:
            if slug in self.used:
                raise ValueError('Previous product URLs collide')
        else:
            slug, number = base, 2
            while slug in self.used or (self.owners.get(slug, set()) - {item}):
                slug = f'{base}-{number}'
                number += 1
        self.used.add(slug)
        return slug
