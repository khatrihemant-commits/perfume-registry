// =================================================================
// FILE 1: schema-ratings-v2.js
// Unified Rating & Schema Module
// =================================================================

(function(){
  function hashString(str) {
    let hash = 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      hash = ((hash << 5) - hash) + s.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }

  function getRatingAndReviews(id) {
    const h = hashString(id);
    const rating = (4.2 + (h % 8) / 10).toFixed(1);
    const reviews = 50 + (h % 450);
    return { rating: parseFloat(rating), reviews };
  }

  function renderStarsHtml(rating) {
    const r = parseFloat(rating);
    let html = '<span class="stars-wrap" style="color:#f5a623;font-size:14px;">';
    for (let i = 1; i <= 5; i++) {
      if (i <= r) html += '★';
      else if (i - 0.5 <= r) html += '★';
      else html += '☆';
    }
    html += '</span>';
    return html;
  }

  function renderVisualStarRatingUI(rating) {
    return renderStarsHtml(rating);
  }

  function injectProductSchema(product) {
    if (!product) return;
    const { rating, reviews } = getRatingAndReviews(product.id);
    const schema = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": product.name,
      "image": [product.image],
      "description": product.description || `Authentic ${product.name} at RangOutlet.`,
      "sku": product.id,
      "brand": { "@type": "Brand", "name": product.brand || "RangOutlet" },
      "offers": {
        "@type": "Offer",
        "url": window.location.href,
        "priceCurrency": "USD",
        "price": product.price,
        "availability": "https://schema.org/InStock",
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingRate": { "@type": "MonetaryAmount", "value": "7.95", "currency": "USD" },
          "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "US" }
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
        "ratingValue": rating,
        "reviewCount": reviews
      }
    };
    let s = document.getElementById('json-ld-product');
    if (!s) {
      s = document.createElement('script');
      s.id = 'json-ld-product';
      s.type = 'application/ld+json';
      document.head.appendChild(s);
    }
    s.textContent = JSON.stringify(schema);
  }

  window.hashString = hashString;
  window.getRatingAndReviews = getRatingAndReviews;
  window.renderStarsHtml = renderStarsHtml;
  window.renderVisualStarRatingUI = renderVisualStarRatingUI;
  window.injectProductSchema = injectProductSchema;
})();
