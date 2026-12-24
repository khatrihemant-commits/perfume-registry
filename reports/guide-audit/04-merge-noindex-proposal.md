# Merge / Noindex Proposal — approval status updated after pilot release

~~Nothing below has been executed~~ **Section A has been executed** in the guide-audit pilot release (commit `b84045e4`, rebuilt on main's catalogue in `316b6a70`): both 301s are live in `_redirects` (built copy verified). Section B's premise is **withdrawn** — see the correction below.

## A. Merge (301 redirects) — 1 EN guide + 1 ES guide — ✅ EXECUTED

| Retire (301) | Reason | Keep & improve (canonical) |
|---|---|---|
| `/guides/difference-between-edt-edp-parfum` (+ `/es/guias/diferencias-entre-edt-edp-y-parfum`) | Body is **word-for-word identical** to the keep target (same intro, items, and body; verified programmatically). Both are legacy/unreviewed, 129 words each. | `/guides/edt-vs-edp-vs-parfum` (+ `/es/guias/edt-frente-a-edp-vs-parfum`) — "EDT vs EDP vs Parfum: What's the Difference and Which Should You Buy?" |

Executed as `_redirects` lines 4–5 (both 301), both target pages built and verified in `public/`; `withdrawn-guide-manifest.json` stays `[]` per the `_redirects`-only rule.

## B. ~~Noindex candidates — 12 empty-body stubs~~ — CORRECTED: none are empty, none need noindex

**Correction (live-verified):** all 12 pages below were fetched from the live site and every one renders a **full catalog-comparison page** (intro, catalog-linked product sections, disclaimers). The audit's "empty body" reading was a source-level artifact — their bodies are assembled at render time from catalog data, not stored in the guide `content` field. **The noindex question is moot: recommendation = no noindex, no emergency write.** They join the normal IMPROVE queue (sourced rewrites in batches); `valentino-born-in-roma-vs-intense` was already rewritten in the pilot.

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
