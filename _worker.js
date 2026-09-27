// =========================================================================
// 1. DYNAMIC CATALOG DATA
// Add or update your products here (or match your index.html catalog)
// =========================================================================
const PRODUCTS = [
  { id: 'versace-eros-edt', name: 'Versace Eros Eau de Toilette' },
  { id: 'dolce-gabbana-light-blue-edt', name: 'Dolce & Gabbana Light Blue EDT' },
  { id: 'calvin-klein-eternity-edt', name: 'Calvin Klein Eternity EDT' },
  { id: 'paco-rabanne-1-million-edt', name: 'Paco Rabanne 1 Million EDT' },
  { id: 'giorgio-armani-acqua-di-gio', name: 'Acqua Di Gio EDT' },
  { id: 'ysl-black-opium-edp', name: 'YSL Black Opium EDP' },
  { id: 'lancome-la-vie-est-belle', name: 'La Vie Est Belle EDP' },
  { id: 'creed-aventus-edp', name: 'Creed Aventus EDP' }
  // Add as many products as you want here...
];

const CATEGORIES = [
  'mens',
  'womens',
  'unisex',
  'gift-sets',
  'mini-travel',
  'new-arrivals',
  'best-sellers',
  'sale'
];

const STATIC_PAGES = [
  'about',
  'fragrance-guide',
  'faq',
  'privacy',
  'terms',
  'shipping-returns',
  'track'
];

// =========================================================================
// 2. SITEMAP GENERATOR FUNCTION
// =========================================================================
function generateDynamicSitemap(domain) {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">

  <!-- Homepage -->
  <url>
    <loc>${domain}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`;

  // Dynamically add Category Pages
  CATEGORIES.forEach(cat => {
    xml += `
  <url>
    <loc>${domain}/#/shop/${cat}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`;
  });

  // Dynamically add Product Pages
  PRODUCTS.forEach(product => {
    xml += `
  <url>
    <loc>${domain}/#/product/${product.id}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
  });

  // Dynamically add Static Pages
  STATIC_PAGES.forEach(page => {
    xml += `
  <url>
    <loc>${domain}/#/${page}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`;
  });

  xml += `\n</urlset>`;
  return xml;
}

// =========================================================================
// 3. CLOUDFLARE WORKER ROUTER
// =========================================================================
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Route 1: Intercept /sitemap.xml and return dynamic XML
    if (url.pathname === '/sitemap.xml') {
      const domain = `${url.protocol}//${url.hostname}`;
      const xmlContent = generateDynamicSitemap(domain);

      return new Response(xmlContent, {
        headers: {
          'Content-Type': 'application/xml; charset=utf-8',
          'Cache-Control': 'public, max-age=3600' // Caches for 1 hour at edge
        }
      });
    }

    // Route 2: For everything else, serve static files (index.html, etc.)
    return env.ASSETS.fetch(request);
  }
};
