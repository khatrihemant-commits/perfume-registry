# Security and deployment notes

## Immediate account actions

The repository previously contained OpenAI, SendGrid, and Google OAuth client credentials in `marketing-automation-hub/wrangler.toml`. Removing them from the current branch does not remove them from Git history or copies of earlier deployments. Revoke and replace each credential at its provider, then configure new values as Cloudflare Worker secrets. Check the providers' usage logs for unexpected activity. Do not reuse the old values. The public IndexNow verification key and PayPal client ID are identifiers, not private API credentials.

The storefront's `admin.html` uses a password embedded in client-side JavaScript and stores orders in each browser's localStorage. It is not a secure shared order management system. This change excludes it from Cloudflare static assets, along with the unfinished marketing hub and setup/template source files. For a real admin, use server-side authentication (for example Cloudflare Access) and a server-side order database. Existing local browser orders remain on the devices that created them; excluding the page does not migrate them.

The checkout records PayPal's client-side capture response and stores order information locally. It does not verify payment server-side or provide a shared fulfillment store. Do not treat the local order list or an unauthenticated webhook as authoritative payment evidence. Complete a server-side PayPal verification and persistent order flow before relying on it for fulfillment.

## Catalog workflow

`Update Fragrance Catalog` failed on September 29, 2026 because the `FTP_HOST` GitHub Actions secret did not resolve in DNS. Set `FTP_HOST` to the supplier's actual hostname (hostname only; no `ftp://` prefix, path, port, whitespace, or quotes), verify `FTP_USER` and `FTP_PASS`, and rerun the workflow. The search workflow now reads the committed `feed.xml`; it does not overwrite the catalog generator's feed with noncanonical URLs. The catalog workflow remains the sole feed generator.

## Cloudflare

The root `wrangler.jsonc` is the storefront Worker. `marketing-automation-hub/wrangler.toml` is a separate optional Worker and is excluded from the storefront's static assets. Its code and bindings need a separate review and proper secrets before deployment. Keep the root Worker deployment pointed at the repository root and verify `/.well-known/indexing-deployment.txt`, `/products.json`, and the sitemap after deployment. Cloudflare's Git build should use the root Wrangler configuration.
