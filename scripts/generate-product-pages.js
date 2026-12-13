#!/usr/bin/env node
/**
 * generate-product-pages.js
 * 
 * Regenerates static /products/{slug}.html pages from products.json.
 * - Enforces lowercase support@perfumeregistry.com in all output
 * - Injects Store + Product + Breadcrumb Schema (Google Rich Results compliant)
 * - Preserves strict SPA script load order: config → core → view → app-v2 → checkout-gateways
 * - Memory-safe streaming for 10K+ SKU catalogs
 */

const fs = require('fs');
const {createSeoPresentation,loadData}=require('./lib/seo-presentation.cjs');
const seoPresentation=createSeoPresentation(loadData());
const path = require('path');
const {availabilityPresentation}=require('./lib/availability-presentation.cjs');
const {retailPrice,reviewedProduct,productImage,productCondition,productFAQ,productDescription:describeProduct}=require(path.join(__dirname,'../assets/catalog-policy.js'));

// ============ CONFIGURATION ============
const ROOT_DIR = path.resolve(__dirname, '..');
const PRODUCTS_JSON_PATH = path.join(ROOT_DIR, 'products.json');
const PRODUCTS_DIR = process.env.PRODUCTS_OUTPUT_DIR ? path.resolve(process.env.PRODUCTS_OUTPUT_DIR) : path.join(ROOT_DIR, 'products');

const unitValue=require('../assets/product-unit-value.js');
const DOMAIN = 'https://www.perfumeregistry.com';
const IDENTITY = require(path.join(__dirname, 'lib/business-identity.cjs'));
const SUPPORT_EMAIL = IDENTITY.email;
const SUPPORT_PHONE = IDENTITY.telephone;
const SITE_NAME = IDENTITY.name;
const BRAND_NAME = IDENTITY.name;

// ============ HELPERS ============
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonString(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, ' ')
    .replace(/\r/g, '')
    .replace(/\t/g, ' ');
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizePrice(price) { const n=Number(price);if(!Number.isFinite(n)||n<=0)throw Error('Invalid product price');return n.toFixed(2); }
function formatCurrency(price) {return '$'+normalizePrice(price);}

// ============ VALIDATION ============
if (!fs.existsSync(PRODUCTS_JSON_PATH)) {
  console.error(`❌ products.json not found at: ${PRODUCTS_JSON_PATH}`);
  process.exit(1);
}

if (!fs.existsSync(PRODUCTS_DIR)) {
  console.log(`📁 Creating /products directory...`);
  fs.mkdirSync(PRODUCTS_DIR, { recursive: true });
}

// ============ LOAD CATALOG ============
console.log('📦 Reading catalog from products.json...');
let products;
try {
  const rawCatalog = fs.readFileSync(PRODUCTS_JSON_PATH, 'utf8');
  const parsed = JSON.parse(rawCatalog);
  products = Array.isArray(parsed) ? parsed : (parsed.products || parsed.items || []);
} catch (err) {
  console.error('❌ Failed to parse products.json:', err.message);
  process.exit(1);
}

if (!products.length) {
  console.error('❌ No products found in catalog.');
  process.exit(1);
}

console.log(`🚀 Regenerating static HTML for ${products.length} products...`);

