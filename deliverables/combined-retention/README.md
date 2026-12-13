# Supplier retention — recovered Phase 2 handoff

## Verified recovery state

Remote main was fetched and verified at `b880900df45d9628e7f9ab9491c2acd5256a517b` (PR #220 merge). Remote session branch points to source commit `423bd78886cac362b8613665fca67bb1989c7ae5`. Local HEAD remains `8ad88faa8aa8162e7b4dbdf26f96732caaa833f8`; no checkout/reset/staging occurred.

Before recovery, current local work was backed up outside the repository at `/tmp/perfume-recovery-zum3ibjy`: `local-work.tar`, `raw-index`, and `baseline.json`. This new baseline covers 411 modified/untracked paths and all tracked-file states. It does NOT reconstruct or certify the lost earlier 421-path baseline. External temporary backups are sandbox-local and should be copied to durable storage by the operator if needed.

Earlier reported verification was 25 Python + 18 Node tests and a controlled retention boundary check (11,448 records, 579 unavailable, 12,446 owners, 598 scale pairs). Those tests were NOT rerun in this recovery, and the previous isolated logs/baseline are absent. This is not an actual-feed or full-pipeline pass. Previously reported zero Actions runs for PR #220 were not re-audited here. No Actions jobs were dispatched.

## HOLD — prerequisites

- A validated exact supplier snapshot is required. Shopify exports/GSC exports and historical omission reports are not substitutes.
- Live HTTP checks of the root IndexNow key and both Spanish RSS aliases remain unverified here; production hosts are outside the sandbox outbound allowlist. Confirm direct 200, correct content types/key contents, identical XML and www canonical URLs from an unrestricted environment.
- Authoritative external orders-API stock enforcement remains unverified. Client purchase guards and contact/review imports do not prove server-side rejection at payment creation/capture. Obtain actual backend/deployed-handler evidence for `https://orders-api.khatrihemant.workers.dev/api/orders` and related payment paths. Do not test real payments or mutate orders as part of read-only verification.
- Do not run the full updater until feed validation, stock semantics and authoritative backend enforcement prerequisites pass. Do not dispatch Actions, deploy, submit URLs or weaken assertions to bypass blockers.

## Supplier CSV validation checklist — before Step 3 preflight

1. Verify supplier provenance, export timestamp, completeness and SHA-256; retain the exact approved bytes.
2. Verify all required, case-sensitive builder columns: `Wholesale_USD`, `ITEM`, `BRAND`, `NAME`, `TYPE`, `Size`, `GENDER`, `DESCRIPTION`, `IMAGE`, `URL`.
3. Validate finite, strictly positive wholesale costs for accepted candidates. Diagnose malformed/nonpositive rows; raw-present invalid-cost published products must fail closed, never be reclassified as supplier omissions.
4. Require exactly **11,585 incoming candidates before retention**, unique nonblank identities and no ambiguous rename/slug collisions. Review every continuity diagnostic; do not change expectations to pass.
5. Verify supplier stock-column semantics and supported formats in `scripts/supplier_inventory.py`. Set `SUPPLIER_STOCK_COLUMN` / `SUPPLIER_STOCK_FORMAT` only when confirmed; never infer stock from price or guess a column. Verify missing records remain unavailable/nonorderable and validated exact-ID returns reactivate correctly.

## Gated Phase 2 commands — NOT executed

Run only after all prerequisites pass, in a NEW external directory, never this dirty root. Steps 1–2 prepare source/dependencies; Step 3 is the read-only preflight. REPLAY and TMPDIR must resolve outside this checkout; REPLAY must not exist. Obtain approval before performing writes in the isolated replay. No push/commit/deployment is authorized by these instructions.

```bash
set -euo pipefail
: "${REPLAY:?new external directory required}" "${FEED:?validated supplier CSV required}" "${TMPDIR:?external temporary directory required}"
# Step 1: isolated exact-commit fetch, independent of this checkout's object store.
test ! -e "$REPLAY"
mkdir "$REPLAY"
git -C "$REPLAY" init
git -C "$REPLAY" remote add origin https://github.com/khatrihemant-commits/perfume-registry.git
git -C "$REPLAY" fetch --depth=1 origin b880900df45d9628e7f9ab9491c2acd5256a517b
test "$(git -C "$REPLAY" rev-parse FETCH_HEAD)" = b880900df45d9628e7f9ab9491c2acd5256a517b
git -C "$REPLAY" checkout --detach FETCH_HEAD
cd "$REPLAY"
# Step 2: dependencies, isolated from preserved root.
python3 -m venv .venv
.venv/bin/pip install -r scripts/catalog-requirements.txt
npm ci --prefix scripts --include=dev --ignore-scripts --no-audit --no-fund
export FEED RUNNER_TEMP="$TMPDIR"
# Step 3: only after completing the supplier validation checklist.
.venv/bin/python - <<'PREFLIGHT'
import json, os
import update_catalog as u
from scripts.catalog_refresh_plan import retain_supplier_absent, ensure_identity_continuity
previous=json.load(open('products.json'))
history=json.load(open('scripts/data/product-url-history.json'))
audit={}
with open(os.environ['FEED'],'rb') as f:
    incoming=u.build_catalog(f,previous,history,audit=audit)
assert len(incoming)==11585, len(incoming)
retained=retain_supplier_absent(previous,incoming,audit)
ensure_identity_continuity(previous,retained,audit)
print('incoming',len(incoming),'retained total',len(retained))
PREFLIGHT
# STOP for review of provenance, stock semantics, preflight and backend enforcement.
# Remaining commands require every gate above to pass and approval to refresh.
.venv/bin/python scripts/catalog_continuity_guard.py snapshot "$RUNNER_TEMP/catalog-continuity-before.json"
.venv/bin/python - <<'REFRESH'
import io, os
from pathlib import Path
import update_catalog as u
payload=Path(os.environ['FEED']).read_bytes()
u.download_feed=lambda: io.BytesIO(payload)
u.main()
REFRESH
.venv/bin/python scripts/catalog_continuity_guard.py check "$RUNNER_TEMP/catalog-continuity-before.json" --diagnostics "$RUNNER_TEMP/continuity.json"
.venv/bin/python scripts/extract_translation_model.py "$RUNNER_TEMP/argos-model"
.venv/bin/python scripts/translate_catalog_es.py --model-dir "$RUNNER_TEMP/argos-model/en_es" --diagnostics "$RUNNER_TEMP/spanish-translation.json"
.venv/bin/python -c "import json; assert json.load(open('assets/spanish-catalog-progress.json'))['complete']"
node scripts/generate-spanish-routes.js
# Sequential build -> safety checks; stop at first failure.
bash build.sh
node scripts/audit-post-merge.cjs --out "$RUNNER_TEMP/post-build-seo.json"
TEST_REPORT_DIR="$RUNNER_TEMP/catalog-tests" node scripts/run-tests.cjs catalog
.venv/bin/python scripts/catalog_continuity_guard.py check "$RUNNER_TEMP/catalog-continuity-before.json" --diagnostics "$RUNNER_TEMP/continuity-after-build.json"
```

Review every generated diff: identity/slug preservation, published ownership, unavailable merchant offers, EN/ES parity, canonical/hreflang routes, purchase behavior and protected-source hashes. Prior full-generation blockers (Valentino quota, stock-sensitive FAQ/source hashes, inspection links and new-product inventory) remain unverified. Do not alter Worker routing, config, CONTACTS_DB, robots, cache rules, guides or rankings to make the replay pass. Publication is a separate approval gate.

## Sitemap submission vs RSS

See `../submission-readiness/sitemap-submissions.txt`. Only the two canonical sitemap targets are listed for manual Google Search Console/Bing submission after live validation. Spanish RSS feeds are separate resources, not substitutes for sitemaps. No manual or automated submission was performed here.

## IndexNow HOLD — separate post-deployment gate

`../submission-readiness/indexnow-payload-HOLD.json` is a non-submittable placeholder: HOLD metadata and an empty URL list. Do not send it to IndexNow. Only extract verified changed/new eligible canonical URLs after approved Phase 2 deployment is live, using the accepted persistent fingerprint baseline. Do not include removed URLs or fabricate a baseline. Missing baseline seeds without bulk submission under the existing submitter.

The following commands are illustrative and remain ON HOLD. They require an unrestricted environment, prior approval, full safety passes and the actual newly deployed Phase 2 revision:

```bash
export GITHUB_SHA="${PHASE2_DEPLOYED_SHA:?full 40-hex newly deployed Phase 2 commit SHA required}"
# GITHUB_SHA MUST identify the NEW Phase 2 deployment,
# NOT b880900df45d9628e7f9ab9491c2acd5256a517b (PR #220).
export DEPLOYMENT_MARKER_URL="https://www.perfumeregistry.com/.well-known/indexing-deployment.txt"
export SITEMAP_URL="https://www.perfumeregistry.com/sitemap.xml"
export SPANISH_SITEMAP_URL="https://www.perfumeregistry.com/sitemap-es.xml"
: "${SITEMAP_SNAPSHOT:?external snapshot path}" "${INDEXNOW_STATE:?accepted persistent baseline path}" "${REPORT_DIR:?external report directory}"
export SITEMAP_SNAPSHOT INDEXNOW_STATE REPORT_DIR
export INDEXNOW_KEY="93c7896a3ddfb4f967b2b6ff6d84035c"
node scripts/wait-for-deployment.js
node scripts/collect-sitemap.js "$SITEMAP_SNAPSHOT"
# Only after live key verification and approved changed/new-URL review:
node scripts/submit-indexnow.js
```

Preserve deployment-marker and key-verification checks. No refresh, deployment verification request, orders-API request or IndexNow submission was executed during this recovery.
