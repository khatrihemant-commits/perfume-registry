# Ranked URL monitor: missing B.A.D Homme and extra Michael Kors redirects

## Evidence and scope

The reported GitHub run is `44770544536`, at commit `71dd77e462ae8c96cfe390761aaddfabe5e8bada`.

Inspection of `products.json` from that exact commit confirms:

* SKU `562425`, Maison Alhambra B.A.D Homme, is absent.
* SKU `573039`, Michael Kors Pour Homme Absolu, is present at its protected canonical slug.
* SKU `574338`, Risala Zenith Ayla, is present at its protected canonical slug.

The supplied run screenshot shows B.A.D Homme final URLs returning 404, while the Michael Kors and Risala canonical pages return 200. It also shows Michael Kors RangOutlet variants taking `301 -> 301 -> 200`.

This is evidence from the run screenshot and its checked-out catalog. It is not a new raw HTTP audit of production from this sandbox. The GitHub log download was unavailable through this environment's network restrictions. No current Google indexing, ranking, inventory or old-domain configuration claims are made.

## Why the catalog job can pass while this monitor fails

The catalog job checks correct behavior for the supplier's current inventory. A missing exact SKU must not redirect to another size, tester or similarly named item. Genuine 404s for removed products are allowed under the existing URL policy.

The ranked-page monitor has a different purpose: it alerts when a protected search landing page is no longer reachable/indexable. An expected catalog 404 is still a lost ranked landing page. Suppressing it would change that monitoring policy rather than repair a broken redirect.

There is a second failure condition: extra redirect hops. Previously the script printed `PASS` when a chain reached the right canonical page through two permanent redirects, then failed the workflow at the end because the extra-hop flag was set. The output was misleading even though the strict workflow exit was intentional.

## Changes in this branch

* Extra-hop results now have `ok: false`, an `EXTRA_REDIRECT_HOPS` issue and a `FAIL` log line, consistent with the exit status.
* Results identify final HTTP errors, wrong destinations/canonicals, noindex, temporary redirects and redirect/fetch errors separately.
* Reports and log lines show when the SKU is absent from the checked-out catalog. This is context, not a reason to skip the request or claim live inventory knowledge.
* Main monitor requests additionally require exactly one Product schema entity with the protected SKU. A 200 response or familiar name is not enough to accept a substitute product or a generic fallback page.
* Regression cases cover multi-hop logging, missing products, permanent redirects to 404, canonical/noindex/server failures and exact SKU checks. Existing temporary redirect, loop and network failure coverage remains.

The changes do **not** make an unresolved missing ranked page or an extra-hop chain pass. No public route, catalog record, SKU ownership or external redirect rule was changed.

## Actions required to resolve the public alerts

### B.A.D Homme

If the supplier restores exact SKU `562425`, the URL allocator preserves its existing canonical URL. Do not recreate purchasable inventory, price or stock from a historical record and do not redirect to a similar item.

If the product remains absent, decide explicitly whether the business wants a separately designed, factual non-purchasable archived product page. That would be a product/SEO policy change requiring accurate historical identity, clear unavailable messaging and no invented offers. This branch does not implement it or assume authorization for it. Keeping honest 404s means the strict ranked-page alert remains active.

### Michael Kors old-domain links

At the service controlling RangOutlet redirects, make each confirmed historical product path resolve directly in one permanent hop to:

`https://www.perfumeregistry.com/products/michael-kors-pour-homme-absolu-eau-de-parfum-spray-3-4-oz`

Apply the appropriate rule to HTTP/HTTPS and apex/www without first redirecting to the old alias on PerfumeRegistry. Do not redirect unrelated products or all missing paths to this product. This repository does not contain evidence sufficient to identify or modify the old domain's external redirect configuration.

Rerun `ranked-product-monitor.yml` after those public conditions are resolved. A green catalog workflow or successful deployment does not by itself resolve either ranked-page alert.
