/**
 * PERFUME REGISTRY Standalone Edge Worker v3.15
 * Exact architecture as rangoutlet-seo-ssr
 * - Serves 10K SKU dynamic sitemap
 * - Injects Schema.org JSON-LD & OG Meta
 * - Serves deployment marker & IndexNow
 */

const DOMAIN = "https://www.perfumeregistry.com";
const PAGES_ORIGIN = "https://perfume-registry-engine.pages.dev";
const SHORT_BRAND = "Perfume Registry";
const LOGO_URL = `${DOMAIN}/assets/logo.png`;

const LOCAL_BUSINESS_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Store",
  "@id": `${DOMAIN}/#store`,
  "name": "Perfume Registry - Luxury Fragrance Registry",
  "url": `${DOMAIN}/`,
  "logo": LOGO_URL,
  "image": LOGO_URL,
  "description": "Authentic luxury perfume and cologne registry offering 10,000+ verified designer fragrances with guaranteed authenticity.",
  "telephone": "+1-800-555-0199",
  "email": "support@perfumeregistry.com",
  "priceRange": "$$-$$$",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "100 Registry Plaza, Suite 400",
    "addressLocality": "New York",
    "addressRegion": "NY",
    "postalCode": "10001",
    "addressCountry": "US"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": "40.7128",
    "longitude": "-74.0060"
  },
  "openingHoursSpecification": {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    "opens": "08:00",
    "closes": "22:00"
  },
  "sameAs": [
    "https://www.facebook.com/perfumeregistry",
    "https://www.instagram.com/perfumeregistry",
    "https://www.pinterest.com/perfumeregistry"
  ]
};

const DEFAULT_GUIDES = {
  "best-office-colognes-for-men": {
    title: "Best Office Colognes for Men: Professional & Subtly Elegant Scents | Perfume Registry",
    desc: "Discover subtle, long-lasting office colognes for men that exude confidence without overpowering shared work environments.",
    h1: "Best Office Colognes for Men",
    author: "Elena Rostova, Lead Perfumer & Fragrance Architect",
    datePublished: "2025-01-15"
  },
  "longest-lasting-summer-perfumes": {
    title: "Top Longest-Lasting Summer Perfumes: Citrus, Aquatic & Fresh Notes | Perfume Registry",
    desc: "Explore fresh, vibrant summer perfumes designed with high oil concentration to resist heat evaporation and last all day.",
    h1: "Top Longest-Lasting Summer Perfumes",
    author: "Marcus Vance, Master Olfactory Evaluator",
    datePublished: "2025-02-01"
  },
  "top-winter-fragrances-for-women": {
    title: "Top Winter Fragrances for Women: Warm Vanilla, Amber & Woody Notes | Perfume Registry",
    desc: "Indulge in rich, cosy winter fragrances for women featuring spicy amber, cream vanilla, and intoxicating woods.",
    h1: "Top Winter Fragrances for Women",
    author: "Sophia Laurent, Senior Scent Curator",
    datePublished: "2025-02-10"
  }
};

const BRAND_SLUGS = [
  "creed", "tom-ford", "versace", "ysl", "yves-saint-laurent",
  "dior", "chanel", "maison-francis-kurkdjian", "mfk", "parfums-de-marly",
  "armaf", "dolce-and-gabbana", "d-and-g", "burberry", "calvin-klein",
  "gucci", "prada", "giorgio-armani", "paco-rabanne", "viktor-and-rolf",
  "hermes", "bulgari", "carolina-herrera", "cartier", "givenchy",
  "jo-malone", "juicy-couture", "lancome", "mont-blanc", "nautica",
  "ralph-lauren", "boucheron"
];

class HeadRewriter {
  constructor(schemaObj, metaTitle, metaDesc, canonicalUrl) {
    this.schemaObj = schemaObj;
    this.metaTitle = metaTitle;
    this.metaDesc = metaDesc;
    this.canonicalUrl = canonicalUrl;
  }

  element(element) {
    if (this.metaTitle) {
      element.append(`<title>${escapeHtml(this.metaTitle)}</title>`, { html: true });
      element.append(`<meta property="og:title" content="${escapeHtml(this.metaTitle)}" />`, { html: true });
    }
    if (this.metaDesc) {
      element.append(`<meta name="description" content="${escapeHtml(this.metaDesc)}" />`, { html: true });
      element.append(`<meta property="og:description" content="${escapeHtml(this.metaDesc)}" />`, { html: true });
    }
    if (this.canonicalUrl) {
      element.append(`<link rel="canonical" href="${escapeHtml(this.canonicalUrl)}" />`, { html: true });
      element.append(`<meta property="og:url" content="${escapeHtml(this.canonicalUrl)}" />`, { html: true });
    }
    element.append(`<meta property="og:site_name" content="${SHORT_BRAND}" />`, { html: true });
    element.append(`<meta property="og:image" content="${LOGO_URL}" />`, { html: true });

    if (this.schemaObj) {
      const schemas = Array.isArray(this.schemaObj) ? this.schemaObj : [this.schemaObj];
      schemas.forEach(s => {
        element.append(`<script type="application/ld+json">${JSON.stringify(s)}</script>`, { html: true });
      });
    }
  }
}

