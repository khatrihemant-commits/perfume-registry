/**
 * RangOutlet - Core Web Application (assets/app.js)
 * SPA Router, View Handlers, Cart Drawer UI, Search Engine, & Mobile Navigation.
 */
(function (window) {
  'use strict';

  const SITE_URL = 'https://rangoutlet.com';
  const PAGE_SIZE = 24;
  const FREE_SHIP_THRESHOLD = 50.00;
  const FLAT_SHIPPING = 7.95;

  const CATEGORY_PATH = { 'mens': 'mens', 'womens': 'womens', 'gift-sets': 'gift-sets' };
  const PATH_CATEGORY = { 'mens': 'mens', 'womens': 'womens', 'gift-sets': 'gift-sets' };
  const CATEGORY_LABELS = { 'mens': "Men's Cologne", 'womens': "Women's Perfume", 'gift-sets': "Gift Sets" };

  const PROMO_CODES = {
    'WELCOME10': { type: 'percent', value: 10, label: '10% OFF' },
    'BUNDLE5': { type: 'percent', value: 5, label: '5% Bundle Discount' },
    'FREESHIP': { type: 'freeship', value: 0, label: 'Free Shipping' }
  };

  const VIEWS = ['home', 'shop', 'brand', 'product', 'guides', 'guide-detail', 'wishlist', 'track', 'about', 'faq', 'privacy', 'terms', 'shipping-returns', 'notfound'];

  // Global Wishlist State
  let wishlist = [];
  try { wishlist = JSON.parse(localStorage.getItem('rangoutlet_wishlist') || '[]'); } catch(e){}

  function isWished(id) { return wishlist.includes(String(id)); }
  function toggleWish(id) {
    const sId = String(id);
    if (isWished(sId)) { wishlist = wishlist.filter(x => x !== sId); }
    else { wishlist.push(sId); }
    try { localStorage.setItem('rangoutlet_wishlist', JSON.stringify(wishlist)); } catch(e){}
    renderWishBadge();
  }
  function renderWishBadge() {
    const b = document.getElementById('wishlistCount');
    if (b) { b.hidden = wishlist.length === 0; b.textContent = wishlist.length; }
  }

  window.isWished = isWished;
  window.toggleWish = toggleWish;

  // Notification Toast Helper
  function toast(msg) {
    let t = document.getElementById('rangToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'rangToast';
      t.style.cssText = 'position:fixed;bottom:24px;right:24px;background:#1d1d1f;color:#fff;padding:12px 20px;border-radius:10px;font-size:14px;font-weight:600;z-index:999999;box-shadow:0 10px 30px rgba(0,0,0,0.2);transition:opacity 0.3s ease;opacity:0;pointer-events:none;';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    setTimeout(() => { t.style.opacity = '0'; }, 3000);
  }
  window.toast = toast;

  // Analytics Tracker Bridge
  function trackEvent(name, params) {
    if (window.gtag) { window.gtag('event', name, params); }
  }
  window.trackEvent = trackEvent;

  // Fade-in Intersection Observer
  function observeFades() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.fade-in:not(.visible)').forEach(el => observer.observe(el));
  }

  // ---------------- CART STATE & PERSISTENCE ----------------
  let cart = {};
  let memoryCartFallback = {};

  function getStoredCart() {
    try {
      const saved = localStorage.getItem('rangoutlet_cart');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return memoryCartFallback;
    }
  }

  function saveCart() {
    memoryCartFallback = Object.assign({}, cart);
    try { localStorage.setItem('rangoutlet_cart', JSON.stringify(cart)); } catch (e) {}
  }

  cart = getStoredCart();

  function addToCart(id, qty) {
    qty = qty || 1;
    cart[id] = (cart[id] || 0) + qty;
    saveCart();
    renderCart();
    if (window.loadPayPalSDK) window.loadPayPalSDK();
    const p = window.state.byId[id];
    if (p) { try { trackEvent('add_to_cart', { item_id: id, item_name: p.name, price: p.price, quantity: qty }); } catch(e){} }
  }

  function changeQty(id, delta) {
    if (!cart[id]) return;
    cart[id] += delta;
    if (cart[id] <= 0) delete cart[id];
    saveCart();
    renderCart();
  }

  function removeItem(id) {
    delete cart[id];
    saveCart();
    renderCart();
  }

  function cartSubtotal() {
    return Object.keys(cart).reduce((sum, id) => {
      const p = window.state.byId[id];
      if (!p) return sum;
      return sum + (parseFloat(p.price || 0) * cart[id]);
    }, 0);
  }

  function computeShipping(subtotal) {
    if (subtotal <= 0) return 0;
    if (window.state.promo && window.state.promo.type === 'freeship') return 0;
    return subtotal >= FREE_SHIP_THRESHOLD ? 0 : FLAT_SHIPPING;
  }

  function computeDiscount(subtotal) {
    if (!window.state.promo) return 0;
    if (window.state.promo.type === 'percent') return +(subtotal * (window.state.promo.value / 100)).toFixed(2);
    if (window.state.promo.type === 'flat') return subtotal >= (window.state.promo.minOrder || 0) ? window.state.promo.value : 0;
    return 0;
  }

  function renderShipProgress(subtotal) {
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
  }

  function renderCart(){
    const ids = Object.keys(cart);
    const countBadge = document.getElementById('cartCount');
    const totalQty = ids.reduce((s,id)=>s+cart[id],0);
    if(countBadge){ countBadge.hidden = totalQty === 0; countBadge.textContent = totalQty; }
    const mcartBadge = document.getElementById('mnavCartBadge');
    if (mcartBadge) { mcartBadge.hidden = totalQty === 0; mcartBadge.textContent = totalQty; }
    
    const itemsEl = document.getElementById('drawerItems');
    if(itemsEl){
      if (ids.length === 0){ itemsEl.innerHTML = `<div class="empty-msg" style="text-align:center;padding:30px 10px;color:#888;">Your bag is empty.<br>Add a fragrance to get started.</div>`; }
      else {
        itemsEl.innerHTML = ids.map(id => {
          const p = window.state.byId[id]; if (!p) return '';
          const qty = cart[id];
          return `<div class="line-item" style="display:flex;gap:12px;margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid #f0f0f2;"><div class="thumb" style="width:60px;height:60px;flex-shrink:0;background:#faf6ee;border-radius:6px;display:flex;align-items:center;justify-content:center;overflow:hidden;"><img src="${p.image}" alt="" style="max-width:100%;max-height:100%;object-fit:contain;" onerror="this.style.display='none'"></div><div style="flex-grow:1;"><h4 style="margin:0 0 2px;font-size:13px;color:#1d1d1f;line-height:1.3;">${p.name}</h4><div class="lb" style="font-size:11px;color:#888;margin-bottom:6px;">${p.brand}</div><div class="qty-row" style="display:flex;align-items:center;gap:8px;"><button class="qty-btn" data-act="minus" data-id="${id}" style="width:24px;height:24px;border:1px solid #d2d2d7;background:#fff;border-radius:4px;cursor:pointer;">–</button><span style="font-size:13px;font-weight:600;">${qty}</span><button class="qty-btn" data-act="plus" data-id="${id}" style="width:24px;height:24px;border:1px solid #d2d2d7;background:#fff;border-radius:4px;cursor:pointer;">+</button><button class="remove-link" data-id="${id}" style="margin-left:8px;background:none;border:none;color:#999;font-size:11px;text-decoration:underline;cursor:pointer;">Remove</button></div></div><div class="line-price" style="font-weight:700;font-size:14px;color:#1d1d1f;">${window.fmt(p.price*qty)}</div></div>`;
        }).join('');
        itemsEl.querySelectorAll('.qty-btn').forEach(btn => btn.addEventListener('click', () => changeQty(btn.getAttribute('data-id'), btn.getAttribute('data-act')==='plus'?1:-1)));
        itemsEl.querySelectorAll('.remove-link').forEach(btn => btn.addEventListener('click', () => removeItem(btn.getAttribute('data-id'))));
      }
    }
    const subtotal = cartSubtotal();
    const shipping = computeShipping(subtotal);
    const discount = computeDiscount(subtotal);
    const total = Math.max(0, +(subtotal + shipping - discount).toFixed(2));
    renderShipProgress(subtotal);

    if(document.getElementById('sumSubtotal')) document.getElementById('sumSubtotal').textContent = window.fmt(subtotal);
    if(document.getElementById('sumShipping')) document.getElementById('sumShipping').textContent = shipping === 0 ? 'Free' : window.fmt(shipping);
    if(document.getElementById('sumDiscountRow')) document.getElementById('sumDiscountRow').style.display = discount > 0 ? 'flex' : 'none';
    if(document.getElementById('sumDiscount')) document.getElementById('sumDiscount').textContent = '-' + window.fmt(discount);
    if(document.getElementById('sumTotal')) document.getElementById('sumTotal').textContent = window.fmt(total);

    window.dispatchEvent(new CustomEvent('rang:cart-updated', {
      detail: { cart, subtotal, shipping, discount, total, totalCents: Math.round(total * 100) }
    }));
  }

  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('overlay');

  function openDrawer(){ 
    if(drawer) drawer.classList.add('open'); 
    if(overlay) overlay.classList.add('open'); 
    try { trackEvent('view_cart', {}); } catch(e){}
    if (window.loadPayPalSDK) {
      window.loadPayPalSDK(() => {
        try { if (window.renderPayPalButtons) window.renderPayPalButtons(); } catch(e){}
      });
    }
    window.dispatchEvent(new CustomEvent('rang:drawer-opened'));
  }

  function closeDrawer(){ 
    if(drawer) drawer.classList.remove('open'); 
    if(overlay) overlay.classList.remove('open'); 
    window.dispatchEvent(new CustomEvent('rang:drawer-closed'));
  }

  function applyPromoCode(code) {
    const promo = PROMO_CODES[String(code || '').toUpperCase().trim()];
    if (!promo) return false;
    window.state.promo = Object.assign({}, promo, { code: String(code).toUpperCase() });
    renderCart();
    return true;
  }

  // ---------------- VIEW RENDERERS ----------------
  function renderHome() {
    if (!window.catalogLoaded) window.loadCatalog().then(() => renderHome());
    const catalog = window.state.all || [];
    const featured = catalog.slice(0, 12);
    const grid = document.getElementById('homeFeaturedGrid');
    if (grid && featured.length > 0) {
      grid.innerHTML = featured.map((p, i) => window.productCard(p, i === 0)).join('');
    }
    observeFades();
  }

  function renderShop() {
    const grid = document.getElementById('shopGrid');
    if (!grid) return;
    let list = window.state.all || [];
    if (window.state.shop.category) list = list.filter(p => p.category === window.state.shop.category);
    if (window.state.shop.query) {
      const q = window.state.shop.query.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
    }

    const visible = list.slice(0, window.state.shop.visibleCount);
    grid.innerHTML = visible.map((p, i) => window.productCard(p, i === 0)).join('');
  }

  function populateShopFilters() {}
  function wireCardEvents() {}

  function renderBrandHub(slug) {
    const brandName = slug.replace(/-/g, ' ').toUpperCase();
    const titleEl = document.getElementById('brandTitle');
    if (titleEl) titleEl.textContent = brandName;
    renderBrandGrid();
  }

  function brandFilteredList(slug) {
    const cleanSlug = slug.toLowerCase();
    return (window.state.all || []).filter(p => (p.brand || '').toLowerCase().replace(/[^a-z0-9]+/g, '-') === cleanSlug);
  }

  function renderBrandGrid() {
    const list = brandFilteredList(window.state.brand.slug);
    const grid = document.getElementById('brandGrid');
    if (!grid) return;
    if (list.length === 0) {
      grid.innerHTML = '<div class="empty-state">No products match these filters.</div>';
      return;
    }
    const visible = list.slice(0, window.state.brand.visibleCount);
    grid.innerHTML = visible.map((p, i) => window.productCard(p, i === 0)).join('');
  }

  function renderWishlistPage() {
    const grid = document.getElementById('wishlistGrid');
    if(!grid) return;
    const items = wishlist.map(id => window.state.byId[id]).filter(Boolean);
    if (items.length === 0){ grid.innerHTML = '<div class="wishlist-empty">Your wishlist is empty. <a href="/shop" style="text-decoration:underline;">Start browsing</a> to save your favorites.</div>'; return; }
    grid.innerHTML = items.map((p, i) => window.productCard(p, i === 0)).join('');
  }

  let pdQty = 1;
  function renderProductDetail(id){
    if (!window.catalogLoaded) window.loadCatalog();
    const p = window.findProductBySlugOrId(id);
    if (!p){ show404(); return; }
    pdQty = 1;
    try { trackEvent('view_item', { item_id: p.id, item_name: p.name, item_brand: p.brand, price: p.price }); } catch(e){}

    if(document.getElementById('pdQtyVal')) document.getElementById('pdQtyVal').textContent = '1';
    if(document.getElementById('pdBreadcrumb')) document.getElementById('pdBreadcrumb').innerHTML = `<a href="/">Home</a> / <a href="/shop/${CATEGORY_PATH[p.category] || 'mens'}">${CATEGORY_LABELS[p.category]||'Shop'}</a> / ${p.name}`;

    const pdImg = document.getElementById('pdImage');
    if (pdImg) {
      pdImg.style.display = 'block';
      let imgSrc = p.image || '';
      if (imgSrc.startsWith('//')) imgSrc = 'https:' + imgSrc;
      pdImg.src = imgSrc;
      pdImg.alt = `${p.brand || ''} ${p.name || ''}`;
      pdImg.onerror = function() {
        this.onerror = null;
        this.src = `https://img.fragrancex.com/images/products/sku/large/${p.id}.jpg`;
      };
    }

    if(document.getElementById('pdBrand')) document.getElementById('pdBrand').textContent = p.brand;
    if(document.getElementById('pdName')) document.getElementById('pdName').textContent = p.name;
    if(document.getElementById('pdSize')) document.getElementById('pdSize').textContent = [p.size, p.type].filter(Boolean).join(' · ');
    if(document.getElementById('pdPrice')) document.getElementById('pdPrice').textContent = window.fmt(p.price);
    if(document.getElementById('pdDesc')) document.getElementById('pdDesc').textContent = p.desc || 'No additional description available for this fragrance.';

    const addBtn = document.getElementById('pdAddBtn');
    if(addBtn) addBtn.onclick = () => { addToCart(p.id, pdQty); toast('Added to bag ✓'); };
    const buyBtn = document.getElementById('pdBuyNowBtn');
    if(buyBtn) buyBtn.onclick = () => { addToCart(p.id, pdQty); openDrawer(); };
    const minusBtn = document.getElementById('pdQtyMinus');
    if(minusBtn) minusBtn.onclick = () => { pdQty = Math.max(1, pdQty-1); document.getElementById('pdQtyVal').textContent = pdQty; };
    const plusBtn = document.getElementById('pdQtyPlus');
    if(plusBtn) plusBtn.onclick = () => { pdQty += 1; document.getElementById('pdQtyVal').textContent = pdQty; };

    const related = (window.state.all || []).filter(x => x.brand === p.brand && x.id !== p.id).slice(0, 10);
    const relScroll = document.getElementById('relatedScroll');
    if(relScroll){ relScroll.innerHTML = related.map((p, i) => window.productCard(p, i === 0)).join(''); }

    if (window.injectProductSchema) window.injectProductSchema(p);
    window.scrollTo(0,0);
  }

  function showView(name){
    if (name !== 'product' && window.clearProductSchema) window.clearProductSchema();
    if (name !== 'guides' && name !== 'guide-detail' && window.clearGuideSchema) window.clearGuideSchema();
    if (name !== 'brand' && window.clearBrandSchema) window.clearBrandSchema();
    VIEWS.forEach(v => { const el = document.getElementById('view-'+v); if(el) el.hidden = (v !== name); });
    window.scrollTo(0,0);
  }
  function show404(){ showView('notfound'); }

  // ---------------- COLD-REFRESH SAFE ROUTER ----------------
  async function route() {
    let path = window.location.pathname;
    const parts = path.split('/').filter(Boolean);
    try { trackEvent('page_view', { page_path: path }); } catch(e){}

    if (parts.length === 0) { 
      showView('home'); 
      renderHome(); 
    }
    else if (parts[0] === 'shop') { 
      window.state.shop.category = PATH_CATEGORY[parts[1]] || ''; 
      showView('shop'); 
      renderShop(); 
    }
    else if (parts[0] === 'brand' && parts[1]) {
      window.state.brand.slug = parts[1];
      showView('brand'); 
      renderBrandHub(parts[1]); 
    }
    else if (parts[0] === 'products' && parts[1]) {
      showView('product');
      // COLD-REFRESH PROTECTION: Await catalog hydration before rendering PDP
      if ((!window.ALL_PRODUCTS || window.ALL_PRODUCTS.length < 50) && typeof window.loadCatalog === 'function') {
        await window.loadCatalog();
      }
      renderProductDetail(parts[1]);
    }
    else if (parts[0] === 'wishlist') { showView('wishlist'); renderWishlistPage(); }
    else if (parts[0] === 'track-order') { showView('track'); }
    else if (parts[0] === 'privacy') { showView('privacy'); }
    else if (parts[0] === 'terms') { showView('terms'); }
    else if (parts[0] === 'shipping-and-returns') { showView('shipping-returns'); }
    else { show404(); }
  }

  function go(path){
    if (window.location.pathname !== path){ window.history.pushState({}, '', path); }
    route();
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('/') || href.startsWith('//')) return;
    if (a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); go(href);
  });

  window.addEventListener('popstate', route);

  // Bind Public API Bridge
  window.go = go;
  window.route = route;
  window.openDrawer = openDrawer;
  window.closeDrawer = closeDrawer;
  window.addToCart = addToCart;
  window.renderCart = renderCart;

  window.RangOutlet = {
    getCart: () => cart,
    getCartTotals: () => {
      const subtotal = cartSubtotal();
      const shipping = computeShipping(subtotal);
      const discount = computeDiscount(subtotal);
      const total = Math.max(0, +(subtotal + shipping - discount).toFixed(2));
      return { subtotal, shipping, discount, total, totalCents: Math.round(total * 100), promo: window.state.promo };
    },
    clearCart: () => { cart = {}; saveCart(); renderCart(); },
    applyPromoCode: applyPromoCode,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    toast: toast
  };

  // Immediate Boot Sequence
  try { route(); } catch(e){}
  try { renderCart(); } catch(e){}
  try { renderWishBadge(); } catch(e){}

  const cTog = document.getElementById('cartToggle'); if(cTog) cTog.addEventListener('click', openDrawer);
  const cDraw = document.getElementById('closeDrawer'); if(cDraw) cDraw.addEventListener('click', closeDrawer);
  if(overlay) overlay.addEventListener('click', closeDrawer);

  if (document.readyState === 'complete') {
    if (typeof window.loadCatalog === 'function') window.loadCatalog();
  } else {
    window.addEventListener('load', () => {
      if (typeof window.loadCatalog === 'function') window.loadCatalog();
    });
  }

})(window);
