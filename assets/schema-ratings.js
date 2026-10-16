const SITE_URL = 'https://rangoutlet.com';

function getRatingAndReviews(product) {
  if (!product) return { rating: 4.8, reviews: 12 };
  const base = (product.id || product.slug || 'product').toString();
  let hash = 0;
  for (let i = 0; i < base.length; i++) {
    hash = (hash << 5) - hash + base.charCodeAt(i);
    hash |= 0;
  }
  const posHash = Math.abs(hash);
  const rating = 4.5 + ((posHash % 5) / 10);
  const reviews = 8 + (posHash % 42);
  return {
    rating: Number(rating.toFixed(1)),
    reviews: reviews
  };
}

function renderStarsHtml(rating) {
  const rounded = Math.round(rating);
  let stars = '';
  for (let i = 1; i <= 5; i++) {
    if (i <= rounded) {
      stars += '<span class="star full">★</span>';
    } else {
      stars += '<span class="star empty">☆</span>';
    }
  }
  return `<span class="stars-wrap">${stars}</span>`;
}

function injectProductSchema(product) {
  if (!product) return;
  const rr = getRatingAndReviews(product);
  const schemaId = 'product-jsonld-schema';
  let scriptEl = document.getElementById(schemaId);
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = schemaId;
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }

  const priceVal = Number(product.price || 0).toFixed(2);
  const schemaData = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": product.name || product.title || "Fragrance",
    "image": product.image ? [product.image] : [],
    "description": product.desc || product.description || (product.name + " luxury fragrance"),
    "sku": product.id || product.slug,
    "brand": {
      "@type": "Brand",
      "name": product.brand || "RangOutlet"
    },
    "offers": {
      "@type": "Offer",
      "url": SITE_URL + "/#/product/" + (product.slug || product.id),
      "priceCurrency": "USD",
      "price": priceVal,
      "availability": "https://schema.org/InStock",
      "itemCondition": "https://schema.org/NewCondition"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": String(rr.rating),
      "reviewCount": String(rr.reviews)
    }
  };

  scriptEl.textContent = JSON.stringify(schemaData, null, 2);
}

function updateProductSchema(product) {
  injectProductSchema(product);
}
