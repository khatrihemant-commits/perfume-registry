# Post-deployment verification — authorized operator checklist

**Not executed live by this delivery.** The final build.sh hook is now wired. Run this checklist only after the owner has completed the full approved release build and deployed the verified artifact. Keep UTC timestamps, deployment/version ID and evidence. Do not expose tokens or customer data.

## 1. Confirm the deployed artifact
- Confirm service **perfume-registry-engine**, environment and production domain.
- Record the deployed version, associated commit and public deployment marker. A source commit alone is not proof that the post-build overlay was included.
- Confirm the build ran the additive step **after** the last command that recreated public. Archive the applied plan and upload artifact checksums.
- Expect 33 additional English manifest entries and 33 Spanish records / 66 lookup keys; do not expect D1 guide rows. CONTACTS_DB remains untouched.

## 2. Check new EN/ES responses, twice each
Start with Pair 2, then the special-fact Pairs 13, 29, 31 and 37. Prefer completing all 66 URLs from `applied-assets.json` before closing the release.

```sh
for route in \
  /guides/lattafa-yara-scent-profile-and-authenticity-guide \
  /es/guias/guia-lattafa-yara-notas-duracion-y-como-verificar
do
  for attempt in 1 2; do
    printf '\n%s attempt=%s\n' "$route" "$attempt"
    curl --max-time 30 -sS -D - -o /dev/null \
      "https://www.perfumeregistry.com$route"
  done
done
```

Use GET without `-L` so a redirect cannot masquerade as a direct 200. Also check HEAD, whose body must be empty. Save representative GET bodies and inspect:
- direct **200**, HTML content type and no Location header;
- exactly one H1, correct language, self-canonical, reciprocal EN/ES head metadata;
- `data-guide-slug` matching the English slug;
- Spanish `data-spanish-guide-path` matching the requested canonical URL;
- correct text and all fact/policy disclosures, not a generic SPA shell or temporary-unavailable body;
- `Not verified` / `No verificadas` for notes; no invented stock, 20 ml SKU, 8.4 oz Light Blue, or .8 oz-to-25 ml relabeling;
- sample catalog and related-guide links resolve directly to the intended existing pages.

Repeat a request with a harmless query string and confirm the current noindex behavior remains; do not change parameter handling. Check one unknown guide in each language remains 404.

## 3. Record cache headers as observed — do not force HIT
Capture on both initial and repeat requests:
- `Cache-Control`
- `CDN-Cache-Control`
- `CF-Cache-Status`
- `Age`, `CF-Ray`, response status and deployment/diagnostic headers where available.

The unchanged local Worker returns:
- EN: `Cache-Control: no-store`.
- ES: `Cache-Control: no-store, private`; `CDN-Cache-Control: no-store`.

Preserve these policies. CF-Cache-Status can be absent, DYNAMIC, BYPASS, or otherwise reflect the actual edge configuration; **HIT is not an acceptance requirement**. If HIT is unexpectedly observed, record it and inspect the existing rules before drawing conclusions. Do not add a cache-everything rule, strip private/no-store, purge unrelated content, or change Smart Tiered Cache to obtain a desired header.

TLS EOF, timeouts or blocked CLI access mean that check is unverified. Use an authorized browser/external network and retain evidence; do not infer 200 or cache behavior from a source/build test.

## 4. Worker Observability
In the authorized Cloudflare dashboard or approved logs tooling:
1. Select **perfume-registry-engine**, the actual production environment and deployed version.
2. Record the observation interval and request count. Include a pre-release comparison window and the post-release verification traffic; extend the window for low volume.
3. Inspect outcomes for **exceededCpu** and responses with status **503**. Also inspect exceptions and affected URL paths. Do not guess the account's log field names; use its actual available schema/UI filters.
4. Correlate any event with version, timestamp, path and CF-Ray/request identifier where present. Investigate missing manifests, assets, markers and localized records without altering routing as a shortcut.
5. Report counts explicitly: for example, “0 exceededCpu and 0 HTTP503 in the observed window across N requests.” No events with no traffic, sampling gaps or missing log access is not proof of zero errors.

The repository's enabled observability flag is not evidence that logs were inspected. This delivery has no Cloudflare Observability result.

## 5. Preserve existing pages and Git state
- Compare representative existing EN/ES guides, protected named families, both guide directories and their response headers with pre-release evidence.
- Retain byte-identity/hash evidence for existing guide assets and the 23 pinned protected files during the owner's full release verification. The scoped fixture result is not a replacement for the full production regression suite.
- Check checkout/auth/admin/Shorts boundaries through the existing approved tests; do not submit real orders as a probe.
- Confirm all original local edits are retained, with only the intentional additive build.sh hook on top; local HEAD and raw index must remain unchanged. The checkout started dirty; “clean” means no new unrelated change, not a fabricated empty status.
- Verify no Worker, robots, D1 schema/data, cache rules or existing guide source was changed by this integration.

## 6. Halt/rollback criteria
Do not mark the release verified if a new path returns 404/503, serves a fallback shell, has incorrect canonical/language/markers, changes protected pages, or produces a verified CPU regression. Use the established release-version rollback process with owner authorization. Do not repair these conditions by changing cache or routing rules outside scope.

## Sign-off record
- Deployment/version and marker:
- UTC verification interval and network location:
- New-guide GET/HEAD results and body evidence:
- Initial/repeat cache headers:
- Existing-guide comparisons:
- Observability counts, request count and coverage limits:
- Git/workspace preservation result:
- Remaining unknowns and authorized operator:
