# Cloudflare build token ownership failure

## Reported evidence

The supplied screenshot shows production build `448989e` for main commit `957ea25` failing during initialization with:

> Your build is configured with a build token that belongs to a user who has left your organization. This token is no longer valid and cannot be managed by other members.

The cloning, installing, building and deploying stages were not reached. `Success: Finished initializing build environment` immediately before the error does not mean the repository built or deployed. The screenshot does not show a `build.sh`, npm, catalog or Worker application failure.

This identifies the cause for this particular build. Do not retroactively classify every earlier Cloudflare failure without its own log.

## Required external repair

An authorized, current Cloudflare organization member must:

1. Open Workers & Pages, then `perfume-registry-engine`.
2. Go to **Settings → Builds → API token**.
3. Select or create an appropriate build token using the Cloudflare dashboard flow. Grant only the permissions required for this Worker and account.
4. Save the updated build setting and return to the failed build.
5. Choose **Retry build** and inspect each stage. If another failure appears, diagnose its first failing command separately.
6. Confirm that the intended commit was actually deployed. Repository tests passing or merging a pull request does not establish a production deployment.

Do not paste tokens into chat, commit them, or put them in a downloaded log intended for sharing. Merely retrying the unchanged invalid token, changing `build.sh`, upgrading npm or weakening application tests will not fix departed token ownership. A token stored for a different integration is not evidence that Workers Builds uses it.

This repository cannot inspect or repair that dashboard setting before Cloudflare clones it. No new secret is needed for the offline diagnostic tests below. The repository changes do not validate the current Cloudflare token.

## Offline diagnostics

Given a downloaded build log held locally:

```sh
node scripts/diagnose-cloudflare-build.cjs /path/to/build.log
```

The tool prints a fixed structured explanation and recovery action, not the raw log. It never contacts Cloudflare, changes a token or claims deployment success.

Exit codes:

* `1`: diagnostic produced; deployment remains unconfirmed, including when evidence is insufficient.
* `2`: usage or file read failure.

The classifier recognizes the reported orphaned-owner message, separates generic authorization failures from dependency failures and treats unknown or success-only text as insufficient evidence. Generic authorization messages do not prove that a user left the organization. A complete log can contain multiple failures; use this as a triage aid, not a comprehensive log interpreter.

## Regression coverage

`node --test scripts/test/cloudflare-build-failure.test.js`

Tests cover the exact reported message, misleading initialization success, multiline and ANSI-formatted logs, alternate organisation spelling, generic authorization errors, dependency failures, unknown or truncated logs, secret-safe output and nonzero CLI exits. They run automatically as part of the existing `scripts/test/*.test.js` CI suite.

These tests prevent misleading diagnosis and false success reporting in this tool. They **cannot prevent or detect an external token becoming invalid before repository execution**, and are not a substitute for maintaining the Cloudflare build settings.
