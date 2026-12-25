# Guide Library Audit — STEP 1 (no edits made)

Date: 2026-12-24 · Branch: `arena/c6cfe6a4-perfume-registry` · Scope: all guide URLs (EN + ES) on perfumeregistry.com. No source, generator, or built files were changed.

## 1. What exists (verified against the live sitemap, not just the main generator)

The guide library has **two build families**. Both were inventoried and the counts reconcile exactly with `sitemap.xml` (492 `/guides/` URLs) and `sitemap-es.xml` (492 `/es/guias/` URLs).

| Family | Count | Source of content | Renderer | Unreviewed notice? |
|---|---|---|---|---|
| A — static guides | 286 | `assets/view.js` `GUIDES_DATA` (+ 103 in the audited `slugs` list of `scripts/generate-citation-guides.cjs`) | Static HTML at build time (`generate-citation-guides.cjs` + `generate-spanish-guide-pages.cjs`) | Yes on all 183 non-audited guides: "This legacy guide has not completed the source and factual review…" |
| B — batch-deliverable guides | 206 | Pre-written EN+ES articles in `deliverables/*/articles/*.html`, hash-pinned via `pairs.json`; plus `scripts/data/cycle138-guides.json`, `scripts/data/buyer-qa-2026.json`, `deliverables/guide-asset-integration` (33 refined) | Worker/SSR + integrators (`integrate-approved-guide-batches.cjs`, `integrate-roadmap-*.cjs`, `integrate-buyer-intent.cjs`, `integrate-comparison-release.cjs`, `integrate-delivered-budget.cjs`, `buyer-qa.cjs`) | No notice anywhere in family B; all `robots: index,follow` |

Family B breakdown (206): buyer-roadmap pairs 1–65 (65) · buyer-qa 2026 (50) · cycle138 micro-guides (50) · refined scent/size guides (33) · comparison-release (6) · buyer-intent (2). EN/ES are 1:1 pairs throughout — **984 guide URLs total**. Cross-checks: 0 slugs overlap between families; 492 inventoried = 492 in sitemap; every guide has an ES route in `scripts/spanish-route-map.json`.

## 2. Verdicts (applied to each EN guide + its ES pair)

| Verdict | Count | Definition |
|---|---|---|
| **KEEP** | 178 | Audited family A without unverified assertions (68, median 392 words) + family B solid pages (110, median 344 words). Stay; refresh in maintenance batches. |
| **IMPROVE** | 313 | 183 family A legacy (unreviewed notice, median 275 words) · 81 family B thin pages (<120 words) · pages carrying unverified performance/authenticity assertions (23 audited A + 22 B, some overlapping the above). *(Correction: the 12 pages earlier counted here as "empty-body stubs" render full catalog-comparison bodies on the live site — see §5.)* |
| **MERGE** | 1 | `difference-between-edt-edp-parfum` is **word-for-word identical** to `edt-vs-edp-vs-parfum` (verified: same intro, same items, same body). 301 → `/guides/edt-vs-edp-vs-parfum` (+ its ES pair). **Executed** in the pilot release via `_redirects` (EN + ES). |
| **NOINDEX** | 0 | **None needed.** The 12 pages flagged as "empty-body stubs" were live-verified (12/12 fetched) and render full catalog-comparison pages; the "empty body" reading was a source-level artifact (their bodies are assembled at render time from catalog data, not stored in the guide `content` field). Nothing else qualifies. |

Full per-guide data: `01-inventory.json/.csv` (family A), `02-familyB-inventory.json` (family B), `03-combined-verdicts.json/.csv` (final, all 492 with verdict, word count, notice flag, assertion flag, dup cluster, ES URL).

## 3. Duplication (Jaccard ≥ 0.8 clustering over all 492)

Eight template clusters, 128 pages, **all inside family A legacy**; no cross-family duplication found:

- C001 `best-<brand>-for-the-office` — 24 pages (body template identical, brand swapped)
- C002 `best-<brand>-fragrances-under-50` — 24 pages
- C003 `best-<brand>-gift` — 24 pages
- C004 `<brand>-vs-<brand>` — 23 pages
- C005 catalog `*-vs-*` comparisons — 7 pages (audited)
- C006 EDT/EDP/Parfum duplicates — 2 pages (true duplicate → MERGE)
- C007 `is-<brand>-authentic-how-to-verify` — 7 pages
- C008 `is-<brand>-authentic-how-to-verify` (alt set) — 17 pages

Template clusters are cannibalizing each other (identical bodies with a different brand name in the same keyword pattern). Fix is per-cluster rewriting so each page earns its own keyword + brand-specific facts, not blanket deletion — they map to in-stock catalog products.

## 4. Unsupported claims (strict scan: hours/longevity/projection/sillage/"smells like"/authentic guarantees, precautionary sentences excluded)

