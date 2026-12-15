# Reproduce the audit safely

These commands refer to the isolated archives already prepared in this session. Do not point payment SDKs or test cards at production. None of the mock probes loads provider SDKs or contacts a payment API.

## Baseline triage

The independent main archive is `4e01bb4cf7f74cd30d18025fae64678ae5fd27d8`; candidate source is `e846a13d62eadb1d3d5de6ae31dc4467ad9dcc2a`. Both use the same installed dependency tree and normal production build process. Builds write their ordinary generated projections inside the archive, not the owner's root worktree.

```sh
# Already completed, exit 0; do not run against the dirty owner root.
(cd .git/checkout-audit/base && bash build.sh)

# Selects all 93 original failure names across 59 files; keeps assertions intact.
# cycle37's original file-level OOM is reproduced using the whole file.
python3 deliverables/checkout-reliability-triage/reproduce.py \
  .git/checkout-audit/base main

# Regenerates the per-failure classification JSON and detailed Markdown.
python3 deliverables/checkout-reliability-triage/make-triage.py
```

Expected reproduction result is **93 failures**, not green tests. The wrapper saves subprocess exit status and per-file TAP output under `.git/checkout-triage/main/`. It does not exclude failures from CI or change any assertion. It has a 300-second subprocess bound; the recorded run had no timeouts. OOM remains a failure.

## Provider-free handler probes

Run from the repository root. Outputs are deliberately separate per revision. The probes use fake SDK methods and fake capture results, synthetic fixtures and a network-denying/mock fetch. They must not be adapted to point to live credentials.

```sh
for revision in main candidate; do
  if [ "$revision" = main ]; then root=.git/checkout-audit/base; else root=.git/checkout-audit/candidate; fi
  node deliverables/checkout-reliability-triage/payment-probe.cjs "$root" \
    > "deliverables/checkout-reliability-triage/payment-$revision.json"
  node deliverables/checkout-reliability-triage/stripe-probe.cjs "$root" \
    > "deliverables/checkout-reliability-triage/stripe-$revision.json"
done
python3 deliverables/checkout-reliability-triage/verify-probes.py
```

`verify-probes.py` confirms the recorded observations, **including the unsafe legacy behavior**. A passing observation check must never be described as a payment-safety acceptance pass.

## Candidate focused checks

```sh
cd .git/checkout-audit/candidate
node --test scripts/test/checkout-analytics.test.js scripts/test/cycle77.test.js scripts/test/ci-budget.test.js
node --test --test-name-pattern='four GA4|reservation|Stripe return|return fails|gateway purchase|processing request' scripts/test/cycle40.test.js
node --test --test-name-pattern='checkout hydrates|unchanged Stripe gateway|empty or unresolved|original mutations' scripts/test/cycle57.test.js
node scripts/audit-spanish-ranking-protection.cjs
```

Expected counts: 14/14, 6/6, 4/4 and 205/205 respectively. These focused selections are supplements to, not substitutes for, the recorded full-suite result of 994 passed / 93 failed.

## Release acceptance is different

The staging checklist in README.md requires owner-authorized isolated provider accounts, authoritative backend verification, and Google receipt evidence. No command in this report supplies those external prerequisites or authorizes a live payment, workflow dispatch, deployment or merge.
