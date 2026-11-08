# Guide retrieval and FAQ ownership — PR #78

## What is now covered

- **189 English guide routes** receive generated, readable full HTML without requiring JavaScript or a crawler-specific user agent. This includes the three older guides stored in assets/view.js, extracted as data without executing the storefront bundle.
- Canonical URL, heading, preserved publication/revision dates, Article schema, visible FAQ answers, comparison tables, sources where supplied, catalog links and related answer-owner links are rendered from existing source data. FAQ schema contains only answers visible on that page.
- A build manifest allowlists routes. Unknown guides return 404/noindex; missing manifest/page and SPA fallbacks return 503/noindex rather than a false successful guide page.
- **24 canonical brand FAQ sets × 5 = 120 FAQs.** The older count of 23 is not current. MFK is an alias of Maison Francis Kurkdjian, not a separate brand. The browser retains a non-enumerable alias lookup; edge FAQ generation has only the canonical source.
- Exact normalized question duplicates are prevented within and across brand/guide FAQ arrays. The build fails on ownership duplicates. Related links may repeat a question intentionally to direct readers to its owner; they are not duplicate answer blocks or FAQ schema.

## What was corrected

The initial audit found 25 enumerable FAQ sets/125 FAQs including the duplicated MFK alias, 53 cross-page repeated question occurrences, and no within-page exact repeats. Cleanup canonicalized MFK, replaced Calvin Klein's five short brand answers with catalog-specific questions separate from the long guide, and reviewed 48 redundant-looking guide FAQ blocks. Of these, 47 were consolidated into answer-owner links; one comparison question had a different product context and was retained with a context-specific heading instead of linking to an unrelated comparison. Two conflicting copies are preserved with resolution notes in `faq-ownership-changes.json`: the compliment claims were replaced with qualified answers and the Montale brand-wide wear-time promise was corrected. General spray-count and low-price authenticity questions now belong to their relevant topic guides, not an arbitrary first brand page. Ownership selection is a deduplication decision, **not factual validation of all remaining legacy answers**.

`guide-library-audit.json` records the current audit. It also lists brand-neutral question formats and 115 brand-swapped body-template candidates. These are review candidates, not proof of plagiarism. Shared shipping policies and recurring factual questions may legitimately recur; adding synonyms is not a meaningful uniqueness fix. No external plagiarism scanner or semantic uniqueness certification was performed.

## Critical distinction: readable is not fact-checked

Only the five specifically revised guides in the audited allowlist have this PR's focused content review. **184 legacy guides still need individual review** (181 configured entries plus three older view.js entries). They visibly disclose that status and use `X-Guide-Content: readable-v1`; the five revised pages use `audited-v1`.

Do not describe all 189 as source-verified, unique, accurate or already cited. Legacy text still includes unsupported performance/authentication and broad brand statements. Source review should address those claims, product alignment, topical originality, and actual evidence before outreach. This change does not attach invented references, rewrite dates to imply new work, or bulk-generate lightly paraphrased articles.

## Next editorial queue

1. Review the recorded conflict resolutions in faq-ownership-changes.json and continue checking the other legacy brand answers.
2. Review brand-swapped templates by topic cluster (office, comparison, under-$50, authenticity, gifts); merge overlapping intent or provide genuinely specific evidence. Do not merely substitute brand names.
3. Correct batch-code-as-proof and guaranteed longevity claims in the legacy source before calling those pages citation-ready.
4. Verify actual product/version links and pricing constraints, especially budget guides.
5. Add relevant source evidence and truthful editorial disclosures per guide, then move it into the focused-review allowlist only after tests/review.

Spanish records and the separately managed SEO-SSR production Worker are not automatically revised here. Verify live route ownership and parity after deployment. No real AI assistant citation tests, ranking gain, Google FAQ rich-result eligibility or acquired editorial coverage is implied by readable HTML or structured data. Continue the actual baseline protocol in ai-citation-measurement.md.
