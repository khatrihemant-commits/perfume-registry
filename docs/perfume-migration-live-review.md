# Read-only migration destination verification

The v2 readiness package contains 3,749 offline metadata candidates, not approved redirects. It supersedes the earlier 1,809-entry queue. The runner verifies the v2 queue checksum and count before making requests.

## Run from a machine with production network access

From this branch's repository root, with Python 3.10 or later:

```sh
python scripts/validate-perfume-migration-live.py --output perfume-migration-live.jsonl
```

Keep the generated report out of Git unless intentionally publishing a reviewed artifact. Send the report back to this migration review session.

The runner uses three concurrent requests, 25-second timeouts, bounded response reads, and no retries. It refuses to follow redirects. It checks for HTTP 200, exactly one expected absolute canonical, and the expected SKU in Product JSON-LD. Every result remains `not_approved`. HTTP failures and network errors are reported per destination; exit success means report generation completed, not that destinations passed.

Automated success does not prove visible product identity, absence of soft 404s, stock, indexability, source-route behavior or clothing collision clearance. Review those separately before routing approval. Source redirects are not deployed or tested by this script.

## GitHub Actions alternative

`.github/workflows/perfume-migration-review.yml` is manual-only, with read-only repository permissions and an artifact report. GitHub requires a workflow to exist on the default branch before manual dispatch is available. It has only been added to the working branch; no merge is authorized or performed. Do not merge or change production merely to run it; the local command above is an independent option.

No live checks were executed in the restricted Arena sandbox. No credentials are required for the Python command.