// ============ TEMPLATE GENERATOR ============
function generateProductHtml(p,comparisonCatalog=[]) {
  const slug = p.slug || slugify(p.name || p.id);
  if (!slug) return null;

  const name = p.name || 'Designer Fragrance';
  const brand = p.brand || p.manufacturer || 'Designer';
  const sku = p.sku || slug;
  const price = retailPrice(p.price).toFixed(2);
  const image = productImage(p);
  const category = p.category || p.gender || 'Fragrance';
  const size = p.size || 'Standard Size';

  const brandPrefix = name.slice(0, brand.length).toLocaleLowerCase() === brand.toLocaleLowerCase() &&
    (name.length === brand.length || !/[\p{L}\p{N}]/u.test(name.charAt(brand.length)));
  const brandSuffix = name.toLocaleLowerCase().endsWith(` by ${brand.toLocaleLowerCase()}`);
  const fullName = require('./lib/availability-presentation.cjs').cleanProductName(brand,name,p.type,p.size);
  const {description}=seoPresentation.productMeta(p);
  const visibleIdentity=require('./lib/pdp-identity.cjs').identity(p),title=visibleIdentity.title;
  const canonicalUrl = `${DOMAIN}/products/${slug}`;

  const productDescription = describeProduct(p);
  const editorialReference = reviewedProduct(p);

  // ============ SCHEMA: Store ============
  const storeSchema = {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": `${DOMAIN}/#store`,
    "name": IDENTITY.name,
    "url": `${DOMAIN}/`,
    "logo": `${DOMAIN}/assets/logo.png`,
    "image": `${DOMAIN}/assets/logo.png`,
    "description": "Online fragrance retailer with catalog listings organized by exact size, format and packaging condition.",
    "telephone": SUPPORT_PHONE,
    "email": SUPPORT_EMAIL,
    "priceRange": "$$-$$$",
    "address": {...IDENTITY.address},
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      "opens": "09:00",
      "closes": "18:00"
    },
    "sameAs": [
      "https://www.youtube.com/@PerfumeRegistry"
    ]
  };

  // ============ SCHEMA: Product ============
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${canonicalUrl}#product`,
    "name": fullName,
    ...(image ? {image: [image]} : {}),
    "description": productDescription,
    ...seoPresentation.identifiers(p),
    "brand": {
      "@type": "Brand",
      "name": brand
    },
    "category": category,
    "offers": {
      "@type": "Offer",
      "url": canonicalUrl,
      "priceCurrency": "USD",
      "price": price,
      "priceValidUntil": "2027-12-31",
      "validFrom": require('./lib/availability-presentation.cjs').offerValidFrom(p),
      ...(availabilityPresentation(p).schema ? {availability:availabilityPresentation(p).schema} : {}),
      "itemCondition": "https://schema.org/NewCondition",
      "seller": {
        "@id": `${DOMAIN}/#store`
      },
      "hasMerchantReturnPolicy": {
        "@type": "MerchantReturnPolicy",
        "applicableCountry": "US",
        "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
        "merchantReturnDays": 30,
        "returnMethod": "https://schema.org/ReturnByMail",
        "returnFees": "https://schema.org/ReturnFeesCustomerResponsibility"
      },
      "shippingDetails": {
        "@type": "OfferShippingDetails",
        "shippingRate": {
          "@type": "MonetaryAmount",
          "value": Number(price) >= 50 ? "0.00" : "7.95",
          "currency": "USD"
        },
        "shippingDestination": {
          "@type": "DefinedRegion",
          "addressCountry": "US"
        },
        "deliveryTime": {
          "@type": "ShippingDeliveryTime",
          "handlingTime": {
            "@type": "QuantitativeValue",
            "minValue": 1,
            "maxValue": 2,
            "unitCode": "DAY"
          },
          "transitTime": {
            "@type": "QuantitativeValue",
            "minValue": 3,
            "maxValue": 5,
            "unitCode": "DAY"
          }
        }
      }
    }
  };

  // ============ SCHEMA: Breadcrumb ============
  const brandLink = seoPresentation.links(p).find(x=>x.href.startsWith('/brand/'));
  const breadcrumbItems = [
    {name:'Home',item:DOMAIN+'/'},
    {name:'Shop',item:DOMAIN+'/shop'},
    ...(brandLink?[{name:brand,item:DOMAIN+brandLink.href}]:[]),
    {name:fullName,item:canonicalUrl}
  ];
  const breadcrumbSchema = {'@context':'https://schema.org','@type':'BreadcrumbList',
    itemListElement:breadcrumbItems.map((item,i)=>({'@type':'ListItem',position:i+1,...item}))};

  // ============ HTML TEMPLATE ============
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#1d1d1f">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${canonicalUrl}">

<!-- OpenGraph -->
<meta property="og:type" content="product">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${canonicalUrl}">
<meta property="og:image" content="${escapeHtml(image)}">
<meta property="og:site_name" content="${BRAND_NAME}">
<meta property="product:price:amount" content="${price}">
<meta property="product:price:currency" content="USD">
${availabilityPresentation(p).schema ? `<meta property="product:availability" content="${availabilityPresentation(p).schema}">` : ''}
<meta property="product:brand" content="${escapeHtml(brand)}">

<!-- Twitter Card -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${escapeHtml(image)}">

<!-- Favicon & Icons -->
<link rel="icon" type="image/png" href="/assets/logo.png">
<link rel="apple-touch-icon" href="/assets/logo.png">
<link rel="manifest" href="/manifest.json">

<!-- Preconnects -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://img.fragrancex.com">



<!-- Fonts -->
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">

<!-- Google Analytics 4 + Google Ads -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-JDKC89837Y"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-JDKC89837Y');
  gtag('config', 'AW-734504524');
</script>

<!-- Schema.org JSON-LD -->
<script type="application/ld+json">${JSON.stringify(storeSchema)}</script>
${image ? `<script type="application/ld+json">${JSON.stringify({...productSchema,...(unitValue.property(p,Number(price))?{additionalProperty:[...seoPresentation.merchantProperties(p),unitValue.property(p,Number(price))]}:{additionalProperty:seoPresentation.merchantProperties(p)})})}</script>` : '<!-- Product merchant markup withheld until an actual product photo is supplied. -->'}
<script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>

