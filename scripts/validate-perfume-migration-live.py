"""Read-only destination checks. Run where public production hosts are reachable."""
import argparse
import concurrent.futures
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import urllib.error
import urllib.request
import zipfile


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonicals = []
        self.blocks = []
        self.active = False
        self.text = ''

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'link' and 'canonical' in attrs.get('rel', '').lower().split():
            self.canonicals.append(attrs.get('href'))
        if tag == 'script' and attrs.get('type', '').lower() == 'application/ld+json':
            self.active = True
            self.text = ''

    def handle_data(self, data):
        if self.active:
            self.text += data

    def handle_endtag(self, tag):
        if tag == 'script' and self.active:
            try:
                self.blocks.append(json.loads(self.text))
            except ValueError:
                self.blocks.append({'parseError': True})
            self.active = False


def products(value):
    if isinstance(value, list):
        for child in value:
            yield from products(child)
    elif isinstance(value, dict):
        types = value.get('@type', [])
        if isinstance(types, str):
            types = [types]
        if 'Product' in types:
            yield value
        for child in value.values():
            if isinstance(child, (dict, list)):
                yield from products(child)


def inspect(html, row):
    page = Page()
    page.feed(html)
    identities = list(products(page.blocks))
    return {'canonical': page.canonicals == [row['expectedCanonical']],
            'productSku': any(str(p.get('sku', '')) == row['expectedSku'] for p in identities)}


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def check(row):
    result = {**row, 'approval': 'not_approved'}
    try:
        request = urllib.request.Request(row['expectedCanonical'], headers={'User-Agent': 'PerfumeRegistry-Migration-ReadOnly-Check/1.0'})
        with urllib.request.build_opener(NoRedirect).open(request, timeout=25) as response:
            body = response.read(4_000_001)
            if len(body) > 4_000_000:
                raise ValueError('Response exceeds bounded parser limit')
            checks = inspect(body.decode('utf-8', errors='replace'), row)
            result.update(httpStatus=response.status, checks=checks,
                          status='automated_checks_passed_review_required' if response.status == 200 and all(checks.values()) else 'failed')
    except urllib.error.HTTPError as exc:
        result.update(status='failed', httpStatus=exc.code, location=exc.headers.get('Location'))
    except Exception as exc:
        result.update(status='failed', error=str(exc))
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--input', default='deliverables/rangoutlet-perfume-readiness-v2.zip')
    parser.add_argument('--output', required=True)
    args = parser.parse_args()
    with zipfile.ZipFile(args.input) as archive:
        manifest = json.loads(archive.read('manifest.json'))
        payload = archive.read('live_validation_queue.jsonl')
        queue = [json.loads(line) for line in payload.splitlines()]
    assert manifest['reviewOnly'] is True and manifest['deployable'] is False
    assert hashlib.sha256(payload).hexdigest() == manifest['liveQueueSha256'], 'Queue checksum mismatch'
    assert len(queue) == manifest['liveQueueCount'] == 3749, 'Unexpected queue; review new inventory before running'
    for row in queue:
        assert row['expectedCanonical'].startswith('https://www.perfumeregistry.com/products/')
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    with output.open('w') as stream, concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        for result in pool.map(check, queue):
            stream.write(json.dumps(result) + '\n')
            stream.flush()
    print(f'Wrote {len(queue)} results to {output}; none approved. Review rendered pages and soft-404 behavior separately.')


if __name__ == '__main__':
    main()
