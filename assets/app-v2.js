/* ==========================================================================
   RANGOUTLET APP-V2.JS — SPA ROUTER, SCHEMA ENGINE & SEO OPTIMIZATION LAYER
   Dependencies: config.js → core.js → view.js → app-v2.js
   ========================================================================== */

/* ==========================================================================
   SECTION 1: CANONICAL URL ENGINE
   ========================================================================== */

/**
 * Updates absolute canonical link in document head.
 * Strips query parameters & fragments to eliminate faceted navigation duplicates.
 */
function updateCanonicalURL(pathname) {
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  const cleanPath = (pathname || '/').split('?')[0].split('#')[0];
  const absoluteUrl = `https://www.rangoutlet.com${cleanPath === '/' ? '' : cleanPath}`;
  canonical.setAttribute('href', absoluteUrl);
}
window.updateCanonicalURL = updateCanonicalURL;

/* ==========================================================================
   SECTION 2: VIEW REGISTRY
   ========================================================================== */

const VIEWS = [
  'home', 'shop', 'product', 'brands', 'brand',
  'guides', 'guide-detail', 'about', 'cart',
  'checkout', 'search', 'notfound'
];

/* ==========================================================================
   SECTION 3: VIEW SWITCHER ENGINE
   ========================================================================== */

window.showView = function (name) {
  // Schema cleanup for non-target views
  if (typeof window.clearProductSchema === 'function' && name !== 'product') window.clearProductSchema();
  if (name !== 'shop') {
    const bcScript = document.getElementById('ldCategoryBreadcrumb');
    if (bcScript) bcScript.remove();
  }
  if (typeof window.clearGuideSchema === 'function' && name !== 'guides' && name !== 'guide-detail') window.clearGuideSchema();
  if (typeof window.clearBrandSchema === 'function' && name !== 'brand') window.clearBrandSchema();

  // Dynamic 404 DOM Sanitization (Prevents Soft 404 Contamination)
  const notfoundWrap = document.getElementById('notfoundWrap');
  if (name === 'notfound') {
    if (notfoundWrap) {
      notfoundWrap.innerHTML = `
        <h1>Page Not Found</h1>
        <p>The page you are looking for does not exist or has moved.</p>
        <a href="/" class="btn btn-primary" onclick="event.preventDefault(); window.navigateTo('/');">Back to Home</a>
      `;
    }
  } else {
    if (notfoundWrap) notfoundWrap.innerHTML = '';
  }

  // Toggle view visibility & ARIA state
  VIEWS.forEach(v => {
    const el = document.getElementById('view-' + v);
    if (el) {
      const isTarget = (v === name);
      el.hidden = !isTarget;
      el.style.display = isTarget ? '' : 'none';
      if (!isTarget) {
        el.setAttribute('aria-hidden', 'true');
      } else {
        el.removeAttribute('aria-hidden');
      }
    }
  });

  window.scrollTo(0, 0);
  if (typeof window.updateMobileNavActive === 'function') {
    window.updateMobileNavActive();
  }
};

window.show404 = function () {
  window.showView('notfound');
};

/* ==========================================================================
   SECTION 4: SPA ROUTER & NAVIGATION
   ========================================================================== */

window.navigateTo = function (path) {
  window.history.pushState({}, '', path);
  window.handleRoute();
};

window.handleRoute = function () {
  const path = window.location.pathname;
  updateCanonicalURL(path);

  // Normalize home routes
  const homeRoutes = ['/', '', '/index.html', '/test-index', '/test-index.html'];
  if (homeRoutes.includes(path)) {
    window.showView('home');
    if (typeof window.renderHome === 'function') window.renderHome();
    return;
  }

  // Route patterns
  if (path.startsWith('/shop')) {
    window.showView('shop');
    if (typeof window.renderShop === 'function') window.renderShop();
    return;
  }

  if (path.startsWith('/product/')) {
    const productId = path.split('/product/')[1];
    window.showView('product');
    if (typeof window.renderProduct === 'function') window.renderProduct(productId);
    return;
  }

  if (path === '/brands') {
    window.showView('brands');
    if (typeof window.renderBrands === 'function') window.renderBrands();
    return;
  }

  if (path.startsWith('/brand/')) {
    const brandId = path.split('/brand/')[1];
    window.showView('brand');
    if (typeof window.renderBrandDetail === 'function') window.renderBrandDetail(brandId);
    return;
  }

  if (path === '/guides') {
    window.showView('guides');
    if (typeof window.renderGuides === 'function') window.renderGuides();
    return;
  }

  if (path.startsWith('/guide/')) {
    const guideId = path.split('/guide/')[1];
    window.showView('guide-detail');
    if (typeof window.renderGuideDetail === 'function') window.renderGuideDetail(guideId);
    return;
  }

  if (path === '/about') {
    window.showView('about');
    return;
  }

  if (path === '/cart') {
    window.showView('cart');
    if (typeof window.renderCart === 'function') window.renderCart();
    return;
  }

  if (path === '/checkout') {
    window.showView('checkout');
    if (typeof window.renderCheckout === 'function') window.renderCheckout();
    return;
  }

  if (path === '/search') {
    window.showView('search');
    if (typeof window.renderSearch === 'function') window.renderSearch();
    return;
  }

  // Fallback: 404
  window.show404();
};

