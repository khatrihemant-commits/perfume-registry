# Template similarity and publication jobs

Read only report. No schedule, global template, workflow state or publishing setting was changed. All measurements use the clean HEAD build, not production or GSC.

## Scope and metric

492 English and 492 Spanish articles were inventoried. Primary render families partition the 492 topics; later overlays overlap and are counted separately in the JSON. For each family, every pair is compared using Jaccard similarity of word 5 grams in article text after excluding tables, navigation, asides, scripts and styles. The second metric replaces catalog brand names before comparison. Percentages below are medians, not a percentage of the entire HTML, a quality score or a causal indexing diagnosis.

| Primary family | Topics | EN raw | EN brand normalized | ES raw | ES brand normalized |
| --- | ---: | ---: | ---: | ---: | ---: |
| approved:cycle138 | 50 | 0.0% | 0.0% | 0.0% | 0.0% |
| approved:refined | 33 | 0.6% | 0.6% | 1.1% | 1.1% |
| buyer question renderer | 50 | 4.0% | 4.0% | 5.8% | 5.8% |
| catalogBuyingGuide | 3 | 13.7% | 13.8% | 15.7% | 15.7% |
| cycle68Guide | 5 | 52.2% | 52.2% | 55.0% | 55.0% |
| cycle70Guide | 2 | 60.7% | 61.0% | 63.0% | 63.3% |
| cycle71Guide | 5 | 54.2% | 54.4% | 59.7% | 59.7% |
| cycle74Guide | 9 | 98.6% | 99.1% | 98.9% | 99.3% |
| cycle75Guide | 5 | 86.4% | 95.2% | 87.9% | 95.2% |
| cycle76Guide | 2 | 58.6% | 58.9% | 62.9% | 63.4% |
| cycle78Guide | 2 | 61.4% | 66.3% | 65.0% | 69.2% |
| legacy renderer | 253 | 5.2% | 5.2% | 5.2% | 5.2% |
| release and roadmap article HTML | 73 | 5.3% | 5.3% | 5.1% | 5.1% |

The legacy renderer count includes many different subjects, so its overall median can hide close topic subtemplates. The 120 Brand Topic Pages have five subfamilies of 24 guides each:

| Topic pattern | Guides | EN raw | EN brand normalized | ES raw | ES brand normalized |
| --- | ---: | ---: | ---: | ---: | ---: |
| office | 24 | 84.7% | 100.0% | 82.9% | 100.0% |
| brand comparison | 24 | 78.2% | 86.5% | 74.9% | 84.7% |
| budget | 24 | 87.3% | 100.0% | 85.2% | 100.0% |
| authenticity | 24 | 55.1% | 61.3% | 51.4% | 57.3% |
| gift | 24 | 76.2% | 87.2% | 72.7% | 86.0% |

Full pair counts, additive overlay counts and the nearest three neighbors for the four underlying pilot subjects appear in `template-similarity.json` and `template-similarity-es.json`. The bilingual Hugo pair shares one underlying subject, so five pilot URLs correspond to four subject records in each language report. The reports do not assume every guide in a render family has the same content. No template was globally changed in response to these numbers.

## Scheduled jobs and how to pause them

| Workflow | Trigger and role | Guide publishing implications | Pause proposal, not executed |
| --- | --- | --- | --- |
| `update-catalog.yml` | `17 6 */2 * *`, odd UTC calendar dates at 06:17; also manual | Scheduled default runs `build-catalog-refresh.cjs`, not the full editorial build. It invokes legacy revision and discovery generators, updates catalog and some shared projections, then commits/pushes changed allowlisted artifacts. A manual `full_build` opt in runs `build.sh`. It does not research or author new substantive guide answers. Pushed changes may cause a separately configured hosting build. | GitHub Actions UI: open Update Fragrance Catalog, menu, Disable workflow. This pauses the entire catalog workflow, not just guides. Alternatively request a reviewed schedule removal or dedicated content freeze. No such change is included. |
| `auto-index.yml` | `47 8 * * 1,4`, Monday/Thursday 08:47 UTC; also manual | Scheduled path submits sitemaps. Manual IndexNow opt in can run a rendered build under deployment gating. It is a search submission job, not an article authoring or deploy job. Pausing it does not stop content regeneration. | GitHub Actions UI: disable Search engine submissions if submissions also need pausing. No state changed here. |
| `regression-checks.yml` | Pull requests to main and manual | Builds and tests; no guide publishing step identified. | Not a scheduled publisher; no pause proposed for this pilot. |
| `route-validation.yml` | Main push/manual checks | Waits for an existing exact deployment and validates it; no publishing step identified. | No pause needed to stop guide authorship. |
| `ai-crawlability.yml`, `crawl-availability.yml`, `ranked-product-monitor.yml` | Manual dispatch only | Diagnostics, not scheduled guide publishers. | No action proposed. |

No repository scheduled workflow dedicated to automatic guide authorship was found. The broader risk is deterministic regeneration of existing shared prose and a catalog commit triggering an external hosting build. Cloudflare Git integration, branch preview and production auto build settings are not established by these YAML files and were not accessed or changed. If the goal is a publishing freeze rather than just stopping scheduled jobs, the hosting owner must review those settings separately.

The owner subsequently approved all five pages and authorized removal of their pending approval notices. It does not pause catalog updates or search submissions, and no Actions dispatch was made.
