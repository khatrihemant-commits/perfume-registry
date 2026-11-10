# Beginner guide: Search Console-informed revision

## Baseline supplied by the user
The screenshots show the page `/guides/best-beginner-fragrances-for-men` at 124 impressions, zero clicks and average position 10.7, with the Queries screenshot set to three months. That is a small sample; average position is not a stable ranking for every user, device or query. No click/ranking increase is guaranteed.

## Revision
- Title/H1: **Best Cologne for Beginners: 5 Entry-Level Picks**. Removed the stale 2024 title and the false promise of ten selections when the old article discussed three.
- Kept the URL/canonical and original publication date. Updated modification date for a substantive content revision, not to refresh a year artificially.
- Replaced inaccurate product mappings (a La Force 11 listing presented as Dolce & Gabbana for Men; an Obsession gift set presented as an EDT bottle) with five exact men's EDT listings: Voyage, Cool Water, Weekend, Legend Spirit and Obsession.
- Added source-attributed scent directions (official brand pages for four products and a clearly labeled supplier description for Weekend), exact size/format comparison, decision criteria, limitations, budget/testing/condition advice and four useful FAQs.
- Explicitly discloses that these are commercial catalog examples, not independently wear-tested winners. No invented ratings, wear times, prices, discounts, guarantees or sample availability.
- Updated Spanish counterpart, guide index/resource titles and Article/visible FAQ parity. Added this guide to the content-reviewed manifest. Removed the old standalone Worker three-item override; the wrapper generator now renders the current guide source rather than a partial stale copy.

## Query treatment
- Core intent: best entry-level cologne, entry-level cologne, best cologne for beginners, best beginner fragrances for men, best starter fragrances men, starter cologne.
- Related intent: best entry-level perfume / entry-level perfume, explained through the difference between shopping labels and actual concentration labels.
- Dated searches: beginner cologne/perfume 2024/2025 and entry-level cologne 2024 are addressed through an honest older-list FAQ and preserved original publication context, not dated title stuffing.
- Long-tail: “what five fragrances are recommended for men new to cologne?” gets a direct answer with all five exact examples.
- “best manual cologne” is not inserted: its intended meaning is unclear and the guide is not about a manual. Near-duplicate phrasing does not need a separate heading or repeated exact-match string.

## Validation
- 213/213 tests pass.
- Production build passes; merchant-schema audit has zero errors across 33,957 Product records (existing supplier placeholder warnings remain).
- Local production Worker returns HTTP 200 for the existing English and mapped Spanish guide URLs; Spanish output includes the translated title/table.
- New tests cover five real catalog mappings, removed inaccurate IDs/claims, heading/canonical/table integrity, Article dates, FAQ parity, Spanish parity and removal of the old Worker override.
- Generated Spanish shards and unrelated feed/sitemap/deployment-marker churn restored after validation; production builds regenerate them. The llms title updates are intentionally kept.

## Post-deployment measurement
1. Confirm this exact revision is deployed and inspect live English/Spanish pages.
2. Test the English URL in Search Console live inspection; request indexing once if appropriate. Confirm canonical and rendered title/body, not just schema validity.
3. Use the same page filter; compare 28-day periods after Google recrawls and continue observing for 4–6 weeks if impressions remain sparse.
4. Track impressions, clicks, CTR and average position by query, country and device. Interpret changes together: position/intent shifts can change CTR without a title causing it.
5. Do not repeatedly change the title before sufficient evidence. If relevant impressions grow without clicks, review the actual displayed snippet and competing results before the next controlled change.

This is a tested source revision, not a Google indexing, ranking, CTR or rich-result guarantee.

## Bilingual length follow-up
Both complete editions are constrained to 1,000–1,200 readable article words. The current rendered English article has **1,181 words**, Spanish **1,167 words**. Count includes article headings, prose, comparison cells, FAQ answers and source/catalog lists; excludes JSON-LD, scripts, global navigation and footer. A regression test independently checks each edition, its language declaration, self-canonical, reciprocal hreflang and visible link to the other language. English now has a visible “Leer en español” link; Spanish retains its “Read in English” link.

English URL: `/guides/best-beginner-fragrances-for-men`  
Spanish URL: `/es/guias/mejores-fragancias-para-principiantes-hombre`

Full validation after the length revision: **214/214 tests**, production build passed, both mapped routes HTTP 200 under the local production Worker with the expected languages/canonicals and word counts. Not a claim that the unpublished revision is live.

## Natural-language edit
Reworked the introduction and budget advice into a more conversational style without implying first-person testing. Removed dash punctuation and hyphenated wording from the readable English and Spanish article blocks; URL slugs and ISO structured-data dates remain intact. Visible dates now use written month names. Regression tests check the no-dash prose rule alongside the bilingual word limits and links. The copy remains AI-assisted, not claimed to be human-authored. Latest full suite: 214/214 pass; production build passes. This supersedes the previous word-count snapshot above.
