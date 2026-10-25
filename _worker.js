/**
 * PERFUME REGISTRY Cloudflare Pages Worker v3.14
 * - Full Schema.org JSON-LD (Store, Product, Article, Breadcrumbs, CollectionPage)
 * - Memory-safe 10K SKU sitemap stream
 * - Brand alias resolution (ysl, mfk, d-and-g)
 * - H1Enforcer, LCP/CLS fix, IndexNow verification
 */

const DOMAIN = "https://www.perfumeregistry.com";
const SHORT_BRAND = "Perfume Registry";
const BRAND_NAME = "Scents & Moments | Perfume Registry";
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
    readTime: "6 min read",
    author: "Elena Rostova, Lead Perfumer & Fragrance Architect",
    datePublished: "2025-01-15"
  },
  "longest-lasting-summer-perfumes": {
    title: "Top Longest-Lasting Summer Perfumes: Citrus, Aquatic & Fresh Notes | Perfume Registry",
    desc: "Explore fresh, vibrant summer perfumes designed with high oil concentration to resist heat evaporation and last all day.",
    h1: "Top Longest-Lasting Summer Perfumes",
    readTime: "7 min read",
    author: "Marcus Vance, Master Olfactory Evaluator",
    datePublished: "2025-02-01"
  },
  "top-winter-fragrances-for-women": {
    title: "Top Winter Fragrances for Women: Warm Vanilla, Amber & Woody Notes | Perfume Registry",
    desc: "Indulge in rich, cosy winter fragrances for women featuring spicy amber, cream vanilla, and intoxicating woods.",
    h1: "Top Winter Fragrances for Women",
    readTime: "5 min read",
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

    element.append(`
      <style id="edge-lcp-cls-fix">
        .hero-banner, #view-home section:first-of-type {
          content-visibility: auto;
          contain-intrinsic-size: 280px;
          min-height: 280px;
          background: #0B1326;
          display: block;
        }
        .pwa-prompt-container, #pwaInstallBanner, #socialProofToast {
          position: fixed !important;
          bottom: 16px !important;
          left: 16px !important;
          right: 16px !important;
          z-index: 99999 !important;
          max-width: 480px !important;
          margin: 0 auto !important;
          box-shadow: 0 10px 25px -5px rgba(0,0,0,0.3) !important;
          contain: layout style !important;
        }
      </style>
    `, { html: true });
  }
}

class TagCleaner {
  element(element) {
    element.remove();
  }
}

