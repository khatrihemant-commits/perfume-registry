const fs = require('fs');
const path = require('path');

// =========================================================================
// 1. LOAD PRODUCT DATA
// If you have a products.json file, update the path below.
// =========================================================================
let products = [];

try {
  if (fs.existsSync(path.join(__dirname, '../products.json'))) {
    products = JSON.parse(fs.readFileSync(path.join(__dirname, '../products.json'), 'utf8'));
  } else {
    console.log('No products.json found, checking index.html or fallback dataset...');
    // Fallback or sample loading logic
  }
} catch (err) {
  console.error('Error loading products JSON:', err);
}

// XML Character Escaper (prevents invalid XML errors)
function escapeXml(unsafe) {
  if (!unsafe) return '';
  return String(unsafe).replace(/[<>&'"]/g, function (c) {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
    }
  });
}

// =========================================================================
// 2. BUILD GOOGLE SHOPPING XML FEED
// =========================================================================
console.log(`Generating Google Shopping Feed for ${products.length} products...`);

let xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>perfumeregistry.com — Designer Fragrance Outlet</title>
    <link>https://www.perfumeregistry.com</link>
    <description>100% Authentic Designer Fragrances at Outlet Prices</description>
`;

products.forEach((p, index) => {
  const id = escapeXml(p.id || `product-${index + 1}`);
  const title = escapeXml(p.title || (p.brand && p.name && !p.name.toLowerCase().includes(p.brand.toLowerCase()) ? `${p.brand} ${p.name}` : p.name) || 'Designer Fragrance');
  const description = escapeXml(p.desc || p.description || p.title || p.name || 'Authentic designer fragrance from perfumeregistry.com');
  const brand = escapeXml(p.brand || 'Designer');
  if (!(parseFloat(p.price) > 0)) return; // skip items without a real price instead of inventing one
  const price = `${parseFloat(p.price).toFixed(2)} USD`;
  const imageLink = escapeXml(p.image || p.image_link || '');
  if (!imageLink) return;
  const productUrl = escapeXml(p.slug
    ? `https://www.perfumeregistry.com/products/${p.slug}`
    : `https://www.perfumeregistry.com/#/product/${p.id || index + 1}`);

  xml += `
    <item>
      <g:id>${id}</g:id>
      <g:title>${title}</g:title>
      <g:description>${description}</g:description>
      <g:link>${productUrl}</g:link>
      <g:image_link>${imageLink}</g:image_link>
      <g:price>${price}</g:price>
      <g:availability>${p.in_stock === false ? 'out_of_stock' : 'in_stock'}</g:availability>
      <g:brand>${brand}</g:brand>
      <g:condition>new</g:condition>
      <g:identifier_exists>false</g:identifier_exists>
    </item>`;
});

xml += `
  </channel>
</rss>`;

// Write generated feed to feed.xml in the project root
fs.writeFileSync(path.join(__dirname, '../feed.xml'), xml, 'utf8');
console.log('✅ Successfully generated feed.xml in root folder!');
