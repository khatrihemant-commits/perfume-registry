# Repeatable fragrance keyword framework

## Evidence scope

The 229K+ cluster size, Semrush positions and GSC cohort counts are user supplied research observations. No live Semrush, Search Console or analytics access was used to independently verify volume, positions, traffic or indexing. This implementation does not promise rankings, revenue or index acceptance.

## Eligibility before publication

1. Admit fragrance brand, exact fragrance, concentration, literal catalog quantity, packaging, budget and gifting intent. Exclude watches, jewelry and unrelated categories. Body products are not substituted for fragrance bottles merely because a family name matches.
2. Resolve the active product by stable SKU and exact catalog slug. Keep editions, testers, refills and body products distinct. Resolve brand aliases using the existing catalog brand map. Jeanne Arthes is the actual catalog identity; no Joanne Arthes route is invented.
3. Check the 205 protected ranking chains, existing canonicals and article inventory. An overlap is a stop condition for that route, not permission to repin or rewrite a protected page. Spanish Valentino is excluded; the English hub remains eligible.
4. Use an existing canonical hub when its intent already matches. Do not create a second generic brand landing page for a synonymous keyword. Do not collapse different exact Chanel No. 5 SKU pages into a guessed family slug.

## Intent templates

| Intent | English framework | Spanish framework | Required evidence and next action |
| --- | --- | --- | --- |
| Brand | Brand perfume; brand cologne | Perfumes de marca; colonias de marca | Existing canonical brand hub; exact catalog examples, concentration, packaging and literal size |
| Family | Guerlain Shalimar; YSL Libre Intense; PDM Althair | Perfumes Shalimar; Libre Intense; Althair | Link exact family SKUs from the real brand hub; do not imply all formats are equivalent |
| Comparison | Exact edition A vs exact edition B | Edición A frente a edición B | Name each SKU and separate catalog facts from advice; do not invent similarity or longevity |
| Quantity | Exact fragrance oz or mL | Tamaño de perfume en oz o mL | Use only supplied label quantities; no inferred unit conversion or travel certification |
| Packaging | Standard vs tester; gift format | Estándar frente a tester; formato de regalo | State the literal listing condition and unknown accessories; batch codes are not authentication |
| Budget | Delivered under $50 | Menos de $50 con envío | Current item price plus shipping and tax; no unverified price or stock promise |
| Discovery | Similar fragrance research | Parecidos a una fragancia | A research intent, not verified equivalence; merchant profiles attributed explicitly, no independent testing claim |
| Occasion | Birthday or holiday fragrance gifts | Regalos de perfume para cumpleaños o fiestas | Recipient preference, exact edition, packaging and delivery confirmation; no guaranteed suitability |
| Category | Colognes for men; perfume for women; perfume | Colonias para hombre; perfumes para mujer; perfumes | Existing category catalog and direct product links; no parallel doorway pages |

## Implemented application

`hub-map.json` is the exact allowlist and contextual link map for 39 eligible locale hubs. The additive Worker layer changes title, description, H1 and adds a clearly labeled comparison introduction, exact SKU links, an ItemList of those examples, a relevant new guide, delivered budget collection and policy destination. Existing catalog grids, canonical/hreflang, FAQs and catalog schema are retained. Protected Spanish Valentino is absent from the allowlist, including the asset request path. All seven requested discovery brands are covered under verified catalog identities: Cacharel, Juliette Has a Gun, Kenneth Cole, Jeanne Arthes, French Avenue, Khadlaj and Arabiyat Prestige.

The Worker uses a standalone data asset rather than rewriting archived Spanish lookup shards or historical guide manuscripts. The existing browser hub renderer is not rewritten by this increment; these are server rendered discovery and metadata changes, not a claim of an entirely new client content system.

## Measurement after deployment

Verify the deployed build marker and inspect direct HTTP status, metadata, schema and internal links. In Search Console inspect representative active EN/ES products and exact retired language duplicates; request validation only after deployed evidence. Group missing identities separately from catalog/asset outages. Review discovered pages by internal discovery, canonical consistency and actual indexability; do not automatically mass submit or noindex them. Compare Semrush query/page observations over a consistent window and report movements without attributing causality prematurely. No protected indexing workflow is dispatched by this release.
