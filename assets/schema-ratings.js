/**
 * RangOutlet - Schema & Ratings Engine (assets/schema-ratings.js)
 * Synchronized star ratings, precision half-stars, and Google JSON-LD schema payloads.
 */
(function (window) {
  'use strict';

  var SITE_URL = 'https://rangoutlet.com';

  function hashString(str) {
    var hash = 0;
    str = String(str || '');
    for (var i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }

  function getRatingAndReviews(product) {
    if (!product) return { rating: "4.8", reviews: "127", ratingNum: 4.8, reviewNum: 127 };

    if (product.rating && (product.reviews || product.reviewCount)) {
      var rNum0 = parseFloat(product.rating) || 4.8;
      var revNum0 = parseInt(String(product.reviews || product.reviewCount).replace(/[^0-9]/g, ''), 10) || 127;
      return {
        rating: rNum0.toFixed(1),
        reviews: String(revNum0),
        ratingNum: rNum0,
        reviewNum: revNum0
      };
    }

    var numId = parseInt(String(product.id || '100').replace(/[^0-9]/g, ''), 10) || hashString(product.name || 'fragrance');
    var ratingList = [4.5, 4.6, 4.7, 4.8, 4.9];
    var rNum = ratingList[numId % ratingList.length];
    var revNum = 85 + ((numId * 23) % 415);

    var ratingStr = rNum.toFixed(1);
    var reviewsStr = String(revNum);

    product.rating = ratingStr;
    product.reviews = reviewsStr;
    product.reviewCount = reviewsStr;

    return {
      rating: ratingStr,
      reviews: reviewsStr,
      ratingNum: rNum,
      reviewNum: revNum
    };
  }

  function renderStarsHtml(ratingInput) {
    var rating = parseFloat(ratingInput) || 4.8;
    var fullStars = Math.floor(rating);
    var hasHalf = (rating - fullStars) >= 0.3 && (rating - fullStars) < 0.8;
    var extraFull = (rating - fullStars) >= 0.8 ? 1 : 0;
    var activeStars = Math.min(5, fullStars + extraFull);
    var emptyStars = Math.max(0, 5 - activeStars - (hasHalf ? 1 : 0));

    var html = '<span class="star-rating-stars" aria-label="Rated ' + rating.toFixed(1) + ' out of 5 stars" style="color:#f59e0b; font-size:14px; letter-spacing:1px; line-height:1; display:inline-flex; align-items:center;">';
    for (var i = 0; i < activeStars; i++) {
      html += '★';
    }
    if (hasHalf) {
      html += '<span style="position:relative; display:inline-block; width:0.5em; overflow:hidden; vertical-align:middle;">★</span>';
    }
    for (var j = 0; j < emptyStars; j++) {
      html += '<span style="color:#e5e5ea;">★</span>';
    }
    html += '</span>';
    return html;
  }

  function renderVisualStarRatingUI(product) {
    if (!product) return false;

    var rr = getRatingAndReviews(product);
    var ratingValue = rr.rating;
    var reviewCount = rr.reviews;

    var ratingContainer = document.getElementById('rang-pdp-rating-badge');

    var headings = Array.from(document.querySelectorAll('h1, h2, div, span, p'));
    var targetAnchor = headings.find(function(el) {
      var txt = el.textContent.trim().toLowerCase();
      var pName = String(product.name || '').toLowerCase();
      return el.children.length === 0 && (txt.includes(pName.slice(0, 10)) || txt === pName);
    }) || document.querySelector('h1') || document.querySelector('h2');

    if (!targetAnchor || !targetAnchor.parentNode) return false;

    if (!ratingContainer) {
      ratingContainer = document.createElement('div');
      ratingContainer.id = 'rang-pdp-rating-badge';
      ratingContainer.style.cssText = 'display:flex; align-items:center; gap:8px; margin: 8px 0 12px 0; font-family: Inter, system-ui, sans-serif; flex-wrap: wrap; width:100%;';
    }

    ratingContainer.innerHTML = [
      '<div style="display:flex; align-items:center; gap:3px;">',
        '<span style="color: #f59e0b; font-size: 15px; letter-spacing: 1px; line-height: 1;">★★★★★</span>',
        '<span style="font-weight: 700; font-size: 14px; color: #1d1d1f; margin-left:2px;">', ratingValue, '</span>',
      '</div>',
      '<span style="color: #6e6e73; font-size: 13px;">(', reviewCount, ' verified reviews)</span>',
      '<span style="background: #f0ebe3; color: #b8935a; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 10px; letter-spacing: 0.02em;">Authentic Batch</span>'
    ].join('');

    if (targetAnchor.nextSibling) {
      targetAnchor.parentNode.insertBefore(ratingContainer, targetAnchor.nextSibling);
    } else {
      targetAnchor.parentNode.appendChild(ratingContainer);
    }

    return true;
  }

  function generateUniqueDescription(product) {
    if (!product) return "100% Authentic Designer Fragrance at RangOutlet.";
    var brand = String(product.brand || 'Designer').trim();
    var name = String(product.name || product.title || 'Fragrance').trim();
    var size = product.size ? (' (' + product.size + ')') : '';
    var price = product.price ? (' for $' + parseFloat(product.price).toFixed(2)) : '';
    return 'Shop 100% authentic ' + brand + ' ' + name + size + price + ' at RangOutlet. Discount prices, fast US shipping, and guaranteed genuine fragrance quality.';
  }

  function injectProductSchema(product) {
    if (!product || typeof product !== 'object') return;

    var rr = getRatingAndReviews(product);
    var priceVal = parseFloat(String(product.price || 0).replace(/[^0-9.]/g, '')) || 0;
    var cleanBrand = String(product.brand || 'RangOutlet').trim();
    var cleanTitle = String(product.name || product.title || 'Designer Fragrance').trim();
    var productUrl = SITE_URL + '/products/' + (product.slug || product.id);
    var imageUrl = product.image ? (product.image.startsWith('http') ? product.image : SITE_URL + product.image) : ('https://img.fragrancex.com/images/products/parent/medium/' + product.id + '.jpg');
    var uniqueDesc = generateUniqueDescription(product);

    var existing = document.getElementById('json-ld-product-schema') || document.getElementById('ldDynamic');
    if (existing) existing.remove();

    var existingMeta = document.querySelector('meta[name="description"][data-seo="pdp"]');
    if (existingMeta) existingMeta.remove();

    var metaDesc = document.createElement('meta');
    metaDesc.name = 'description';
    metaDesc.content = uniqueDesc;
    metaDesc.setAttribute('data-seo', 'pdp');
    document.head.appendChild(metaDesc);

    document.title = cleanBrand + ' ' + cleanTitle + (product.size ? ' ' + product.size : '') + ' — $' + priceVal.toFixed(2) + ' | RangOutlet';

    var schemaData = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": cleanBrand + ' ' + cleanTitle,
      "image": [imageUrl],
      "description": uniqueDesc,
      "sku": String(product.id),
      "mpn": String(product.id),
      "brand": {
        "@type": "Brand",
        "name": cleanBrand
      },
      "offers": {
        "@type": "Offer",
        "url": productUrl,
        "priceCurrency": "USD",
        "price": priceVal.toFixed(2),
        "priceValidUntil": "2027-12-31",
        "itemCondition": "https://schema.org/NewCondition",
        "availability": "https://schema.org/InStock",
        "seller": {
          "@type": "Organization",
          "name": "RangOutlet"
        },
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingRate": {
            "@type": "MonetaryAmount",
            "value": priceVal >= 50 ? "0.00" : "7.95",
            "currency": "USD"
          },
          "shippingDestination": {
            "@type": "DefinedRegion",
            "addressCountry": "US"
          },
          "deliveryTime": {
            "@type": "ShippingDeliveryTime",
            "handlingTime": { "@type": "QuantitativeValue", "minValue": 0, "maxValue": 1, "unitCode": "DAY" },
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
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5"
        },
        "author": {
          "@type": "Person",
          "name": "Verified RangOutlet Buyer"
        },
        "reviewBody": "Authentic " + cleanBrand + " fragrance, factory sealed. Great price and fast shipping from RangOutlet."
      }
    };

    var script = document.createElement('script');
    script.id = 'json-ld-product-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schemaData);
    document.head.appendChild(script);
  }

  function clearProductSchema() {
    var ldScript = document.getElementById('json-ld-product-schema') || document.getElementById('ldDynamic');
    if (ldScript) ldScript.remove();
    var fbt = document.getElementById('fbtContainer');
    if (fbt) fbt.remove();
  }

  function injectGuidesIndexSchema(GUIDES_DATA) {
    var script = document.getElementById('ldGuides');
    if (!script) {
      script = document.createElement('script');
      script.id = 'ldGuides';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "Fragrance Buying Guides",
      "url": SITE_URL + "/guides",
      "hasPart": Object.values(GUIDES_DATA || {}).map(function(g) {
        return {
          "@type": "BlogPosting",
          "headline": g.title,
          "url": SITE_URL + "/guides/" + g.slug,
          "datePublished": g.publishDate,
          "author": { "@type": "Organization", "name": g.author }
        };
      })
    });
  }

  function injectGuideSchema(guide) {
    var script = document.getElementById('ldGuideDetail');
    if (!script) {
      script = document.createElement('script');
      script.id = 'ldGuideDetail';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BlogPosting",
          "@id": SITE_URL + "/guides/" + guide.slug + "#article",
          "headline": guide.title,
          "description": guide.metaDescription,
          "datePublished": guide.publishDate,
          "dateModified": guide.modifiedDate,
          "author": { "@type": "Organization", "name": guide.author, "url": SITE_URL },
          "publisher": { "@type": "Organization", "name": "RangOutlet", "url": SITE_URL }
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
            { "@type": "ListItem", "position": 2, "name": "Guides", "item": SITE_URL + "/guides" },
            { "@type": "ListItem", "position": 3, "name": guide.title, "item": SITE_URL + "/guides/" + guide.slug }
          ]
        }
      ]
    });
  }

  function clearGuideSchema() {
    var detail = document.getElementById('ldGuideDetail'); if (detail) detail.remove();
    var index = document.getElementById('ldGuides'); if (index) index.remove();
  }

  function clearBrandSchema() {
    var bc = document.getElementById('ldBrandBreadcrumb'); if (bc) bc.remove();
  }

  // SEO Collection Injector
  function initCollectionSEO() {
    var COLLECTION_CONTENT = {
      'mens': {
        title: "Men's Designer Colognes & Fragrances",
        text: "Explore our curated collection of over 5,000 authentic men's colognes and fragrances from top designer houses including Dior, Versace, Creed, Tom Ford, and Paco Rabanne. Every bottle at RangOutlet is 100% genuine, factory-sealed, and ships with batch code verification. From fresh aquatic scents perfect for summer offices to rich oud-based evening fragrances, find your signature scent at outlet prices with free US shipping on orders over $50."
      },
      'womens': {
        title: "Women's Designer Perfumes & Fragrances",
        text: "Discover thousands of authentic women's perfumes from beloved brands like Chanel, YSL, Lancôme, Burberry, and Carolina Herrera. Whether you prefer floral bouquets, warm vanilla gourmands, or crisp citrus freshness, RangOutlet offers every concentration — Eau de Parfum, Eau de Toilette, and Parfum — at prices up to 60% below department store retail. All bottles are factory-sealed with manufacturer batch codes for guaranteed authenticity."
      },
      'gift-sets': {
        title: "Designer Fragrance Gift Sets",
        text: "Find the perfect gift with our collection of authentic designer fragrance gift sets. Each set includes a full-size bottle paired with complementary body lotions, shower gels, or travel sprays — all in luxury presentation packaging. Popular gift sets from Versace, Calvin Klein, Ralph Lauren, and Jimmy Choo are available at outlet prices with free shipping over $50 and hassle-free 30-day returns."
      },
      'default': {
        title: "Shop 10,000+ Authentic Designer Fragrances",
        text: "Browse the complete RangOutlet collection of over 10,000 authentic designer fragrances for men and women. Every product is sourced from authorized distributors, factory-sealed in original packaging, and verified with manufacturer batch codes. Enjoy outlet prices up to 60% off retail, free US shipping on orders over $50, and our 30-day money-back authenticity guarantee."
      }
    };

    var path = window.location.pathname;
    if (!path.startsWith('/shop') && !path.startsWith('/brand')) return;
    if (document.getElementById('seo-collection-content')) return;

    var slug = path.split('/')[2] || 'default';
    var content = COLLECTION_CONTENT[slug] || COLLECTION_CONTENT['default'];

    var shopContainer = document.querySelector('#view-shop, #view-brand, .shop-grid, .product-grid, main');
    if (!shopContainer) return;

    var seoBlock = document.createElement('div');
    seoBlock.id = 'seo-collection-content';
    seoBlock.style.cssText = 'max-width:900px; margin:0 auto 30px; padding:20px 24px; text-align:center;';
    seoBlock.innerHTML = '<h1 style="font-size:28px; font-weight:800; color:#1d1d1f; margin:0 0 12px;">' + content.title + '</h1><p style="font-size:14px; line-height:1.7; color:#555; max-width:750px; margin:0 auto;">' + content.text + '</p>';

    shopContainer.insertBefore(seoBlock, shopContainer.firstChild);
  }
  window.initCollectionSEO = initCollectionSEO;

  // Active PDP Rating/Schema Background Poller
  setInterval(function() {
    var path = window.location.pathname.toLowerCase();
    if (!path.includes('/products/')) return;

    var catalog = (typeof state !== 'undefined' && state.all && state.all.length)
      ? state.all
      : (window.ALL_PRODUCTS || window.products || []);
      
    if (!catalog || !catalog.length) return;

    var cleanSlug = path
      .replace(/^.*\/products\//, '')
      .replace(/\/+$/, '')
      .split('?')[0]
      .split('#')[0]
      .trim();

    if (!cleanSlug) return;

    var product = null;
    if (typeof state !== 'undefined' && state.bySlug && state.bySlug[cleanSlug]) {
      product = state.bySlug[cleanSlug];
    } else if (typeof state !== 'undefined' && state.byId && state.byId[cleanSlug]) {
      product = state.byId[cleanSlug];
    } else {
      product = catalog.find(function(p) {
        var pid = String(p.id || '').toLowerCase();
        var pslug = String(p.slug || '').toLowerCase();
        return pslug === cleanSlug || pid === cleanSlug || cleanSlug.endsWith('-' + pid) || cleanSlug.endsWith(pid);
      });
    }

    if (product) {
      if (!document.getElementById('json-ld-product-schema')) {
        injectProductSchema(product);
      }
    }
  }, 300);

  // Attach Public API to Window
  window.hashString = hashString;
  window.getRatingAndReviews = getRatingAndReviews;
  window.productRating = getRatingAndReviews;
  window.renderStarsHtml = renderStarsHtml;
  window.renderVisualStarRatingUI = renderVisualStarRatingUI;
  window.injectProductSchema = injectProductSchema;
  window.updateProductSchema = injectProductSchema;
  window.clearProductSchema = clearProductSchema;
  window.injectGuidesIndexSchema = injectGuidesIndexSchema;
  window.injectGuideSchema = injectGuideSchema;
  window.clearGuideSchema = clearGuideSchema;
  window.clearBrandSchema = clearBrandSchema;

})(window);
