# Wave 6 and build cache

Base: PR 247, e93203dc217831da3c652b13d16baa2f6902030e.

New only Pairs 46–50, ten EN/ES manuscripts, exact mappings in LINKS.md and pairs.json. No prior guide, protected route or Spanish lookup baseline is intentionally modified. Merchant attribution and missing note limits are explicit; gift occasions and concentration labels do not certify season, performance or recipient preference. Under $50 means delivered cost with shipping and tax, with eligible unopened returns only.

The new deployment command is `node scripts/build-engine.cjs`, also exposed by `npm run build`. A cache miss retains the full production build with its structural audits and no test suites. A cache hit verifies the complete cached public tree and generated source projections against SHA256 manifests before restoring. Input identity includes source content, runtime version/platform and an environment digest; no secret environment values are written to manifests. Catalog or source changes invalidate the full snapshot conservatively. Unknown symlinks are rejected, and node_modules is represented by the package locks and runtime version under the normal npm ci installation contract.

Configure PR_BUILD_CACHE_DIR to a trusted persistent Cloudflare build cache location. The default `.cache/perfume-build` is disposable and Git ignored. The platform must actually persist that directory for cross-deployment reuse; this change does not configure a hosted cache or claim that it is enabled. Corrupt or absent objects fall back to the complete build; failed builds are never cached. Deployment identity and time-sensitive feed operational assets are refreshed on hits. No TTL stale catalog reuse is permitted. This is whole-input snapshot reuse, not a claim of granular per-SKU invalidation or a fully single-process cold build.

Cold work also reduces repeated manuscript DOM validation within the ordered overlay process, rehashing every input on each use, and bounds indexed PDP comparison selection to the first four required rows instead of filtering entire categories repeatedly. A read-only generated article extraction uses a guarded fast path with DOM fallback; serialization remains unchanged.

Cold and warm measurements, exact scope and any target shortfall are recorded in REPORT.md and build-benchmark.json after validation. A restored cached build is not labeled a cold build. Hosted timings, upload duration, fresh indexing and search ranking gains are not claimed. Existing workflow files are not modified or dispatched; tests remain explicit validation only.
