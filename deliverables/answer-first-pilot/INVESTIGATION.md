# Five page answer first pilot

## Evidence boundary

The user reports an impressions collapse on December 13, 2026 and samples classified as Crawled, currently not indexed. No Search Console export or URL Inspection evidence was supplied with this request. December 13 is later than the session date, November 7, 2026; the year or date needs confirmation. We treat both the collapse attribution and the template explanation as hypotheses, not findings. We did not query Gmail, submit URLs, change indexing settings, merge or deploy.

## Source and rendering trace

1. `build.sh` generates route mappings and initializes `.generated/catalog-config.js` from the protected authored config. It runs brand projections, `scripts/revise-legacy-guide-content.cjs`, product reconciliation and translation synchronization.
2. `revise-legacy-guide-content.cjs` replaces broad Brand Topic Pages with five recurring topic patterns. Editing only the old config object can therefore be overwritten. The authored config has a historical immutable baseline and was not repinned for this pilot.
3. `scripts/generate-citation-guides.cjs` loads config and legacy view objects, then adds renderer upgrades. Armaf authenticity, Calvin Klein authenticity and Hugo Boss versus Calvin Klein receive Cycle71 upgrades. `cycle71-guides.cjs` inserts a generic answer and catalog price table near the headline. Carolina Herrera versus YSL comes through the legacy comparison renderer, with later Cycle88 additions.
4. `scripts/sync-guide-translations.cjs` produces Spanish records from exact translations, then applies Cycle71 enhancement again. `scripts/generate-spanish-seo.js` calls the synchronization path and assembles lookup shards. `scripts/generate-spanish-guide-pages.cjs` creates standalone Spanish HTML. An English object edit alone is not a reliable authored Spanish answer.
5. Navigation, Cycle80 through Cycle106 layers and approved publication integrations add further shared sections. Price and policy copy can precede or overwhelm the subject. Approved overlay integration runs near the end of `build.sh`.
6. The pilot now has an explicit final source owned stage immediately after that integration and before sitemap sharding and minification. `scripts/data/answer-first-pilot.json` owns exactly five locale specific routes. `scripts/lib/answer-first-pilot.cjs` renders those authored answers. `scripts/finalize-answer-first-pilot.cjs` projects them into final public HTML and the three relevant Spanish lookup identities. All earlier generators remain intact; the final stage prevents them from winning serving precedence.

No generated HTML or lookup shard is hand edited in the repository. The final stage is an ordinary deterministic build generator backed by authored content. A maintainer should edit the pilot data, not its generated projections. It keeps the existing H1, title, canonical links, language alternates and publication/modification dates; it removes stale FAQ and catalog ItemList schema rather than claiming that old generic answers are still present.

## Exact page ownership

| Pilot route | Underlying owner | Pilot language |
| --- | --- | --- |
| `/es/guias/como-comprobar-fragancias-de-armaf` | `is-armaf-authentic-how-to-verify` | Spanish only |
| `/es/guias/como-comprobar-fragancias-de-calvin-klein` | `is-calvin-klein-authentic-how-to-verify` | Spanish only |
| `/es/guias/hugo-boss-frente-a-calvin-klein` | `hugo-boss-vs-calvin-klein` | Spanish |
| `/guides/hugo-boss-vs-calvin-klein` | same owner | English |
| `/guides/carolina-herrera-vs-yves-saint-laurent` | `carolina-herrera-vs-yves-saint-laurent` | English only |

The English authenticity pages and Spanish Carolina Herrera counterpart are deliberately unchanged. The earlier broad refresh, redirect candidate and handoff work already in the worktree are outside this PR. Validation uses a clean HEAD baseline and a pilot only isolated copy, not the combined dirty Worker.

## Editorial treatment

Each page opens with its own answer immediately after its existing headline. Named product comparisons or practical investigation steps follow. There are no catalog price tables in the pilot article. Shared commercial copy is reduced to a clearly secondary aside after the answer and sources. Existing review notices are retained verbatim; an additional explicit pending owner approval notice prevents treating implementation permission as approval to remove those notices.

Armaf explicitly addresses both the original perfume question and the request for an Armaf verifier. Not finding a verified public universal tool is not presented as proof that no regional or edition specific system can exist. The guide does not invent a QR service or a remote authenticity verdict.

## Research ledger

* Armaf US homepage and the official Club de Nuit Intense Man Limited Edition with cufflinks product page were retrieved. The latter identifies Eau de Parfum and 3.6 OZ. This supports the importance of an exact edition, not authentication rules. Source: <https://armaf.com/products/club-de-nuit-intense-man-limited-edition-with-cufflinks-3-6>. A guessed contact page did not load; no contact endpoint or guaranteed authentication service is invented. The homepage is linked as an entry point for the reader’s market research.
* Calvin Klein Brand Protection was retrieved directly. It requests images and the seller’s name/location or URL, recommends official or authorized channels and warns about suspicious websites. It is general brand guidance, not a fragrance specific certification system. Source: <https://www.calvinklein.co.uk/brand-protection>.
* The official US CK One page was retrieved directly and describes a shared fragrance with a green tea signature. No full note pyramid is inferred. Source: <https://www.calvinklein.us/en/women/fragrance/fragrance/ck-one/10740-000.html>. A UK product URL redirected to the storefront; that redirect is not used as product evidence.
* BOSS Bottled EDT’s apple, cinnamon and woody description was available in the official brand page’s indexed excerpt [1](https://www.hugoboss.com/boss-bottled-eau-de-toilette-50ml/hbeu58000035_999.html). Direct extraction of the 100 ml product pages exposed the product identity but not the lazy loaded details. Confirm the visible brand details during owner review; the evidence mode is not misrepresented as an independent scent test.
* Carolina Herrera’s original Good Girl EDP page was retrieved directly and names jasmine, tuberose, roasted tonka bean and cocoa. Source: <https://www.carolinaherrera.com/us/en/p-fragrance/good-girl-eau-de-parfum>.
* YSL Beauty’s original Libre EDP page was retrieved directly and names lavender, orange blossom, musk accord and vanilla. Source: <https://www.yslbeautyus.com/fragrance/womens-fragrances/libre/libre-eau-de-parfum/109YSL.html>.

Only the relevant product identity and descriptive claims are used. Manufacturer longevity, projection, marketing superlatives, discounts, availability, customer reviews, packaging imagery and refill promotions are not adopted as test results or as store policy. No images or photographs were created or represented as examined bottle evidence.

## Open questions for the owner

1. Confirm the collapse date/year and supply matched GSC periods and inspected sample URLs if causal or traffic prioritization work is wanted.
2. Approve or request revisions to each of the five page drafts. Until then, every existing pending review notice stays.
3. Confirm whether Armaf support for the relevant market offers any actual bottle verification process; none was verified here.
4. Confirm BOSS’s visible product detail text if independent direct page evidence beyond its indexed official excerpt is required for approval.
5. Individual bottle authenticity, lot formats, regional packaging changes, comparative wear, projection, current stock and delivered prices remain unverified. Each page’s precise unanswered items are also in the authored data and before/after report.

Template counts, similarity method and scheduled publishing risks are reported separately. No global template or schedule change is included.

## Subsequent owner approval

The owner approved the finished before and after copy for all five pages, then explicitly authorized removal of their pending review notices. Earlier pending approval statements above describe the original review state, not the current approved copy. The notice removal remains bounded to these exact five routes. No merge or deployment authorization was given.
