# Historical unisex catalog membership

`historical-unisex-ids.txt` is the sorted, newline-terminated set of 2,454 SKU
IDs whose normalized gender was `Unisex` in the `products.json` blob from
commit `e6d83a0ff91f0b657f7aeb1d6773b2ad9fb0516a`. That historical catalog's
SHA-256 is `191491c011ac4294d2190086aae5293329226f510ed03b3e52df99a1d7d32548`.
The ID list has SHA-256
`66caf181adf9024696d63efbe62affe257e2f7d3c5c0850df5ac50a35437e094`.

The regression test authenticates this list and requires every previously
published member to remain present with the same normalized gender. It permits
new members as the catalog grows and independently checks current unisex
category metadata. Do not regenerate this fixture from the current catalog.
