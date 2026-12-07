# Refined bilingual fragrance guides — staged publication package

**33 active pairs · 66 articles · not deployed.** Start with `index.html` for the HTML review index or `all-66-refined-guides.md` for the complete collection.

## What was refined
The full 330-paragraph editorial collection was reviewed by decision purpose, not just literal matching. **131 paragraphs were revised:** 126 section paragraphs plus five Spanish policy clarifications. Each pair now has an explicit task boundary in `editorial-review.md`; `editorial-review.json` records before/after text and retained section headings for every language version. Generic sampling, reapplication and bottle-size advice was removed where it obscured that boundary.

Eight EN/ES titles were also retuned for the revised gift, blind-preference and same-volume comparison intents. Spanish revisions use natural constructions and independently phrased headings. Five existing Spanish return paragraphs now say `sin abrir` explicitly; the MYSLF/Libre statement no longer invites an assumption about a factory seal. The policy remains 30-day returns on eligible unopened items, free US shipping at $50.00+ and $7.95 below $50.00.

## Publication files
- `markdown/en/`, `markdown/es/`: revised manuscripts with metadata.
- `html/en/`, `html/es/`: 66 complete UTF-8 HTML documents, each with one H1, language, description, proposed canonical and reciprocal bilingual head metadata. Styles are self-contained; there is no JavaScript or external dependency.
- `articles.json`: portable content records including article HTML fragments. **Not a D1 schema, migration, import command or API contract.**
- `publication-manifest.json`: explicit mapping of each proposed public path to its staged files and SHA-256. **Not a Worker or routing configuration.**
- `index.html`: local review index, marked noindex; not part of the 66 publishable articles.
- `editorial-review.md` / `.json`: intent boundaries, conceptual decisions and before/after evidence.
- `validation.json`, `validation-tests.log`, `preservation.json`: checks and evidence limits.

The earlier `deliverables/fragrance-guides-66/` package remains unchanged. Use this package as the revised version; do not publish both copies.

## Integration boundary
These are content-ready assets for the owner's existing publishing process, **not an automatically deployable replacement site**. They do not register new routes, write D1 rows, update guide directories or sitemap shards, or change caching. No Workers, infrastructure, query handling, robots file, existing guide, product object or structured data was changed. No build, deployment, commit, push or PR was performed.

Before actual publication, the owner must approve content, confirm intended integration, check for new collisions since the snapshot, and publish each bilingual pair together through the existing workflow. Head canonicals/hreflang name the proposed URLs; those URLs are not claimed live. Article body links point only to already-existing inventory paths. A review on an arbitrary local file host will not make relative production product links resolve; validate them on the intended origin during staging.

Do not bulk-copy this directory to the live asset root, replace the Worker, or run a generic JSON-to-D1 import. No D1 binding, table contract or live publication adapter was inspected or invented. Preserve the current release invariants and protections when a separate publication integration is authorized.

## Evidence and factual scope
The catalog and canonical paths are pinned to merged source `0f608d84d3e96c758d45e89b999848129107022f`. Links were validated against 25,004 canonical inventory URLs, not a fresh live HTTP/redirect crawl. No stock levels, current prices, note pyramids, manufacturer performance tests or fresh search-report statistics were inferred.

Unverified notes stay **Not verified / No verificadas**. Sensory prompts are not composition claims. Batch markings do not establish authenticity. Presentation columns explicitly label tester/unboxed wording; where neither is present they say packaging is unverified rather than inventing a standard-box or seal guarantee. Literal catalog titles remain literal in Spanish to preserve product identity.

Special safeguards remain explicit:
- Scandal = Jean Paul Gaultier; La Bomba = Carolina Herrera.
- `.84 oz` is not `8.4 oz`; no unverified 8.4 oz Light Blue article is offered.
- The Hugo Boss 20 ml request remains unresolved, not an invented SKU.
- Angel `.8 oz` is not relabeled 25 ml; notes are not borrowed from another edition.
- Held Pairs 1, 7, 8, 19 and 22 are absent.

## Originality and semantic limits
No forum material was consulted or reused. All 330 editorial paragraphs have zero exact paragraph duplicates. Non-policy editorial text has zero repeated 12-word sequences across different guides. These are lexical checks, **not proof of absolute semantic uniqueness**.

Required policy facts, literal catalog data and each EN/ES counterpart necessarily share meaning. Each article retains a distinct task; common purchasing concepts cannot honestly be declared absent from every related fragrance article. The review describes what was differentiated rather than promising an impossible “zero conceptual overlap” score or guaranteed rankings.

## Reproduce offline checks
From the repository root:

```text
python deliverables/fragrance-guides-publication/tools/refine.py
python deliverables/fragrance-guides-publication/tools/validate.py
```

The formatter reads the earlier package and pinned Git evidence, and writes only within this publication directory. It deliberately stops if `origin/main` no longer matches the evidence commit. Refresh the evidence review rather than bypassing that check. Tests use only the Python standard library and local Git objects; no site build or live request is made.
