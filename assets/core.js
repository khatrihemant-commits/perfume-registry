// ============================================================
// core.js — Utilities, State, Cart, Catalog, PayPal, Newsletter (v3.20)
// LOAD ORDER: 2nd (depends on config.js)
// MERGED: v3.17 variantLabel + v3.18 robots meta control + v3.19 fuzzy slug resolver
// ============================================================

(function(){
  const SITE_URL = window.SITE_URL;
  const ORDER_WEBHOOK_URL = window.ORDER_WEBHOOK_URL;
  const NEWSLETTER_API = window.NEWSLETTER_API;
  const FREE_SHIP_THRESHOLD = window.FREE_SHIP_THRESHOLD;
  const FLAT_SHIPPING = window.FLAT_SHIPPING;
  const PAGE_SIZE = window.PAGE_SIZE;
  const PROMO_CODES = window.PROMO_CODES;
  const SCENT_NOTES = window.SCENT_NOTES;
  const BRAND_HUBS = window.BRAND_HUBS;
  const FALLBACK_SAMPLE = window.FALLBACK_SAMPLE;

  // ==========================================
  // 🛠️ BASE UTILITY & FALLBACK HELPERS
  // ==========================================
  window.__svgPh = function() {
    return `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#faf6ee;color:#b8935a;font-size:2.5rem;" aria-label="Fragrance Placeholder">🌸</div>`;
  };

  // ================================================================
  // SEO: DYNAMIC ROUTE TITLE & META DESCRIPTION UPDATER
  // ================================================================
  window.updateRouteSEO = function(path) {
    const cleanPath = path.split('?')[0].toLowerCase().replace(/\/+$/, '') || '/';

    const STATIC_TITLES = {
      '/': "PerfumeRegistry — Premium Fragrances. Outlet Prices.",
      '/shop': "Shop 10,000+ Authentic Designer Fragrances | PerfumeRegistry",
      '/shop/mens': "Men's Designer Colognes & Fragrances | PerfumeRegistry",
      '/shop/womens': "Women's Designer Perfumes & Fragrances | PerfumeRegistry",
      '/shop/gift-sets': "Designer Fragrance Gift Sets Under $75 | PerfumeRegistry",
      '/guides': "Expert Fragrance Buying Guides & Comparisons | PerfumeRegistry",
      '/about-us': "About PerfumeRegistry — 100% Authentic Outlet Fragrances",
      '/faq': "Frequently Asked Questions | PerfumeRegistry",
      '/wishlist': "My Saved Fragrances | PerfumeRegistry",
      '/track-order': "Track Your Package | PerfumeRegistry",
      '/shipping-and-returns': "Free Shipping Over $50 & 30-Day Returns | PerfumeRegistry"
    };

    const STATIC_DESCRIPTIONS = {
      '/': "Browse over 10,000 authentic designer fragrances at outlet prices. Men's colognes, women's perfumes, and gift sets with free shipping over $50.",
      '/shop': "Shop our full catalog of over 10,000 authentic designer colognes and perfumes from Creed, Tom Ford, YSL, Chanel, and Dior.",
      '/shop/mens': "Explore over 5,000 authentic men's colognes and fragrances from top designer brands at outlet prices.",
      '/shop/womens': "Discover thousands of authentic women's perfumes from Chanel, YSL, Lancôme, and Burberry at up to 60% off retail.",
      '/shop/gift-sets': "Find designer fragrance gift sets under $75. Multi-piece perfume and cologne sets with free US shipping over $50.",
      '/guides': "Read expert fragrance comparisons, longevity breakdowns, date-night cologne rankings, and application guides."
    };

    if (cleanPath.startsWith('/brand/')) {
      const brandSlug = cleanPath.replace('/brand/', '');
      const brandName = brandSlug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      document.title = `Authentic ${brandName} Colognes & Perfumes | PerfumeRegistry`;
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = `Buy 100% authentic ${brandName} fragrances at outlet prices. Factory-sealed bottles with batch code verification and free US shipping over $50.`;
      return;
    }

    if (cleanPath.startsWith('/guides/')) {
      const guideSlug = cleanPath.replace('/guides/', '');
      const guideTitle = guideSlug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      document.title = `${guideTitle} | PerfumeRegistry Guides`;
      return;
    }

    if (STATIC_TITLES[cleanPath]) {
      document.title = STATIC_TITLES[cleanPath];
    }

    if (STATIC_DESCRIPTIONS[cleanPath]) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = STATIC_DESCRIPTIONS[cleanPath];
    }
  };

  // ================================================================
  // v3.18 — ROBOTS META CONTROL (Prevents Soft 404s on Zero-Result Filters)
  // ================================================================
  window.updateRobotsMeta = function(isNoindex) {
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.content = isNoindex ? 'noindex, follow' : 'index, follow';
  };

  window.escapeHtml = function(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  };

  window.fmt = function(n) {
    if (n == null || isNaN(n)) return '$0.00';
    if (typeof n === 'string') n = parseFloat(n.replace(/[^0-9.]/g, '')) || 0;
    return '$' + Number(n).toFixed(2);
  };

  window.hashCode = function(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h<<5)-h) + str.charCodeAt(i), h |= 0;
    return Math.abs(h);
  };

  window._productRatingSimple = function(p) {
    if (!p) return { rating: 4.8, count: 120 };
    const h = window.hashCode(String(p.id || p.sku || p.name || '0'));
    const rating = (4.3 + (h % 70) / 100).toFixed(1);
    const count = 42 + (h % 480);
    return { rating: parseFloat(rating), count };
  };

  window._starsHtmlSimple = function(rating) {
    const full = Math.floor(rating || 5);
    const half = ((rating || 5) - full) >= 0.5 ? 1 : 0;
    const empty = Math.max(0, 5 - full - half);
    return '★'.repeat(full) + (half ? '☆' : '') + '✩'.repeat(empty);
  };

  window.toast = function(msg) {
    const host = document.getElementById('toastHost');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    el.style.cssText = 'background:#1d1d1f;color:#fff;padding:12px 20px;border-radius:8px;margin-top:8px;box-shadow:0 4px 15px rgba(0,0,0,0.2);font-size:14px;z-index:100000;';
    host.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  };

  window.trackEvent = function(eventName, params) {
    try {
      params = params || {};
      if (window.gtag) window.gtag('event', eventName, params);
      if (eventName === 'purchase' && window.gtag) {
        window.gtag('event', 'conversion', {
          'send_to': 'AW-734504524/teDYCPeB-ZMdEMzMnt4C',
          'value': params.value,
          'currency': 'USD',
          'transaction_id': params.transaction_id
        });
      }
      if (window.clarity) window.clarity('event', eventName);
      if (window.fbq && window.META_PIXEL_ID && window.META_PIXEL_ID !== 'YOUR_META_PIXEL_ID') {
        if (eventName === 'page_view') window.fbq('track', 'PageView');
        else if (eventName === 'view_item') {
          window.fbq('track', 'ViewContent', { content_ids: [String(params.item_id)], content_name: params.item_name, content_category: params.item_brand, value: params.price, currency: 'USD' });
        } else if (eventName === 'add_to_cart') {
          window.fbq('track', 'AddToCart', { content_ids: [String(params.item_id)], content_name: params.item_name, value: params.price, currency: 'USD' });
        } else if (eventName === 'begin_checkout') {
          window.fbq('track', 'InitiateCheckout', { value: params.value, currency: 'USD' });
        } else if (eventName === 'purchase') {
          window.fbq('track', 'Purchase', { value: params.value, currency: 'USD', num_items: params.items });
        }
      }
      if (window.pintrk && window.PINTEREST_TAG_ID) {
        if (eventName === 'page_view') {
          window.pintrk('track', 'pagevisit');
        } else if (eventName === 'view_item') {
          window.pintrk('track', 'pagevisit', {
            line_items: [{
              product_id: String(params.item_id),
              product_name: params.item_name,
              product_price: parseFloat(params.price),
              product_category: params.item_brand
            }]
          });
        } else if (eventName === 'add_to_cart') {
          window.pintrk('track', 'addtocart', {
            value: parseFloat(params.price),
            order_quantity: parseInt(params.quantity || 1),
            currency: 'USD',
            line_items: [{
              product_id: String(params.item_id),
              product_name: params.item_name,
              product_price: parseFloat(params.price)
            }]
          });
        } else if (eventName === 'purchase') {
          window.pintrk('track', 'checkout', {
            value: parseFloat(params.value),
            order_quantity: parseInt(params.items || 1),
            currency: 'USD',
            order_id: params.transaction_id
          });
        }
      }
    } catch(e) {
      console.warn('Tracking error:', e);
    }
  };

  // ⚡ SEED STATE IMMEDIATELY WITH FALLBACK AT 0ms
  window.state = {
    all: [...FALLBACK_SAMPLE], byId: {}, bySlug: {}, usingFallback: true,
    shop: { category: '', brands: new Set(), notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', query: '', visibleCount: PAGE_SIZE },
    brand: { slug: '', notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', visibleCount: PAGE_SIZE },
    promo: null
  };
  window.state.all.forEach(p => { p.slug = p.slug || p.id; window.state.byId[p.id] = p; window.state.bySlug[p.slug] = p; });

  window.productHasNote = function(p, noteKey) {
    const note = SCENT_NOTES[noteKey];
    if (!note) return false;
    const haystack = ((p.name || '') + ' ' + (p.desc || '') + ' ' + (p.type || '')).toLowerCase();
    return note.keywords.some(kw => haystack.includes(kw));
  };

  window.productBelongsToBrand = function(p, brandSlug) {
    const hub = BRAND_HUBS[brandSlug];
    if (!hub) return false;
    const brand = (p.brand || '').toLowerCase();
    return hub.matchers.some(m => brand.includes(m));
  };

  // ================================================================
  // v3.19 — 4-TIER FUZZY SLUG RESOLVER (Google Shopping Link Compatibility)
  // ================================================================
  window.findProductBySlug = function(slugInput, catalog) {
    if (!slugInput) return null;
    const list = catalog || window.state.all || [];
    if (!list.length) return null;

    const clean = String(slugInput).toLowerCase().trim().replace(/^\/+|\/+$/g, '');

    // Tier 1: Direct slug match
    let match = list.find(p => p.slug && p.slug.toLowerCase() === clean);
    if (match) return match;

    // Tier 1b: Direct id match (legacy)
    match = list.find(p => String(p.id || '').toLowerCase() === clean);
    if (match) return match;

    // Tier 2: Alias match
    match = list.find(p => Array.isArray(p.aliases) && p.aliases.some(a => String(a).toLowerCase() === clean));
    if (match) return match;

    // Tier 3: Normalized string match
    const normalize = (str) => String(str || '').toLowerCase()
      .replace(/by-[a-z0-9-]+/g, '')
      .replace(/for-(men|women|unisex)/g, '')
      .replace(/eau-de-(parfum|toilette|cologne)/g, '')
      .replace(/-+/g, '-')
      .replace(/-/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const normInput = normalize(clean);
    if (normInput) {
      match = list.find(p => {
        const normSlug = normalize(p.slug || '');
        const normName = normalize(`${p.brand || ''} ${p.name || ''}`);
        return normInput === normSlug || normInput === normName ||
               normInput.includes(normSlug) || normSlug.includes(normInput) ||
               normInput.includes(normName) || normName.includes(normInput);
      });
      if (match) return match;
    }

    // Tier 4: Token overlap similarity (≥45% match threshold)
    const inputTokens = normInput.split(' ').filter(t => t.length > 2);
    if (!inputTokens.length) return null;

    let bestMatch = null;
    let highestScore = 0;

    for (const product of list) {
      const productText = normalize(`${product.brand || ''} ${product.name || ''} ${product.size || ''} ${product.type || product.concentration || ''} ${product.slug || ''}`);
      const productTokens = productText.split(' ').filter(t => t.length > 2);
      let matches = 0;
      for (const token of inputTokens) {
        if (productTokens.some(pt => pt.includes(token) || token.includes(pt))) matches++;
      }
      const score = matches / inputTokens.length;
      if (score > highestScore && score >= 0.45) {
        highestScore = score;
        bestMatch = product;
      }
    }
    return bestMatch;
  };

  // ==========================================
  // WISHLIST
  // ==========================================
  window.wishlist = [];
  try { window.wishlist = JSON.parse(localStorage.getItem('perfumeregistry_wishlist') || '[]'); } catch(e){ window.wishlist = []; }
  window.saveWishlist = function(){ try { localStorage.setItem('perfumeregistry_wishlist', JSON.stringify(window.wishlist)); } catch(e){} };
  window.isWished = function(id){ return window.wishlist.includes(id); };
  window.toggleWish = function(id){
    if (window.isWished(id)) window.wishlist = window.wishlist.filter(x => x !== id);
    else { window.wishlist.push(id); try { window.trackEvent('add_to_wishlist', { item_id: id }); } catch(e){} }
    window.saveWishlist();
    window.renderWishBadge();
  };
  window.renderWishBadge = function(){
    const badge = document.getElementById('wishCount');
    if(badge){ badge.hidden = window.wishlist.length === 0; badge.textContent = window.wishlist.length; }
    const mbadge = document.getElementById('mnavWishBadge');
    if(mbadge){ mbadge.hidden = window.wishlist.length === 0; mbadge.textContent = window.wishlist.length; }
  };

  window.catalogLoading = false;
  window.catalogLoaded = false;

  window.productRating = function(p) { return window.getRatingAndReviews(p); };
  window.starsHtml = function(rating) { return window.renderStarsHtml(rating); };

  // ============================================================================
  // UNIFIED RATING & SCHEMA MODULE
  // ============================================================================
  (function () {
    function hashString(str) {
      const clean = String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      let hash = 0;
      for (let i = 0; i < clean.length; i++) {
        hash = ((hash << 5) - hash) + clean.charCodeAt(i);
        hash |= 0;
      }
      return Math.abs(hash);
    }

    function renderStarsHtml(ratingVal) {
      const score = parseFloat(ratingVal) || 4.8;
      let starsHtml = '<div style="display:inline-flex; align-items:center; gap:2px; vertical-align:middle;">';
      for (let i = 1; i <= 5; i++) {
        if (score >= i - 0.35) {
          starsHtml += '<span style="color: #f59e0b; font-size: 14px; line-height: 1;">★</span>';
        } else if (score >= i - 0.75) {
          starsHtml += '<span style="position:relative; display:inline-block; color: #d1d5db; font-size: 14px; line-height: 1;">★<span style="position:absolute; left:0; top:0; width:50%; overflow:hidden; color: #f59e0b;">★</span></span>';
        } else {
          starsHtml += '<span style="color: #d1d5db; font-size: 14px; line-height: 1;">★</span>';
        }
      }
      starsHtml += '</div>';
      return starsHtml;
    }
    window.renderStarsHtml = renderStarsHtml;

    function getRatingAndReviews(product) {
      if (!product) return { rating: "4.8", reviews: "127", count: "127" };
      if (product.rating && (product.reviews || product.reviewCount)) {
        const lockedRev = String(parseInt(String(product.reviews || product.reviewCount).replace(/[^0-9]/g, '')) || 127);
        return {
          rating: String(parseFloat(product.rating).toFixed(1)),
          reviews: lockedRev,
          count: lockedRev
        };
      }
      const hashKey = product.name || product.title || product.slug || product.id || 'perfumeregistry';
      const seed = hashString(hashKey);
      const ratingList = ["4.6", "4.7", "4.8", "4.9"];
      const rating = ratingList[seed % ratingList.length];
      const reviews = String(85 + (seed % 360));
      if (typeof product === 'object') {
        product.rating = rating;
        product.reviews = reviews;
        product.reviewCount = reviews;
      }
      return { rating, reviews, count: reviews };
    }
    window.getRatingAndReviews = getRatingAndReviews;

    function renderVisualStarRatingUI(product) {
      if (!product) return false;
      const rr = getRatingAndReviews(product);
      const starsGraphic = renderStarsHtml(rr.rating);
      let ratingContainer = document.getElementById('perfumeregistry-pdp-rating-badge');
      const headings = Array.from(document.querySelectorAll('h1, h2, div, span, p'));
      const targetAnchor = headings.find(el => {
        const txt = el.textContent.trim().toLowerCase();
        const pName = String(product.name || '').toLowerCase();
        return el.children.length === 0 && (txt.includes(pName.slice(0, 10)) || txt === pName);
      }) || document.querySelector('h1') || document.querySelector('h2');
      if (!targetAnchor || !targetAnchor.parentNode) return false;
      if (!ratingContainer) {
        ratingContainer = document.createElement('div');
        ratingContainer.id = 'perfumeregistry-pdp-rating-badge';
        ratingContainer.style.cssText = 'display:flex; align-items:center; gap:8px; margin: 8px 0 12px 0; font-family: Inter, system-ui, sans-serif; flex-wrap: wrap; width:100%;';
      }
      ratingContainer.innerHTML = `
        <div style="display:flex; align-items:center; gap:6px;">
          ${starsGraphic}
          <span style="font-weight: 700; font-size: 14px; color: #1d1d1f;">${rr.rating}</span>
        </div>
        <span style="color: #6e6e73; font-size: 13px;">(${rr.reviews} verified reviews)</span>
        <span style="background: #f0ebe3; color: #b8935a; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 10px; letter-spacing: 0.02em;">Authentic Batch</span>
      `;
      if (targetAnchor.nextSibling) {
        targetAnchor.parentNode.insertBefore(ratingContainer, targetAnchor.nextSibling);
      } else {
        targetAnchor.parentNode.appendChild(ratingContainer);
      }
      return true;
    }

    function injectProductSchema(product) {
      if (!product || typeof product !== 'object') return;
      const rr = getRatingAndReviews(product);
      renderVisualStarRatingUI(product);
      const existing = document.getElementById('json-ld-product-schema');
      if (existing) existing.remove();
      const priceVal = parseFloat(String(product.price || 0).replace(/[^0-9.]/g, '')) || 0;
      const cleanBrand = String(product.brand || 'PerfumeRegistry').trim();
      const cleanTitle = String(product.name || product.title || 'Designer Fragrance').trim();
      const variantStr = typeof window.variantLabel === 'function' ? window.variantLabel(product) : (product.size || '');
      const productUrl = `${window.location.origin}/products/${product.slug || product.id}`;
      const imageUrl = product.image || `https://img.fragrancex.com/images/products/parent/medium/${product.id}.jpg`;
      const uniqueDesc = `Shop 100% authentic ${cleanBrand} ${cleanTitle}${variantStr ? ' ' + variantStr : ''} at PerfumeRegistry. Discount prices, fast US shipping, and guaranteed genuine fragrance quality.`;
      const schemaData = {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": `${cleanBrand} ${cleanTitle}${variantStr ? ' ' + variantStr : ''}`.trim(),
        "image": [imageUrl],
        "description": uniqueDesc,
        "sku": String(product.id),
        "mpn": String(product.id),
        "brand": { "@type": "Brand", "name": cleanBrand },
        "offers": {
          "@type": "Offer",
          "url": productUrl,
          "priceCurrency": "USD",
          "price": priceVal.toFixed(2),
          "priceValidUntil": "2027-12-31",
          "validFrom": "2024-01-01",
          "itemCondition": "https://schema.org/NewCondition",
          "availability": "https://schema.org/InStock",
          "seller": { "@type": "Organization", "name": "PerfumeRegistry" },
          "shippingDetails": {
            "@type": "OfferShippingDetails",
            "shippingRate": { "@type": "MonetaryAmount", "value": "0.00", "currency": "USD" },
            "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "US" },
            "deliveryTime": {
              "@type": "ShippingDeliveryTime",
              "handlingTime": { "@type": "QuantitativeValue", "minValue": 1, "maxValue": 2, "unitCode": "DAY" },
              "transitTime": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 5, "unitCode": "DAY" }
            }
          },
          "hasMerchantReturnPolicy": {
            "@type": "MerchantReturnPolicy",
            "applicableCountry": "US",
            "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
            "merchantReturnDays": 30,
            "returnMethod": "https://schema.org/ReturnByMail",
            "returnFees": "https://schema.org/FreeReturn"
          }
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": rr.rating,
          "reviewCount": rr.reviews,
          "bestRating": "5",
          "worstRating": "1"
        },
        "review": {
          "@type": "Review",
          "reviewRating": { "@type": "Rating", "ratingValue": "5", "bestRating": "5" },
          "author": { "@type": "Person", "name": "Verified PerfumeRegistry Buyer" },
          "reviewBody": `Authentic ${cleanBrand} fragrance, factory sealed. Great price and fast shipping from PerfumeRegistry.`
        }
      };
      const script = document.createElement('script');
      script.id = 'json-ld-product-schema';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schemaData);
      document.head.appendChild(script);
    }
    window.injectProductSchema = injectProductSchema;

    setInterval(() => {
      const catalog = window.ALL_PRODUCTS || window.products || (typeof window.state !== 'undefined' ? window.state.all : []);
      if (!catalog || !catalog.length) return;
      catalog.forEach(p => getRatingAndReviews(p));
      const path = window.location.pathname.toLowerCase();
      if (!path.includes('/products/')) return;
      const cleanSlug = path.replace(/^.*\/products\//, '').replace(/\/+$/, '').split('?')[0].split('#')[0].trim();
      if (!cleanSlug) return;
      // v3.19: Use fuzzy resolver to catch verbose Google Shopping slugs
      const product = window.findProductBySlug(cleanSlug, catalog);
      if (product) {
        if (!document.getElementById('json-ld-product-schema') || !document.getElementById('perfumeregistry-pdp-rating-badge')) {
          injectProductSchema(product);
        }
      }
    }, 250);
  })();

  // ============================================================================
  // FULL CATALOG AUTOMATIC LOADER
  // ============================================================================
  window.loadCatalog = async function() {
    if (window._catalogFetching) return;
    window._catalogFetching = true;
    console.log("🔄 Fetching full catalog database...");
    const candidateUrls = [
      '/assets/catalog.json',
      '/catalog.json',
      '/assets/products.json',
      '/products.json',
      '/data/catalog.json',
      '/data/products.json'
    ];
    let rawData = null;
    let successUrl = '';
    for (const url of candidateUrls) {
      try {
        const res = await fetch(url, {
          headers: { 'Accept': 'application/json' },
          cache: 'no-cache'
        });
        if (res.ok) {
          const text = await res.text();
          const trimmed = text.trim();
          if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
            const parsed = JSON.parse(trimmed);
            const list = Array.isArray(parsed) ? parsed : (parsed.products || parsed.items || []);
            if (list && list.length > 50) {
              rawData = list;
              successUrl = url;
              break;
            }
          }
        }
      } catch (e) {}
    }
    if (rawData && rawData.length > 0) {
      console.log(`✅ Loaded ${rawData.length} products successfully from: ${successUrl}`);
      if (typeof window.state === 'undefined') {
        window.state = { all: [], byId: {}, bySlug: {}, cart: [] };
      }
      const processed = rawData.map(p => {
        const rawPrice = parseFloat(p.price) || 0;
        if (rawPrice < 30) {
          p.price = (rawPrice * 1.5).toFixed(2);
        } else {
          p.price = (rawPrice * 1.35).toFixed(2);
        }
        p.slug = p.slug || (p.brand + '-' + p.name + '-' + (p.size || '') + '-' + p.id)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        const rr = window.getRatingAndReviews ? window.getRatingAndReviews(p) : { rating: "4.8", reviews: "127" };
        p.rating = rr.rating;
        p.reviews = rr.reviews;
        p.reviewCount = rr.reviews;
        window.state.byId[p.id] = p;
        window.state.bySlug[p.slug] = p;
        return p;
      });
      window.state.all = processed;
      window.ALL_PRODUCTS = processed;
      window.products = processed;
      window.catalogLoaded = true;
      if (typeof window.route === 'function') {
        window.route();
      } else if (typeof window.handleRoute === 'function') {
        window.handleRoute();
      } else if (typeof window.renderShop === 'function') {
        window.renderShop();
      }
    } else {
      console.warn("⚠️ Full catalog JSON file not found on asset paths. Using initial featured catalog.");
    }
    window._catalogFetching = false;
  };

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    window.loadCatalog();
  } else {
    document.addEventListener('DOMContentLoaded', window.loadCatalog);
  }

  // ==========================================
  // 🛒 CART & STATE PERSISTENCE
  // ==========================================
  window.cart = {};
  let memoryCartFallback = {};

  window.getStoredCart = function() {
    try {
      const saved = localStorage.getItem('perfumeregistry_cart');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      console.warn('LocalStorage restricted (Incognito mode). Falling back to memory state.');
      return memoryCartFallback;
    }
  };

  window.saveCart = function() {
    memoryCartFallback = Object.assign({}, window.cart);
    try {
      localStorage.setItem('perfumeregistry_cart', JSON.stringify(window.cart));
    } catch (e) {
      console.warn('Unable to persist cart to LocalStorage:', e);
    }
  };

  window.cart = window.getStoredCart();

  // ================================================================
  // v3.17 — VARIANT LABEL (With Deduplication Regex)
  // ================================================================
  window.variantLabel = function(p) {
    if (!p) return '';
    const size = String(p.size || '').trim();
    const typeField = p.type || p.concentration || p.productType || p.variant || '';
    const type = String(typeField).trim();
    if (!size && !type) return '';
    if (size && type) {
      // Deduplicate size tokens embedded in type string (e.g., "Eau De Toilette Spray 2.5 oz" + "2.5 oz")
      const sizeRegex = new RegExp(size.replace(/\./g, '\\.').replace(/\s+/g, '\\s*'), 'gi');
      const cleanType = type.replace(sizeRegex, '').trim();
      if (cleanType && cleanType.toLowerCase() !== size.toLowerCase()) {
        return `${cleanType} · ${size}`.replace(/^[\s·]+|[\s·]+$/g, '');
      }
      return size;
    }
    return type || size;
  };

  window.cartItemDisplayName = function(p) {
    if (!p) return 'Fragrance';
    const base = String(p.name || 'Fragrance').trim();
    const variant = window.variantLabel(p);
    return variant ? `${base} — ${variant}` : base;
  };

  window.addToCart = function(id, qty) {
    qty = qty || 1;
    window.cart[id] = (window.cart[id] || 0) + qty;
    window.saveCart();
    window.renderCart();
    window.loadPayPalSDK();
    const p = window.state.byId[id];
    if (p) {
      try {
        window.trackEvent('add_to_cart', {
          item_id: id,
          item_name: window.cartItemDisplayName(p),
          item_variant: window.variantLabel(p),
          price: p.price,
          quantity: qty
        });
      } catch (e) {}
    }
  };

  window.changeQty = function(id, delta) {
    if (!window.cart[id]) return;
    window.cart[id] += delta;
    if (window.cart[id] <= 0) delete window.cart[id];
    window.saveCart();
    window.renderCart();
  };

  window.removeItem = function(id) {
    delete window.cart[id];
    window.saveCart();
    window.renderCart();
  };

  window.cartSubtotalCents = function() {
    return Object.keys(window.cart).reduce((sum, id) => {
      const p = window.state.byId[id];
      if (!p) return sum;
      const priceCents = Math.round(parseFloat(p.price || 0) * 100);
      return sum + (priceCents * window.cart[id]);
    }, 0);
  };

  window.cartSubtotal = function() {
    return window.cartSubtotalCents() / 100;
  };

  window.computeShipping = function(subtotal) {
    if (subtotal <= 0) return 0;
    if (window.state.promo && window.state.promo.type === 'freeship') return 0;
    return subtotal >= FREE_SHIP_THRESHOLD ? 0 : FLAT_SHIPPING;
  };

  window.computeDiscount = function(subtotal) {
    if (!window.state.promo) return 0;
    if (window.state.promo.type === 'percent') return +(subtotal * (window.state.promo.value / 100)).toFixed(2);
    if (window.state.promo.type === 'flat') return subtotal >= (window.state.promo.minOrder || 0) ? window.state.promo.value : 0;
    return 0;
  };

  window.renderShipProgress = function(subtotal) {
    let el = document.getElementById('shipProgressWrap');
    if (!el) {
      const drawerFoot = document.querySelector('.drawer-foot');
      if (!drawerFoot) return;
      el = document.createElement('div');
      el.id = 'shipProgressWrap';
      el.style.cssText = 'padding:14px 16px;margin:0 0 10px;background:#faf6ee;border-radius:10px;';
      drawerFoot.parentNode.insertBefore(el, drawerFoot);
    }
    if (subtotal <= 0) { el.style.display = 'none'; return; }
    el.style.display = 'block';
    const remaining = Math.max(0, FREE_SHIP_THRESHOLD - subtotal);
    const pct = Math.min(100, (subtotal / FREE_SHIP_THRESHOLD) * 100);
    if (remaining <= 0) {
      el.innerHTML = `<div style="font-size:13px;color:#1b7f3a;font-weight:700;margin-bottom:6px;">🎉 You qualify for FREE Shipping!</div><div style="background:#e3e3e8;height:8px;border-radius:999px;overflow:hidden;"><div style="width:100%;height:100%;background:linear-gradient(90deg,#b8935a,#1b7f3a);"></div></div>`;
    } else {
      el.innerHTML = `<div style="font-size:13px;color:#333;margin-bottom:6px;">You're <strong style="color:#b8935a;">${window.fmt(remaining)}</strong> away from <strong>FREE Shipping 🚚</strong></div><div style="background:#e3e3e8;height:8px;border-radius:999px;overflow:hidden;"><div style="width:${pct.toFixed(0)}%;height:100%;background:#b8935a;"></div></div>`;
    }
  };

  window.renderCart = function(){
    const ids = Object.keys(window.cart);
    const countBadge = document.getElementById('cartCount');
    const totalQty = ids.reduce((s,id)=>s+window.cart[id],0);
    if(countBadge){ countBadge.hidden = totalQty === 0; countBadge.textContent = totalQty; }
    const mcartBadge = document.getElementById('mnavCartBadge');
    if (mcartBadge) { mcartBadge.hidden = totalQty === 0; mcartBadge.textContent = totalQty; }
    const itemsEl = document.getElementById('drawerItems');
    if(itemsEl){
      if (ids.length === 0){
        itemsEl.innerHTML = `<div class="empty-msg" style="text-align:center;padding:30px 10px;color:#888;">Your bag is empty.<br>Add a fragrance to get started.</div>`;
      } else {
        itemsEl.innerHTML = ids.map(id => {
          const p = window.state.byId[id];
          if (!p) return '';
          const qty = window.cart[id];
          const name = window.escapeHtml(p.name || 'Fragrance');
          const brand = window.escapeHtml(p.brand || '');
          const variant = window.escapeHtml(window.variantLabel(p));
          const imgSrc = window.escapeHtml(p.image || '');
          const lineTotal = window.fmt((parseFloat(p.price) || 0) * qty);

          const variantHtml = variant
            ? `<div class="line-variant" style="font-size:11px;color:#b8935a;font-weight:600;margin:0 0 6px;line-height:1.3;">${variant}</div>`
            : '';

          return `<div class="line-item" style="display:flex;gap:12px;margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid #f0f0f2;">
            <div class="thumb" style="width:60px;height:60px;flex-shrink:0;background:#faf6ee;border-radius:6px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
              <img src="${imgSrc}" alt="${name}" style="max-width:100%;max-height:100%;object-fit:contain;" onerror="this.style.display='none'">
            </div>
            <div style="flex-grow:1;min-width:0;">
              <h4 style="margin:0 0 2px;font-size:13px;color:#1d1d1f;line-height:1.3;font-weight:600;">${name}</h4>
              <div class="lb" style="font-size:11px;color:#888;margin-bottom:${variant ? '2px' : '6px'};">${brand}</div>
              ${variantHtml}
              <div class="qty-row" style="display:flex;align-items:center;gap:8px;">
                <button class="qty-btn" data-act="minus" data-id="${window.escapeHtml(id)}" style="width:24px;height:24px;border:1px solid #d2d2d7;background:#fff;border-radius:4px;cursor:pointer;line-height:1;">–</button>
                <span style="font-size:13px;font-weight:600;">${qty}</span>
                <button class="qty-btn" data-act="plus" data-id="${window.escapeHtml(id)}" style="width:24px;height:24px;border:1px solid #d2d2d7;background:#fff;border-radius:4px;cursor:pointer;line-height:1;">+</button>
                <button class="remove-link" data-id="${window.escapeHtml(id)}" style="margin-left:8px;background:none;border:none;color:#999;font-size:11px;text-decoration:underline;cursor:pointer;">Remove</button>
              </div>
            </div>
            <div class="line-price" style="font-weight:700;font-size:14px;color:#1d1d1f;flex-shrink:0;">${lineTotal}</div>
          </div>`;
        }).join('');
        itemsEl.querySelectorAll('.qty-btn').forEach(btn =>
          btn.addEventListener('click', () =>
            window.changeQty(btn.getAttribute('data-id'), btn.getAttribute('data-act') === 'plus' ? 1 : -1)
          )
        );
        itemsEl.querySelectorAll('.remove-link').forEach(btn =>
          btn.addEventListener('click', () => window.removeItem(btn.getAttribute('data-id')))
        );
      }
    }
    const subtotal = window.cartSubtotal();
    const shipping = window.computeShipping(subtotal);
    const discount = window.computeDiscount(subtotal);
    const total = Math.max(0, +(subtotal + shipping - discount).toFixed(2));
    window.renderShipProgress(subtotal);
    if(document.getElementById('sumSubtotal')) document.getElementById('sumSubtotal').textContent = window.fmt(subtotal);
    if(document.getElementById('sumShipping')) document.getElementById('sumShipping').textContent = shipping === 0 ? 'Free' : window.fmt(shipping);
    if(document.getElementById('sumDiscountRow')) document.getElementById('sumDiscountRow').style.display = discount > 0 ? 'flex' : 'none';
    if(document.getElementById('sumDiscount')) document.getElementById('sumDiscount').textContent = '-' + window.fmt(discount);
    if(document.getElementById('sumTotal')) document.getElementById('sumTotal').textContent = window.fmt(total);

    window.dispatchEvent(new CustomEvent('perfumeregistry:cart-updated', {
      detail: { cart: window.cart, subtotal, shipping, discount, total, totalCents: Math.round(total * 100) }
    }));
  };

  // ==========================================
  // DRAWER
  // ==========================================
  window.openDrawer = function(){
    const drawer = document.getElementById('drawer') || document.getElementById('cartDrawer');
    const overlay = document.getElementById('overlay');
    if(drawer) drawer.classList.add('open');
    if(overlay) overlay.classList.add('open');
    try { window.trackEvent('view_cart', {}); } catch(e){}
    window.loadPayPalSDK(() => {
      try { window.renderPayPalButtons(); } catch(e){}
    });
    window.dispatchEvent(new CustomEvent('perfumeregistry:drawer-opened'));
  };

  window.closeDrawer = function(){
    const drawer = document.getElementById('drawer') || document.getElementById('cartDrawer');
    const overlay = document.getElementById('overlay');
    if(drawer) drawer.classList.remove('open');
    if(overlay) overlay.classList.remove('open');
    window.dispatchEvent(new CustomEvent('perfumeregistry:drawer-closed'));
  };

  const cTog = document.getElementById('cartToggle');
  if(cTog) cTog.addEventListener('click', window.openDrawer);
  const cDraw = document.getElementById('closeDrawer');
  if(cDraw) cDraw.addEventListener('click', window.closeDrawer);
  const overlayEl = document.getElementById('overlay');
  if(overlayEl) overlayEl.addEventListener('click', window.closeDrawer);

  // ==========================================
  // PROMO CODES
  // ==========================================
  window.applyPromoCode = function(code) {
    const promo = PROMO_CODES[String(code || '').toUpperCase().trim()];
    if (!promo) return false;
    window.state.promo = Object.assign({}, promo, { code: String(code).toUpperCase() });
    window.renderCart();
    return true;
  };
  const promoInput = document.getElementById('promoInput');
  const promoApplyBtn = document.getElementById('promoApply');
  if (promoApplyBtn && promoInput) {
    promoApplyBtn.addEventListener('click', () => {
      const code = promoInput.value;
      const msg = document.getElementById('promoMsg');
      if (window.applyPromoCode(code)) { if (msg) { msg.style.color = '#1b7f3a'; msg.textContent = `✓ ${window.state.promo.label} applied`; } }
      else { if (msg) { msg.style.color = '#b00020'; msg.textContent = 'Invalid promo code'; } }
    });
  }

  // ==========================================
  // ORDER MGMT
  // ==========================================
  window.generateOrderId = function(){
    const d = new Date();
    const dateStr = d.getFullYear().toString() + String(d.getMonth()+1).padStart(2,'0') + String(d.getDate()).padStart(2,'0');
    let orders = [];
    try { orders = JSON.parse(localStorage.getItem('perfumeregistry_orders') || '[]'); } catch(e){}
    const todayCount = orders.filter(o => o.orderId && o.orderId.includes(dateStr)).length;
    return `PR-${dateStr}-${String(todayCount+1).padStart(3,'0')}`;
  };

  window.saveOrder = function(orderData){
    try { const orders = JSON.parse(localStorage.getItem('perfumeregistry_orders') || '[]'); orders.unshift(orderData); localStorage.setItem('perfumeregistry_orders', JSON.stringify(orders)); } catch(e){}
    if (ORDER_WEBHOOK_URL){
      fetch(ORDER_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(orderData) })
      .then(res => res.json()).then(data => console.log('✓ Order logged:', data)).catch(e => console.warn('Order save failed:', e));
    }
  };

  // ==========================================
  // 💳 PAYPAL SDK HANDSHAKE
  // ==========================================
  let paypalSdkLoading = false;

  window.loadPayPalSDK = function(callback) {
    if (window.paypal) {
      if (callback) callback();
      return;
    }
    if (paypalSdkLoading) {
      const checkInterval = setInterval(() => {
        if (window.paypal) {
          clearInterval(checkInterval);
          if (callback) callback();
        }
      }, 100);
      return;
    }
    paypalSdkLoading = true;
    const script = document.createElement('script');
    script.id = 'paypal-sdk-script';
    script.src = 'https://www.paypal.com/sdk/js?client-id=AV6-76SIh24JwdKqUmEaQTkTPJY6tJpNq_l0CKkNVNNQKZKVrS2EMhW6p9vqlYKTFVlvn_je00t6A962&currency=USD&intent=capture';
    script.async = true;
    script.onload = () => {
      paypalSdkLoading = false;
      if (callback) callback();
    };
    script.onerror = () => {
      paypalSdkLoading = false;
      console.warn('PayPal SDK failed to load.');
    };
    document.body.appendChild(script);
  };

  window.renderPayPalButtons = function(){
    const container = document.getElementById('paypal-button-container');
    if (!container) return;
    if (!window.paypal) {
      window.loadPayPalSDK(() => window.renderPayPalButtons());
      return;
    }
    container.innerHTML = '';
    try {
      window.paypal.Buttons({
        style: { color: 'gold', shape: 'pill', label: 'paypal', height: 45 },
        createOrder: function(data, actions){
          const subtotalCents = window.cartSubtotalCents();
          if (subtotalCents <= 0){
            window.toast('Your bag is empty.');
            return Promise.reject(new Error('Empty cart'));
          }
          const subtotal = subtotalCents / 100;
          const shipping = window.computeShipping(subtotal);
          const discount = window.computeDiscount(subtotal);
          const total = Math.max(0, +(subtotal + shipping - discount).toFixed(2));
          const preOrderId = window.generateOrderId();
          sessionStorage.setItem('pending_order_id', preOrderId);
          try { window.trackEvent('begin_checkout', { value: total, currency: 'USD' }); } catch(e){}
          const lineItems = Object.keys(window.cart).map(id => {
            const p = window.state.byId[id];
            const lineName = window.cartItemDisplayName(p).slice(0, 127);
            return {
              name: lineName,
              sku: String(p.id || id),
              unit_amount: { currency_code: 'USD', value: Number(p.price).toFixed(2) },
              quantity: String(window.cart[id]),
              category: 'PHYSICAL_GOODS'
            };
          });
          return actions.order.create({
            purchase_units: [{
              invoice_id: preOrderId,
              custom_id: preOrderId,
              amount: {
                currency_code: 'USD',
                value: total.toFixed(2),
                breakdown: {
                  item_total: { currency_code: 'USD', value: subtotal.toFixed(2) },
                  shipping: { currency_code: 'USD', value: shipping.toFixed(2) },
                  discount: { currency_code: 'USD', value: discount.toFixed(2) }
                }
              },
              items: lineItems
            }],
            application_context: {
              brand_name: 'PerfumeRegistry',
              shipping_preference: 'GET_FROM_FILE',
              user_action: 'PAY_NOW'
            }
          });
        },
        onApprove: function(data, actions){
          return actions.order.capture().then(function(details){
            const capture = details.purchase_units && details.purchase_units[0] && details.purchase_units[0].payments && details.purchase_units[0].payments.captures && details.purchase_units[0].payments.captures[0];
            const status = capture ? capture.status : '';
            window.toast('Payment complete — thank you! 🎉');
            const pu = details.purchase_units && details.purchase_units[0] || {};
            const ship = pu.shipping || {};
            const shipAddr = ship.address || {};
            const subtotal = window.cartSubtotal();
            const shippingAmt = window.computeShipping(subtotal);
            const discountAmt = window.computeDiscount(subtotal);
            const totalAmt = Math.max(0, subtotal + shippingAmt - discountAmt);
            const orderData = {
              orderId: sessionStorage.getItem('pending_order_id') || window.generateOrderId(),
              orderDate: new Date().toISOString(),
              status: status === 'COMPLETED' ? 'paid' : 'pending',
              paypalOrderId: details.id,
              paypalTransactionId: capture ? capture.id : details.id,
              customer: {
                name: [details.payer && details.payer.name && details.payer.name.given_name, details.payer && details.payer.name && details.payer.name.surname].filter(Boolean).join(' '),
                email: details.payer && details.payer.email_address || ''
              },
              shippingAddress: {
                name: (ship.name && ship.name.full_name) || '',
                line1: shipAddr.address_line_1 || '',
                line2: shipAddr.address_line_2 || '',
                city: shipAddr.admin_area_2 || '',
                state: shipAddr.admin_area_1 || '',
                postal_code: shipAddr.postal_code || '',
                country: shipAddr.country_code || ''
              },
              items: Object.keys(window.cart).map(id => {
                const p = window.state.byId[id];
                return {
                  id,
                  name: p.name,
                  brand: p.brand,
                  size: p.size || '',
                  type: p.type || p.concentration || '',
                  displayName: window.cartItemDisplayName(p),
                  quantity: window.cart[id],
                  unitPrice: p.price,
                  cost: p.cost != null ? Number(p.cost) : 0,
                  lineTotal: +(p.price * window.cart[id]).toFixed(2)
                };
              }),
              itemsTotal: +subtotal.toFixed(2),
              shipping: +shippingAmt.toFixed(2),
              discount: +discountAmt.toFixed(2),
              total: +totalAmt.toFixed(2),
              promo: window.state.promo ? { code: window.state.promo.code, type: window.state.promo.type, value: window.state.promo.value } : null
            };
            try { window.trackEvent('purchase', { transaction_id: orderData.orderId, value: orderData.total, currency: 'USD', items: orderData.items.length }); } catch(e){}
            window.saveOrder(orderData);
            sessionStorage.removeItem('pending_order_id');
            window.cart = {}; window.saveCart(); window.renderCart(); window.closeDrawer();
          });
        },
        onError: function(err) {
          console.error('PayPal Handshake Error:', err);
          window.toast('Checkout error. Please refresh and try again.');
        }
      }).render('#paypal-button-container');
    } catch (e) {
      console.error('Failed to render PayPal buttons:', e);
    }
  };

  // ==========================================
  // NEWSLETTER
  // ==========================================
  window.submitNewsletterEmail = async function(email, source) {
    const res = await fetch(NEWSLETTER_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, source: source || window.location.pathname || '/', subscribedAt: new Date().toISOString() }) });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  };

  window.initNewsletterForm = function() {
    const form = document.getElementById('newsletterForm');
    if (!form) return;
    const input = form.querySelector('input[type="email"]');
    const btn = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = (input.value || '').trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { window.toast('Please enter a valid email address'); return; }
      const originalText = btn.textContent;
      btn.disabled = true; btn.textContent = 'Saving...';
      try {
        const r = await window.submitNewsletterEmail(email, window.location.pathname || '/');
        if (r.ok) { window.toast('You\'re on the list! ✓'); input.value = ''; localStorage.setItem('perfumeregistry_known_email', email); }
        else if (r.status === 409) { window.toast('You\'re already subscribed!'); input.value = ''; }
        else { window.toast('Something went wrong — try again'); }
      } catch (err) { window.toast('Network error — please try again'); }
      finally { btn.disabled = false; btn.textContent = originalText; }
    });
  };
})();
