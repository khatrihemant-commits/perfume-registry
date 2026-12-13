# Cycle 68 — catalog-grounded crawl and citation improvements

## Release status: DRAFT / BLOCKED

Technical local release checks passed. Overall release gate is **not passed**: recovery stash `7e00ea338812076e2b404dca6687cfb8f9c3917f` was already absent from refs and the local object database before implementation. No stash was removed or recreated. Do not merge or deploy this draft on the strength of this report alone.

Base: merged PR #180, `81475a6d5245106251f25db813d131de2932cf70`. Work was performed from an isolated source snapshot with a separate Git index. The original dirty working tree and original index were left untouched. The fixed Arena branch is used for the draft; main was not checked out or modified locally.

## Internal redirects

104 exact target mappings are recorded in [cycle68-canonical-links.json](../scripts/data/cycle68-canonical-links.json):

- `/brand/dolce-gabbana` → `/brand/dolce-and-gabbana`
- `/brand/mfk` → `/brand/maison-francis-kurkdjian`
- `/brand/montblanc` → `/brand/mont-blanc`
- All 100 Spanish brand aliases from the Cycle 67 inventory → their existing canonical destinations.
- `/es/` → `/es`.

Correction layers: compiled public HTML/translation/PDP-depth hrefs, shared client/SSR brand pills, final Worker presentation href pass, and incremental hydrated-anchor correction. Query strings and fragments are retained; foreign-origin URLs are unchanged. No navigation/click interception, commerce mutation or redirect-rule edits.

The completed canonical GET pass observed **4,698,142 anchors**, **24,918 unique internal targets**, **zero malformed hrefs** and **zero public internal redirect targets**. All 24,892 sitemap canonicals were direct200. Of the 26 other targets,25 public utilities were direct200; one protected endpoint was deliberately not requested by the link diagnostic. All104 old aliases were separately verified as301 → the original direct200 target. This is initial-HTML inventory plus a scoped hydrated-DOM regression, not exhaustive full-browser interaction certification.

## Bilingual slice admission

**12 new slice pairs /24 URLs**. Each has at least12 eligible active-feed listings and maximum SKU-set Jaccard<0.80 against every baseline canonical owner (12,429 membership owners representing24,858 EN/ES routes), complete known collection memberships and previously accepted siblings. Pairwise sibling overlap is also tested. Source-record product references and full source collection sets are used; this is not an embedding/text-similarity or live warehouse audit. Availability follows the existing owner-authorized active supplier-listing policy; the feed contains no explicit stock quantities.

| English route | Spanish route | Eligible SKUs |
|---|---|---:|
| /discover/scale-cycle68-men-extrait | /es/descubrir/scale-cycle68-men-extrait | 191 |
| /discover/scale-cycle68-men-elixir | /es/descubrir/scale-cycle68-men-elixir | 70 |
| /discover/scale-cycle68-men-intense | /es/descubrir/scale-cycle68-men-intense | 154 |
| /discover/scale-cycle68-women-extrait | /es/descubrir/scale-cycle68-women-extrait | 300 |
| /discover/scale-cycle68-women-elixir | /es/descubrir/scale-cycle68-women-elixir | 72 |
| /discover/scale-cycle68-women-intense | /es/descubrir/scale-cycle68-women-intense | 150 |
| /discover/scale-cycle68-lattafa-under-50 | /es/descubrir/scale-cycle68-lattafa-under-50 | 266 |
| /discover/scale-cycle68-afnan-under-50 | /es/descubrir/scale-cycle68-afnan-under-50 | 87 |
| /discover/scale-cycle68-french-avenue-under-50 | /es/descubrir/scale-cycle68-french-avenue-under-50 | 14 |
| /discover/scale-cycle68-rasasi-under-50 | /es/descubrir/scale-cycle68-rasasi-under-50 | 84 |
| /discover/scale-cycle68-armaf-under-50 | /es/descubrir/scale-cycle68-armaf-under-50 | 194 |
| /discover/scale-cycle68-under-100 | /es/descubrir/scale-cycle68-under-100 | 8218 |

The existing scale-index parent directory links to every admitted child; children link back and expose sibling links. Reciprocal en/es/x-default, self-canonicals and direct200 were checked on all URLs.

Admission ledger: [seo-cycle-68-slices.json](seo-cycle-68-slices.json). Eight high-overlap candidates reuse existing owners;15 candidates fail the minimum; nine accord/seasonal hypotheses are deferred for insufficient verified evidence. No new unisex cohorts were inferred: this feed supplies only Men/Women gender labels. Exact requested house names are used without guessing brand aliases. No arbitrary page-count target, doorway padding or duplicate size/gift-set hubs.

No structured SKU-level notes/accords or standardized wear-time evidence exists in this feed. Consequently no boozy/milky/refined gourmand, winter/amber, woody, dark-floral or citrus-aquatic scent clusters were invented. Literal vanilla/gourmand/musk names are explicitly labeled as name matches, not note evidence. No market-trend, Jomashop keyword-volume, comparative price, longevity or citation-win claims are made.

