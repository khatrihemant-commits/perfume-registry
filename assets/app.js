/**
 * RangOutlet - Core Web Application (assets/app.js)
 * Router, View Handlers, Cart Drawer UI, Search Engine, & Mobile Navigation.
 */
(function () {
  'use strict';

  const SITE_URL = 'https://rangoutlet.com';
  const PAGE_SIZE = 24;
  const FREE_SHIP_THRESHOLD = 50.00;
  const FLAT_SHIPPING = 7.95;
  const NEWSLETTER_API = 'https://orders-api.khatrihemant.workers.dev/api/newsletter';
  const ORDER_WEBHOOK_URL = 'https://orders-api.khatrihemant.workers.dev/api/orders';

  const CATEGORY_PATH = { 'mens': 'mens', 'womens': 'womens', 'gift-sets': 'gift-sets' };
  const PATH_CATEGORY = { 'mens': 'mens', 'womens': 'womens', 'gift-sets': 'gift-sets' };
  const CATEGORY_LABELS = { 'mens': "Men's Cologne", 'womens': "Women's Perfume", 'gift-sets': "Gift Sets" };

  const PROMO_CODES = {
    'WELCOME10': { type: 'percent', value: 10, label: '10% OFF' },
    'BUNDLE5': { type: 'percent', value: 5, label: '5% Bundle Discount' },
    'FREESHIP': { type: 'freeship', value: 0, label: 'Free Shipping' }
  };

  const GUIDES_DATA = {
    'mens-cologne-buying-guide': {
      slug: 'mens-cologne-buying-guide',
      title: "The Ultimate Men's Cologne Buying Guide for 2025",
      metaDescription: "Learn how to choose your signature men's cologne, understand fragrance concentrations, and find top designer scents at outlet prices.",
      category: 'Buying Guide', author: 'RangOutlet Fragrance Team', publishDate: '2025-01-15', readTime: '6 min read',
      content: `<article style="max-width:800px;margin:0 auto;padding:40px 20px;line-height:1.7;"><nav aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:#666;"><a href="/" style="color:#b8935a;">Home</a> / <a href="/guides" style="color:#b8935a;">Guides</a> / <span>Men's Cologne Guide</span></nav><h1 style="font-size:2.2em;margin-bottom:16px;">The Ultimate Men's Cologne Buying Guide</h1><p style="font-size:1.1em;color:#555;">Choosing a signature scent is one of the most personal style decisions a man can make. This guide covers concentrations, fragrance families, and seasonal tips.</p></article>`
    }
  };

  const VIEWS = ['home', 'shop', 'brand', 'product', 'guides', 'guide-detail', 'wishlist', 'track', 'about', 'faq', 'privacy', 'terms', 'shipping-returns', 'notfound'];

  // Global Toast Helper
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

  function trackEvent(name, params) {
    if (window.gtag) { window.gtag('event', name, params); }
  }
  window.trackEvent = trackEvent;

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

  // ---------------- SHOP & FILTER LOGIC ----------------
  function populateShopFilters() {
    const notesWrap = document.getElementById('noteChips');
    if (notesWrap && (window.state.all || []).length > 0) {
      const allNotes = new Set();
      window.state.all.forEach(p => {
        if (Array.isArray(p.notes)) p.notes.forEach(n => allNotes.add(n));
      });
      notesWrap.innerHTML = Array.from(allNotes).slice(0, 15).map(note =>
        `<button class="chip ${window.state.shop.notes.has(note) ? 'active' : ''}" data-note="${note}">${note}</button>`
      ).join('');
      notesWrap.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
        const note = btn.getAttribute('data-note');
        if (window.state.shop.notes.has(note)) window.state.shop.notes.delete(note);
        else window.state.shop.notes.add(note);
        btn.classList.toggle('active');
        renderShop();
      }));
    }
  }

  function wireCardEvents(container) {
    if (!container) return;
    container.querySelectorAll('.card').forEach(card => {
      const id = card.getAttribute('data-id');
      const slug = card.getAttribute('data-slug');
      card.onclick = (e) => {
        if (!e.target.closest('button')) go('/products/' + (slug || id));
      };
    });
  }

  function renderHome() {
    if (!window.catalogLoaded) window.loadCatalog().then(() => renderHome());
    const catalog = window.state.all || [];
    const featured = catalog.slice(0, 12);
    const grid = document.getElementById('homeFeaturedGrid');
    if (grid && featured.length > 0) {
      grid.innerHTML = featured.map((p, i) => window.productCard(p, i === 0)).join('');
      wireCardEvents(grid);
    }
    observeFades();
  }

  function shopFilteredList() {
    let list = window.state.all || [];
    if (window.state.shop.category) list = list.filter(p => p.category === window.state.shop.category);
    if (window.state.shop.query) {
      const q = window.state.shop.query.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
    }
    if (window.state.shop.notes.size > 0) {
      list = list.filter(p => Array.isArray(p.notes) && Array.from(window.state.shop.notes).some(n => p.notes.includes(n)));
    }
    list = list.filter(p => p.price >= window.state.shop.priceMin && p.price <= window.state.shop.priceMax);
    return list;
  }

  function renderShop() {
    const list = shopFilteredList();
    const countEl = document.getElementById('shopResultCount');
    if (countEl) countEl.textContent = list.length.toLocaleString() + (list.length === 1 ? ' result' : ' results');
    const grid = document.getElementById('shopGrid');
    if (!grid) return;
    if (list.length === 0) {
      grid.innerHTML = '<div class="empty-state">No products match your search or filter.</div>';
      return;
    }
    const visible = list.slice(0, window.state.shop.visibleCount);
    grid.innerHTML = visible.map((p, i) => window.productCard(p, i === 0)).join('');
    wireCardEvents(grid);

    const lm = document.getElementById('shopLoadMoreWrap');
    if (lm) lm.style.display = visible.length < list.length ? 'block' : 'none';
  }

  function brandFilteredList(slug) {
    const cleanSlug = slug.toLowerCase();
    return (window.state.all || []).filter(p => (p.brand || '').toLowerCase().replace(/[^a-z0-9]+/g, '-') === cleanSlug);
  }

  function renderBrandHub(slug) {
    const brandName = slug.replace(/-/g, ' ').toUpperCase();
    const titleEl = document.getElementById('brandTitle');
    if (titleEl) titleEl.textContent = brandName;
    renderBrandGrid();
  }

  function renderBrandGrid() {
    const list = brandFilteredList(window.state.brand.slug);
    const rc = document.getElementById('brandResultCount');
    if (rc) rc.textContent = list.length.toLocaleString() + (list.length === 1 ? ' result' : ' results');
    const grid = document.getElementById('brandGrid');
    if (!grid) return;
    if (list.length === 0) {
      grid.innerHTML = '<div class="empty-state">No products match these filters.</div>';
      return;
    }
    const visible = list.slice(0, window.state.brand.visibleCount);
    grid.innerHTML = visible.map((p, i) => window.productCard(p, i === 0)).join('');
    wireCardEvents(grid);
  }

  function renderWishlistPage(){
    const grid = document.getElementById('wishlistGrid');
    if(!grid) return;
    const items = window.wishlist.map(id => window.state.byId[id]).filter(Boolean);
    if (items.length === 0){ grid.innerHTML = '<div class="wishlist-empty">Your wishlist is empty. <a href="/shop" style="text-decoration:underline;">Start browsing</a> to save your favorites.</div>'; return; }
    grid.innerHTML = items.map((p, i) => window.productCard(p, i === 0)).join('');
    wireCardEvents(grid);
  }

  function renderGuidesIndex() {
    document.title = "Fragrance Buying Guides & Reviews | RangOutlet";
    let container = document.getElementById('view-guides');
    if (!container) { container = document.createElement('section'); container.id = 'view-guides'; container.hidden = true; (document.querySelector('main') || document.body).appendChild(container); }
    const guideCards = Object.values(GUIDES_DATA).map(g => `<article class="guide-card" style="background:#fff;border:1px solid #eee;border-radius:12px;overflow:hidden;cursor:pointer;" onclick="window.__goGuide('${g.slug}')"><div style="height:180px;background:linear-gradient(135deg,#b8935a 0%, #8b6b3f 100%);display:flex;align-items:center;justify-content:center;color:#fff;font-size:3em;">📖</div><div style="padding:20px;"><span style="font-size:11px;color:#b8935a;text-transform:uppercase;letter-spacing:1px;font-weight:600;">${g.category || 'Guide'}</span><h3 style="margin:8px 0;font-size:1.15em;line-height:1.3;color:#222;">${g.title}</h3><p style="color:#666;font-size:14px;line-height:1.5;margin:10px 0;">${g.metaDescription.slice(0,120)}</p><div style="color:#999;font-size:13px;margin-top:12px;">${g.readTime || '5 min read'} • By ${g.author}</div></div></article>`).join('');
    container.innerHTML = `<div style="max-width:1200px;margin:0 auto;padding:40px 20px;"><nav aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:#666;"><a href="/" style="color:#b8935a;">Home</a> / <span>Guides</span></nav><header style="text-align:center;margin-bottom:40px;"><h1 style="font-size:2.4em;margin-bottom:12px;">Fragrance Buying Guides</h1><p style="color:#666;font-size:1.1em;max-width:640px;margin:0 auto;">Expert reviews, scent comparisons, and buying guides to help you find your signature fragrance at outlet prices.</p></header><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:24px;">${guideCards}</div></div>`;
    if (window.injectGuidesIndexSchema) window.injectGuidesIndexSchema(GUIDES_DATA);
  }

  function renderGuideDetail(slug) {
    const guide = GUIDES_DATA[slug];
    if (!guide) { show404(); return; }
    document.title = guide.title + " | RangOutlet";
    let container = document.getElementById('view-guide-detail');
    if (!container) { container = document.createElement('section'); container.id = 'view-guide-detail'; container.hidden = true; (document.querySelector('main') || document.body).appendChild(container); }
    container.innerHTML = guide.content;
    if (window.injectGuideSchema) window.injectGuideSchema(guide);
    window.scrollTo(0, 0);
  }

  window.__goGuide = function(slug) { go('/guides/' + slug); };

  // ---------------- PRODUCT DETAIL ----------------
  let pdQty = 1;

  function renderFrequentlyBoughtTogether(product) {
    const matching = (window.state.all || []).filter(x => x.id !== product.id && x.brand === product.brand).slice(0, 2);
    if (matching.length === 0) return '';
    const bundleTotal = matching.reduce((sum, item) => sum + item.price, product.price);
    const bundleDiscounted = bundleTotal * 0.95;

    return `
      <div style="background:#faf6ee; border:1px solid #eae2d5; border-radius:12px; padding:20px; margin:30px 0;">
        <h3 style="font-size:16px; font-weight:800; margin-bottom:12px;">Frequently Bought Together</h3>
        <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
          <div style="font-weight:700; font-size:13px;">${product.name}</div>
          ${matching.map(m => `<span>+</span><div style="font-size:13px;">${m.name}</div>`).join('')}
        </div>
        <div style="margin-top:14px; display:flex; align-items:center; gap:16px;">
          <div><span style="font-size:18px; font-weight:800; color:#b8935a;">${window.fmt(bundleDiscounted)}</span> <span style="text-decoration:line-through; color:#888; font-size:13px;">${window.fmt(bundleTotal)}</span></div>
          <button id="addBundleBtn" data-bundle-ids="${[product.id, ...matching.map(m => m.id)].join(',')}" style="background:#b8935a; color:#fff; border:0; padding:8px 16px; border-radius:6px; font-weight:700; cursor:pointer;">Add Bundle to Bag (Save 5%)</button>
        </div>
      </div>
    `;
  }

  function renderProductDetail(id){
    if (!window.catalogLoaded) window.loadCatalog();
    const p = window.findProductBySlugOrId(id);
    if (!p){ show404(); return; }
    pdQty = 1;
    try { trackEvent('view_item', { item_id: p.id, item_name: p.name, item_brand: p.brand, price: p.price }); } catch(e){}
    if(document.getElementById('pdQtyVal')) document.getElementById('pdQtyVal').textContent = '1';
    if(document.getElementById('pdBreadcrumb')) document.getElementById('pdBreadcrumb').innerHTML = `<a href="/">Home</a> / <a href="/shop/${CATEGORY_PATH[p.category] || 'mens'}">${CATEGORY_LABELS[p.category]||'Shop'}</a> / ${p.name}`;

    const pdImg = document.getElementById('pdImage');
    const pdImgWrap = document.getElementById('pdImageWrap');

    if (pdImg) {
      pdImg.style.display = 'block';
      let imgSrc = p.image || '';
      if (imgSrc.startsWith('//')) imgSrc = 'https:' + imgSrc;
      pdImg.src = imgSrc;
      pdImg.alt = `${p.brand || ''} ${p.name || ''}`;

      pdImg.onerror = function() {
        this.onerror = null;
        if (p.id && !this.dataset.retried) {
          this.dataset.retried = 'true';
          this.src = `https://img.fragrancex.com/images/products/sku/large/${p.id}.jpg`;
        } else if (pdImgWrap) {
          pdImgWrap.innerHTML = window.__svgPh();
        }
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
    if(relScroll){ relScroll.innerHTML = related.map((p, i) => window.productCard(p, i === 0)).join(''); wireCardEvents(relScroll); }

    const fbtHtml = renderFrequentlyBoughtTogether(p);
    if (fbtHtml && relScroll && relScroll.parentElement) {
      let fbtContainer = document.getElementById('fbtContainer');
      if (!fbtContainer) { fbtContainer = document.createElement('div'); fbtContainer.id = 'fbtContainer'; relScroll.parentElement.insertBefore(fbtContainer, relScroll); }
      fbtContainer.innerHTML = fbtHtml;
      const bundleBtn = document.getElementById('addBundleBtn');
      if (bundleBtn) {
        bundleBtn.addEventListener('click', () => {
          const bundleIds = (bundleBtn.getAttribute('data-bundle-ids') || '').split(',').filter(Boolean);
          bundleIds.forEach(bId => addToCart(bId, 1));
          applyPromoCode('BUNDLE5');
          toast('Bundle added to bag with 5% discount ✓');
          openDrawer();
        });
      }
    }

    if (window.injectProductSchema) window.injectProductSchema(p);
    window.scrollTo(0,0);
  }

  // ---------------- CART ENGINE ----------------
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

  function cartSubtotalCents() {
    return Object.keys(cart).reduce((sum, id) => {
      const p = window.state.byId[id];
      if (!p) return sum;
      return sum + Math.round(parseFloat(p.price || 0) * 100) * cart[id];
    }, 0);
  }

  function cartSubtotal() { return cartSubtotalCents() / 100; }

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

  function generateOrderId(){
    const d = new Date();
    const dateStr = d.getFullYear().toString() + String(d.getMonth()+1).padStart(2,'0') + String(d.getDate()).padStart(2,'0');
    let orders = [];
    try { orders = JSON.parse(localStorage.getItem('rangoutlet_orders') || '[]'); } catch(e){}
    const todayCount = orders.filter(o => o.orderId && o.orderId.includes(dateStr)).length;
    return `RO-${dateStr}-${String(todayCount+1).padStart(3,'0')}`;
  }

  function saveOrder(orderData){
    try { const orders = JSON.parse(localStorage.getItem('rangoutlet_orders') || '[]'); orders.unshift(orderData); localStorage.setItem('rangoutlet_orders', JSON.stringify(orders)); } catch(e){}
    if (ORDER_WEBHOOK_URL){
      fetch(ORDER_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(orderData) })
      .then(res => res.json()).then(data => console.log('✓ Order logged:', data)).catch(e => console.warn('Order save failed:', e));
    }
  }

  // ---------------- SEARCH ENGINE ----------------
  const searchToggle = document.getElementById('searchToggle');
  const searchPanel = document.getElementById('searchPanel');
  const navSearchInput = document.getElementById('navSearchInput');

  if (searchToggle && searchPanel) {
    searchToggle.addEventListener('click', (e) => { e.stopPropagation(); const isOpen = searchPanel.classList.toggle('open'); searchToggle.setAttribute('aria-expanded', isOpen); if (isOpen && navSearchInput) navSearchInput.focus(); });
    document.addEventListener('click', (e) => { if (!searchPanel.contains(e.target) && !searchToggle.contains(e.target)) { searchPanel.classList.remove('open'); if (searchToggle) searchToggle.setAttribute('aria-expanded', 'false'); } });
  }

  if (navSearchInput) {
    navSearchInput.addEventListener('focus', () => { if (!window.catalogLoaded) window.loadCatalog(); });
    navSearchInput.addEventListener('input', (e) => {
      if (!window.catalogLoaded) window.loadCatalog();
      const query = e.target.value.trim().toLowerCase();
      let resultsBox = document.getElementById('navSearchResults');
      if (!resultsBox && searchPanel) { resultsBox = document.createElement('div'); resultsBox.id = 'navSearchResults'; resultsBox.className = 'search-results-dropdown'; searchPanel.appendChild(resultsBox); }
      if (!query || query.length < 2) { if (resultsBox) resultsBox.style.display = 'none'; return; }
      const matches = (window.state.all || []).filter(p => p.name.toLowerCase().includes(query) || p.brand.toLowerCase().includes(query)).slice(0, 6);
      if (matches.length === 0) resultsBox.innerHTML = `<div class="search-no-res">No fragrances found for "${query}"</div>`;
      else resultsBox.innerHTML = matches.map(p => `<div class="search-res-item" onclick="window.__goProduct('${p.slug || p.id}')"><img src="${p.image}" alt="${p.name}" onerror="this.style.display='none'"><div style="flex-grow:1;"><div class="s-brand">${p.brand}</div><div class="s-name">${p.name} ${p.size || ''}</div></div><div class="s-price">$${p.price.toFixed(2)}</div></div>`).join('');
      resultsBox.style.display = 'block';
    });
  }

  window.__goProduct = function(slug) {
    if (searchPanel) searchPanel.classList.remove('open');
    const resBox = document.getElementById('navSearchResults'); if (resBox) resBox.style.display = 'none';
    go('/products/' + slug);
  };

  // ---------------- ROUTER ----------------
  function showView(name){
    if (name !== 'product' && window.clearProductSchema) window.clearProductSchema();
    if (name !== 'guides' && name !== 'guide-detail' && window.clearGuideSchema) window.clearGuideSchema();
    if (name !== 'brand' && window.clearBrandSchema) window.clearBrandSchema();
    VIEWS.forEach(v => { const el = document.getElementById('view-'+v); if(el) el.hidden = (v !== name); });
    window.scrollTo(0,0);
  }

  function show404(){ showView('notfound'); }

  async function route() {
    let path = window.location.pathname;
    const parts = path.split('/').filter(Boolean);

    if (parts.length === 0) { 
      showView('home'); 
      renderHome(); 
    }
    else if (parts[0] === 'shop') { 
      window.state.shop.category = PATH_CATEGORY[parts[1]] || ''; 
      showView('shop'); 
      populateShopFilters();
      renderShop(); 
    }
    else if (parts[0] === 'brand' && parts[1]) {
      window.state.brand.slug = parts[1];
      showView('brand'); 
      renderBrandHub(parts[1]); 
    }
    else if (parts[0] === 'products' && parts[1]) {
      showView('product');
      if ((!window.ALL_PRODUCTS || window.ALL_PRODUCTS.length < 50) && typeof window.loadCatalog === 'function') {
        await window.loadCatalog();
      }
      renderProductDetail(parts[1]);
    }
    else if (parts[0] === 'guides') {
      if (parts[1]) { renderGuideDetail(parts[1]); showView('guide-detail'); }
      else { renderGuidesIndex(); showView('guides'); }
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

  // Attach API Bridge for Checkout Gateways & External Scripts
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
    getCartItemsList: () => {
      return Object.keys(cart).map(id => {
        const p = window.state.byId[id] || {};
        return { id, name: p.name || 'Fragrance', brand: p.brand || 'RangOutlet', size: p.size || '', quantity: cart[id], price: p.price || 0, cost: p.cost || 0, lineTotal: +((p.price || 0) * cart[id]).toFixed(2) };
      });
    },
    clearCart: () => { cart = {}; saveCart(); renderCart(); },
    saveOrder: saveOrder,
    generateOrderId: generateOrderId,
    applyPromoCode: applyPromoCode,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    toast: toast
  };

  // Immediate Boot Sequence
  try { route(); } catch(e){}
  try { renderCart(); } catch(e){}
  if (window.renderWishBadge) window.renderWishBadge();

  const cTog = document.getElementById('cartToggle'); if(cTog) cTog.addEventListener('click', openDrawer);
  const cDraw = document.getElementById('closeDrawer'); if(cDraw) cDraw.addEventListener('click', closeDrawer);
  if(overlay) overlay.addEventListener('click', closeDrawer);

  // Scheduled Catalog Load
  function scheduleCatalogLoad() {
    if (window.location.pathname.startsWith('/products/')) {
      if (window.loadCatalog) window.loadCatalog();
    } else {
      setTimeout(() => { if (window.loadCatalog) window.loadCatalog(); }, 4000);
    }
  }

  if (document.readyState === 'complete') scheduleCatalogLoad();
  else window.addEventListener('load', scheduleCatalogLoad);

})();
