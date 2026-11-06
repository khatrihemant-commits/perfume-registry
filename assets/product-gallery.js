/* Product gallery helper — builds multiple honest image views per product.
 * Suppliers (e.g. FragranceX) ship one packshot per SKU, so the gallery
 * combines: (1) the packshot, (2) a lifestyle/brand shot from our own assets,
 * (3) a detail crop of the packshot via CSS object-position (client-side).
 * No fabricated packshots — only real imagery.
 */
(function (g) {
  var LIFESTYLE = '/assets/og_banner.png';
  var LOGO = '/assets/logo.png';

  function brandSlug(brand) {
    return (brand || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  // Returns array of {src, label, crop} for a product object with .image/.brand
  g.productGallery = function (p) {
    var main = p.image || LOGO;
    var items = [{ src: main, label: 'Packshot', crop: 'center' }];
    // Detail crops of the real packshot (client-side, no fake images)
    items.push({ src: main, label: 'Bottle detail', crop: 'top' });
    items.push({ src: main, label: 'Box & label', crop: 'bottom' });
    // Our own lifestyle shot as gallery filler
    items.push({ src: LIFESTYLE, label: 'In the collection', crop: 'center' });
    return items;
  };

  g.brandImage = function (brand) { return '/brand/' + brandSlug(brand); };
})(window);
