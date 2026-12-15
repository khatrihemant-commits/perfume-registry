# Cycle 66 follow-up — sitemap crawlability and URL stability

Base: merged PR179, `776666310a06fd4049af331e68a1105ab4066f61`, fast-forwarded onto the fixed session branch. No branch switch, production fix, deployment, Search Console submission, or commerce modification was made.

## Result and limits

**Local production verification PASS. Raw live certification remains BLOCKED by workspace network restrictions.** Do not interpret a successful page-fetch or a manifest as an independent live raw-XML or HTTP-header audit. There is no demonstrated sitemap deployment discrepancy to fix.

The live page-fetch service retrieved both indexes, all four child URLs, robots.txt, and the deployed manifest. The master text lists all four children directly; the ES compatibility index lists only its two ES children. Live robots explicitly declares `Sitemap: https://www.perfumeregistry.com/sitemap.xml` (also the ES index), has `Allow: /` for wildcard/Googlebot, and contains no Disallow directives. The deployed manifest reports exactly the same counts and byte sizes as the clean local build.

However, page-fetch converts XML into text and does not expose raw status/header evidence. Only the first transformed chunk of each large live shard was inspected. Direct curl failed with `SSL_ERROR_SYSCALL`; Node's explicit live audit failed with `fetch failed` before any HTTP phase. Live exact200/MIME/X-Robots-Tag, full live XML structure/counts, exhaustive live canonical/history statuses, and Search Console discovered-page totals remain **unverified**, not passed.

## Exact public URLs

Indexes (not page inventories):
- https://www.perfumeregistry.com/sitemap.xml — master, four direct shard references.
- https://www.perfumeregistry.com/sitemap-es.xml — compatibility index, two direct ES shard references. Its 12,429 URLs duplicate the ES inventory already referenced by the master; do not double-count them.

| Child shard URL | Language | URLs | Uncompressed bytes |
| --- | --- | ---: | ---: |
| https://www.perfumeregistry.com/sitemap-en-1.xml | EN | 10,000 | 6,157,895 |
| https://www.perfumeregistry.com/sitemap-en-2.xml | EN | 2,429 | 1,376,116 |
| https://www.perfumeregistry.com/sitemap-es-1.xml | ES | 10,000 | 5,619,655 |
| https://www.perfumeregistry.com/sitemap-es-2.xml | ES | 2,429 | 1,327,230 |
| **Unique total** | **12,429 EN + 12,429 ES** | **24,858** | |

These counts are independently parsed and counted locally; live counts are corroborated by the deployed manifest only. All shards are strictly below 50,000 URLs and 50 MB.

## Repository/build/routing inspection

Root `sitemap.xml` / `sitemap-es.xml` deliberately remain source urlsets for existing generators. They are not the deployed master files. `build.sh` invokes `scripts/generate-sitemap-shards.cjs`, which writes the public master/ES indexes, four shards, and manifest. The local production Worker returned the exact built XML bytes for every public XML endpoint, direct200, `Content-Type: application/xml`, and no X-Robots-Tag. No sitemap routing changes were necessary. `_worker.js` is byte-identical to the merge base, including all historical/archive/ambiguity and commerce handlers.

## One-build sequential verification

After two scoped regression tests passed, ran **one** `bash build.sh`, then `node scripts/audit-cycle66-followup.cjs --out=.cache/cycle66-local-verification`. No full local test suite or competing sweeps were run.

1. **Sitemap/robots phase PASS**: real XML parser; correct namespaces/root types; no mixed index/shard nodes; exact master/ES child lists; all four shard counts; no duplicates, archive paths, query/fragment URLs or foreign hosts; reciprocal EN/ES/x-default links; robots declaration and no shard blocks; all six local XML responses direct200/application/xml/no noindex and byte-equal to built assets.
2. **Canonical phase PASS**: sequential GET of all **24,858** URLs; **24,858 direct200**, zero errors, self-canonical, no header/meta noindex, exact reciprocal hreflang targets.
3. **Historical phase PASS**: **209,711** patterns, **1,426 direct200 + 208,285 single301**, zero errors; **4,106 additional destination HEAD200 checks**. The lower destination-check count versus the prior release's 4,850 is because all 744 added canonicals were already GET-verified in this run. Full historical route coverage is unchanged. Missing-SKU archives and ambiguity-assist endpoints remain outside the canonical sitemap inventory; their production handler and registry are unchanged.
4. **Protected phase PASS**: all **23** expected protected-file hashes; full Worker byte equality to `776666310a`; both source sitemap files byte-identical (slugs, canonical inventory and language metadata unchanged); locked recovery stash `7e00ea338812076e2b404dca6687cfb8f9c3917f` unchanged. Startup build output remains **88,893 bytes**. Shipping/payment/admin/stock source files are untouched. The generated deployment-marker source-only diff was restored; no generated public assets were added to Git.

Machine-readable evidence: `seo-cycle-66-local-verification.json` and `seo-cycle-66-live-sitemap-observations.json`. Raw build/progress logs remain ignored under `.cache/cycle66-*`. Earlier release evidence was not overwritten.

## Added checks (tooling only)

- `scripts/validate-cycle66-sitemaps.py`: strict stdlib XML parser, exact published partition, reciprocal language inventory, no DTD/entities, size/URL caps, no mixed index/shard roots or entries.
- `scripts/audit-cycle66-followup.cjs`: explicit sequential local/live audit, rejects redirects/wrong XML MIME/noindex and potential robots shard blocks, compares HTTP XML with build, then checks all canonical pages/history/protected invariants. `--live` never silently falls back to local.
- Historical audit accepts optional explicit transport and already-verified canonical targets; default legacy behavior remains local. No production route or data changes.
- `scripts/test/cycle66-followup.test.js`: two passing scoped tests exercise actual deployed XML plus malformed/mixed nodes, query-bearing loc, redirect, MIME, noindex/none and robots negatives.

## Remaining live check / Search Console

From this same checkout on a network-enabled host (with the merge-base Git object and recovery-stash context available), run:

```sh
node scripts/audit-cycle66-followup.cjs --live --out=.cache/cycle66-live-verification
```

This is an exhaustive sequential read-only HTTP sweep (24,858 GETs plus 209,711 historical patterns and uncached target checks), not a quick smoke test. Do not overlap another heavy sweep. It fails closed if deployment XML differs from the local published inventory and never claims successful live verification on a network failure.

In Search Console, inspect the master index and its four child processing results, last-read time, fetch errors and per-child discovered-page counts. Expected child counts are 10,000 / 2,429 / 10,000 / 2,429. They are sitemap inventory counts, not a guarantee of Google indexing; delayed or different discovered-page reporting requires Search Console access and cannot be inferred from these local checks. No Search Console access or discovered-pages assertion is claimed here.
