# Catalog continuity repair

## Failure

Scheduled catalog run 52687178987 stopped at its initial continuity snapshot with `Protected baseline already drifted: wrangler.jsonc`. No catalog refresh was reached by that run.

Main contains the approved PR 74 addition `"keep_vars": true`, which preserves dashboard configured Worker variables during deployment. The shared historical configuration pin predates that addition. Removing only that exact line reproduces the original pinned bytes.

## Bounded repair

The Python guard accepts the original shared hash or the exact complete approved configuration hash. For the latter it also requires exactly one approved addition and verifies that reversing it reproduces the original shared hash. No JSON semantic equivalence or arbitrary formatting changes are accepted.

The snapshot records the actual configuration hash, not the restored historical hash. Subsequent changes, including switching between the two approved configurations during a refresh, still fail continuity verification. Product identity, URL retention, complete Worker locking and other source checks remain unchanged.

The Node continuity regression uses the same exact configuration boundary while retaining the existing sitemap and other source checks.

No Wrangler file, shared pin, Worker file, catalog, workflow or schedule is changed. No action was dispatched and no deployment was performed.

## Validation

Validated against an isolated archive of main `8f976718a35cd0580b8635b2afd92fdca9187155`:

* Five Python continuity tests passed.
* Both Node continuity regression tests passed.
* The actual snapshot and check CLI commands passed with no removed identities, protected changes or removed URLs.
* Mutation checks reject duplicated or disabled keep_vars, unrelated configuration edits, schedule edits and added whitespace.
* Both accepted configurations remain locked byte for byte throughout a catalog update.

These are focused local results, not a completed catalog refresh or a full production build. Hosted checks remain a separate merge gate.

## Hosted regression follow up

Run 52758340026 exposed other historical source checks which also needed to account for the same approved Wrangler addition. A shared Node boundary now authenticates and reverses only that exact full file, keeping all shared pins unchanged. It is used by the existing build command boundary and the direct Cycle58 through Cycle79 source checks. Mutation tests cover duplicate and disabled additions, unrelated edits, schedules and whitespace; Python and Node endpoint hashes are cross checked.

The CI budget test also incorrectly required revision cancellation for the existing backlink outreach workflow. That workflow deliberately serializes all runs against a shared mutable state cache. Its exact global group, cancellation setting, and cache restore/save paths are now asserted. The workflow, schedules, sender, and dispatch behavior are unchanged.

The updated isolated production build passed with concurrency 1 and a 1536 MB heap. The complete Spanish record audit passed all 512 shards. All 87 focused tests passed across the affected historical guards, build configuration, checkout, automation, guide integration and CI budget checks. This is not a claim that hosted full regression has passed; a new normal PR check is required before merge.
