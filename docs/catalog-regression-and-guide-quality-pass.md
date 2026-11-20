# Catalog regression fixes and guide quality pass

## Status

This branch fixes the two reported catalog test failures and implements a first quality pass. It is **not** a completed factual review, original rewrite or Spanish copy edit of every sentence in all 261 guides. It does not claim production deployment.

## Catalog failures

The numeric URL handler resolves exact supplier IDs against the current catalog. A removed ID correctly returns 404 instead of redirecting to a different size, tester or similarly named item. The failing protected-ID test incorrectly required a 301 even after SKU 562425 disappeared from the supplier refresh.

The hydration test spread the result of a failed current-catalog lookup into an empty object, then failed on the missing slug. Rendering behavior should not depend on perpetual supplier inventory.

Changes:

* Keep current-catalog numeric coverage across all listed products and all supported language prefixes.
* Assert a protected ID returns 301 to its pinned exact slug when present, and an honest 404 with no redirect when absent.
* Preserve positive protected-ID resolution coverage through fixed historical test records, regardless of supplier availability.
* Exercise the real Worker with all four protected IDs removed and tempting similarly named substitute products present. GET and HEAD still return 404, no redirect and noindex.
* Use historical product fixtures for repeated-render, canonical and cart identity tests. Fixture prices and descriptions are explicitly test data, not public catalog offers.
* Keep the active integration sample independent of one supplier row, and allow the retired Risala integration contract to return 404 when its exact ID is absent.

No production product lookup, live catalog rows, canonical product slug, redirect target or SKU ownership was changed. Do not restore missing supplier items with invented inventory or approximate matches.

## Content changes

### Across the rendered library

Both language renderers omit empty product sections. English also omits empty tips sections and empty tagline paragraphs. Spanish uses the authored product-section heading rather than replacing every heading with a generic label. Regression checks inspect all 261 English and Spanish articles for these structural conditions.

### 120 legacy brand topic guides

The five recurring topic types now use corrected English and deliberately written Spanish:

* Workplace: no universal safe scent, fixed spray count or guaranteed duration. Fragrance restrictions take priority.
* Budget: no guaranteed stock under a price threshold, automatic set value or unsupported percentage discount.
* Authenticity: no single-code, seal or packaging test proves authenticity. Decoder limitations and documented inquiries replace automatic verdicts.
* Gifts: no universally safe choice or assumption that sets solve unknown preferences.
* Brand comparisons: compare identifiable products, not brand-wide longevity, quality or personality claims.

FAQ question ownership and public URLs remain unchanged. Answers are corrected, and purchase links are not represented as independently tested rankings. These pages keep their existing pending-review notices. Their repeated topic structures still need differentiation; changing a claim template does not establish original research.

The deterministic correction source is `scripts/revise-legacy-guide-content.cjs`, run before reconciliation and translation in `build.sh`. It does not fetch outside sources or promote pages to content-reviewed status. The script replaces the unique source objects in `assets/config.js` in place, shared by browser and static generation. It does not append a second copy of the guide library to the client payload.

### Three core educational guides

`guide-core-corrections.json` supplies exact bilingual prose for:

* Batch codes: remove universal date decoding and false authentication claims.
* Layering: remove guaranteed family compatibility, spray order and longer-wear claims.
* Application quantity: remove concentration-based dosage charts and universal application instructions.

### New scent series

The sixteen later articles replace their repeated request-building section with a distinct comparison exercise for each scent topic. Spanish sections are rewritten with complete explanatory sentences. The initial four scent entries and original twenty customer-question source entries remain unchanged. All forty scent language articles still meet both body and rendered word limits and exclude dash punctuation in article prose.

### Spanish titles

42 additional older titles have explicit Spanish corrections, including mixed English, mistranslated words, mistranslated product names and awkward literal constructions. Title corrections propagate to article headlines, metadata, schema and discovery listings through the existing exact-text translation mechanism. They do not certify that the remaining body copy has been fully edited.

## Validation

* Local production build passed.
* Full local regression suite: 311 passed, zero failed.
* Both reported test files: 11 passed with SKU 562425 deliberately removed from the test catalog; original files restored afterwards.
* All 283 existing language mappings unchanged against the branch base.
* Legacy correction generation is idempotent.
* Product source catalog, supplier history and exact product URLs unchanged.
* No unrelated dependency upgrades, image adjustments, checkout changes or deployment claims.

## Remaining editorial work

The audit still reports **115 template candidates** and **180 guides without source arrays**. These are review flags, not 115 proven duplicates or 180 proven false articles. Counts are intentionally not hidden by adding empty source arrays or relabeling template corrections as reviewed work.

Remaining work includes distinctive source-supported substance for legacy topic pages, verification or removal of remaining product-specific performance claims, Spanish body copy editing beyond the revised sections, and a fuller review of the newest series' remaining shared sampling guidance. Product examples require exact identity and support; Reddit references are preference signals, not formula or sales evidence. A complete content quality claim must wait for that work.