window.addEventListener('popstate', window.handleRoute);

/* ==========================================================================
   SECTION 5: PRODUCT & OFFER SCHEMA ENGINE (GOOGLE SHOPPING COMPLIANT)
   ========================================================================== */

window.updateProductSchema = function (product) {
  if (!product) return;

  let schemaScript = document.getElementById('ldProductSchema');
  if (schemaScript) schemaScript.remove();

  const productPrice = parseFloat(product.price);
  const shippingRate = productPrice >= 50 ? 0.00 : 7.95;

  const productSchema = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": product.name,
    "image": [
      `https://www.rangoutlet.com${product.image || '/assets/images/placeholder.jpg'}`
    ],
    "description": product.description || `${product.name} by ${product.brand || 'RangOutlet'} — 100% Authentic Designer Fragrance.`,
    "sku": product.sku || `RO-${product.id}`,
    "mpn": product.mpn || `MPN-${product.id}`,
    "brand": {
      "@type": "Brand",
      "name": product.brand || "RangOutlet"
    },
    "offers": {
      "@type": "Offer",
      "url": `https://www.rangoutlet.com/product/${product.id}`,
      "priceCurrency": "USD",
      "price": productPrice.toFixed(2),
      "priceValidUntil": "2025-12-31",
      "itemCondition": "https://schema.org/NewCondition",
      "availability": product.inStock !== false
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      "seller": {
        "@type": "Organization",
        "name": "RangOutlet"
      },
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
        "shippingRate": {
          "@type": "MonetaryAmount",
          "value": shippingRate,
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
            "minValue": 0,
            "maxValue": 1,
            "unitCode": "DAY"
          },
          "transitTime": {
            "@type": "QuantitativeValue",
            "minValue": 2,
            "maxValue": 5,
            "unitCode": "DAY"
          }
        }
      }
    }
  };

  // Attach aggregateRating if available
  if (product.rating && product.reviewCount) {
    productSchema.aggregateRating = {
      "@type": "AggregateRating",
      "ratingValue": product.rating,
      "reviewCount": product.reviewCount
    };
  }

  schemaScript = document.createElement('script');
  schemaScript.id = 'ldProductSchema';
  schemaScript.type = 'application/ld+json';
  schemaScript.text = JSON.stringify(productSchema, null, 2);
  document.head.appendChild(schemaScript);
};

window.clearProductSchema = function () {
  const schemaScript = document.getElementById('ldProductSchema');
  if (schemaScript) schemaScript.remove();
};

/* ==========================================================================
   SECTION 6: CATEGORY BREADCRUMB SCHEMA
   ========================================================================== */

window.updateBreadcrumbSchema = function (breadcrumbs) {
  const existing = document.getElementById('ldCategoryBreadcrumb');
  if (existing) existing.remove();

  if (!breadcrumbs || !breadcrumbs.length) return;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbs.map((bc, idx) => ({
      "@type": "ListItem",
      "position": idx + 1,
      "name": bc.name,
      "item": `https://www.rangoutlet.com${bc.url}`
    }))
  };

  const script = document.createElement('script');
  script.id = 'ldCategoryBreadcrumb';
  script.type = 'application/ld+json';
  script.text = JSON.stringify(breadcrumbSchema, null, 2);
  document.head.appendChild(script);
};

