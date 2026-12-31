'use strict';
// Index-bloat policy for product detail pages (PDPs).
// Product URLs, slugs and canonical tags NEVER change here: pages stay live with 200.
// - Not-orderable products (missing from supplier / orderable=false) are served with
//   `noindex, follow` and are left out of the sitemaps.
// - Orderable products with a very short supplier description stay indexable but are
//   left out of the sitemaps until the supplier text gives the page real content.
const SHORT_DESCRIPTION_CHARS = 80;

function descriptionText(product) {
  const raw = product && (product.desc ?? product.description);
  return String(raw ?? '').replace(/\s+/g, ' ').trim();
}

function isOrderable(product) {
  if (!product) return false;
  if (product.catalog_status === 'missing_from_supplier') return false;
  return product.orderable !== false;
}

// Search engines may index the page (robots meta / X-Robots-Tag).
function isIndexable(product) {
  return isOrderable(product);
}

// The page URL may be listed in sitemap.xml / sitemap-es.xml.
function inSitemap(product) {
  return isOrderable(product) && descriptionText(product).length >= SHORT_DESCRIPTION_CHARS;
}

module.exports = { SHORT_DESCRIPTION_CHARS, descriptionText, isOrderable, isIndexable, inSitemap };
