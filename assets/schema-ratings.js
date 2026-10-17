/* schema-ratings-v2.js - Rating Hash, Star UI, & Product Schema */

(function() {
  function hashString(str) {
    var hash = 0;
    if (!str || str.length === 0) return hash;
    for (var i = 0; i < str.length; i++) {
      var char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0;
    }
    return Math.abs(hash);
  }

  window.getRatingAndReviews = function(product) {
    if (!product) return { rating: 4.5, count: 247 };
    var identifier = String(product.id || product.name || 'default');
    var hash = hashString(identifier);
    
    var ratingOffset = (hash % 11) / 10; // 0.0 to 1.0
    var rating = 4.0 + ratingOffset;
    if (rating > 5.0) rating = 5.0;
    rating = Math.round(rating * 10) / 10;
    
    var count = 50 + (hash % 451); // 50 to 500
    
    return {
      rating: rating,
      count: count
    };
  };

  window.renderStars = function(rating) {
    var fullStars = Math.floor(rating);
    var hasHalf = (rating - fullStars) >= 0.5;
    var starsHtml = '';
    
    for (var i = 0; i < 5; i++) {
      if (i < fullStars) {
        starsHtml += '<span class="star full">★</span>';
      } else if (i === fullStars && hasHalf) {
        starsHtml += '<span class="star half">★</span>';
      } else {
        starsHtml += '<span class="star empty">☆</span>';
      }
    }
    return starsHtml;
  };

  window.generateProductSchema = function(product) {
    if (!product) return null;
    var ratingInfo = window.getRatingAndReviews(product);
    var price = typeof window.getScaledPrice === 'function' ? window.getScaledPrice(product.price) : parseFloat(product.price) || 0;
    var img = (product.images && product.images[0]) ? product.images[0] : (product.image || '');
    
    return {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": product.name || "Fragrance Product",
      "image": img ? [img] : [],
      "description": product.description || (product.name + " by " + (product.brand || "Designer")),
      "sku": String(product.id || ""),
      "brand": {
        "@type": "Brand",
        "name": product.brand || "Designer"
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": String(ratingInfo.rating),
        "reviewCount": String(ratingInfo.count)
      },
      "offers": {
        "@type": "Offer",
        "url": window.location.origin + "/product/" + (product.id || ""),
        "priceCurrency": "USD",
        "price": price.toFixed(2),
        "itemCondition": "https://schema.org/NewCondition",
        "availability": "https://schema.org/InStock",
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingRate": {
            "@type": "MonetaryAmount",
            "value": price >= 50 ? "0.00" : "5.99",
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
        },
        "hasMerchantReturnPolicy": {
          "@type": "MerchantReturnPolicy",
          "applicableCountry": "US",
          "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
          "merchantReturnDays": 30,
          "returnMethod": "https://schema.org/ReturnByMail",
          "returnFees": "https://schema.org/FreeReturn"
        }
      }
    };
  };

  window.injectProductSchema = function(product) {
    var schemaObj = window.generateProductSchema(product);
    if (!schemaObj) return;
    
    var scriptEl = document.getElementById('product-schema-json');
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = 'product-schema-json';
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(schemaObj, null, 2);
  };

  // Permanently disabled per request
  window.initSocialProofToaster = function() {};
})();
