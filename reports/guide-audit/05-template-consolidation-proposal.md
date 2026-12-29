# Consolidation Proposal — 128 template-cluster pages (EN + ES pairs)

**Status: proposal — nothing here has been executed.** Requires your approval per page-group before any 301, rewrite, or file change.

**Correction up front:** the audit's earlier "12 empty-body stubs" verdict is withdrawn — all 12 pages render full catalog-comparison pages on the live site (verified live, 12/12), so they are **not** part of this consolidation. Their real issue is shallowness vs. their catalogs, covered under Group 4 below.

## Why consolidate

The audit's Jaccard≥0.8 clustering found 8 template families covering **128 pages** whose bodies are essentially the same template with a brand name swapped. Same keyword pattern + near-identical body = mutual cannibalization in search. All 128 map to in-stock catalog products, so the fix is *not* deletion — it is making each surviving page earn its keyword with brand-specific, catalog-backed content.

## Inventory (EN slugs; every EN page has an ES pair under `/es/guias/`)

Five brand-anchored families over ~24 shared brands (Tom Ford, Versace, Chanel, Dior, Creed, YSL, Armaf, Calvin Klein, Hugo Boss, Burberry, Gucci, Armani, Paco Rabanne, Dolce & Gabbana, Prada, Bvlgari, Montblanc, Afnan, Lattafa, Mancera, Montale, Givenchy, MFK, Carolina Herrera — one page each):

| # | Family (EN) | Pages | Example |
|---|---|---|---|
| 1 | `best-<brand>-for-the-office` | 24 | `best-lattafa-for-the-office` (369 in-stock listings behind it) |
| 2 | `best-<brand>-fragrances-under-50` | 25 | `best-armaf-fragrances-under-50` (325 listings) |
| 3 | `best-<brand>-gift` | 25 | `best-calvin-klein-gift` (156 listings) |
| 4 | `<brand>-vs-<brand2>` | 24 | `lattafa-vs-armaf` (369 + 325 listings) |
| 5 | `is-<brand>-authentic-how-to-verify` | 24 | `is-tom-ford-authentic-how-to-verify` (75 listings) |
| — | Family B thin templates (`-under-50`, `-gift` variants, buyer-qa micro-pages) | 6 | audited separately in 02-familyB-inventory |
| | **Total** | **128** | EN+ES = 256 URLs |

Non-brand members: `best-affordable-fragrances-under-50`, `best-gifts-how-to-choose-a-perfume` (gift family, catalog-wide angle).

## Catalog-depth map (from products.json, this build)

Brand → in-stock listing count behind each template page (same order as table above): Lattafa **369**, Armaf **325**, Paco Rabanne **152**, Carolina Herrera **148**, Afnan **143**, Dolce & Gabbana **137**, Calvin Klein **156**, Montale **117**, Armani **108**, Hugo Boss **122**, Burberry **96**, Versace **147**, Gucci **84**, YSL **84**, Givenchy **77**, Mancera **70**, Tom Ford **75**, Creed **56**, Prada **57**, Bvlgari **57**, MFK **24**, Chanel **10**, Montblanc **1**, Dior **101** (cataloged as "Christian Dior").

The template pages don't reflect this spread: a `best-<brand>-for-the-office` page can render the same 6-SKU template body whether its brand has 369 listings or 1.

## Proposed groups (execute in this order, each gated on your sign-off)

### Group 1 — Deep-catalog brands (12): rewrite in place (no 301s)
Brands with **100+ listings** — Lattafa 369, Armaf 325, Calvin Klein 156, Paco Rabanne 152, Carolina Herrera 148, Versace 147, Afnan 143, Dolce & Gabbana 137, Hugo Boss 122, Montale 117, Armani 108 (cataloged as "Christian Dior" → Dior 101): each of their 3 `best-<brand>` pages gets its own body — brand-specific material notes, price-band splits, bottle-size/format facts from the catalog, distinct picks per page (office ≠ gift ≠ under-50). 36 EN + 36 ES pages.
- Expected effect: each page earns its keyword; cluster self-cannibalization drops to zero for these brands.
- No URLs change. No sitemap churn.