class TagCleaner {
  element(element) {
    element.remove();
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function slugToTitle(slug) {
  return slug
    .split("-")
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function generateSitemapXml(productUrlsXml = "") {
  const lastMod = new Date().toISOString().split("T")[0];
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  const staticPages = [
    { url: `${DOMAIN}/`, priority: "1.0", changefreq: "daily" },
    { url: `${DOMAIN}/shop`, priority: "0.9", changefreq: "daily" },
    { url: `${DOMAIN}/shop/mens-colognes`, priority: "0.8", changefreq: "daily" },
    { url: `${DOMAIN}/shop/womens-perfumes`, priority: "0.8", changefreq: "daily" },
    { url: `${DOMAIN}/shop/unisex-fragrances`, priority: "0.8", changefreq: "daily" },
    { url: `${DOMAIN}/shop/gift-sets`, priority: "0.8", changefreq: "daily" },
    { url: `${DOMAIN}/guides`, priority: "0.7", changefreq: "weekly" },
    { url: `${DOMAIN}/about-us`, priority: "0.5", changefreq: "monthly" },
    { url: `${DOMAIN}/faq`, priority: "0.5", changefreq: "monthly" },
    { url: `${DOMAIN}/shipping-and-returns`, priority: "0.4", changefreq: "monthly" },
    { url: `${DOMAIN}/privacy`, priority: "0.3", changefreq: "yearly" },
    { url: `${DOMAIN}/terms`, priority: "0.3", changefreq: "yearly" }
  ];
  staticPages.forEach(p => {
    xml += `  <url>\n    <loc>${p.url}</loc>\n    <lastmod>${lastMod}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>\n`;
  });

  Object.keys(DEFAULT_GUIDES).forEach(guideSlug => {
    xml += `  <url>\n    <loc>${DOMAIN}/guides/${guideSlug}</loc>\n    <lastmod>${lastMod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>\n`;
  });

  BRAND_SLUGS.forEach(slug => {
    xml += `  <url>\n    <loc>${DOMAIN}/brand/${slug}</loc>\n    <lastmod>${lastMod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
  });

  if (productUrlsXml) {
    xml += productUrlsXml + "\n";
  }

  xml += `</urlset>`;
  return xml;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname.toLowerCase();
    const cleanCanonical = `${DOMAIN}${pathname}`;

    // Deployment Marker Handler
    if (pathname === "/.well-known/indexing-deployment.txt") {
      const commitSha = env?.CF_PAGES_COMMIT_SHA || env?.INDEXNOW_KEY || "deployed";
      return new Response(request.method === "HEAD" ? "" : commitSha.trim() + "\n", {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" }
      });
    }

    // IndexNow Key Verification Handler
    const indexNowKey = env?.INDEXNOW_KEY || "perfumeregistry-indexnow";
    if (pathname === `/${indexNowKey}.txt` || pathname === "/indexnow.txt") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Method Not Allowed", { status: 405 });
      }
      return new Response(request.method === "HEAD" ? "" : indexNowKey, {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }

    // Dynamic 10K SKU Sitemap Handler
    if (pathname === "/sitemap.xml") {
      let productUrlsXml = "";
      const lastMod = new Date().toISOString().split("T")[0];
      const possibleCatalogPaths = ["/ai-catalog.json", "/products.json", "/data/products.json"];

      for (const path of possibleCatalogPaths) {
        try {
          const assetReq = new Request(`${PAGES_ORIGIN}${path}`);
          const catalogRes = env?.ASSETS ? await env.ASSETS.fetch(assetReq) : await fetch(assetReq);
          if (catalogRes.ok) {
            const rawText = await catalogRes.text();
            const foundSlugs = new Set();
            const slugRegex = /"slug"\s*:\s*"([^"]+)"/g;
            let match;
            while ((match = slugRegex.exec(rawText)) !== null) {
              if (match[1] && match[1] !== "null") foundSlugs.add(match[1]);
            }
            if (foundSlugs.size > 0) {
              productUrlsXml = Array.from(foundSlugs).map(slug => {
                const cleanSlug = escapeHtml(slug);
                return `  <url>\n    <loc>${DOMAIN}/products/${cleanSlug}</loc>\n    <lastmod>${lastMod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
              }).join("\n");
              break;
            }
          }
        } catch (err) {}
      }

      const xmlContent = generateSitemapXml(productUrlsXml);
      return new Response(xmlContent, {
        status: 200,
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, max-age=0, s-maxage=0, must-revalidate"
        }
      });
    }

    // Legacy /brands/ Redirect
    if (pathname.startsWith("/brands/")) {
      const cleanPath = pathname.replace("/brands/", "/brand/");
      return Response.redirect(`${DOMAIN}${cleanPath}${url.search}`, 301);
    }

    // Fetch Base Asset from Origin
    const originReq = new Request(`${PAGES_ORIGIN}${url.pathname}${url.search}`, request);
    const response = env?.ASSETS ? await env.ASSETS.fetch(request) : await fetch(originReq);

    if (!response.headers.get("content-type")?.includes("text/html")) {
      return response;
    }

    let schemaToInject = [LOCAL_BUSINESS_SCHEMA];
    let pageTitle = "";
    let pageDesc = "";

    if (pathname === "/" || pathname === "" || pathname === "/index.html") {
      pageTitle = "Perfume Registry | Authentic Luxury Fragrances & Designer Perfumes";
      pageDesc = "Discover 10,000+ authentic designer perfumes and colognes at Perfume Registry. Creed, Tom Ford, Chanel, Dior, YSL & more with guaranteed authenticity.";
    } else if (pathname.startsWith("/products/")) {
      const slug = pathname.replace("/products/", "").replace(/\/$/, "");
      const productTitle = slugToTitle(slug);
      pageTitle = `${productTitle} | Buy Authentic at Perfume Registry`;
      pageDesc = `Buy genuine ${productTitle} at Perfume Registry. Authentic designer fragrance with batch-code verification, 30-day returns, and fast US shipping.`;
    }

    const rewriter = new HTMLRewriter()
      .on("title", new TagCleaner())
      .on("meta[name='description']", new TagCleaner())
      .on("head", new HeadRewriter(schemaToInject, pageTitle, pageDesc, cleanCanonical));

    return rewriter.transform(response);
  }
};