/* ==========================================================================
   SECTION 7: BRAND SCHEMA
   ========================================================================== */

window.updateBrandSchema = function (brand) {
  if (!brand) return;
  let existing = document.getElementById('ldBrandSchema');
  if (existing) existing.remove();

  const brandSchema = {
    "@context": "https://schema.org",
    "@type": "Brand",
    "name": brand.name,
    "description": brand.description || `Shop authentic ${brand.name} fragrances at RangOutlet.`,
    "url": `https://www.rangoutlet.com/brand/${brand.id}`,
    "logo": brand.logo ? `https://www.rangoutlet.com${brand.logo}` : undefined
  };

  const script = document.createElement('script');
  script.id = 'ldBrandSchema';
  script.type = 'application/ld+json';
  script.text = JSON.stringify(brandSchema, null, 2);
  document.head.appendChild(script);
};

window.clearBrandSchema = function () {
  const existing = document.getElementById('ldBrandSchema');
  if (existing) existing.remove();
};

/* ==========================================================================
   SECTION 8: CONTENT HUB & HOWTO SCHEMA ENGINE
   ========================================================================== */

const GUIDE_LIBRARY = {
  'spot-fake-perfume': {
    title: 'How to Spot Fake Perfume: 7 Essential Verification Steps',
    description: 'Learn how to identify authentic luxury fragrances and spot counterfeit perfumes using packaging inspection, batch codes, scent longevity, and bottle construction.',
    publishDate: '2025-01-15',
    author: 'RangOutlet Fragrance Experts',
    steps: [
      { name: 'Inspect Cellophane Wrap & Packaging', text: 'Authentic designer boxes feature tight, flawless cellophane wrapping with precise heat-sealed seams and embossed typography. Counterfeits often have loose wrapping or crooked labels.' },
      { name: 'Verify the Batch Code', text: 'Cross-check the 4- to 6-digit batch code etched on the bottom of the bottle with the code printed on the box base. Mismatched or missing codes are red flags.' },
      { name: 'Check Cap & Atomizer Quality', text: 'Luxury perfume caps click snugly into place with heavy weight; atomizers produce a fine, uniform mist without leakage or sputtering.' },
      { name: 'Analyze Scent Pyramid Evolution', text: 'Counterfeits rely heavily on top notes that fade within minutes. Authentic perfumes evolve through top, heart, and base notes over 6-12 hours.' },
      { name: 'Examine Juice Color & Clarity', text: 'Genuine fragrances have precise, consistent coloring. Cloudy, bubbly, or unnaturally bright liquid indicates a fake.' },
      { name: 'Verify Retailer Authenticity', text: 'Purchase only from authorized retailers like RangOutlet with 100% authenticity guarantees and verified distributor relationships.' },
      { name: 'Compare Weight & Glass Quality', text: 'Authentic bottles use thick, heavy glass with flawless molding. Lightweight or thin bottles signal counterfeits.' }
    ]
  },
  'choose-fragrance-family': {
    title: 'How to Choose Your Perfect Fragrance Family',
    description: 'Discover the four main fragrance families — Floral, Woody, Fresh, and Oriental — and learn how to pick the one that matches your personality and lifestyle.',
    publishDate: '2025-01-20',
    author: 'RangOutlet Fragrance Experts',
    steps: [
      { name: 'Understand the Four Fragrance Families', text: 'Floral (romantic, feminine), Woody (warm, earthy), Fresh (clean, citrus), and Oriental (spicy, exotic) represent the core categories.' },
      { name: 'Match Scent to Occasion', text: 'Fresh notes suit daytime and office wear; Oriental and Woody families excel in evening and romantic settings.' },
      { name: 'Test on Skin, Not Paper', text: 'Fragrances interact uniquely with your body chemistry. Always test on your wrist and wait 30 minutes before judging.' },
      { name: 'Consider Seasonality', text: 'Light florals and citrus work best in spring/summer; heavier woods and ambers shine in fall/winter.' }
    ]
  }
};