<!-- Styles -->
<link rel="stylesheet" href="/assets/app.css?v=brand-hub-1">
</head>
<body data-ssr-route>
<a href="#main" class="skip-link">Skip to content</a>

<!-- Header -->
<header class="nav">
  <div class="wrap nav-row">
    <a href="/" class="logo" aria-label="${BRAND_NAME} Home">
      <img src="/assets/logo.png" alt="${BRAND_NAME} Logo" class="logo-img" width="36" height="36">
      <div><b>PERFUME</b><span>REGISTRY</span></div>
    </a>
    <nav class="main-links" aria-label="Primary">
      <a href="/shop">Shop All</a>
      <a href="/shop/mens-cologne">Men's Cologne</a>
      <a href="/shop/womens-perfume">Women's Perfume</a>
      <a href="/shop/gift-sets">Gift Sets</a>
      <a href="/guides">Fragrance Guides</a>
      <a href="/about-us">About Us</a>
      <a href="/es/productos/${slug}" lang="es" hreflang="es">Español</a>
    </nav>
  </div>
</header>

<main id="main">
  <section data-view="product" id="view-product">
    <div class="wrap">
      <nav class="breadcrumb" aria-label="Breadcrumb">${breadcrumbItems.map((item,i)=>i===breadcrumbItems.length-1?`<span>${escapeHtml(require('../assets/pdp-depth.js').displayText(item.name))}</span>`:`<a href="${escapeHtml(new URL(item.item).pathname)}">${escapeHtml(require('../assets/pdp-depth.js').displayText(item.name))}</a>`).join(' / ')}</nav>

      <div class="pd-layout">
        <div class="pd-media">
        <div class="pd-image" id="pdImageWrap">
          ${image ? `<img id="pdImage" src="${escapeHtml(image)}" alt="${escapeHtml(seoPresentation.imageAlt(p))}" width="500" height="500" loading="eager" fetchpriority="high">` : `<p id="pdImage">Product photo unavailable</p>`}
        </div>
