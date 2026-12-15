# Additive integration for the 66 bilingual guides

**Build-wired and locally tested. Not deployed.** `build.sh` now invokes the approved additive integration as its final step. All preexisting build steps and local edits are preserved byte-for-byte as a prefix. No Worker, routing, robots, cache policy, CI workflow or D1 binding was edited.

## Run against an isolated release's built assets
Prerequisites: Node 22+, the validated `deliverables/fragrance-guides-publication/` package, and a completed public directory produced by the existing build. Keep reports outside that directory.

```sh
# Read-only preflight; refuses collisions or a changed/unapproved content package.
node deliverables/guide-asset-integration/integrate.cjs \
  --public /absolute/isolated-release/public \
  --package /absolute/repository/deliverables/fragrance-guides-publication \
  --report /absolute/release-evidence/guide66-plan.json

# Explicitly apply the same checked content contracts to staged assets.
node deliverables/guide-asset-integration/integrate.cjs \
  --public /absolute/isolated-release/public \
  --package /absolute/repository/deliverables/fragrance-guides-publication \
  --write --report /absolute/release-evidence/guide66-applied.json
```

`--write` must be explicit. Rerunning against an integrated directory refuses existing guide entries rather than silently replacing them. Start with a fresh isolated build if you need to repeat integration. Reapproval of a genuinely revised package requires an explicit review/update of `approved-input.json`; do not bypass its checks.

## Exact serving changes
- Add 33 filenames to both `slugs` and `auditedSlugs` in `public/assets/guide-manifest.json`, preserving existing arrays as prefixes and all other values.
- Write 33 `public/guide-content/<EN-slug>.html` files with matching `data-guide-slug` attributes.
- Write 33 `public/guide-content-es/<EN-slug>.html` files. The **filename uses the English slug**, as required by the existing Spanish adapter; HTML contains both the guide slug and the exact `data-spanish-guide-path`.
- Add 33 Spanish record values to the existing FNV-1a-sharded lookup, each accessible under its English key and Spanish key without `/es`. The tested package adds 66 keys across 59 shards. Each record retains the exact `englishPath`, `spanishPath`, title, description and HTML, with `index: true` and `schema: null`.
- Add marker attributes only; removing those attributes reproduces each approved input document byte-for-byte. Product objects and editorial text are not rewritten.

`asset-changes.md`, `applied-assets.json` and `spanish-shard-additions.json` enumerate every target and its changes. `asset-output/` contains the resulting 66 HTML files and extended manifest **for inspection**, not for unchecked bulk copying over another release. The script recomputes its plan against the target build and preserves its existing localized values.

## Important build/deployment boundary
The current production Wrangler configuration invokes `bash build.sh`, which deletes and recreates `public`. The newly appended final build hook now runs the integration after all existing writers and checks, before the build returns for asset upload. Wrangler configuration is unchanged. The approved content remains byte-preserved rather than being passed through earlier mutating normalizers. A manual overlay before a fresh build is unnecessary. This delivery does not deploy anything.

Do not edit routing or introduce a guessed `--no-build` deployment flag to work around that ordering. Arrange the explicit build-command hook through the authorized release workflow, review the resulting assets, then deploy the verified artifact. No full clean production build was run in this task; validation used scoped guide-only fixtures.

This narrowly scoped step does not add sitemap entries or alter either guide directory/hub, RSS feeds, client route maps or discovery links. Existing sitemap inventory stays at 25,004. The 66 new direct URLs will be serveable by the unchanged Worker; discovery/sitemap expansion would be a separately reviewed additive publishing decision, not an implicit change here.

## Safety properties
- Exact 33-pair allowlist, checksum-pinned approved package, reciprocal pair and path checks.
- Refuses existing manifest slugs, assets, canonical URLs, localized keys and aliases. Refuses symlink paths and path traversal.
- Plans everything before writing; rechecks under a cooperating-run lock. Writes use temporary files and rename. Caught write failures restore prior bytes and remove newly written files. A process kill or host failure is not claimed to be a cross-file transaction: use isolated staging, never a live shared asset directory.
- Does not write `_worker.js`, Spanish adapter, `build.sh`, Wrangler config, robots, query handling, D1/CONTACTS_DB, KV, cache rules, response headers or unrelated source files.
- No Cloudflare API call, credentials, remote database access, commit, push, PR or deployment.

## Verified locally
`test.cjs` exercised the unmodified merged Worker in Miniflare with an isolated guide-only fixture. The fixture generators produced the existing 286 EN and 286 ES guide pages plus two hubs; existing Spanish lookup data came from the merged source. This is not a complete production build.

- 9 test groups passed, including dry-run purity, late file/lookup collisions, changed-package rejection, stale-plan detection and rollback after an injected I/O error.
- 66 markers verified; 264 repeated GET/HEAD requests returned 200 with correct content/body behavior.
- All 66 query-string checks retained noindex; unknown guides remained 404.
- 574 existing guide/hub HTML assets stayed byte-identical. Six existing named guide responses retained byte-identical HTML and cache policy.
- Existing localized values and all unrelated fixture assets stayed unchanged.
- Actual local response headers: EN `Cache-Control: no-store`; ES `Cache-Control: no-store, private`, `CDN-Cache-Control: no-store`. `CF-Cache-Status` absent (`null`) locally. No Cloudflare HIT or Observability result is claimed.

## Reproduce tests
From a repository checkout with the dependencies installed **in the isolated source**, prepare guide-only fixtures using the existing generators, copy its existing `assets/spanish-seo` tree into `public/assets`, and supply its `public/index.html` and sitemap files. Then run:

```sh
node deliverables/guide-asset-integration/test.cjs \
  /absolute/isolated-source \
  /absolute/repository/deliverables/fragrance-guides-publication
```

The test applies the overlay only to the isolated fixture. Never point it at production or the original dirty working tree. Test execution writes its evidence files inside this delivery directory.

See `post-deploy-checklist.md` for authorized live verification. Do not require HIT or change no-store/private directives to manufacture one.

## Build wiring verification
`test-build-hook.cjs` executes the actual appended shell hook against a fresh isolated guide-only fixture and compares all 126 expected output hashes while preserving every unrelated fixture file. `build-hook-verification.json` records the result. `content-validation.log` records the rerun of all eight publication checks. A full production build remains unrun; these tests are not deployment or Observability evidence. `build-wiring-preservation.json` records the deliberate build.sh-only source delta and preservation of its entire previous contents.

`preservation.json` is the historical pre-wiring overlay-stage snapshot; the current preservation result is `build-wiring-preservation.json`, which allows only the newly appended build hook.