window.renderGuideDetail = function (guideId) {
  const guide = GUIDE_LIBRARY[guideId];
  const wrap = document.getElementById('guideDetailWrap');
  if (!guide || !wrap) {
    if (wrap) wrap.innerHTML = '<h1>Guide Not Found</h1><p>The requested guide does not exist.</p>';
    return;
  }

  // Render HTML content
  const stepsHTML = guide.steps.map((step, idx) => `
    <div class="guide-step">
      <h3>Step ${idx + 1}: ${step.name}</h3>
      <p>${step.text}</p>
    </div>
  `).join('');

  wrap.innerHTML = `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/" onclick="event.preventDefault(); window.navigateTo('/');">Home</a> &rsaquo; 
      <a href="/guides" onclick="event.preventDefault(); window.navigateTo('/guides');">Guides</a> &rsaquo; 
      <span>${guide.title}</span>
    </nav>
    <article>
      <h1>${guide.title}</h1>
      <p class="guide-meta">By ${guide.author} • Published ${guide.publishDate}</p>
      <p class="guide-lead">${guide.description}</p>
      ${stepsHTML}
    </article>
  `;

  // Inject HowTo + Article JSON-LD Schema
  let guideSchemaScript = document.getElementById('ldGuideSchema');
  if (guideSchemaScript) guideSchemaScript.remove();

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": guide.title,
    "description": guide.description,
    "datePublished": guide.publishDate,
    "author": {
      "@type": "Organization",
      "name": guide.author
    },
    "step": guide.steps.map((step, idx) => ({
      "@type": "HowToStep",
      "position": idx + 1,
      "name": step.name,
      "itemListElement": [{
        "@type": "HowToDirection",
        "text": step.text
      }]
    }))
  };

  guideSchemaScript = document.createElement('script');
  guideSchemaScript.id = 'ldGuideSchema';
  guideSchemaScript.type = 'application/ld+json';
  guideSchemaScript.text = JSON.stringify(howToSchema, null, 2);
  document.head.appendChild(guideSchemaScript);
};

window.clearGuideSchema = function () {
  const guideSchemaScript = document.getElementById('ldGuideSchema');
  if (guideSchemaScript) guideSchemaScript.remove();
};

window.renderGuides = function () {
  const grid = document.getElementById('guidesGrid');
  if (!grid) return;

  grid.innerHTML = Object.entries(GUIDE_LIBRARY).map(([id, guide]) => `
    <article class="guide-card">
      <h2><a href="/guide/${id}" onclick="event.preventDefault(); window.navigateTo('/guide/${id}');">${guide.title}</a></h2>
      <p>${guide.description}</p>
      <p class="guide-meta">By ${guide.author} • ${guide.publishDate}</p>
      <a href="/guide/${id}" class="btn btn-outline" onclick="event.preventDefault(); window.navigateTo('/guide/${id}');">Read Guide</a>
    </article>
  `).join('');
};

/* ==========================================================================
   SECTION 9: FILTER & SORT HANDLERS (SHOP VIEW)
   ========================================================================== */

window.handleSortChange = function (sortValue) {
  if (typeof window.renderShop === 'function') {
    window.renderShop({ sort: sortValue });
  }
};

window.handleFilterChange = function () {
  const filters = {
    gender: Array.from(document.querySelectorAll('input[name="filter-gender"]:checked')).map(i => i.value),
    family: Array.from(document.querySelectorAll('input[name="filter-family"]:checked')).map(i => i.value),
    price: Array.from(document.querySelectorAll('input[name="filter-price"]:checked')).map(i => i.value)
  };
  if (typeof window.renderShop === 'function') {
    window.renderShop({ filters });
  }
};

window.resetShopFilters = function () {
  document.querySelectorAll('#shopSidebar input[type="checkbox"]').forEach(cb => cb.checked = false);
  if (typeof window.renderShop === 'function') window.renderShop();
};

/* ==========================================================================
   SECTION 10: UTILITY HELPERS
   ========================================================================== */

window.updateMobileNavActive = function () {
  const path = window.location.pathname;
  document.querySelectorAll('.main-nav a').forEach(link => {
    const href = link.getAttribute('href');
    if (href && path.startsWith(href) && href !== '/') {
      link.classList.add('active');
    } else if (href === '/' && path === '/') {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
};

/* ==========================================================================
   SECTION 11: BACK TO TOP BUTTON
   ========================================================================== */

(function initBackToTop() {
  const btn = document.getElementById('btnBackToTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ==========================================================================
   SECTION 12: APP BOOTSTRAP
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  // Set footer year
  const yearEl = document.getElementById('footerYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Initial route handling
  window.handleRoute();
});
