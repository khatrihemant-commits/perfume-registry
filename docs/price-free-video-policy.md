# Price-free product videos and legacy review

## Policy

Product videos should not contain product prices or shipping-price thresholds. The live product page is the source of truth for price. Both canvas renderers in `admin.html` now omit the product-price badge and the `$50+` shipping footer, using a price-neutral authenticity/site footer instead. Product names, bottle imagery and sizing remain.

Authenticated product-video and short-video uploads must send `X-Video-Price-Free: true`. This is a trusted producer/reviewer attestation, **not automated OCR or video-content verification**. The Worker stores `metadata.priceFree: true` atomically with the clip bytes. Uploads without this explicit confirmation return 422 and do not replace existing clips. Existing upload authentication, size and MIME validation still apply.

## Legacy clips

Existing KV clips have no reliable metadata distinguishing safe clips from outdated-price clips. A screenshot can identify a price baked into a clip, but does not establish the current price of every stored product video. In particular the supplied Calvin Klein Obsession 2.5 oz screenshot shows $19.99, which also matches this checkout's product price; this is not proof that that individual clip is currently mismatched. Do not claim a production inventory audit occurred.

**Conservative migration:** all unverified legacy clips are hidden from public GET/HEAD until reviewed or regenerated and re-uploaded with the price-free attestation. This includes possibly price-free legacy clips. Bytes are not deleted. No production KV migration or upload was performed from this session. Existing clips cannot be made price-free simply by changing metadata; inspect the actual clip first, or regenerate it with the corrected renderer.

A verified product clip is preferred; otherwise a verified short clip can be served. Unverified clips never become a public fallback. The publishing endpoint skips unverified queued clips without deleting their blobs or removing their queue entries, allowing later review. It reports no price-free clips when none qualify.

To restore a clip: regenerate using the updated trusted renderer, or review a genuinely price-free existing clip, then upload the bytes through the existing authenticated endpoint with the confirmation header. Do not simply bulk-mark all existing clips safe. The admin authoring source remains excluded from the public production build; this change does not expose admin routes.

## Cache and UI behavior

Public media responses use `Cache-Control: no-store` so a previous verified clip cannot mask a later policy/replacement decision. The gallery uses `&policy=price-free-v1` on video HEAD and source URLs to avoid older cached media URLs; updated gallery/view/CSS URLs are versioned in page entry points. These changes cannot revoke already-downloaded files or clips on external social sites.

The existing compact click-only video tile disappears when HEAD returns 404. Image-first behavior remains. Merging is not deployment: confirm the deployed revision before testing live, especially given prior Cloudflare build failures.

## Brand hub

The product renderer adds one compact Explore [brand] card after recommendations, outside their potentially hidden wrapper. Match the product brand exactly (case-insensitive) against configured hub names/aliases; no invented hub for unknown brands. Brand text uses DOM textContent. Re-renders replace the card; navigation/page exit removes it. The link remains useful even when recommendations are empty.

## Validation

71 tests pass, including workerd legacy suppression, retained KV bytes, verified fallback, upload confirmation, publishing safeguards, both renderer source guards, parsed admin script syntax, and brand-card matching/order/navigation. Standard product build generates 11,399 pages. Automated local results are not a live-production visual or video inventory audit.