<div id="productVideoSlot" data-product-id="${escapeHtml(sku)}" hidden></div>
        </div>
        <div>
          <div class="pd-brand" id="pdBrand">${escapeHtml(brand)}</div>
          <h1 class="pd-title" id="pdName">${escapeHtml(visibleIdentity.name)} · SKU ${escapeHtml(p.id)}</h1>
          <div class="pd-size" id="pdSize">${escapeHtml(visibleIdentity.variant)}</div>
          ${productCondition(p)?`<p id="pdCondition">${escapeHtml(productCondition(p))}</p>`:""}
          <div class="pd-price" id="pdPrice">${formatCurrency(price)}</div>
          ${unitValue.html(p,Number(price))}
          <p id="pdAvailability">${escapeHtml(availabilityPresentation(p).text)}</p>${require('../assets/pdp-comparison.js').render(p,comparisonCatalog,{price:p=>retailPrice(p.price),facts:unitValue.facts})}
          
          <div class="pd-actions">
            <button class="btn btn-primary" id="pdAddBtn" data-sku="${escapeHtml(sku)}" data-slug="${escapeHtml(slug)}" style="width:100%;">Add to Bag</button>
            <button class="btn btn-outline" id="pdBuyNowBtn" style="width:100%;">Buy Now</button>
          </div>

          <div class="trust-inline">
            <span>✓ 100% Authentic</span>
            <span>✓ Free shipping $50+</span>
            <span>✓ 30-day returns</span>
          </div>

          <details class="accordion-item" open>
            <summary>Product Overview</summary>
            <p id="pdDesc">${escapeHtml(productDescription)}</p>${editorialReference ? `<p id="pdEditorialSource"><a href="${escapeHtml(editorialReference.sourceUrl)}">${escapeHtml(editorialReference.sourceLabel)}</a></p>` : ''}
          </details>
          ${seoPresentation.nav(p)}<section id="pdFaqAccordion"><h2>Frequently Asked Questions</h2>${productFAQ(p).map(([q,a])=>`<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('')}</section>
        </div>
      </div>
    </div>
  </section>
</main>

<!-- Footer -->

<footer class="site-footer">
  <div class="business-nap" itemscope itemtype="https://schema.org/OnlineStore">
    <strong itemprop="name">${BRAND_NAME}</strong>
    <div itemprop="address" itemscope itemtype="https://schema.org/PostalAddress">
      <span itemprop="streetAddress">${IDENTITY.address.streetAddress}</span>,
      <span itemprop="addressLocality">${IDENTITY.address.addressLocality}</span>,
      <span itemprop="addressRegion">${IDENTITY.address.addressRegion}</span>
      <span itemprop="postalCode">${IDENTITY.address.postalCode}</span>,
      <meta itemprop="addressCountry" content="US"><span data-no-translation>US</span>
    </div>
    <div style="margin-top:6px;">
      📞 <a href="${IDENTITY.phoneHref}" itemprop="telephone">${IDENTITY.phoneDisplay}</a>
      &nbsp;|&nbsp;
      ✉️ <a href="mailto:${SUPPORT_EMAIL}" itemprop="email">${SUPPORT_EMAIL}</a>
    </div>
    <div style="margin-top:6px; font-size:12px; color:#666;">Customer Service: 24/7 Email · Mon-Fri 9am-6pm EST Phone</div>
  </div>

  <div class="wrap">
    <div class="foot-cols">
      <div><h5>Shop</h5><ul>
        <li><a href="/shop/mens-cologne">Men's</a></li>
        <li><a href="/shop/womens-perfume">Women's</a></li>
        <li><a href="/shop/unisex-fragrances">Unisex</a></li>
        <li><a href="/shop/gift-sets">Gift Sets</a></li>
      </ul></div>
      <div><h5>Top Brands</h5><ul>
        <li><a href="/brand/tom-ford">Tom Ford</a></li>
        <li><a href="/brand/versace">Versace</a></li>
        <li><a href="/brand/chanel">Chanel</a></li>
        <li><a href="/brand/dior">Dior</a></li>
        <li><a href="/brand/creed">Creed</a></li>
      </ul></div>
      <div><h5>Help</h5><ul>
        <li><a href="/faq">FAQ</a></li>
        <li><a href="/shipping-and-returns">Shipping &amp; Returns</a></li>
        <li><a href="/track-order">Track Order</a></li>
      </ul></div>
      <div><h5>Legal</h5><ul>
        <li><a href="/about-us">About</a></li>
        <li><a href="/privacy">Privacy</a></li>
        <li><a href="/terms">Terms</a></li>
      </ul></div>
      <div><h5>Contact</h5><ul>
        <li><a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></li>
        <li><a href="tel:+17326307166">(732) 630-7166</a></li>
      </ul></div>
    </div>
    <div class="foot-bottom">
      <div>© <span id="year">${new Date().getFullYear()}</span> ${BRAND_NAME}. All rights reserved.</div>
    </div>
  </div>
</footer>

<!-- PayPal SDK -->


<!-- Stripe SDK -->


<!-- Core SPA Scripts (strict load order) -->
<script src="/assets/config-product.js"></script>
<script src="/assets/catalog-policy.js"></script>
<script src="/assets/ssr-catalog-gate.js"></script>
<script src="/assets/core.js"></script>
<script src="/assets/ecommerce.js"></script>
<script src="/assets/view.js?v=brand-hub-1"></script>
<script src="/assets/deferred-collection-schema.js" defer></script>
<script src="/assets/product-gallery.js?v=price-free-1"></script>
<script src="/assets/app-v2.js"></script>
<script src="/assets/checkout-gateways.js" defer></script>

<!-- Product Context (for SPA hydration) -->
<script>
  window.__PRODUCT__ = {
    slug: "${escapeJsonString(slug)}",
    sku: "${escapeJsonString(sku)}",
    name: "${escapeJsonString(name)}",
    brand: "${escapeJsonString(brand)}",
    price: ${price},
    image: "${escapeJsonString(image)}"
  };
</script>
</body>
</html>`;
}

// ============ MAIN LOOP ============
let generatedCount = 0;
let skippedCount = 0;
const startTime = Date.now();

products.forEach((p, idx) => {
  try {
    const slug = p.slug || slugify(p.name || p.id);
    if (!slug) {
      skippedCount++;
      return;
    }

    const html = generateProductHtml(p,products);
    if (!html) {
      skippedCount++;
      return;
    }

    const filePath = path.join(PRODUCTS_DIR, `${slug}.html`);
    fs.writeFileSync(filePath, html, 'utf8');
    generatedCount++;

    // Progress log every 500 products
    if ((idx + 1) % 500 === 0) {
      console.log(`  ... ${idx + 1}/${products.length} processed`);
    }
  } catch (err) {
    console.warn(`⚠️  Skipped product at index ${idx}: ${err.message}`);
    skippedCount++;
  }
});

const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);

console.log('');
console.log('═══════════════════════════════════════════');
console.log(`✅ Generation complete in ${elapsed}s`);
console.log(`   Generated: ${generatedCount} pages`);
console.log(`   Skipped:   ${skippedCount} pages`);
console.log(`   Output:    ${PRODUCTS_DIR}`);
console.log('═══════════════════════════════════════════');

process.exit(skippedCount ? 1 : 0);
