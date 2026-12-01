# Cycle55 — curated intent hubs, bridges and card disclosure deduplication

## Status and scope

Rebuilt after Cycle54 commit `fba3d087` on `arena/d0da5aa2-perfume-registry`. Local build, seven targeted tests and full lean acceptance pass (344/344). This is not a completed Cycles54–57 release or a production deployment.

## Routes and source snapshot

Eight self-canonical pairs use `/discover/curated-{key}` and `/es/descubrir/curated-{key}`:

| Key | Included active catalog SKUs |
| --- | ---: |
| arabian-houses | 1,355 |
| tester-bottles | 659 |
| under-50 | 5,894 |
| gift-sets | 77 |
| edp | 6,375 |
| edt | 2,611 |
| parfum | 795 |
| body-mist | 377 |

Membership uses the existing `PdpComparison.eligible` active-listing availability contract. It is **active catalog availability**, not real-time warehouse verification. Explicitly out-of-stock, inactive, archived and non-orderable records are excluded. The underlying stock policy is not changed. Missing-photo catalog listings are not fabricated or silently given replacement bottle photos; their text links remain usable.

House selection is the six explicit catalog names Lattafa, Armaf, Al Haramain, Maison Alhambra, Rasasi and Afnan, not manufacturer-origin evidence. Concentration/body membership uses separately supplied format fields, not fragrance names. Parfum/Extrait excludes Eau de Parfum and non-fragrance formats. Under-$50 means individual retail item price strictly below $50, not delivered total. Gift sets use supplied category/format and do not infer contents or summed bottle quantities.

## Page content and schema

- Six collection-specific visible details/summary Q&As per locale share the exact data used for FAQPage, preserving 1:1 parity.
- CollectionPage, ItemList and BreadcrumbList plus self-canonical and reciprocal en/es/x-default alternates. New hubs use `index,follow,max-image-preview:large`; query variants are noindex. Existing schema policies on older hubs are unchanged.
- EN/ES factual overviews are 421–467 words. All text remains in initial HTML.
- Full per-brand selected SKU counts, supplied concentration-group counts, lowest item price and lowest eligible listed-ounce SKU link. Brand links point to broader existing hubs, not a promise that those hubs have identical membership.
- First 60 selected listings, ordered by item price and stable SKU, appear in the visible grid and matching ItemList. Full counts are clearly distinguished from this bounded displayed sample; brand links expose the wider catalog.
- The current source contains **zero explicitly retail-boxed records**. No unlabeled item is treated as retail-boxed and no tester-versus-box savings/formula equivalence is invented.

## Internal links and disclosure changes

Prepared crawlable bilingual bridges link all generated buying guides, guide indexes and the isolated quiz to the eight collections, three configured brand hubs and three active-catalog PDPs. Deferred storefront guide and quiz-result views add the same bounded prepared bridge without a new PDP startup request. A quiz MutationObserver observes only the quiz overlay; it does not modify answers, coupon submission or signup behavior. Quiz choices now enforce existing active eligibility, stable category/budget filtering, the existing strict under-$40 budget boundary, and no unrelated fallback. Copy states category/budget-only selection instead of claiming perfect scent matches.

Eligible cards retain exact listed-ounce values and link to one localized page-level methodology note. Featured cards no longer repeat multi-sentence PDP explanations. Full PDP unit-value markup, its facts and its calculation method are unchanged. Among the first 11 Featured Picks, the existing seven eligible figures use **1,015 instead of 5,230 characters**, removing **4,215** repeated characters before adding the shared note.

## Worker and payload bounds

All membership, brand aggregates, examples and bridges are computed at build time. Curated requests read a bounded manifest (at most 32 pairs), then one prepared HTML asset; no catalog scans/fetches occur. Only manifest and bridge are retained in this new cache, each capped at 64,000 serialized characters. Pages are capped at 1,000,000 bytes during generation and 1,000,000 characters on serving. Internal `/curated-content/` URLs return 404 publicly. Missing/invalid collection assets fail closed.

Actual generated pages: **16**, **2,313,575 bytes total**, **209,830 bytes maximum**. PDP startup config remains **88,893 bytes <220,000**. Cycle54's canonical PDP data path remains unchanged. Serialized caps are not production heap/CPU certification.

## Verification and protected boundaries

- Fresh build passed `/tmp/cycle55-rebuild-build.log`.
- Updated targeted Cycle55 tests **7/7 PASS** `/tmp/cycle55-rebuild-target-final.log`.
- Full lean **344/344 PASS**, zero failures/skips/cancellations, **483,015.554305 ms** (`/tmp/cycle55-rebuild-lean.log`).
- Selected artifact repeatability **29 files PASS** after shared brand-directory and identity finalization; all 256 Cycle54 shard hashes remain unchanged. The raw standalone generator output is not the final normalized build output.
- Protected-path byte equality **25 tracked files PASS** against Cycle54 HEAD. No Stripe intent creation/confirmation, pricing helper, stock policy, auth, admin, policies, external order Worker, dependency manifests or workflows changed.
- Historical quiz fixture gains a synthetic ID to satisfy the now-enforced existing eligibility contract. Original question count, completion, attribution and read-only assertions remain. The packaging-only fixture adds the new generator stub; it does not bypass content tests.

No notes, longevity, sillage, scent similarity, manufacturing history, sealed-packaging, batch-code or warehouse claims have been added. No paid services, new dependencies or Actions workflows. No push, merge or deploy. Cycles56–57 remain outstanding.
