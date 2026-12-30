# Spanish shard retention evidence

`historical-spanish-shards.bin` contains separately compressed copies of the
256 source and 256 published lookup shards from the historical build of
`e6d83a0ff91f0b657f7aeb1d6773b2ad9fb0516a`. The index and the explicitly
bounded current advances are in `spanish-shard-advance.json.gz`. The archive is
kept in the repository because the retention tests must work without network
access. The archive and manifest have fixed SHA-256 pins in the verifier.

The original retention files remain unchanged. The detailed tests verify all
512 original shard hashes, reproduce the existing schema-ID intermediate from
each original shard, and independently compare every current product and its
Spanish alias to the catalog-backed product projection. Historical product
keys and SKU identities cannot disappear or change. Each non-product difference
is either an exact business-identity normalization or a specifically pinned
before/after record; modified historical guides must also pass the existing
independent guide-retention verifier. The only removed guide keys must retain
both reviewed redirects and both retained historical guide pages. Added editorial keys are limited to the explicitly
pinned Coco Mademoiselle guide.

The bounded non-product advances per stage are 286 brand records, 173 guide
records, and 11 other records; two retired guide keys are removed. Published
shards also contain two explicitly pinned new guide keys. Separate English and
Spanish aliases count as separate records. The 528 guide records that change
only by business-identity normalization are checked by recomputation, not by
new per-record hashes. Exact current shard hashes permit the older retention
suites to share the same proof without regenerating all product projections
sixteen times. CI additionally runs the full record-by-record checks once per
stage and mutation tests for stock, identity, editorial content and membership.

Do not regenerate these advances to silence a test failure: review any new
editorial, identity, availability, or navigation change against its source and
historical evidence first, then update the narrow proof and its tests.

## Integration of the subsequent supplier update

`catalog-integration-spanish.json.gz` chains the previous shard and editorial
pins to the regenerated output after main commit
`39e2abc891db82d561debdbf82014befabc575a6`. It records 68 exact transitions
from active/orderable to supplier-missing/nonorderable/out-of-stock, together
with the prior catalog ordering and full before/after catalog hashes. The
catalog integration test reconstructs the old catalog from the current one and
checks its hash, proving no other product fields changed. The old manifest and
all historical pins remain intact. The new evidence covers 304 changed shard
bytes and 81 editorial records per stage (brand summaries and catalog-dependent
guides); the detailed verifier still checks every product projection, original
shard, editorial record and historical guide independently. The checked-in
proof's hash is pinned, and changes require review rather than regeneration to
silence a failure.

## Brand Topic Pages predecessor boundary

`brand-template-rewrite-predecessors.json.gz` records the exact two hundred forty standalone guide pages and three hundred sixty published Spanish guide aliases changed by `finalize-brand-template-rewrites.cjs` across all Brand Topic Pages batches. The verifier restores those exact approved already-built projections before applying the historical and answer-first-pilot checks. The original retention pins remain unchanged. A changed page or shard record that does not match the authenticated predecessor and after-hash fails verification.
