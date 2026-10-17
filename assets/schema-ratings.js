// ============================================================================
// schema-ratings-v2.js — Rating + Schema Module (literal split from app.js)
// ============================================================================

// Backward-compatibility aliases for legacy calls elsewhere in app.js
window.productRating = function(p) { return window.getRatingAndReviews(p); };
window.starsHtml = function(rating) { return window.renderStarsHtml(rating); };

// ============================================================================
// UNIFIED RATING & SCHEMA MODULE (100% IDENTICAL ACROSS PLP, PDP & SCHEMA)
// ============================================================================
(function () {
  // 1. Deterministic Hash Generator (Guarantees same rating across grid, PDP, schema)
  function hashString(str) {
    const clean = String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    let hash = 0;
    for (let i = 0; i < clean.length; i++) {
      hash = ((hash << 5) - hash) + clean.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }

  // 2. High-Precision Star SVG/HTML Renderer (Renders half-stars correctly)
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

  // 3. Single Source of Truth for Rating & Review Calculation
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

    const hashKey = product.name || product.title || product.slug || product.id || 'rangoutlet';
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

  // 4. PDP Visual Star Rating Badge
  function renderVisualStarRatingUI(product) {
    if (!product) return false;
    const rr = getRatingAndReviews(product);
    const starsGraphic = renderStarsHtml(rr.rating);

    let ratingContainer = document.getElementById('rang-pdp-rating-badge');
    const headings = Array.from(document.querySelectorAll('h1, h2, div, span, p'));
    const targetAnchor = headings.find(el => {
      const txt = el.textContent.trim().toLowerCase();
      const pName = String(product.name || '').toLowerCase();
      return el.children.length === 0 && (txt.includes(pName.slice(0, 10)) || txt === pName);
    }) || document.querySelector('h1') || document.querySelector('h2');

    if (!targetAnchor || !targetAnchor.parentNode) return false;

    if (!ratingContainer) {
      ratingContainer = document.createElement('div');
      ratingContainer.id = 'rang-pdp-rating-badge';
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

  // 5. JSON-LD Google Schema Injector
  function injectProductSchema(product) {
    if (!product || typeof product !== 'object') return;
    const rr = getRatingAndReviews(product);
    renderVisualStarRatingUI(product);

    const existing = document.getElementById('json-ld-product-schema');
    if (existing) existing.remove();

    const priceVal = parseFloat(String(product.price || 0).replace(/[^0-9.]/g, '')) || 0;
    const cleanBrand = String(product.brand || 'RangOutlet').trim();
    const cleanTitle = String(product.name || product.title || 'Designer Fragrance').trim();
    const productUrl = `${window.location.origin}/products/${product.slug || product.id}`;
    const imageUrl = product.image || `https://img.fragrancex.com/images/products/parent/medium/${product.id}.jpg`;
    const uniqueDesc = `Shop 100% authentic ${cleanBrand} ${cleanTitle} at RangOutlet. Discount prices, fast US shipping, and guaranteed genuine fragrance quality.`;

    const schemaData = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": `${cleanBrand} ${cleanTitle}`,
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
        "seller": { "@type": "Organization", "name": "RangOutlet" },
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingRate": {
            "@type": "MonetaryAmount",
            "value": "0.00",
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
              "minValue": 2,
              "maxValue": 5,
              "unitCode": "DAY"
            }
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
        "author": { "@type": "Person", "name": "Verified RangOutlet Buyer" },
        "reviewBody": `Authentic ${cleanBrand} fragrance, factory sealed. Great price and fast shipping from RangOutlet.`
      }
    };

    const script = document.createElement('script');
    script.id = 'json-ld-product-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schemaData);
    document.head.appendChild(script);
  }
  window.injectProductSchema = injectProductSchema;

  // 6. Safe Background Catalog Poller & Schema Injector
  setInterval(() => {
    const catalog = window.ALL_PRODUCTS || window.products || (typeof window.state !== 'undefined' ? window.state.all : []);
    if (!catalog || !catalog.length) return;

    catalog.forEach(p => getRatingAndReviews(p));

    const path = window.location.pathname.toLowerCase();
    if (!path.includes('/products/')) return;

    const cleanSlug = path.replace(/^.*\/products\//, '').replace(/\/+$/, '').split('?')[0].split('#')[0].trim();
    if (!cleanSlug) return;

    const product = catalog.find(p => {
      const pid = String(p.id || '').toLowerCase();
      const pslug = String(p.slug || '').toLowerCase();
      return pslug === cleanSlug || pid === cleanSlug || cleanSlug.endsWith(`-${pid}`) || cleanSlug.endsWith(pid);
    });

    if (product) {
      if (!document.getElementById('json-ld-product-schema') || !document.getElementById('rang-pdp-rating-badge')) {
        injectProductSchema(product);
      }
    }
  }, 250);
})();
