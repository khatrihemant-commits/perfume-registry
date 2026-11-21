# Perfume partial-migration review export

Run `node scripts/export-perfume-migration-review.cjs` to generate ignored review artifacts under `scripts/reports/perfume-migration-review/`. This is offline preparation only; it does not modify storefront routes, deploy, contact Cloudflare or Google, or generate an approved redirect list.

## Supplied clothing inventory

The owner supplied a JSON inventory attributed to clothing repository commit `da48f852c79f41f0c613c9927fb63ef41f7d4cd4`. `scripts/data/migration/clothing-route-reservations.json` transcribes only its 114 exact server paths, three reserved prefixes and query-sensitive paths. It does not purport to contain all 632 product fragment records or independently verify the other repository. Fragments do not reach the server; `/` and its clothing variant query handling must remain clothing-owned. The supplied inventory is not a complete historical Shopify clothing URL inventory.

## Outputs

- `candidates.jsonl`: identity-resolved proposed product paths and current guide paths without a conflict against supplied reservations. NOT approved historical RangOutlet mappings.
- `unresolved.jsonl`: missing or ambiguous product identity/destination records.
- `conflicts.jsonl`: any records matching supplied clothing reservations.
- `manifest.json`: source HEAD, working-tree status, per-file input hashes, output SHA-256 checksums, counts and limitations.

Rows explicitly record that source-domain publication is unverified, live HTTP status is not checked, and approval is absent. Product identities are exact IDs, not fuzzy names. English/Spanish paths and apex/www host variants are candidate expansions, not evidence that those exact old URLs existed. Both schemes are described per row rather than multiplied into rows. No trailing-slash or query expansion is approved. Missing supplier records are retained, not dropped; only the separately approved B.A.D Homme archive has an explicit missing-SKU destination candidate. Missing historical product variants require external metadata, not invented size/type fields. Guide paths are current bilingual route-map entries, not proof of publication on RangOutlet or of every guide in the library. Numeric links, collection-nested paths, guide aliases and legacy query-based identities need additional inventory.

## Initial offline result

97,704 rows: 96,660 product host/locale variants and 1,044 guide host/locale variants. 87,920 have candidate destinations, 9,784 remain unresolved, and none of these generated candidates collide with the 114 supplied exact clothing paths or three reserved prefixes. This is a narrowly scoped intersection result, NOT a complete collision clearance. Zero rows are approved. Zero live requests were made.

## Next review gates

1. Obtain old RangOutlet sitemaps, Search Console page/link exports, Shopify URL exports, access logs or archived captures. Associate exact source URL evidence with each candidate. Generic catch-all redirects today do not prove historical publication.
2. Inventory historical clothing slugs (not just current fragment entry points) and compare again. Confirm a canonical/alias host policy and meaningful query handling with the clothing owner.
3. Verify final destinations with GET/HEAD, exact identity, language, canonical, robots and no additional hop. Supplier-missing destinations without durable pages block approval.
4. Produce a separately approved, versioned routing map from supported rows. Do not import these JSONL files directly into Workers/Bulk Redirects.
5. Keep both broad Cloudflare migration mechanisms and the whole-site Google Change of Address unchanged until hosted clothing preview, edge-routing tests, rollback and cutover approval are complete.

## Tests

`node --test scripts/test/perfume-migration-review.test.js` exercises reserved-path boundaries, missing and ambiguous identity handling, current-slug ownership collisions, archive candidates, guide collision flags and absence of whole-site rules. These tests do not establish live URL correctness or Google migration progress.
