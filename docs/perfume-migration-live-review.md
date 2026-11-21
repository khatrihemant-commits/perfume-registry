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

No merge is required: the existing **Ranked product URL monitor** workflow on the working branch now includes a branch-only, manual-only migration audit job. The original strict ranked monitor remains unchanged and runs alongside it. In GitHub Actions, open that existing workflow, select **Run workflow**, choose branch `arena/ed9b7d10-perfume-registry`, and run. Download the `perfume-migration-live-review` artifact afterward. This does not push to main or trigger its production build/indexing workflows. The Arena integration's dispatch attempt returned HTTP 403, so an authorized repository member must click Run workflow. No token is needed in chat.

The separate new `perfume-migration-review.yml` workflow remains an optional future alternative; it does not need to be merged for the existing-workflow approach.

No live checks were executed in the restricted Arena sandbox. No credentials are required for the Python command.