- Family A legacy: 61 pages · Family A audited: 23 pages · Family B: 22 pages → **106 pages** carry wording that needs a named source, a catalog-fact reframe, or softening. Full flag in `03-combined-verdicts.csv` (`hasAssertion` column).
- The 12 empty stubs and the notice text are handled in §5.

## 5. ~~Empty-body stubs~~ — CORRECTED after live verification (12/12 render full pages)

**Correction (live-verified):** all 12 pages listed below were fetched from the live site and every one renders a **full catalog-comparison page** (intro, catalog-linked product sections, disclaimers) — none is empty, thin, or a noindex candidate. The earlier "empty body" finding was a **source-level artifact**: these pages' bodies are assembled at render time from catalog data (catalogBuyingGuide / cycle71-style generators), so the stored guide record has no `content` field even though the served HTML is complete.

The 12 slugs (all family A, all in the sitemap, EN+ES pairs): `best-middle-eastern-perfumes-winter-2026`, `best-winter-colognes-high-intensity-fragrances-2026`, `extrait-catalog-comparison-2026`, `fragrances-under-50-shipping-buying-guide-2026`, `is-jean-paul-gaultier-authentic-how-to-verify`, `is-valentino-authentic-how-to-verify`, `jean-paul-gaultier-le-male-vs-le-beau-elixir`, `middle-eastern-edp-yara-liquid-brun-club-de-nuit`, `middle-eastern-houses-catalog-comparison-2026`, `musk-names-skin-scent-buying-checklist`, `valentino-born-in-roma-vs-intense`, `vanilla-gourmand-labels-buying-guide-2026`.

Status: `valentino-born-in-roma-vs-intense` was fully rewritten in the approved pilot (sourced official Valentino notes in its comparison table). The other 11 stay KEEP/IMPROVE — queued for the same sourced-rewrite treatment in later batches. **No noindex and no emergency write is required.**

## 6. Priority order (interim — will be re-ranked once your exports arrive)

User priority 1 (impressions, positions 4–30) cannot be applied yet: **no Search Console or raw Semrush per-page export exists in the repo** (only summary MDs: `reports/cycle81-semrush-quickwins.md`, `reports/cycle89-semrush-strike-zone.md`, and `scripts/data/semrush-reported-destinations.json`). Interim order:

1. ~~**P0** — 12 empty-body stubs (write) + 1 true-duplicate merge~~ → **done in the pilot**: merge 301 executed (EN+ES); the "12 empty stubs" corrected — they render live and need no emergency write.
2. **P1** — 134 legacy comparison / brand / bottle / authenticity template pages (notice + tied to in-stock products; user priorities 2+3).
3. **P2** — 49 remaining legacy guides (notice): evergreen how-tos (`how-to-read-batch-codes`, `how-to-layer-fragrances`, `how-many-sprays-of-perfume`, …) and occasion guides.
4. **P3** — 81 family B thin pages (cycle138 micro-guides ~110 words, buyer-qa pages ~59–120 words) + 106 assertion pages needing sources.
5. **P4** — 178 KEEP pages: internal-linking, schema and canonical checks only.

## 7. Exactly what to export (nothing will be invented meanwhile)

**Google Search Console** (Performance → Search results):
1. Date range **Last 16 months** → filter **Page** → URLs containing `guides` → **Export → Pages** (clicks, impressions, position, CTR per URL).
2. Same range/filter → **Export → Queries** (so pages can be matched to the queries they rank for).
3. Repeat both with filter `es/guias` for the Spanish set.
4. Indexing report → **Pages** → export the "Why pages aren't indexed" table (shows which guide URLs Google is already dropping).

**Semrush**:
1. **Organic Research → Positions** → filter URL containing `/guides/` (and `/es/guias/`) → export (keyword, position, volume, traffic, URL).
2. If a **Position Tracking** project exists: Pages tab export for guide URLs (covers positions 4–30 directly).
3. Optional: Backlink Analytics → Backlinks filtered to guide URLs (helps decide which duplicates to keep).

Drop exports anywhere in the repo (e.g. `reports/guide-audit/imports/`) and I'll merge them into `03-combined-verdicts` and re-rank the priority order per page.

## 8. How fixes will be made (respecting the standing constraints)

- **Family A**: edit source data (`assets/view.js` GUIDES_DATA) and generator templates — never built HTML. ES pages get natural Spanish via the Spanish guide pipeline, not literal MT. The unreviewed notice is removed per slug only by adding the slug to the audited list **after** its claims are verified.
- **Family B**: changes go through the established batch pipeline — new deliverable articles + `pairs.json` (sha256-pinned) + integrator, matching how `buyer-roadmap-pairs-*` were delivered.
- **Merges**: `scripts/withdrawn-guide-manifest.json` (currently `[]`) + worker redirect support; sitemap/sitemap-es and hub links update automatically. Shown for approval before execution.
- Every batch: full `build.sh` + regression checks + one PR per batch; no pushes to main; protected-file hashes untouched (ask first if a pin needs to move).
