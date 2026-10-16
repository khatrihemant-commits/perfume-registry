/**
 * RangOutlet Catalog & State Management Engine
 * Handles multi-path catalog fetching, profit margin calculations, fuzzy matching, & product card rendering.
 */

window.state = {
  products: [],
  cart: JSON.parse(localStorage.getItem('rang_cart') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('rang_wishlist') || '[]'),
  filters: {
    search: '',
    category: 'all',
    brand: 'all',
    priceMax: 300,
    sort: 'featured'
  },
  currentPage: 1,
  itemsPerPage: 24,
  activePromo: null
};

// Enforces FragranceX dropshipping minimum profit margins (35%-50%)
function enforceProfitMargin(wholesalePrice, msrp) {
  const cost = parseFloat(wholesalePrice) || 0;
  if (cost <= 0) return parseFloat(msrp) || 29.99;
  
  let marginMultiplier = 1.35; // Default 35% margin
  if (cost < 20) {
    marginMultiplier = 1.50; // 50% margin for items under $20
  } else if (cost <= 30) {
    marginMultiplier = 1.42; // 42% margin for items $20-$30
  }
  
  const calculatedPrice = cost * marginMultiplier;
  const suggestedMsrp = parseFloat(msrp) || 0;
  
  if (suggestedMsrp > calculatedPrice) {
    return Math.min(calculatedPrice, suggestedMsrp);
  }
  return parseFloat(calculatedPrice.toFixed(2));
}

// Multi-path robust catalog loader
async function loadCatalog() {
  if (window.state.products && window.state.products.length > 0) {
    return window.state.products;
  }

  const paths = [
    '/assets/catalog.json',
    '/catalog.json',
    'catalog.json',
    './assets/catalog.json'
  ];

  let rawData = null;
  for (const path of paths) {
    try {
      const res = await fetch(path);
      if (res.ok) {
        rawData = await res.json();
        break;
      }
    } catch (e) {
      // Continue to next path
    }
  }

  if (!rawData) {
    console.error('RangOutlet Catalog: Unable to load catalog from paths.');
    window.state.products = [];
    return [];
  }

  const rawList = Array.isArray(rawData) ? rawData : (rawData.products || []);
  
  window.state.products = rawList.map(item => {
    const wholesale = item.wholesalePrice || item.cost || item.price || 0;
    const msrp = item.msrp || item.origPrice || (wholesale * 1.3);
    const finalPrice = enforceProfitMargin(wholesale, msrp);
    
    return {
      id: String(item.id || item.slug || Math.random()),
      slug: item.slug || String(item.id),
      name: item.name || 'Designer Fragrance',
      brand: item.brand || 'Luxury Fragrance',
      category: item.category || item.gender || 'Unisex',
      gender: item.gender || item.category || 'Unisex',
      price: finalPrice,
      origPrice: Math.max(msrp, finalPrice * 1.15),
      image: item.image || item.img || 'https://images.fragrancex.com/images/products/sku/large/placeholder.jpg',
      description: item.description || '',
      type: item.type || 'Eau De Parfum',
      size: item.size || '3.4 oz'
    };
  });

  return window.state.products;
}

