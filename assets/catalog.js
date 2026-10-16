window.state = window.state || {
  all: [],
  byId: {},
  bySlug: {},
  usingFallback: false,
  shop: {
    category: "all",
    brands: new Set(),
    notes: new Set(),
    priceMin: 0,
    priceMax: 500,
    sort: "featured",
    query: "",
    visibleCount: 16
  },
  brand: {
    name: "",
    query: "",
    sort: "featured",
    visibleCount: 16
  },
  promo: null
};

const CATEGORY_LABELS = {
  all: "All Fragrances",
  perfume: "Perfumes",
  cologne: "Colognes",
  unisex: "Unisex",
  "body-spray": "Body Sprays",
  gift-sets: "Gift Sets",
  samples: "Samples & Decants"
};

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function fmt(amount) {
  const num = Number(amount) || 0;
  return '$' + num.toFixed(2);
}

function getCatalog() {
  if (window.state && Array.isArray(window.state.all) && window.state.all.length > 0) {
    return window.state.all;
  }
  return [];
}

async function loadCatalog() {
  if (window.state.all && window.state.all.length > 0) {
    return window.state.all;
  }

  console.log("🔄 Fetching full catalog database...");
  const urls = [
    '/assets/catalog.json',
    '/catalog.json',
    '/assets/products.json',
    '/products.json'
  ];

  let rawData = null;
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        rawData = await res.json();
        console.log(`✅ Loaded catalog from: ${url}`);
        break;
      }
    } catch (e) {
      // Continue searching candidate URLs
    }
  }

  if (!rawData || !Array.isArray(rawData)) {
    console.warn("⚠️ Catalog JSON not found. Using empty array.");
    rawData = [];
  }

  // Apply pricing rules & build lookups
  window.state.all = rawData.map(item => {
    const rawCost = Number(item.cost || item.price || 0);
    let finalPrice = Number(item.price || rawCost);
    
    // Auto-margin calculation if price matches cost
    if (finalPrice === rawCost && rawCost > 0) {
      if (rawCost < 30) {
        finalPrice = rawCost * 1.5;
      } else {
        finalPrice = rawCost * 1.35;
      }
    }

    const p = {
      ...item,
      id: String(item.id),
      slug: String(item.slug || item.id),
      name: item.name || item.title || "Fragrance Item",
      brand: item.brand || "Brand",
      category: item.category || "perfume",
      price: finalPrice,
      image: item.image || item.img || ''
    };

    window.state.byId[p.id] = p;
    window.state.bySlug[p.slug] = p;
    return p;
  });

  return window.state.all;
}

function productCard(p) {
  if (!p) return '';
  const id = escapeHtml(String(p.id || ''));
  const slug = escapeHtml(String(p.slug || p.id || ''));
  const name = escapeHtml(p.name || p.title || 'Fragrance Product');
  const brand = escapeHtml(p.brand || '');
  const priceStr = typeof fmt === 'function' ? fmt(p.price) : `$${Number(p.price || 0).toFixed(2)}`;
  const img = escapeHtml(p.image || '');

  const rr = typeof getRatingAndReviews === 'function' ? getRatingAndReviews(p) : { rating: 4.8, reviews: 12 };
  const starsHtml = typeof renderStarsHtml === 'function' ? renderStarsHtml(rr.rating) : '★★★★★';

  return `
    <div class="p-card" data-id="${id}" data-slug="${slug}">
      <div class="p-card-img-wrap">
        <img src="${img}" alt="${name}" loading="lazy" class="p-card-img">
        <button class="wish-btn" data-wish="${id}" aria-label="Add to Wishlist">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
        </button>
      </div>
      <div class="p-card-info">
        <div class="p-card-brand">${brand}</div>
        <div class="p-card-title">${name}</div>
        <div class="p-card-rating">${starsHtml} <span class="p-card-reviews">(${rr.reviews})</span></div>
        <div class="p-card-bottom">
          <div class="p-card-price">${priceStr}</div>
          <button class="add-mini" data-id="${id}">Add</button>
        </div>
      </div>
    </div>
  `;
}

function findProductBySlugOrId(slugOrId) {
  if (!slugOrId) return null;
  const key = String(slugOrId);
  if (window.state.bySlug[key]) return window.state.bySlug[key];
  if (window.state.byId[key]) return window.state.byId[key];
  return window.state.all.find(x => String(x.slug) === key || String(x.id) === key) || null;
}

function toggleWish(id) {
  let wish = JSON.parse(localStorage.getItem('wishlist') || '[]');
  const strId = String(id);
  const idx = wish.indexOf(strId);
  if (idx >= 0) {
    wish.splice(idx, 1);
    if (typeof showToast === 'function') showToast('Removed from wishlist');
  } else {
    wish.push(strId);
    if (typeof showToast === 'function') showToast('Added to wishlist');
  }
  localStorage.setItem('wishlist', JSON.stringify(wish));
  if (typeof updateWishBadge === 'function') updateWishBadge();
}
