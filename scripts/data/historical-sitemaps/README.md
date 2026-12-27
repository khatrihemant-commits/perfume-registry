# Historical sitemap test fixtures

These compressed fixtures preserve previously published route evidence; they are
not deployed sitemap files and must not be refreshed from a current build.

- `pre-roadmap-61-{en,es}.xml.gz` are the tracked root sitemap blobs at commit
  `e6d83a0ff91f0b657f7aeb1d6773b2ad9fb0516a`. Their uncompressed SHA-256 hashes
  match `deliverables/buyer-roadmap-pairs-61-65/before.json`. Removing the exact
  later integrations reconstructs and verifies the earlier retained pins.
- `cycle58-{en,es}-urls.txt.gz` are sorted `<loc>` values at commit
  `4b1939e7a58c4203f9df853ef53d8a413343bd9a`.
- `cycle61-{en,es}-urls.txt.gz` are sorted `<loc>` values at commit
  `f4755e287e765564aacdd8f167854ff54e9a09e1`.

Each URL-list fixture is authenticated by its existing Cycle58 or Cycle61–62
count and SHA-256 pin. The preservation checks permit only the explicitly
reviewed bilingual EDT guide redirects, plus the existing `/ai` sitemap
exception; all other historical canonical URLs must remain present.