### Group 2 — Remaining brands (12): merge the three "best-<brand>" siblings per brand
Brands with **<100 listings** — Burberry 96, Gucci 84, YSL 84, Givenchy 77, Tom Ford 75, Mancera 70, Prada 57, Bvlgari 57, Creed 56, MFK 24, Chanel 10, Montblanc 1: the three sibling pages (`-for-the-office`, `-fragrances-under-50`, `-gift`) collapse onto **one rewritten `<brand> buying guide`** per brand with per-occasion sections. 301 the two losing siblings per brand (EN+ES), keep the strongest-sibling URL.
- Preserves the brand×occasion keyword on one URL instead of three thin copies.
- `_redirects`-based, exactly like the executed `difference-between-edt-edp-parfum` merge; no `withdrawn-guide-manifest.json` entries (stays `[]`).
- Which sibling URL survives per brand: decided by GSC impressions once the exports land (interim default = the highest-listing-fit sibling).
- Sitemap: removed URLs leave, target URLs stay — wave9 prior-sitemap pin unaffected for surviving URLs.

### Group 3 — Verification pages (24): merge into a single verifier
24 near-identical `is-<brand>-authentic-how-to-verify` pages (only brand name + listing count differ). Consolidate into **one** canonical "How to verify authentic designer fragrances (batch codes, cellophane, etching, seller red flags)" guide covering all 24 brands with a per-brand table.
- 301 23 of the 24 EN pages (+ their 23 ES pairs) to the kept verifier URL; the kept page gets the full rewrite.
- The retired slugs are the exact ones Google already associates with "is X authentic" queries — one strong page can absorb that intent cluster; 24 copies cannot.
- Strict sourcing rules as in the pilot's authenticity work (no unverifiable claims).

### Group 4 — Keep-and-improve in place
All 24 `<brand>-vs-<brand2>` pages + the 2 non-brand pages (`best-affordable-fragrances-under-50`, `best-gifts-how-to-choose-a-perfume`) + the 12 corrected catalog-comparison pages.
- `vs` pages: rewrite in place (unique head-to-head facts per pair; pairs like `lattafa-vs-armaf` have real catalog depth to work with).
- The 12 corrected catalog-comparison pages: already render full content; queue for the pilot's sourced-rewrite treatment (like `valentino-born-in-roma-vs-intense`, done in this release).

## Numbers

| Group | EN pages | EN+ES URLs | 301s (URLs incl. ES) | Rewrites (pages incl. ES) |
|---|---|---|---|---|
| 1 — deep brands rewrite in place | 36 | 72 | 0 | 72 |
| 2 — 12 brands × 3→1 siblings | 36 → 12 | 72 → 24 | 48 | 24 |
| 3 — 24 authentic-verifiers → 1 | 24 → 1 | 48 → 2 | 46 | 2 |
| 4 — vs + non-brand + corrected-12 | 26 | 52 | 0 | 52 |
| **Total** | **122** | **244** | **94** | **150** |

(The audit's 128 count additionally includes 6 family-B thin template variants, audited separately in 02-familyB-inventory.json — same treatment pattern in a later batch.)

## What stays out of scope

- No `withdrawn-guide-manifest.json` entries (stays `[]`; `_redirects` only).
- No modifiedDate/lastmod bumps on pages that keep their URL (wave9 prior-sitemap pin).
- No price/stock data changes — templates render from products.json; Group 1 rewrites change prose only.
- Family B thin pages (81) audited separately (02-familyB-inventory.json) — same treatment pattern later.

## What I need from you

1. Approve/adjust the group plan (esp. Group 2's 3→1 per brand and Group 3's 24→1).
2. The GSC + Semrush exports (drop in `reports/guide-audit/imports/`) — required before finalizing which sibling URL survives in each Group 2 merge and the priority order; the interim order above uses catalog depth as proxy.
3. After approval: execution per group = source rewrite + `_redirects` additions + rebuild; every group ships as its own commit/PR.