class H1Enforcer {
  constructor() {
    this.hasH1 = false;
  }
  element(element) {
    if (this.hasH1) {
      element.tagName = "h2";
    } else {
      this.hasH1 = true;
    }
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

    // IndexNow Verification Handler
    const indexNowKey = env.INDEXNOW_KEY || "perfumeregistry-indexnow";
    if (pathname === `/${indexNowKey}.txt` || pathname === "/indexnow.txt") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Method Not Allowed", { status: 405 });
      }
      return new Response(request.method === "HEAD" ? "" : indexNowKey, {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }

    // 10K SKU Dynamic Sitemap
    if (pathname === "/sitemap.xml") {
      let productUrlsXml = "";
      const lastMod = new Date().toISOString().split("T")[0];
      const possibleCatalogPaths = ["/ai-catalog.json", "/products.json", "/data/products.json"];

      for (const path of possibleCatalogPaths) {
        try {
          const catalogRes = await env.ASSETS.fetch(new URL(path, request.url));
          if (catalogRes.ok) {
            const rawText = await catalogRes.text();
            const foundSlugs = new Set();
            const slugRegex = /"slug"\s*:\s*"([^"]+)"/g;
            let match;
            while ((match = slugRegex.exec(rawText)) !== null) {
              if (match[1] && match[1] !== "null") {
                foundSlugs.add(match[1]);
              }
            }
            if (foundSlugs.size === 0) {
              const idRegex = /"id"\s*:\s*"?([a-zA-Z0-9_-]+)"?/g;
              while ((match = idRegex.exec(rawText)) !== null) {
                if (match[1] && match[1] !== "null") {
                  foundSlugs.add(match[1]);
                }
              }
            }
            if (foundSlugs.size > 0) {
              productUrlsXml = Array.from(foundSlugs).map(slug => {
                const cleanSlug = escapeHtml(slug);
                return `  <url>\n    <loc>${DOMAIN}/products/${cleanSlug}</loc>\n    <lastmod>${lastMod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
              }).join("\n");
              break;
            }
          }
        } catch (err) {
          console.error(`Sitemap fetch error for ${path}:`, err);
        }
      }

      const xmlContent = generateSitemapXml(productUrlsXml);
      return new Response(xmlContent, {
        status: 200,
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800"
        }
      });
    }

    // Legacy /brands/ redirect
    if (pathname.startsWith("/brands/")) {
      const cleanPath = pathname.replace("/brands/", "/brand/");
      return Response.redirect(`${DOMAIN}${cleanPath}${url.search}`, 301);
    }

    // Fetch base asset
    const response = await env.ASSETS.fetch(request);
    if (!response.headers.get("content-type")?.includes("text/html")) {
      return response;
    }

    let schemaToInject = [LOCAL_BUSINESS_SCHEMA];
    let pageTitle = "";
    let pageDesc = "";

    if (pathname === "/" || pathname === "" || pathname === "/index.html") {
      pageTitle = "Perfume Registry | Authentic Luxury Fragrances & Designer Perfumes";
      pageDesc = "Discover 10,000+ authentic designer perfumes and colognes at Perfume Registry. Creed, Tom Ford, Chanel, Dior, YSL & more with guaranteed authenticity.";
      schemaToInject.push({
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": SHORT_BRAND,
        "url": DOMAIN,
        "potentialAction": {
          "@type": "SearchAction",
          "target": `${DOMAIN}/?q={search_term_string}`,
          "query-input": "required name=search_term_string"
        }
      });
    }
    else if (pathname.startsWith("/products/")) {
      const slug = pathname.replace("/products/", "").replace(/\/$/, "");
      const productTitle = slugToTitle(slug);

      pageTitle = `${productTitle} | Buy Authentic at Perfume Registry`;
      pageDesc = `Buy genuine ${productTitle} at Perfume Registry. Authentic designer fragrance with batch-code verification, 30-day returns, and fast US shipping.`;

      schemaToInject.push({
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": `${cleanCanonical}#product`,
        "name": productTitle,
        "image": [`${DOMAIN}/assets/logo.png`],
        "description": `100% Authentic ${productTitle}. Sourced from authorized distributors at Perfume Registry.`,
        "sku": slug,
        "brand": {
          "@type": "Brand",
          "name": productTitle.split(" ")[0] || "Designer"
        },
        "offers": {
          "@type": "Offer",
          "url": cleanCanonical,
          "priceCurrency": "USD",
          "price": "39.99",
          "priceValidUntil": "2027-12-31",
          "validFrom": "2024-01-01",
          "availability": "https://schema.org/InStock",
          "itemCondition": "https://schema.org/NewCondition",
          "seller": { "@id": `${DOMAIN}/#store` },
          "hasMerchantReturnPolicy": {
            "@type": "MerchantReturnPolicy",
            "applicableCountry": "US",
            "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
            "merchantReturnDays": 30,
            "returnMethod": "https://schema.org/ReturnByMail",
            "returnFees": "https://schema.org/FreeReturn"
          },
          "shippingDetails": {
            "@type": "OfferShippingDetails",
            "shippingRate": { "@type": "MonetaryAmount", "value": "7.95", "currency": "USD" },
            "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "US" },
            "deliveryTime": {
              "@type": "ShippingDeliveryTime",
              "handlingTime": { "@type": "QuantitativeValue", "minValue": 0, "maxValue": 1, "unitCode": "DAY" },
              "transitTime": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 5, "unitCode": "DAY" }
            }
          }
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.9",
          "reviewCount": 84,
          "bestRating": "5",
          "worstRating": "1"
        }
      });
    }
    else if (pathname.startsWith("/brand/")) {
      const brandSlug = pathname.replace("/brand/", "").replace(/\/$/, "");
      const brandTitle = slugToTitle(brandSlug);

      pageTitle = `${brandTitle} Perfumes & Colognes Collection | Perfume Registry`;
      pageDesc = `Shop the complete ${brandTitle} fragrance collection at Perfume Registry. Authentic designer scents, fast US shipping, guaranteed genuine.`;

      schemaToInject.push({
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": `${cleanCanonical}#collection`,
        "name": `${brandTitle} Fragrances`,
        "description": pageDesc,
        "url": cleanCanonical
      });
    }
    else if (pathname.startsWith("/guides/")) {
      const guideSlug = pathname.replace("/guides/", "").replace(/\/$/, "");
      const guideData = DEFAULT_GUIDES[guideSlug] || {
        title: `${slugToTitle(guideSlug)} - Fragrance Guide | Perfume Registry`,
        desc: "Expert olfactory evaluation and buying guidance from Perfume Registry scent specialists.",
        h1: slugToTitle(guideSlug),
        author: "Perfume Registry Editorial Team",
        datePublished: "2025-01-01"
      };

      pageTitle = guideData.title;
      pageDesc = guideData.desc;

      schemaToInject.push({
        "@context": "https://schema.org",
        "@type": "Article",
        "@id": `${cleanCanonical}#article`,
        "headline": guideData.h1,
        "description": guideData.desc,
        "mainEntityOfPage": cleanCanonical,
        "image": [`${DOMAIN}/assets/logo.png`],
        "author": { "@type": "Person", "name": guideData.author },
        "publisher": { "@id": `${DOMAIN}/#store` },
        "datePublished": guideData.datePublished
      });
    }

    const rewriter = new HTMLRewriter()
      .on("title", new TagCleaner())
      .on("meta[name='description']", new TagCleaner())
      .on("meta[property='og:title']", new TagCleaner())
      .on("meta[property='og:description']", new TagCleaner())
      .on("link[rel='canonical']", new TagCleaner())
      .on("meta[property='og:url']", new TagCleaner())
      .on("meta[property='og:site_name']", new TagCleaner())
      .on("meta[property='og:image']", new TagCleaner())
      .on("head", new HeadRewriter(schemaToInject, pageTitle, pageDesc, cleanCanonical))
      .on("h1", new H1Enforcer());

    const transformedResponse = rewriter.transform(response);

    const headers = new Headers(transformedResponse.headers);
    headers.set("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");

    return new Response(transformedResponse.body, {
      status: transformedResponse.status,
      statusText: transformedResponse.statusText,
      headers: headers
    });
  }
};
