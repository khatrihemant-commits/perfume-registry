# Local verification commands

The source candidate used for this work is `.git/payment-fix`, an isolated archive on top of `41b162da`. Do not run a build over the dirty owner worktree/index. The local commit contains the explicit source/test/report files, not the generated public directory.

From that candidate directory:

```sh
bash build.sh
node --test scripts/test/payment-reliability.test.js scripts/test/checkout-analytics.test.js scripts/test/cycle77.test.js scripts/test/ci-budget.test.js
node --test --test-name-pattern='four GA4|reservation|Stripe return|return fails|gateway purchase|processing request' scripts/test/cycle40.test.js
node --test --test-name-pattern='checkout hydrates|unchanged Stripe gateway|empty or unresolved|original mutations' scripts/test/cycle57.test.js
node scripts/audit-spanish-ranking-protection.cjs
```

Expected focused results: **32/32**, **6/6**, **4/4**, and **205/205**. The first command prepares build fixtures; build exit was 0. Final source assets were recopied after late handler hardening and hash-checked against the delivered sources before final verification.

The new payment suite runs real storefront handlers with fake SDK actions, fake browser coordination/storage and intercepted order requests. No provider SDK is loaded, no live order endpoint is contacted, and no real payment is attempted. Tests for ambiguous capture/save deliberately hold an unresolved state rather than authorizing another payment.

To observe the unresolved protected-source approval gate, run separately:

```sh
node --test --test-name-pattern='protected payment|payment handlers, cart math|all pinned 23' scripts/test/checkout-flow.test.js scripts/test/cycle57.test.js scripts/test/cycle77-rendered.test.js
```

This currently returns **exit 1, three failures** because the pinned handler hashes differ. No hash was repinned and no assertion was weakened. This is not a command to bypass the gate or an expectation that CI is green.

For real provider/receipt verification, use only an owner-authorized staging orders service with Stripe test mode and PayPal sandbox. Verify backend UUID acceptance, unique order/provider constraints, capture idempotency and authoritative read-only status recovery before deployment. Never run sandbox cards against a live publishable key.