## Five new EN/ES guide pairs /10 URLs

Titles intentionally use catalog-comparison/checklist framing rather than unsupported best/longest-lasting rankings. Under-$50 pages explain **free US shipping at an order total of$50.00+; $7.95 below$50.00**. A sub-$50 item does not qualify by itself.

| English guide | Spanish guide |
|---|---|
| /guides/extrait-catalog-comparison-2026 | /es/guias/comparar-perfumes-extrait-2026 |
| /guides/middle-eastern-houses-catalog-comparison-2026 | /es/guias/comparar-perfumes-casas-arabes-2026 |
| /guides/vanilla-gourmand-labels-buying-guide-2026 | /es/guias/guia-perfumes-nombre-vainilla-gourmand-2026 |
| /guides/fragrances-under-50-shipping-buying-guide-2026 | /es/guias/guia-perfumes-menos-50-envio-2026 |
| /guides/musk-names-skin-scent-buying-checklist | /es/guias/guia-perfumes-almizcle-aroma-piel |

Every guide has a visible seven-column HTML table with12 stable SKU-ordered catalog examples: product,brand,labeled concentration,key notes,literal size,USD price and direct PDP link. Missing notes are **Not verified / No verificadas**, never a fabricated pyramid. Literal oz is retained without mL conversion; absent packaging remains Unspecified/No especificado. Each language has Article+ItemList+FAQPage JSON-LD matching its visible content, reciprocal language links, matching supported hubs or the collection directory, direct PDP links and sibling guides. Schema visibility does not guarantee Google rich-result eligibility or AI citations.

## Sitemap output

All **24,858 existing canonical URLs** are retained. **24,892 total =12,446 EN+12,446 ES**; no -3 shard is required. Source root urlsets remain generator inputs; deployed public/sitemap.xml is the four-shard master index and public/sitemap-es.xml the Spanish compatibility index. Deployed assets/sitemap-manifest.json is generated from these exact shards; public/ remains ignored build output.

| Shard | URLs | Bytes |
|---|---:|---:|
| sitemap-en-1.xml | 10000 | 6157895 |
| sitemap-en-2.xml | 2446 | 1384267 |
| sitemap-es-1.xml | 10000 | 5619655 |
| sitemap-es-2.xml | 2446 | 1335412 |

No noindex archive/ambiguity page was added. robots.txt is unchanged and allows Googlebot,Bingbot,OAI-SearchBot,GPTBot,ChatGPT-User,ClaudeBot and Claude-SearchBot. GPTBot inherits wildcard Allow:/. Private/admin paths still rely on existing unchanged access controls, not on robots exclusion.

## Verification sequence and limitations

1. Scoped tests during edits passed. Exactly one clean-build invocation was run. It stopped at the new guide JSON-LD business-identity audit; the generator was fixed to use the existing identity normalizer. Affected generators were rerun and the remaining validation tail resumed successfully. **No second clean build was run; do not describe this as an uninterrupted clean-build pass.**
2. Sequential sitemap XML/index/shard/MIME validation and exhaustive canonical GET: **24,892/24,892 direct200**, valid self-canonicals and reciprocal hreflang; all24,858 baseline URLs retained; zero public internal redirects.
3. Sequential historical continuity: **209,779 checked**, zero errors: **209,711 baseline patterns +68 additive slash/case variants**,208,353 single301s,1,426 direct200s and4,106 additional destination checks. The initial harness incorrectly held the total at209,711; it was corrected to the exact additive formula after the completed HTTP run, then only the final protected phase was resumed. The raw historical result remains in the verification report.
4. Final protected phase: all23 protected hashes unchanged; original Worker fully byte-identical after reversing **only** the exact approved href-presentation replacements; original earlier boundary fingerprints retained, not repinned; PDP config **88,893 bytes**. Recovery stash verification blocked as described above.

Worker whole-file equality is intentionally false under the explicitly approved link-only exception. Reversible before/after bodies are in [cycle68-worker-presentation.json](../scripts/data/cycle68-worker-presentation.json); modified approved bodies are rejected rather than broadly excluded from the baseline check. No auth,admin,Shorts,checkout,payment,order,pricing,shipping,stock,KV,email or webhook logic changed.

Worker SHA256: `51328429a7777ade396b54abe1a556d6a45415ae90c9d8789918763a6894613a`. Catalog SHA256: `e76c6dc9c312ed4298af6d8234e5c1ae7c11039065415ca342c3ba2769624bca`.

Final detailed results: [seo-cycle-68-verification.json](seo-cycle-68-verification.json). Final sequential compatibility regression: **63 tests passed, zero failed** (see exact recorded count in the verification report; no npm pretest regeneration). Count-bound compatibility assertions were updated to the exact34 added URLs/five guides; immutable old canonical hashes are still tested after removing only the explicit new additions. No protected baseline hash was changed. No live uploads, queue operations, indexing POSTs, deployment, paid services or paid dependencies were used. No live CWV, ranking, search-console, AI citation or revenue certification.