// Multi-pass product matcher by ID, Slug, or fuzzy Title match
function findProductBySlugOrId(identifier) {
  if (!identifier || !window.state.products) return null;
  const target = String(identifier).toLowerCase().trim();
  
  // Pass 1: Exact ID match
  let found = window.state.products.find(p => String(p.id).toLowerCase() === target);
  if (found) return found;

  // Pass 2: Exact Slug match
  found = window.state.products.find(p => String(p.slug).toLowerCase() === target);
  if (found) return found;

  // Pass 3: Normalized slug match
  const normalized = target.replace(/[^a-z0-9]/g, '');
  found = window.state.products.find(p => {
    const pSlugNorm = String(p.slug || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const pIdNorm = String(p.id || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    return pSlugNorm === normalized || pIdNorm === normalized;
  });
  if (found) return found;

  // Pass 4: Title substring fuzzy match
  return window.state.products.find(p => p.name.toLowerCase().includes(target)) || null;
}

// Wishlist helpers
function isWished(id) {
  return window.state.wishlist.includes(String(id));
}

function toggleWish(id, event) {
  if (event) event.stopPropagation();
  const strId = String(id);
  const idx = window.state.wishlist.indexOf(strId);
  if (idx > -1) {
    window.state.wishlist.splice(idx, 1);
  } else {
    window.state.wishlist.push(strId);
  }
  localStorage.setItem('rang_wishlist', JSON.stringify(window.state.wishlist));
  renderWishBadge();
  
  // Re-wire UI heart buttons
  document.querySelectorAll(`.wish-btn[data-id="${strId}"]`).forEach(btn => {
    btn.classList.toggle('active', isWished(strId));
    btn.innerHTML = isWished(strId) ? '♥' : '♡';
  });
}

function renderWishBadge() {
  const badge = document.getElementById('wishlist-count');
  if (badge) {
    badge.textContent = window.state.wishlist.length;
    badge.style.display = window.state.wishlist.length > 0 ? 'inline-flex' : 'none';
  }
}

// Product Card HTML Builder
function productCard(p) {
  if (!p) return '';
  const isW = isWished(p.id);
  const wishIcon = isW ? '♥' : '♡';
  const wishClass = isW ? 'active' : '';
  const priceDisplay = (p.price !== undefined && p.price !== null) ? `$${Number(p.price).toFixed(2)}` : '$0.00';
  const origPriceDisplay = p.origPrice ? `$${Number(p.origPrice).toFixed(2)}` : '';
  
  const { rating, count } = getRatingAndReviews(p);
  const stars = renderStarsHtml(rating);
  const imgUrl = p.image || 'https://images.fragrancex.com/images/products/sku/large/placeholder.jpg';

  const escapeHtml = (str) => String(str || '').replace(/"/g, '&quot;');

  return `
    <div class="product-card" data-id="${p.id}" data-slug="${p.slug}" style="background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:1rem; display:flex; flex-direction:column; position:relative; transition:transform 0.2s, box-shadow 0.2s; cursor:pointer;" onclick="go('/product/${p.slug || p.id}', event)">
      <button class="wish-btn ${wishClass}" data-id="${p.id}" onclick="toggleWish('${p.id}', event)" style="position:absolute; top:0.75rem; right:0.75rem; background:rgba(255,255,255,0.9); border:none; border-radius:50%; width:32px; height:32px; font-size:1.2rem; cursor:pointer; z-index:2; display:flex; align-items:center; justify-content:center; color:#e11d48; box-shadow:0 2px 4px rgba(0,0,0,0.1);">
        ${wishIcon}
      </button>
      <div class="card-img-wrap" style="width:100%; height:180px; display:flex; align-items:center; justify-content:center; margin-bottom:1rem; overflow:hidden;">
        <img src="${imgUrl}" alt="${escapeHtml(p.name)}" class="card-img" loading="lazy" style="max-height:100%; max-width:100%; object-fit:contain; transition:transform 0.3s;" onError="this.onerror=null;this.src='https://images.fragrancex.com/images/products/sku/large/placeholder.jpg';" />
      </div>
      <div class="card-brand" style="font-size:0.75rem; text-transform:uppercase; letter-spacing:0.05em; color:#6b7280; font-weight:600; margin-bottom:0.25rem;">${escapeHtml(p.brand)}</div>
      <h3 class="card-title" style="font-size:0.95rem; font-weight:600; color:#111827; margin:0 0 0.5rem 0; line-height:1.3; height:2.6em; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical;">${escapeHtml(p.name)}</h3>
      
      <div class="card-rating" style="margin-bottom:0.5rem; font-size:0.8rem; display:flex; align-items:center; gap:0.25rem;">
        ${stars}
        <span style="color:#6b7280; font-size:0.75rem;">(${count})</span>
      </div>
      
      <div class="card-footer" style="margin-top:auto; display:flex; align-items:center; justify-content:space-between; pt:0.5rem; border-top:1px solid #f3f4f6;">
        <div class="card-prices">
          <span class="card-price" style="font-size:1.1rem; font-weight:700; color:#a38250;">${priceDisplay}</span>
          ${origPriceDisplay ? `<span class="card-orig-price" style="font-size:0.8rem; text-decoration:line-through; color:#9ca3af; margin-left:0.25rem;">${origPriceDisplay}</span>` : ''}
        </div>
        <button class="btn btn-sm btn-primary add-to-cart-btn" onclick="event.stopPropagation(); addToCart('${p.id}');" style="background:#a38250; color:#fff; border:none; padding:0.4rem 0.75rem; border-radius:6px; font-weight:600; font-size:0.8rem; cursor:pointer;">
          Add
        </button>
      </div>
    </div>
  `;
}
