# Checkout navigation and presentation repair

## Cause and repair boundary

The existing Worker already serves `/checkout` and `/checkout/` from the dedicated, noindex checkout document. The storefront SPA's generic same-origin link interceptor also claimed relative `/checkout` links, despite having no checkout view. That client transition exposed its Page Not Found template behind the shopping bag.

`assets/checkout-navigation.js` captures ordinary same-origin checkout-link clicks before the generic SPA router and performs a native document navigation to `/checkout`, preserving query/hash. Modified clicks, other targets, downloads and unrelated/external routes retain native behavior. The existing empty-bag disabled state is honored without allowing the SPA 404 transition.

No Worker routing, payment intent/confirmation/capture, order, cart calculation, pricing, shipping calculation, authentication, voucher, policy or admin handler was changed.

## Focused presentation states

- The shopping bag is a review step. Original payment mount nodes remain present but their bag-only wrapper is hidden and inert, keeping duplicate payment/shipping surfaces out of both visual and keyboard navigation.
- Standalone checkout keeps one copy of every original Stripe/PayPal mount and control ID. Contact/shipping precedes card payment details.
- An explicit method selector shows either the original card/express-wallet surface or the original PayPal surface. Switching methods hides/shows existing nodes without cloning them, resetting entered email, replacing submit handlers or confirming payments.
- PayPal uses the original SDK loader and renderer, once, after its panel becomes visible. Switching away during SDK loading postpones rendering until the panel is visible again. Stripe continues to own its supported wallet/Link/card UI and validation.
- Empty-cart and catalog-error recovery remain in the existing checkout bootstrap. The checkout document does not load the generic storefront SPA router.

Canonical remains **https://www.perfumeregistry.com/checkout** on both slash forms, with `noindex,nofollow` and `no-store`. Checkout is not added to sitemaps.

Shipping and return rules are unchanged: **free US shipping at $50.00+; $7.95 under $50.00; 30-day unopened returns**, with the existing published return-postage conditions.

## Verification

Scoped checks cover both route forms with GET/HEAD; canonical/noindex/cache headers; absence of the 404 view/SPA router; generic-router interception; modified and disabled clicks; one active payment-method panel; preserved SDK/control node identities; lazy, once-only PayPal rendering; cart reopen behavior; existing gateway mounts/totals; packaging isolation; and protected-file/Worker fingerprints.

Earlier validation starts were deliberately stopped before completion to finish keyboard-focus and hidden-SDK-mount edge cases. Tests attempted against one interrupted build's incomplete public fixtures were not treated as a release result. One full-suite attempt caught the existing post-footer leak guard because the new stylesheet link was placed below the footer. The link was moved into `<head>` without weakening the guard; the affected checkout/cart/gateway/storefront scopes passed 22/22 before the final fresh-build rerun. The corrected implementation's final gate supersedes all intermediate attempts.

Final gate:

```sh
bash build.sh
node --test --test-concurrency=1 --test-timeout=60000 scripts/test/checkout-flow.test.js scripts/test/cart-reopen.test.js scripts/test/cycle57.test.js scripts/test/complete-storefront.test.js scripts/test/brand-directory.test.js scripts/test/spanish-build.test.js
node scripts/run-tests.cjs full
git diff --check
```

- Fresh production build: PASS.
- Previously completed scoped checkout/cart/gateway/storefront/packaging checkpoint: **25 passed, 0 failed, 0 skipped**.
- Final requested fresh build: **PASS**. It ran sequentially with the full suite and protection verifier, without competing audits.
- Entire suite: **655 passed, 0 failed, 0 skipped, 0 cancelled**, **138 files**, **808,327.457102 ms**.
- Protected payment/cart/auth/policy/admin files: **23/23 hashes match** the accepted protection manifest.
- Entire `_worker.js`: **byte-identical** to the accepted pre-repair commit `4802c6210804748999334ab484c9e4d14b8c64aa`; no Worker handlers were edited.
- Protected Worker fingerprint: **PASS**, `bd21782262f11ab7c1741cc08899a4065da65c40394a99cc6787fa817a556467`.
- PDP startup configuration: **88,893 bytes**, below the unchanged 220,000-byte ceiling.
- `git diff --check`: **PASS**.

Only this handover and the engineering ledger were updated after the successful frozen-code gate. Remote release is authorized only after GitHub regression CI succeeds; the release PR's GitHub checks and merge record supply the authoritative CI conclusion and main merge SHA.

These checks exercise local production-Worker emulation and mocked payment SDK boundaries, not live payment confirmation, production deployment or live-site certification.
