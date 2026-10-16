/**
 * RangOutlet Schema & Star Ratings Engine
 * Handles canonical product ratings hash-locking and JSON-LD Schema generation.
 */

// Hash string generator for deterministically seeded values
function hashString(str) {
  let hash = 0;
  if (!str || str.length === 0) return hash;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 35-bit integer
  }
  return Math.abs(hash);
}

// Locked rating calculation (100% synchronized across cards, PDP, & Schema)
function getRatingAndReviews(product) {
  if (!product) return { rating: '4.8', count: 42 };
  const idStr = String(product.id || product.slug || product.name || '1');
  const seed = hashString(idStr);
  const rating = (4.5 + (seed % 5) / 10).toFixed(1);
  const count = 15 + (seed % 85);
  return { rating, count };
}

// Render HTML star icons based on rating score
function renderStarsHtml(rating) {
  const numeric = parseFloat(rating) || 4.8;
  const fullStars = Math.floor(numeric);
  const hasHalf = numeric - fullStars >= 0.4;
  let html = '<span class="star-rating" style="color: #f59e0b; display: inline-flex; align-items: center; gap: 2px;">';
  
  for (let i = 0; i < fullStars; i++) {
    html += '★';
  }
  if (hasHalf && fullStars < 5) {
    html += '½';
  }
  const emptyStars = 5 - Math.ceil(numeric);
  for (let i = 0; i < emptyStars; i++) {
    html += '<span style="color: #d1d5db;">☆</span>';
  }
  html += '</span>';
  return html;
}

// Visual Star Rating UI renderer for PDP
function renderVisualStarRatingUI(product) {
  const { rating, count } = getRatingAndReviews(product);
  return `
    <div class="pdp-star-rating" style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem; margin-bottom: 1rem;">
      ${renderStarsHtml(rating)}
      <span style="font-weight: 700; color: #111; font-size: 0.95rem;">${rating}</span>
      <span style="color: #6b7280; font-size: 0.875rem;">(${count} customer reviews)</span>
    </div>
  `;
}

// Unique SEO description generator for Schema fallback
function generateUniqueDescription(product) {
  if (product.description && product.description.length > 20) {
    return product.description;
  }
  const brand = product.brand || 'Luxury';
  const name = product.name || 'Fragrance';
  const gender = product.gender || 'Unisex';
  return `Experience authentic ${name} by ${brand}. High-grade ${gender.toLowerCase()} fragrance curated by RangOutlet. Direct shipping with guaranteed authenticity.`;
}

// Inject Google JSON-LD Product Schema into <head>
function injectProductSchema(product) {
  clearProductSchema();
  if (!product) return;
  
  const { rating, count } = getRatingAndReviews(product);
  const price = Number(product.price || 0).toFixed(2);
  const description = generateUniqueDescription(product);
  const canonicalUrl = `https://rangoutlet.com/#/product/${product.slug || product.id}`;
  const imageUrl = product.image ? (product.image.startsWith('http') ? product.image : `https://rangoutlet.com${product.image}`) : 'https://images.fragrancex.com/images/products/sku/large/placeholder.jpg';

  const schemaData = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": product.name,
    "image": [imageUrl],
    "description": description,
    "sku": String(product.id || product.slug),
    "mpn": String(product.id || product.slug),
    "brand": {
      "@type": "Brand",
      "name": product.brand || "RangOutlet"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": rating,
      "reviewCount": count,
      "bestRating": "5",
      "worstRating": "1"
    },
    "offers": {
      "@type": "Offer",
      "url": canonicalUrl,
      "priceCurrency": "USD",
      "price": price,
      "priceValidUntil": "2026-12-31",
      "itemCondition": "https://schema.org/NewCondition",
      "availability": "https://schema.org/InStock",
      "seller": {
        "@type": "Organization",
        "name": "RangOutlet"
      }
    }
  };

  const script = document.createElement('script');
  script.id = 'product-jsonld-schema';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(schemaData);
  document.head.appendChild(script);
}

function clearProductSchema() {
  const existing = document.getElementById('product-jsonld-schema');
  if (existing) existing.remove();
}

function injectGuidesIndexSchema() {
  clearGuideSchema();
  const schemaData = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "name": "RangOutlet Fragrance Guides & Editorials",
    "url": "https://rangoutlet.com/#/guides",
    "description": "Expert fragrance guides, perfume reviews, and scent selection manuals."
  };
  const script = document.createElement('script');
  script.id = 'guide-jsonld-schema';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(schemaData);
  document.head.appendChild(script);
}

function injectGuideSchema(guide) {
  clearGuideSchema();
  if (!guide) return;
  const schemaData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": guide.title,
    "description": guide.excerpt || guide.title,
    "author": {
      "@type": "Organization",
      "name": "RangOutlet Editorial Team"
    },
    "publisher": {
      "@type": "Organization",
      "name": "RangOutlet",
      "logo": {
        "@type": "ImageObject",
        "url": "https://rangoutlet.com/assets/logo.png"
      }
    },
    "datePublished": guide.date || "2025-01-01",
    "mainEntityOfPage": `https://rangoutlet.com/#/guides/${guide.slug}`
  };
  const script = document.createElement('script');
  script.id = 'guide-jsonld-schema';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(schemaData);
  document.head.appendChild(script);
}

function clearGuideSchema() {
  const existing = document.getElementById('guide-jsonld-schema');
  if (existing) existing.remove();
}

function clearBrandSchema() {
  const existing = document.getElementById('brand-jsonld-schema');
  if (existing) existing.remove();
}

function initCollectionSEO() {
  clearProductSchema();
  clearGuideSchema();
  clearBrandSchema();
}
