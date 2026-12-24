# Merge / Noindex Proposal — requires your approval before execution

Nothing below has been executed. The audit itself made no changes.

## A. Merge (301 redirects) — 1 EN guide + 1 ES guide

| Retire (301) | Reason | Keep & improve (canonical) |
|---|---|---|
| `/guides/difference-between-edt-edp-parfum` (+ `/es/guias/...` pair) | Body is **word-for-word identical** to the keep target (same intro, items, and body; verified programmatically). Both are legacy/unreviewed, 129 words each. | `/guides/edt-vs-edp-vs-parfum` — "EDT vs EDP vs Parfum: What's the Difference and Which Should You Buy?" |

Implementation (after approval): retire the slug via `scripts/withdrawn-guide-manifest.json` + worker 301 for the EN and ES routes, remove from sitemaps, replace internal links to it with the canonical URL, then rewrite the canonical page to full depth (it stays IMPROVE: 129 words, legacy notice).

## B. Noindex candidates — 12 empty-body stubs (decision needed, recommendation = write)

All 12 are indexable pages whose body is **empty** (only meta title/description/excerpt render; zero body words). All are family A "audited", so none carries the unreviewed notice. All 12 topics are real and catalog-tied, so **my recommendation is to write full bodies rather than noindex** — but per your rule ("pages that cannot be made useful get noindex and leave the sitemap") you may prefer to noindex any of them we decide not to invest in. Per-page decision:

| # | Slug | Topic | In-stock tie | Recommendation |
|---|---|---|---|---|
| 1 | `valentino-born-in-roma-vs-intense` | Edition comparison | Valentino catalog | WRITE (comparison guide) |
| 2 | `jean-paul-gaultier-le-male-vs-le-beau-elixir` | Edition comparison | JPG catalog | WRITE (comparison guide) |
| 3 | `middle-eastern-edp-yara-liquid-brun-club-de-nuit` | 3-SKU comparison | Lattafa/Armaf in stock | WRITE (comparison guide) |
| 4 | `extrait-catalog-comparison-2026` | Concentration buying guide | Catalog-wide | WRITE |
| 5 | `vanilla-gourmand-labels-buying-guide-2026` | Note-family buying guide | Gourmand SKUs | WRITE |
| 6 | `musk-names-skin-scent-buying-checklist` | Note-family checklist | Musk SKUs | WRITE |
| 7 | `best-middle-eastern-perfumes-winter-2026` | Seasonal buying guide | Lattafa/Al Haramain | WRITE |
| 8 | `best-winter-colognes-high-intensity-fragrances-2026` | Seasonal buying guide | Catalog | WRITE |
| 9 | `middle-eastern-houses-catalog-comparison-2026` | House comparison | Catalog | WRITE |
| 10 | `fragrances-under-50-shipping-buying-guide-2026` | Value + shipping guide | Catalog | WRITE (name mentions shipping — verify copy) |
| 11 | `is-jean-paul-gaultier-authentic-how-to-verify` | Verification how-to | JPG catalog | WRITE, strict sourcing (existing is-*-authentic pattern) |
| 12 | `is-valentino-authentic-how-to-verify` | Verification how-to | Valentino catalog | WRITE, strict sourcing |

If any are cut, they move to: noindex + removed from sitemap + ES pair matched — shown here first, executed only after your approval.

## C. Not proposed for merge/noindex (why the big template clusters stay for now)

The 72-page brand-template clusters (`best-<brand>-for-the-office` / `-fragrances-under-50` / `-gift`) and 40 brand-vs/authenticity pages are near-duplicates, but each maps to in-stock products and distinct brand keywords. Per your "quality > quantity" rule they will be **rewritten per cluster in batches** (unique body, brand-specific facts, unique title/meta) — not merged, because a 301 of 24 pages to one brand hub would discard their ranking potential. If a page ends up with nothing brand-specific to say even after rewriting, it will be added to this proposal file for your sign-off.
