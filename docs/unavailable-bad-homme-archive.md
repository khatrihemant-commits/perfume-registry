# B.A.D Homme unavailable archive

User-approved exception to the general missing-product 404 policy: retain the verified historical B.A.D Homme SKU 562425 English/Spanish slug pages as factual, non-purchasable references when the exact SKU is absent from the current catalog.

The Worker renders these pages server-side with status 200, self canonical, bilingual alternates, historical identity and explicit unavailable messaging. Product schema contains only identity and description, with no offers, price, image, stock or discontinued-manufacturer claim. No client storefront hydration or checkout controls are loaded. This is not a claim of eligibility for merchant rich results or guaranteed indexing.

Only the reviewed canonical slug and historical alias receive this exception. Aliases, trailing slash, apex host and /es/products/ forms redirect directly to the appropriate canonical. Query parameters do not affect canonical identity. Missing numeric URLs and unrelated products retain their existing honest 404 policy. Catalog failures remain 503; a returning exact SKU uses the current live catalog handling. No products.json entry or purchasable inventory is fabricated.

## Remaining external redirect issue

This patch resolves the repository-owned B.A.D Homme slug-page failure after deployment. It does not remove the Michael Kors two-hop redirect at RangOutlet. There is no old-domain route binding or redirect-zone configuration in this repository and no authorized Cloudflare management connection available here.

In the RangOutlet zone's existing redirect service, replace the matching old-path destination with this exact URL, preserving all unrelated rules:

    https://www.perfumeregistry.com/products/michael-kors-pour-homme-absolu-eau-de-parfum-spray-3-4-oz

Match only this historical pathname (with an optional trailing slash) on rangoutlet.com and www.rangoutlet.com, for HTTP and HTTPS:

    /products/michael-kors-michael-kors-pour-homme-absolu-by-michael-kors-3-4-oz

Use a permanent 301 or 308 directly to the final URL, ahead of any generic domain-move redirect. Do not send unrelated paths to this product. The monitor intentionally continues failing EXTRA_REDIRECT_HOPS until the external chain is fixed. No external setting was modified or verified by this patch.

## Validation

Dedicated Worker integration tests cover bilingual archives, canonical/alternate/schema identity, no checkout or offers, GET/HEAD, alias/host/locale/slash/query redirects, catalog failure, exact SKU return and unrelated/numeric 404s. Existing numeric and ranked URL tests retain their contracts except for this explicitly approved slug archive exception. Production deployment must be verified separately after merge.
