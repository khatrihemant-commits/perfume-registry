# Storefront trust-data cleanup

## Changes
- Centralized review-summary validation: absent/invalid data returns empty fields, not generated stars/counts. Both legacy and later runtime overrides use it. Existing valid numeric summaries are preserved; this is validation, not certification that supplier reviews are genuine.
- Removed hash/ID-based rating generation and fixed fallback review numbers. Cards without review data omit the entire ratings UI. Removed the hardcoded quiz testimonial/aggregateRating from the active homepage schema.
- Browser Product injectors no longer copy SKU into MPN or guess bottle URLs from the ID. They preserve supplied MPN/photos, omit absent values, and omit unavailable identifiers rather than stringify undefined.
- Static product generation no longer substitutes the store logo for missing product photography. Missing-photo cards show a neutral Photo unavailable message; known supplier placeholders remain a data gap rather than becoming a guessed bottle photo.
- Replaced blanket store batch/seal promises across brand descriptions, FAQs, guide copy, metadata and separately reviewed Worker sources. The batch-code widget no longer announces a successful authentication from the format of an entered code. Updated affected Spanish text and regenerated the brand FAQ Worker module/candidates.
- Added regression tests for absent/invalid/genuine review summaries, product photos, both schema injectors, card UI and unsupported authored-schema/claim defaults. Existing isolated browser fixtures now load the shared policy as the shipped page does.

## Evidence and limits
Full suite and production build are tested. Route investigation uses local Worker + assets/jsdom, not verified Googlebot or a browser layout/CWV test. Product completeness build checks still flag supplier placeholders (309 catalog products, repeated across 927 generated schema occurrences). They cannot supply genuine photos, real identifiers or review provenance. No Google validation or deployment is implied.

Generated Spanish shards are deliberately restored after validation: builds regenerate them from the changed committed sources. No large generated product catalog is committed.

## Deployment follow-up
After merge/deployment, check homepage, Chanel, unisex, standard/tester and Spanish products. Confirm ratings are absent when reviews are absent, canonical/price/cart behavior survives, and Rich Results Test/URL Inspection reflect the deployed version. Request Search Console report validation only after Google-side checks. Obtain genuine supplier photography for the remaining gaps.
