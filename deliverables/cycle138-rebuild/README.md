# Cycle 138 — rebuilt in this workspace

## Scope and content

This is a new, independently rebuilt package, not a restoration claim about an absent earlier ZIP. It contains **50 English / 50 Spanish short-form decision guides**, with five pairs in each replacement cluster A–J. These are compact procedural guides (77–117 editorial words per language version, excluding common policy text), not long-form product rankings. Each has an individually written bilingual body, a specific decision boundary, complete HTML, reciprocal language metadata and Article schema matching visible text.

- [Review all pairs](index.html)
- [Requested-slot → replacement mapping](requested-replacement-map.md)
- [New primary tasks and paths](replacement-map.md)
- `articles.json`: all 100 documents, paths, counterpart URLs and SHA-256 values.
- `html/en/`, `html/es/`: 100 complete generated documents.
- `markdown/en/`, `markdown/es/`: corresponding readable manuscripts.
- `manuscripts.txt`: individually authored bilingual source.
- `scripts/data/cycle138-guides.json`: machine-readable source used by the new renderer.

The replacements retain the cluster counts, not the exact intent of every original slot. No existing public guide is renamed or edited. There are no particular fragrance note, formula, performance, rating or batch-code claims. General instructions are conservative decision procedures, not chemical, medical or authentication advice. Notes remain **Not verified / No verificadas**. Policy wording retains US shipping free at $50.00+, $7.95 below, and 30-day returns for eligible unopened items, not opened testing. No Product schema is generated or changed.

## Comparison and originality evidence

`audit-and-export.cjs` read all **319 existing English texts and 319 Spanish counterpart texts** from the isolated production build before integration. `existing-guide-inventory.json` records their titles, headings, canonicals and hashes. `editorial-comparison.json` records five closest full-text comparisons per new document and its specific scope.

The new collection has **200 unique authored editorial paragraphs**, no exact repeated editorial paragraphs, no shared 12-word passages across the new article bodies, and no shared 12-word passages with the existing bilingual library. Common required policy, notes labels and navigation are renderer text and intentionally repeat; they are not counted as unique editorial prose.

These lexical checks are reproducible evidence, **not a mathematical guarantee of semantic uniqueness**. Primary tasks are separated rather than merely paraphrasing titles: nozzle orientation versus stuck-pump reporting; sample identity versus shipment completeness; borrowed-property permission versus a carpool agreement; saved interest versus a stock reservation; identifier provenance versus authentication. General recordkeeping and safety concepts necessarily recur. Closest existing-text evidence is retained for editorial inspection.

No new Reddit, Quora or PAA research was performed in this rebuild, and no copied forum prose is used. No PAA provenance or fifty independently sourced questions is claimed. The latest scope asks for factual restraint and distinct replacement guides; the package does not substitute forum assertions for verified product facts.

## Additive integration, without an automatic build hook

New source files:

```text
scripts/integrate-cycle138.cjs
scripts/cycle138-test-boundary.cjs
scripts/data/cycle138-guides.json
scripts/data/cycle138-guide-hashes.json
scripts/data/cycle138-boundary-pin.json
scripts/test/cycle138-additive.test.js
```

`build.sh` and Worker routing are unchanged. Run the overlay explicitly **after** a normal build. A later normal build without this command will not retain the new generated pages. No automatic publication/deployment is claimed.

The overlay plans all changes before writing, rejects path/symlink and identity collisions, refuses partial or incompatible existing integration, and uses the existing FNV1a Spanish lookup scheme. It adds exactly 100 new HTML files, 50 serving slugs and dual English/Spanish lookup keys. Existing Spanish records retain their values and original serialized bytes; additions are appended inside each affected object. No hub, sitemap, feed, route map, cache rule or preexisting article is a write target. An identical rerun has a zero-write plan. The focused test injects a collision at the last article and verifies that no earlier article or manifest was written.

## Exact test boundary

The archived merged source's Cycle88 test expects 574 legacy documents and 66 exact PR216 hashes. New HTML cannot simply be dropped into that historical cohort.

`cycle138-test-boundary.cjs` accepts only the pinned original test SHA-256, then adds a **disjoint exact 100-file hash cohort**. It retains the old 574 NAP assertions, 66 PR216 hashes/count, 133 stage-insertion assertions and 33 NAP insertion assertions unchanged. Both complete before/after test hashes are in `cycle138-boundary-pin.json`; every new HTML hash is in `cycle138-guide-hashes.json`. Unknown test source bytes fail closed. The additional test independently verifies all 100 hashes against the authored renderer output.

The user's root checkout does not contain this archived test file. The patch is therefore applied and tested only on the isolated merged-source copy, not by restoring or changing any preexisting root file. `test-boundary.patch` makes the exact change reviewable. Nothing is skipped merely by a broad slug prefix or data-cycle marker.

## Reproducible commands

Commands are run sequentially from `/home/user/perfume-registry`, except where a subshell is shown:

