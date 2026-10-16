/**
 * RangOutlet Main Application Router & UI Engine
 * Multi-route SPA controller, Cart Drawer, Search Engine, & Growth Components.
 */

// Navigation & Routing Controller
async function route() {
  if (!window.state.products || window.state.products.length === 0) {
    await loadCatalog();
  }

  const hash = window.location.hash || '#/';
  const path = hash.replace(/^#/, '');

  // Global SEO reset
  initCollectionSEO();

  if (path === '/' || path === '' || path === '/home') {
    renderHome();
  } else if (path.startsWith('/shop')) {
    renderShop();
  } else if (path.startsWith('/product/')) {
    const identifier = path.replace('/product/', '');
    const product = findProductBySlugOrId(identifier);
    if (product) {
      renderProductDetail(product);
    } else {
      renderShop();
    }
  } else if (path.startsWith('/brands')) {
    if (path === '/brands') {
      renderBrandGrid();
    } else {
      const brandName = path.replace('/brands/', '');
      renderBrandHub(decodeURIComponent(brandName));
    }
  } else if (path.startsWith('/guides')) {
    if (path === '/guides' || path === '/guides/') {
      renderGuidesIndex();
    } else {
      const guideSlug = path.replace('/guides/', '');
      renderGuideDetail(guideSlug);
    }
  } else {
    renderHome();
  }

  // Synchronize cart UI
  renderCart();
  renderWishBadge();
  window.scrollTo(0, 0);
}

function go(path, event) {
  if (event) event.preventDefault();
  window.location.hash = '#' + path;
}

// Homepage View Renderer
function renderHome() {
  const main = document.getElementById('main-content');
  const homeView = document.getElementById('view-home');
  const shopView = document.getElementById('view-shop');
  const pdpView = document.getElementById('view-pdp');
  const genericView = document.getElementById('view-generic');

  if (shopView) shopView.style.display = 'none';
  if (pdpView) pdpView.style.display = 'none';
  if (genericView) genericView.style.display = 'none';
  if (homeView) homeView.style.display = 'block';

  // Render Featured Picks (First 8 items)
  const featured = window.state.products.slice(0, 8);
  const homeGrid = document.getElementById('home-featured');
  if (homeGrid) {
    homeGrid.innerHTML = featured.map(productCard).join('');
    wireCardEvents(homeGrid);
  }

  // Render More to Explore (Items 8 to 20)
  const explore = window.state.products.slice(8, 20);
  const exploreGrid = document.getElementById('home-explore');
  if (exploreGrid) {
    exploreGrid.innerHTML = explore.map(productCard).join('');
    wireCardEvents(exploreGrid);
  }
}

// Shop Grid & Filters Renderer
function renderShop() {
  const homeView = document.getElementById('view-home');
  const shopView = document.getElementById('view-shop');
  const pdpView = document.getElementById('view-pdp');
  const genericView = document.getElementById('view-generic');

  if (homeView) homeView.style.display = 'none';
  if (pdpView) pdpView.style.display = 'none';
  if (genericView) genericView.style.display = 'none';
  if (shopView) shopView.style.display = 'block';

  populateShopFilters();
  filterAndRenderShopGrid();
}

function populateShopFilters() {
  const brandSelect = document.getElementById('filter-brand');
  if (brandSelect && brandSelect.children.length <= 1) {
    const brands = Array.from(new Set(window.state.products.map(p => p.brand))).sort();
    brands.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b;
      opt.textContent = b;
      brandSelect.appendChild(opt);
    });
  }
}

