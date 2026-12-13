# Cycle 74 — upstream attribute evidence audit

## Scope and evidence boundary
Read-only inspection of the merged repository. No supplier/FTP connection, secret access, paid service, pipeline/catalog edit or metadata enrichment was performed. **The raw outgoingfeed_new.csv and unabridged supplier description/spec records are absent**, so the existence/coverage of dropped upstream note/accord/mL columns cannot be established. Do not mistake generated feeds, product HTML, AI catalogs or Spanish translation caches for raw supplier inputs.

Repository CSV inventory: `docs/ai-citation-baseline.csv`, `docs/outreach-tracker.csv`. These are editorial/outreach files, not supplier product snapshots. Synthetic supplier-test fixtures are not live supplier evidence.

## Normalizer trace
update_catalog.py reads outgoingfeed_new.csv via FTP into pandas, preserving the literal NAME/TYPE/Size and case-normalized GENDER fields. It constructs a fixed record shape from ITEM, BRAND, NAME, TYPE, Size, GENDER, DESCRIPTION, IMAGE, Wholesale_USD and URL, plus explicitly configured stock fields. DESCRIPTION passes through short_desc: whitespace collapse and truncation near 220 characters, with an ellipsis. No notes, accords or alternate volume field is mapped. Therefore text past the description boundary and any additional CSV columns **would** be omitted; whether any such upstream values exist is unknown without the raw feed. The literal Size field is already retained, so no oz→mL conversion is warranted.

## Explicit evidence retained downstream (not raw upstream counts)
Denominator: 11448 current catalog records.

| Observation | Exact records | Interpretation |
|---|---:|---|
| Structured notes/accords fields with values | 0 | No supplied structured field to promote |
| Description mentions top/middle/heart/base note labels | 1372 | Literal prose-label presence only; not a validated complete note pyramid |
| Description contains an accord/accords colon label | 2 | Literal prose-label presence only |
| Explicit numeric mL token in retained name/type/size/description | 0 | No conversion or extrapolation performed |
| Description ends in truncation ellipsis | 5143 | Potential upstream text loss; original remainder unavailable |

Retained prose examples can be located by SKU: note-label examples 400315, 552355, 574653, 571354, 400793, 498705, 400828, 400975; accord-colon examples 556099, 556102. These observations are not new note claims or attribute assignments. Substring matching can identify wording but cannot certify the full upstream field or resolve edition-specific/truncated clauses. No extracted prose is written into products.json, offers, startup payloads or guide note columns.

## Deterministic next step, not an inference
Obtain an owner-authorized, sanitized raw supplier snapshot with original headers and stable SKU identifiers before changing normalization. Compare exact DESCRIPTION suffixes and explicitly named structured note/accord/volume columns. A future parser may retain verbatim labeled clauses with source field/SKU provenance only where the clause is complete and unambiguous; it must not infer missing tiers, use product names as note evidence, repair truncated clauses, combine gift-set volumes or equate 3.4 oz with 100 mL. Until then guide notes remain **Not verified / No verificadas**, explicit mL enrichment remains blocked, and lost-source coverage is **unknown**, not zero.