```sh
# Capture pre-turn file hashes, HEAD, raw index and tracked status first.
mkdir -p .git/c138-rebuild-source
git archive origin/main | tar -x -C .git/c138-rebuild-source
npm ci --prefix .git/c138-rebuild-source/scripts --include=dev \
  --ignore-scripts --no-audit --no-fund
(cd .git/c138-rebuild-source && bash build.sh)

python deliverables/cycle138-rebuild/prepare.py
node deliverables/cycle138-rebuild/audit-and-export.cjs "$PWD/.git/c138-rebuild-source"

# Copy ONLY the six newly added source/data/test files listed above into the archive.
cp scripts/integrate-cycle138.cjs scripts/cycle138-test-boundary.cjs .git/c138-rebuild-source/scripts/
cp scripts/data/cycle138-*.json .git/c138-rebuild-source/scripts/data/
cp scripts/test/cycle138-additive.test.js .git/c138-rebuild-source/scripts/test/

node scripts/integrate-cycle138.cjs --root="$PWD/.git/c138-rebuild-source"
node scripts/integrate-cycle138.cjs --apply --root="$PWD/.git/c138-rebuild-source"
node scripts/cycle138-test-boundary.cjs --apply --root="$PWD/.git/c138-rebuild-source"
(cd .git/c138-rebuild-source && node --test scripts/test/cycle88-parity.test.js scripts/test/cycle138-additive.test.js)
(cd .git/c138-rebuild-source && node scripts/run-tests.cjs ci)

# After the safety tier exits, not concurrently:
python deliverables/cycle138-rebuild/discovery.py "$PWD/.git/c138-rebuild-source"
node deliverables/cycle138-rebuild/serve-check.cjs "$PWD/.git/c138-rebuild-source"
python deliverables/cycle138-rebuild/check-preservation.py
```

The build and safety commands write `.git/c138-rebuild-build.log` and `.git/c138-rebuild-safety.log`; delivered copies are `build.log` and `safety-tests.log`. Focused results are in `focused-tests.log`. The CI safety profile is 45 test files, not the optional all-file `full` profile. Exact completed counts are recorded in `execution.json` only after checking the actual log summaries.

## Discovery and live boundaries

Inventories remain intentionally frozen. `discovery.json` checks the 25,004 canonical baseline and the requested feed/LLM/AI/ARD resources for each new URL. Serving a new article is not evidence that a frozen feed or sitemap contains it, nor that a crawler has indexed it. `/guides-es-feed.xml` remains the actual Spanish guide-feed path; this work does not add `/guides-es.xml` routing.

`serving.json` records local GET/HEAD, plain/query robots headers, required markers, reciprocal canonical/hreflang and direct internal-link status. Those checks do not represent a production deployment, live headers or Cloudflare cache hits. No production HTTP, Cloudflare Observability, private GA4/Stripe or Search Console check is claimed by this rebuild. The unchanged safety suite includes synthetic ecommerce, consent and drawer tests; synthetic payload dispatch does not prove analytics receipt or real payment processing. No charge, paid indexing or manual deployment was performed.

## Preservation and scoped Git publication

Before publication, `preservation.json` verifies the pre-turn checkout files, all 69 tracked edits, HEAD, raw index and tracked status; all 640 existing guide documents/hubs in the isolated output; and all original archived test files except the exact additive boundary. Build/routing/CONTACTS_DB/robots/cache/cart/checkout/pricing/stock/auth behavior is untouched.

The later commit is explicitly authorized to advance this branch, so HEAD cannot literally remain unchanged after committing. To retain the raw user index exactly and avoid committing any preexisting edit, publication uses a **separate Git index**. It starts from the existing remote branch tip (already in main, identical source tree to the validated origin/main), adds only the six new files and this new report folder, verifies the resulting tree diff, and creates one commit. The working branch is advanced without checking out, resetting or cleaning files. No other branch is created or switched to; push is fast-forward only to this branch.

The commit and PR title include `[skip ci]` to prevent extra push/pull_request Actions runs. No workflow file is changed, no Actions run is manually dispatched, and no PR is merged by this request. Skipped required checks may remain pending until a separately authorized release process. Final commit/PR identifiers are reported in the response, not recursively embedded in their own commit payload.

## Completed results from this rebuild

- Isolated production build: **exit 0**.
- Full local CI safety tier: **587 passed, 0 failed, 0 skipped**, 1,026,111.855719 ms.
- Focused existing-boundary + additive tests: **9 passed, 0 failed, 0 skipped**.
- Local serving: **400 GET/HEAD requests** across all 100 new canonical/query documents, all passed.
- New internal link targets: **106 unique direct 200 responses**, zero redirect targets.
- Preservation: **26,308 baseline files**, all **69 tracked edits**, HEAD/raw index/tracked status unchanged before publication; all **640 prior guide HTML/hub files** byte-identical.
- Original test sources: **198 byte-identical files**, one exact additive boundary transformation; no legacy assertion or hash weakened.
- Frozen canonicals: **25,004**, 12,502 per language across four shards; reciprocal errors zero. Merchant feeds remain 11,240 products per language; guide feeds remain 286 guides per language. The new 100 pages are absent from frozen discovery resources by design.
- Local `/guides-es.xml`: **404**. Local `/guides-es-feed.xml`: **200 RSS**. No production header or routing behavior is inferred.

The only prior generated assets changed by integration are the serving manifest and affected Spanish lookup buckets. No existing article is a write target. The generated new HTML is represented in the package and pinned exactly; the production `public/` build directory is not committed wholesale.