function filterAndRenderShopGrid() {
  const grid = document.getElementById('shop-grid');
  if (!grid) return;

  let filtered = window.state.products.filter(p => {
    const matchesSearch = !window.state.filters.search || 
      p.name.toLowerCase().includes(window.state.filters.search.toLowerCase()) ||
      p.brand.toLowerCase().includes(window.state.filters.search.toLowerCase());
    
    const matchesCategory = window.state.filters.category === 'all' || 
      p.category.toLowerCase() === window.state.filters.category.toLowerCase() ||
      p.gender.toLowerCase() === window.state.filters.category.toLowerCase();

    const matchesBrand = window.state.filters.brand === 'all' || 
      p.brand.toLowerCase() === window.state.filters.brand.toLowerCase();

    const matchesPrice = p.price <= window.state.filters.priceMax;

    return matchesSearch && matchesCategory && matchesBrand && matchesPrice;
  });

  // Sorting
  if (window.state.filters.sort === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (window.state.filters.sort === 'price-high') {
    filtered.sort((b, a) => a.price - b.price);
  } else if (window.state.filters.sort === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  const totalItems = filtered.length;
  const countEl = document.getElementById('shop-count');
  if (countEl) countEl.textContent = `${totalItems} Products Found`;

  grid.innerHTML = filtered.map(productCard).join('');
  wireCardEvents(grid);
}

function wireCardEvents(container) {
  if (!container) return;
  // Events bound via inline onclick triggers in productCard for zero delegation loss
}

// Brand Views
function renderBrandGrid() {
  const homeView = document.getElementById('view-home');
  const shopView = document.getElementById('view-shop');
  const pdpView = document.getElementById('view-pdp');
  const genericView = document.getElementById('view-generic');

  if (homeView) homeView.style.display = 'none';
  if (shopView) shopView.style.display = 'none';
  if (pdpView) pdpView.style.display = 'none';
  if (genericView) genericView.style.display = 'block';

  const brands = Array.from(new Set(window.state.products.map(p => p.brand))).sort();
  genericView.innerHTML = `
    <div style="max-width:1200px; margin:2rem auto; padding:0 1rem;">
      <h1 style="font-family:serif; font-size:2.25rem; font-weight:700; margin-bottom:1.5rem;">Luxury Fragrance Brands</h1>
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(200px, 1fr)); gap:1rem;">
        ${brands.map(b => `
          <div onclick="go('/brands/${encodeURIComponent(b)}')" style="background:#fff; border:1px solid #e5e7eb; border-radius:8px; padding:1.5rem; text-align:center; cursor:pointer; font-weight:600; font-size:1.1rem; transition:border-color 0.2s;">
            ${b}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderBrandHub(brandName) {
  window.state.filters.brand = brandName;
  renderShop();
}

// PDP Renderer with Frequently Bought Together & Voucher Integration
function renderProductDetail(product) {
  const homeView = document.getElementById('view-home');
  const shopView = document.getElementById('view-shop');
  const pdpView = document.getElementById('view-pdp');
  const genericView = document.getElementById('view-generic');

  if (homeView) homeView.style.display = 'none';
  if (shopView) shopView.style.display = 'none';
  if (genericView) genericView.style.display = 'none';
  if (pdpView) pdpView.style.display = 'block';

  // Inject Schema
  injectProductSchema(product);

  const { rating, count } = getRatingAndReviews(product);
  const stars = renderStarsHtml(rating);
  const origPriceDisplay = product.origPrice ? `$${Number(product.origPrice).toFixed(2)}` : '';

  pdpView.innerHTML = `
    <div style="max-width:1200px; margin:2rem auto; padding:0 1rem;">
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:3rem; margin-bottom:3rem;" class="pdp-grid">
        <div class="pdp-image-col" style="background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:2rem; display:flex; align-items:center; justify-content:center; min-height:400px;">
          <img src="${product.image}" alt="${product.name}" style="max-width:100%; max-height:400px; object-fit:contain;" onError="this.onerror=null;this.src='https://images.fragrancex.com/images/products/sku/large/placeholder.jpg';" />
        </div>
        <div class="pdp-info-col">
          <div style="font-size:0.875rem; text-transform:uppercase; color:#6b7280; font-weight:700; letter-spacing:0.05em; margin-bottom:0.5rem;">${product.brand}</div>
          <h1 style="font-family:serif; font-size:2.25rem; font-weight:700; color:#111; margin-bottom:0.75rem;">${product.name}</h1>
          
          <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:1.5rem;">
            ${stars}
            <span style="font-weight:700; color:#111;">${rating}</span>
            <span style="color:#6b7280;">(${count} customer reviews)</span>
          </div>

          <div style="font-size:2rem; font-weight:700; color:#a38250; margin-bottom:1.5rem;">
            $${Number(product.price).toFixed(2)}
            ${origPriceDisplay ? `<span style="font-size:1.1rem; text-decoration:line-through; color:#9ca3af; margin-left:0.5rem;">${origPriceDisplay}</span>` : ''}
          </div>

          <!-- Creator $25 Voucher Banner -->
          <div style="background:#fdfbf7; border:1px solid #ebdcb9; border-radius:8px; padding:1rem; margin-bottom:1.5rem;">
            <div style="font-weight:700; color:#a38250; font-size:0.9rem;">CREATOR $25 VOUCHER PROGRAM</div>
            <div style="font-size:0.8rem; color:#4b5563;">Use promo code <code style="background:#eee; padding:2px 4px; border-radius:4px;">CREATOR25-*</code> at checkout on orders over $35.00 for $25 off!</div>
          </div>

          <button onclick="addToCart('${product.id}'); openDrawer();" style="width:100%; background:#111827; color:#fff; border:none; padding:1rem; border-radius:8px; font-weight:700; font-size:1.1rem; cursor:pointer; margin-bottom:1rem; transition:background 0.2s;">
            Add to Bag - $${Number(product.price).toFixed(2)}
          </button>
          
          <div style="border-top:1px solid #e5e7eb; pt:1.5rem; margin-top:1.5rem; color:#4b5563; font-size:0.95rem; line-height:1.6;">
            ${generateUniqueDescription(product)}
          </div>
        </div>
      </div>

      <!-- Frequently Bought Together Component -->
      <div id="frequently-bought-together"></div>
    </div>
  `;

  renderFrequentlyBoughtTogether(product);
}

// Render Visual Frequently Bought Together Component
function renderFrequentlyBoughtTogether(currentProduct) {
  const container = document.getElementById('frequently-bought-together');
  if (!container) return;

  const otherProducts = window.state.products.filter(p => String(p.id) !== String(currentProduct.id));
  if (otherProducts.length < 1) {
    container.style.display = 'none';
    return;
  }

  // Select 2 complementary products from same brand or catalog
  const matchBrand = otherProducts.filter(p => p.brand === currentProduct.brand);
  const bundleItems = [currentProduct];

  if (matchBrand.length >= 2) {
    bundleItems.push(matchBrand[0], matchBrand[1]);
  } else if (matchBrand.length === 1) {
    bundleItems.push(matchBrand[0], otherProducts.find(p => String(p.id) !== String(matchBrand[0].id)));
  } else {
    bundleItems.push(otherProducts[0], otherProducts[1] || otherProducts[0]);
  }

  const rawTotal = bundleItems.reduce((acc, item) => acc + item.price, 0);
  const bundleDiscount = rawTotal * 0.95; // 5% bundle discount
  const savings = rawTotal - bundleDiscount;

  container.innerHTML = `
    <div style="background:#fdfbf7; border:1px solid #ebdcb9; border-radius:12px; padding:1.5rem; margin-top:2rem;">
      <h3 style="font-family:serif; font-size:1.35rem; font-weight:700; color:#111; margin:0 0 1.25rem 0;">Frequently Bought Together</h3>
      
      <div style="display:flex; flex-wrap:wrap; align-items:center; gap:1.25rem; margin-bottom:1.5rem;">
        ${bundleItems.map((item, idx) => `
          <div style="display:flex; align-items:center; gap:0.75rem; background:#fff; border:1px solid #e5e7eb; border-radius:8px; padding:0.75rem 1rem;">
            <img src="${item.image}" alt="${item.name}" style="width:60px; height:60px; object-fit:contain;" onError="this.onerror=null;this.src='https://images.fragrancex.com/images/products/sku/large/placeholder.jpg';" />
            <div>
              <div style="font-weight:600; font-size:0.875rem; color:#111; max-width:180px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${item.name}</div>
              <div style="font-weight:700; font-size:0.875rem; color:#a38250;">$${Number(item.price).toFixed(2)}</div>
            </div>
          </div>
          ${idx < bundleItems.length - 1 ? '<span style="font-size:1.5rem; font-weight:bold; color:#9ca3af;">+</span>' : ''}
        `).join('')}
      </div>

      <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:1rem; border-top:1px dashed #d1d5db; padding-top:1rem;">
        <div>
          <span style="font-size:1.25rem; font-weight:700; color:#a38250;">Bundle Total: $${bundleDiscount.toFixed(2)}</span>
          <span style="text-decoration:line-through; color:#9ca3af; margin-left:0.5rem; font-size:0.95rem;">$${rawTotal.toFixed(2)}</span>
          <span style="background:#dcfce7; color:#166534; font-size:0.75rem; font-weight:700; padding:2px 8px; border-radius:12px; margin-left:0.5rem;">Save $${savings.toFixed(2)}</span>
        </div>
        <button onclick="addBundleToCart(['${bundleItems.map(i => i.id).join("','")}']);" style="background:#a38250; color:#fff; border:none; padding:0.75rem 1.5rem; border-radius:8px; font-weight:700; cursor:pointer;">
          Add Bundle to Bag (Save 5%)
        </button>
      </div>
    </div>
  `;
}

// Guides Editorial View Renderers
function renderGuidesIndex() {
  injectGuidesIndexSchema();
  const genericView = document.getElementById('view-generic');
  const homeView = document.getElementById('view-home');
  const shopView = document.getElementById('view-shop');
  const pdpView = document.getElementById('view-pdp');

  if (homeView) homeView.style.display = 'none';
  if (shopView) shopView.style.display = 'none';
  if (pdpView) pdpView.style.display = 'none';
  if (genericView) genericView.style.display = 'block';

  genericView.innerHTML = `
    <div style="max-width:1000px; margin:2rem auto; padding:0 1rem;">
      <h1 style="font-family:serif; font-size:2.25rem; font-weight:700; margin-bottom:1.5rem;">Fragrance Guides & Scent Manuals</h1>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:1.5rem;">
        <div onclick="go('/guides/summer-fragrance-guide')" style="background:#fff; border:1px solid #e5e7eb; border-radius:8px; padding:1.5rem; cursor:pointer;">
          <h3 style="font-size:1.25rem; font-weight:700; margin-bottom:0.5rem;">The Ultimate Summer Fragrance Guide</h3>
          <p style="color:#6b7280; font-size:0.9rem;">Discover light, fresh citrus and oceanic scents crafted for warmer climates.</p>
        </div>
        <div onclick="go('/guides/niche-perfume-101')" style="background:#fff; border:1px solid #e5e7eb; border-radius:8px; padding:1.5rem; cursor:pointer;">
          <h3 style="font-size:1.25rem; font-weight:700; margin-bottom:0.5rem;">Niche Perfumery 101</h3>
          <p style="color:#6b7280; font-size:0.9rem;">An essential introduction to artisanal perfume houses and rare ingredients.</p>
        </div>
      </div>
    </div>
  `;
}

function renderGuideDetail(slug) {
  const genericView = document.getElementById('view-generic');
  if (!genericView) return;
  
  const guide = {
    title: slug.replace(/-/g, ' ').toUpperCase(),
    slug: slug,
    date: '2025-01-15'
  };
  injectGuideSchema(guide);

  genericView.innerHTML = `
    <div style="max-width:800px; margin:2rem auto; padding:0 1rem;">
      <button onclick="go('/guides')" style="background:none; border:none; color:#a38250; font-weight:600; cursor:pointer; margin-bottom:1rem;">← Back to Guides</button>
      <h1 style="font-family:serif; font-size:2.25rem; font-weight:700; margin-bottom:1rem;">${guide.title}</h1>
      <p style="color:#6b7280; font-size:0.875rem; margin-bottom:2rem;">Published on ${guide.date} by RangOutlet Editorial Team</p>
      <div style="line-height:1.8; color:#374151; font-size:1rem;">
        <p>Selecting the ideal fragrance requires understanding note pyramids, concentration levels, and climate interactions...</p>
      </div>
    </div>
  `;
}

// Cart Engine & Cart Drawer UI Renderer
function renderCart() {
  const containers = [
    document.getElementById('cart-items'),
    document.getElementById('drawer-cart-items'),
    document.getElementById('cart-drawer-items')
  ].filter(Boolean);

  const subtotalEls = [
    document.getElementById('cart-subtotal'),
    document.getElementById('drawer-subtotal')
  ].filter(Boolean);

  const totalEls = [
    document.getElementById('cart-total'),
    document.getElementById('drawer-total')
  ].filter(Boolean);

  const countEls = [
    document.getElementById('cart-count'),
    document.getElementById('header-cart-count'),
    document.getElementById('mobile-cart-count')
  ].filter(Boolean);

  // Calculate Subtotal
  let rawSubtotal = window.state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let discount = 0;

  // Apply CREATOR25 Promo Voucher rules if active
  if (window.state.activePromo && window.state.activePromo.code.startsWith('CREATOR25')) {
    if (rawSubtotal >= 35.00) {
      discount = 25.00;
    }
  }

  const finalTotal = Math.max(0, rawSubtotal - discount);
  const totalCount = window.state.cart.reduce((sum, item) => sum + item.quantity, 0);

  // Update Cart Count Badges
  countEls.forEach(el => {
    el.textContent = totalCount;
    el.style.display = totalCount > 0 ? 'inline-flex' : 'none';
  });

  // Update Subtotals and Totals
  subtotalEls.forEach(el => el.textContent = `$${rawSubtotal.toFixed(2)}`);
  totalEls.forEach(el => el.textContent = `$${finalTotal.toFixed(2)}`);

  // Render Items in Cart Drawer
  if (containers.length > 0) {
    containers.forEach(container => {
      if (window.state.cart.length === 0) {
        container.innerHTML = `
          <div style="text-align:center; padding:3rem 1rem; color:#6b7280;">
            <div style="font-size:2.5rem; margin-bottom:1rem;">🛍️</div>
            <div style="font-weight:600; font-size:1.1rem; color:#111; margin-bottom:0.5rem;">Your bag is empty</div>
            <p style="font-size:0.875rem; margin-bottom:1.5rem;">Explore our luxury catalog and find your signature scent.</p>
            <button onclick="closeDrawer(); go('/shop');" style="background:#a38250; color:#fff; border:none; padding:0.6rem 1.25rem; border-radius:6px; font-weight:600; cursor:pointer;">Shop Catalog</button>
          </div>
        `;
      } else {
        container.innerHTML = window.state.cart.map((item, idx) => `
          <div style="display:flex; align-items:center; gap:1rem; padding:1rem 0; border-bottom:1px solid #f3f4f6;">
            <img src="${item.image}" alt="${item.name}" style="width:64px; height:64px; object-fit:contain; border-radius:6px; border:1px solid #e5e7eb;" onError="this.onerror=null;this.src='https://images.fragrancex.com/images/products/sku/large/placeholder.jpg';" />
            <div style="flex:1;">
              <div style="font-weight:600; font-size:0.9rem; color:#111; line-height:1.2;">${item.name}</div>
              <div style="font-size:0.75rem; color:#6b7280; margin-top:0.25rem;">${item.brand || 'Luxury'}</div>
              <div style="font-weight:700; font-size:0.9rem; color:#a38250; margin-top:0.25rem;">$${Number(item.price).toFixed(2)}</div>
            </div>
            <div style="display:flex; align-items:center; gap:0.5rem; background:#f9fafb; border:1px solid #d1d5db; border-radius:6px; padding:2px 6px;">
              <button onclick="changeQty(${idx}, -1)" style="background:none; border:none; font-weight:bold; cursor:pointer; padding:2px 6px;">-</button>
              <span style="font-size:0.875rem; font-weight:600;">${item.quantity}</span>
              <button onclick="changeQty(${idx}, 1)" style="background:none; border:none; font-weight:bold; cursor:pointer; padding:2px 6px;">+</button>
            </div>
            <button onclick="removeItem(${idx})" style="background:none; border:none; color:#9ca3af; cursor:pointer; font-size:1.1rem; padding:0.25rem;">✕</button>
          </div>
        `).join('');
      }
    });
  }

  // Render PayPal Buttons inside Bag Drawer
  renderPayPalButtonsSafe();
}

function addToCart(productId, qty = 1) {
  const product = findProductBySlugOrId(productId);
  if (!product) return;

  const existing = window.state.cart.find(item => String(item.id) === String(product.id));
  if (existing) {
    existing.quantity += qty;
  } else {
    window.state.cart.push({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      image: product.image,
      quantity: qty
    });
  }

  saveCart();
  renderCart();
  openDrawer();
}

function addBundleToCart(productIds) {
  if (!Array.isArray(productIds)) return;
  productIds.forEach(id => {
    const p = findProductBySlugOrId(id);
    if (p) {
      const existing = window.state.cart.find(item => String(item.id) === String(p.id));
      if (existing) {
        existing.quantity += 1;
      } else {
        window.state.cart.push({
          id: p.id,
          name: p.name,
          brand: p.brand,
          price: p.price * 0.95, // Apply 5% bundle discount
          image: p.image,
          quantity: 1
        });
      }
    }
  });
  saveCart();
  renderCart();
  openDrawer();
}

function changeQty(index, delta) {
  if (window.state.cart[index]) {
    window.state.cart[index].quantity += delta;
    if (window.state.cart[index].quantity <= 0) {
      window.state.cart.splice(index, 1);
    }
    saveCart();
    renderCart();
  }
}

function removeItem(index) {
  if (window.state.cart[index]) {
    window.state.cart.splice(index, 1);
    saveCart();
    renderCart();
  }
}

function saveCart() {
  localStorage.setItem('rang_cart', JSON.stringify(window.state.cart));
}

function openDrawer() {
  const drawer = document.getElementById('cart-drawer') || document.getElementById('drawer');
  if (drawer) {
    drawer.classList.add('open');
    drawer.style.display = 'block';
  }
}

function closeDrawer() {
  const drawer = document.getElementById('cart-drawer') || document.getElementById('drawer');
  if (drawer) {
    drawer.classList.remove('open');
    drawer.style.display = 'none';
  }
}

function applyPromoCode() {
  const input = document.getElementById('promo-input') || document.getElementById('cart-promo-code');
  if (!input) return;
  
  const code = input.value.trim().toUpperCase();
  const rawSubtotal = window.state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (code.startsWith('CREATOR25')) {
    if (rawSubtotal < 35.00) {
      alert('Creator $25 Voucher requires a minimum cart subtotal of $35.00.');
      return;
    }
    window.state.activePromo = { code: code, discount: 25.00 };
    alert('Creator $25 Voucher successfully applied ($25 off)!');
    renderCart();
  } else {
    alert('Invalid promo code.');
  }
}

// PayPal Integration Renderer
function renderPayPalButtonsSafe() {
  const container = document.getElementById('paypal-button-container') || document.getElementById('paypal-container');
  if (!container) return;

  if (window.state.cart.length === 0) {
    container.innerHTML = '';
    return;
  }

  // Load PayPal SDK dynamically if missing
  if (!window.paypal) {
    if (!document.getElementById('paypal-sdk-script')) {
      const script = document.createElement('script');
      script.id = 'paypal-sdk-script';
      script.src = 'https://www.paypal.com/sdk/js?client-id=sb&currency=USD';
      script.onload = () => { renderPayPalButtonsSafe(); };
      document.head.appendChild(script);
    }
    return;
  }

  // Render PayPal buttons if container is empty
  if (container.children.length === 0) {
    try {
      window.paypal.Buttons({
        style: {
          layout: 'vertical',
          color: 'gold',
          shape: 'rect',
          label: 'paypal'
        },
        createOrder: (data, actions) => {
          const rawSubtotal = window.state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
          const discount = (window.state.activePromo && rawSubtotal >= 35) ? 25.0 : 0;
          const total = Math.max(0.01, rawSubtotal - discount);
          
          return actions.order.create({
            purchase_units: [{
              amount: { value: total.toFixed(2) }
            }]
          });
        },
        onApprove: (data, actions) => {
          return actions.order.capture().then((details) => {
            alert('Order placed successfully! Thank you ' + (details.payer.name.given_name || ''));
            window.state.cart = [];
            saveCart();
            renderCart();
            closeDrawer();
          });
        }
      }).render(container);
    } catch(e) {
      console.error('PayPal render error:', e);
    }
  }
}

// Global Public API Bridge
window.RangOutlet = {
  route,
  go,
  addToCart,
  addBundleToCart,
  openDrawer,
  closeDrawer,
  applyPromoCode
};

// Event Listeners Initialization
window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', async () => {
  await loadCatalog();
  await route();
  renderCart();
  renderWishBadge();
});
