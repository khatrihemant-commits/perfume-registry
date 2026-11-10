# SAGE report: targeted follow-up

## Implemented
- Removed the unnecessary global Fragrance Finder WebApplication JSON-LD. The quiz UI remains available; no invented ratings or review data were added.
- Added email field name/autocomplete and ensured labels on both storefront templates.
- Replaced click-only filter/cart backdrops with labeled native buttons. Closed cart backdrops are hidden from keyboard navigation with visibility; open state retains existing behavior. Reset native button borders/padding without changing backdrop colors.
- Added explicit lightbox image dimensions and async decoding. Existing object-fit:contain preserves photograph presentation.
- Retailer identity normalization now supplies the real canonical business URL, including nested retailer Organizations; manufacturers remain untouched. Regenerated reviewed Worker wrappers.

## Verified, not changed unnecessarily
Route regression checks cover home, Chanel, unisex, an English product and its Spanish counterpart. They require one canonical and one EN/ES alternate each, no WebApplication schema, no Product entities on the three collection/home responses, Product entities on product routes, and no old batch-coded meta-description claim.

This local evidence does not identify what the SAGE browser measured; its historical report may have used another response/render state. No heading demotion, invented Person, FAQPage/Speakable/WebMCP additions or speculative script async changes were made. Route-specific DOM reduction remains a separate architectural project.

## Validation
- Full suite: 210/210 tests pass.
- Production build: pass; 33,957 Product records, zero completeness errors, 927 existing supplier-placeholder occurrences.
- Local Worker/jsdom route audit: pass, no hydration errors across audited routes.
- git diff --check: pass.

Generated Spanish shards/feed/sitemaps/deployment marker were restored after testing; builds regenerate them. No deployment, Google recrawl or field-CWV improvement is claimed. After deployment, retest collection/product URLs and inspect the top-level Rich Results overview, not only Software Apps details.
