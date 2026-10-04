(function(){
  document.getElementById('year').textContent = new Date().getFullYear();

  // ==== Config ====
  const FREE_SHIP_THRESHOLD = 50;
  const FLAT_SHIPPING = 6.95;
  const PROMO_CODES = {
    'WELCOME10': { type: 'percent', value: 10, label: '10% off' },
    'SAVE15':    { type: 'percent', value: 15, label: '15% off' },
    'FREESHIP':  { type: 'freeship', value: 0, label: 'Free shipping' },
    'FLAT20':    { type: 'flat', value: 20, minOrder: 75, label: '$20 off orders $75+' }
  };

  const CATEGORY_LABELS = { mens: "Men's", womens: "Women's", unisex: "Unisex", 'gift-sets': "Gift Sets" };
  const PAGE_SIZE = 24;

  let state = {
    all: [], byId: {}, bySlug: {}, usingFallback: false,
    shop: { category: '', brands: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', query: '', visibleCount: PAGE_SIZE },
    promo: null
  };

  const FALLBACK_SAMPLE = [
    {"id":"571506","name":"Obsession","brand":"Calvin Klein","type":"Eau De Toilette Spray (Tester) 4.2 oz","size":"4.2 oz","gender":"Men","category":"mens","desc":"A refreshing, oriental, woody fragrance with lavender, mandarin, clove, nutmeg and amber.","image":"https://img.fragrancex.com/images/products/sku/large/ObsCM42EDP.jpg","cost":15.0,"price":20.99},
    {"id":"400105","name":"Opium","brand":"Yves Saint Laurent","type":"Eau De Toilette Spray 3.3 oz","size":"3.3 oz","gender":"Men","category":"mens","desc":"A sharp, oriental, woody fragrance with vanilla, ginger, pepper and cedar.","image":"https://img.fragrancex.com/images/products/sku/large/OPI100TSM.jpg","cost":99.0,"price":138.99},
    {"id":"429836","name":"PACO Unisex","brand":"Paco Rabanne","type":"Eau De Toilette Spray (Unisex Tester) 3.4 oz","size":"3.4 oz","gender":"Men","category":"unisex","desc":"A fresh blend of citrus, berries, grass and musk.","image":"https://img.fragrancex.com/images/products/sku/large/putests.jpg","cost":18.17,"price":25.99},
    {"id":"401019","name":"Red Jeans","brand":"Versace","type":"Eau De Toilette Spray 2.5 oz","size":"2.5 oz","gender":"Women","category":"womens","desc":"A sharp, flowery fragrance with jasmine, vanilla, musk, sandalwood and lily.","image":"https://img.fragrancex.com/images/products/sku/large/W140766R.jpg","cost":15.34,"price":21.99},
    {"id":"532708","name":"Coco Mademoiselle","brand":"Chanel","type":"Eau De Parfum Spray 1.7 oz","size":"1.7 oz","gender":"Women","category":"womens","desc":"Sweet and woody notes of bergamot, mandarin orange and orange blossom.","image":"https://img.fragrancex.com/images/products/sku/large/COMES17.jpg","cost":151.6,"price":211.99},
    {"id":"402424","name":"Weekend","brand":"Burberry","type":"Eau De Toilette Spray 3.4 oz","size":"3.4 oz","gender":"Men","category":"mens","desc":"A sharp, woody, mossy fragrance of crisp woods and citrus.","image":"https://img.fragrancex.com/images/products/sku/large/M141060W.jpg","cost":27.83,"price":38.99},
    {"id":"450140","name":"Baldessarini","brand":"Hugo Boss","type":"Eau De Cologne Spray (Tester) 2.5 oz","size":"2.5 oz","gender":"Men","category":"mens","desc":"Rich, earthy and euphoric, refined by living patchouli flower.","image":"https://img.fragrancex.com/images/products/sku/large/BM25U.jpg","cost":23.0,"price":31.99},
    {"id":"411205","name":"Dolce & Gabbana","brand":"Dolce & Gabbana","type":"Eau De Toilette Spray 4.2 oz","size":"4.2 oz","gender":"Men","category":"mens","desc":"Refined, spicy, lavender and amber with lemon, orange and cedar.","image":"https://img.fragrancex.com/images/products/sku/large/MDOLCE.jpg","cost":37.24,"price":51.99},
    {"id":"412776","name":"Emporio Armani","brand":"Giorgio Armani","type":"Eau De Toilette Spray 3.4 oz","size":"3.4 oz","gender":"Men","category":"mens","desc":"A sharp, woody, mossy fragrance with spices, vetiver and aromatic woods.","image":"https://img.fragrancex.com/images/products/sku/large/MEMPORA.jpg","cost":58.0,"price":80.99},
    {"id":"413786","name":"Gucci Rush","brand":"Gucci","type":"Eau De Toilette Spray 1.7 oz","size":"1.7 oz","gender":"Women","category":"womens","desc":"Floral gardenia, coriander seeds, jasmine, rose and vanilla.","image":"https://img.fragrancex.com/images/products/sku/large/RUSTS17.jpg","cost":69.0,"price":96.99},
    {"id":"463402","name":"Black Orchid","brand":"Tom Ford","type":"Eau De Parfum Spray 1 oz","size":"1 oz","gender":"Women","category":"womens","desc":"An intoxicating, luxurious blend developed under the Tom Ford name.","image":"https://img.fragrancex.com/images/products/sku/large/TOMFBOES1.jpg","cost":56.71,"price":79.99}
  ];

  function fmt(n){ return '$' + n.toFixed(2); }
  function toast(msg){
    const host = document.getElementById('toastHost');
    if(!host) return;
    const el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }
  function svgPlaceholder(){
    return `<svg viewBox="0 0 60 100" xmlns="http://www.w3.org/2000/svg" style="width:60%;height:60%;">
      <rect x="22" y="6" width="16" height="10" rx="2" fill="#b8935a"/>
      <path d="M18 16 C18 16 14 24 14 34 L14 86 C14 92 18 96 25 96 L35 96 C42 96 46 92 46 86 L46 34 C46 24 42 16 42 16 Z" fill="none" stroke="#b8935a" stroke-width="2"/>
    </svg>`;
  }

  // ---------------- Wishlist ----------------
  let wishlist = [];
  try { wishlist = JSON.parse(localStorage.getItem('rangoutlet_wishlist') || '[]'); } catch(e){ wishlist = []; }
  function saveWishlist(){ try { localStorage.setItem('rangoutlet_wishlist', JSON.stringify(wishlist)); } catch(e){} }
  function isWished(id){ return wishlist.includes(id); }
  function toggleWish(id){
    if (isWished(id)) wishlist = wishlist.filter(x => x !== id);
    else wishlist.push(id);
    saveWishlist();
    renderWishBadge();
  }
  function renderWishBadge(){
    const badge = document.getElementById('wishCount');
    if(!badge) return;
    badge.hidden = wishlist.length === 0;
    badge.textContent = wishlist.length;
  }

  // ---------------- Data loading ----------------
  async function loadCatalog(){
    try {
      const res = await fetch('/products.json');
      if (!res.ok) throw new Error('missing');
      const data = await res.json();
      state.all = data;
      state.usingFallback = false;
    } catch(e){
      state.all = FALLBACK_SAMPLE;
      state.usingFallback = true;
    }
    state.all.forEach(p => { p.slug = p.slug || p.id; state.byId[p.id] = p; state.bySlug[p.slug] = p; });
  }

  // ---------------- Product card render ----------------
  function productCard(p){
    return `<div class="p-card" data-id="${p.id}" data-slug="${p.slug||p.id}" role="link" tabindex="0">
      <button class="wish-btn ${isWished(p.id)?'active':''}" data-wish="${p.id}" aria-label="Save to wishlist">
        <svg viewBox="0 0 24 24" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.6Z"/></svg>
      </button>
      <div class="thumb"><img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.parentElement.innerHTML=window.__svgPh();"></div>
      <div class="body">
        <div class="pbrand">${p.brand}</div>
        <h4>${p.name}</h4>
        <div class="psize">${p.size || ''}</div>
        <div class="prow">
          <span class="price">${fmt(p.price)}</span>
          <button class="add-mini" data-id="${p.id}">Add</button>
        </div>
      </div>
    </div>`;
  }
  window.__svgPh = svgPlaceholder;

  function wireCardEvents(container){
    if(!container) return;
    container.querySelectorAll('.p-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.add-mini') || e.target.closest('.wish-btn')) return;
        go('/products/' + card.getAttribute('data-slug'));
      });
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter') go('/products/' + card.getAttribute('data-slug')); });
    });
    container.querySelectorAll('[data-wish]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleWish(btn.getAttribute('data-wish'));
        btn.classList.toggle('active', isWished(btn.getAttribute('data-wish')));
      });
    });
    container.querySelectorAll('.add-mini').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        addToCart(btn.getAttribute('data-id'));
        const original = btn.textContent;
        btn.textContent = '✓'; btn.classList.add('added');
        setTimeout(() => { btn.textContent = original; btn.classList.remove('added'); }, 1000);
      });
    });
  }

  // ---------------- Home view ----------------
  function renderHome(){
    const counts = { mens:0, womens:0, unisex:0, 'gift-sets':0 };
    state.all.forEach(p => { if (counts[p.category] !== undefined) counts[p.category]++; });
    const catIcons = { mens:'👔', womens:'💐', unisex:'✨', 'gift-sets':'🎁' };
    const catGrid = document.getElementById('categoryGrid');
    if(catGrid){
      catGrid.innerHTML = Object.keys(CATEGORY_LABELS).map(cat => `
        <div class="cat-card" data-cat="${cat}">
          <div class="emoji">${catIcons[cat]}</div>
          <h3>${CATEGORY_LABELS[cat]}</h3>
          <div class="count">${counts[cat].toLocaleString()} products</div>
        </div>
      `).join('');
      catGrid.querySelectorAll('.cat-card').forEach(c => {
        c.addEventListener('click', () => go('/shop/' + CATEGORY_PATH[c.getAttribute('data-cat')]));
      });
    }

    const step = Math.max(1, Math.floor(state.all.length / 12));
    const featured = state.all.filter((_,i) => i % step === 0).slice(0, 12);
    const featScroll = document.getElementById('featuredScroll');
    if(featScroll){
      featScroll.innerHTML = featured.map(productCard).join('');
      wireCardEvents(featScroll);
    }

    const step2 = Math.max(1, Math.floor(state.all.length / 130) || 1);
    const more = state.all.filter((_,i) => i % step2 === 7).slice(0, 8);
    const mGrid = document.getElementById('moreGrid');
    if(mGrid){
      mGrid.innerHTML = more.map(productCard).join('');
      wireCardEvents(mGrid);
    }

    const brandCounts = {};
    state.all.forEach(p => { brandCounts[p.brand] = (brandCounts[p.brand]||0)+1; });
    const topBrands = Object.entries(brandCounts).sort((a,b)=>b[1]-a[1]).slice(0,16).map(x=>x[0]);
    const bPills = document.getElementById('brandPills');
    if(bPills){
      bPills.innerHTML = topBrands.map(b => `<div class="brand-pill" data-brand="${b}">${b}</div>`).join('');
      bPills.querySelectorAll('.brand-pill').forEach(el => {
        el.addEventListener('click', () => {
          state.shop = Object.assign(state.shop, { brands: new Set([el.getAttribute('data-brand')]), category:'', visibleCount: PAGE_SIZE });
          go('/shop');
        });
      });
    }

    observeFades();
  }

  function observeFades(){
    const els = document.querySelectorAll('.fade-up:not(.in)');
    if (!('IntersectionObserver' in window)){ els.forEach(el => el.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    els.forEach(el => io.observe(el));
  }

  // ---------------- Shop view ----------------
  function shopFilteredList(){
    let list = state.all.filter(p => {
      if (state.shop.category && p.category !== state.shop.category) return false;
      if (state.shop.brands.size && !state.shop.brands.has(p.brand)) return false;
      if (p.price < state.shop.priceMin || p.price > state.shop.priceMax) return false;
      if (state.shop.query){
        const q = state.shop.query.toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q)) return false;
      }
      return true;
    });
    if (state.shop.sort === 'price-low') list.sort((a,b)=>a.price-b.price);
    else if (state.shop.sort === 'price-high') list.sort((a,b)=>b.price-a.price);
    else if (state.shop.sort === 'name') list.sort((a,b)=>a.name.localeCompare(b.name));
    return list;
  }

  function populateShopFilters(){
    const catList = document.getElementById('categoryFilterList');
    if(catList){
      catList.innerHTML = Object.keys(CATEGORY_LABELS).map(cat => `
        <label><input type="checkbox" data-cat="${cat}" ${state.shop.category===cat?'checked':''}> ${CATEGORY_LABELS[cat]}</label>
      `).join('') + `<label><input type="checkbox" data-cat="" ${!state.shop.category?'checked':''} style="display:none;"></label>`;
      catList.querySelectorAll('input[data-cat]').forEach(cb => {
        cb.addEventListener('change', () => {
          catList.querySelectorAll('input[data-cat]').forEach(o => { if (o!==cb) o.checked=false; });
          state.shop.category = cb.checked ? cb.getAttribute('data-cat') : '';
          state.shop.visibleCount = PAGE_SIZE;
          renderShop();
        });
      });
    }

    const brandCounts = {};
    state.all.forEach(p => { brandCounts[p.brand] = (brandCounts[p.brand]||0)+1; });
    const allBrands = Object.keys(brandCounts).sort();
    function renderBrandList(filterText){
      const list = allBrands.filter(b => !filterText || b.toLowerCase().includes(filterText.toLowerCase()));
      const bFilterList = document.getElementById('brandFilterList');
      if(!bFilterList) return;
      bFilterList.innerHTML = list.slice(0,150).map(b => `
        <label><input type="checkbox" data-brand="${b}" ${state.shop.brands.has(b)?'checked':''}> ${b} (${brandCounts[b]})</label>
      `).join('');
      bFilterList.querySelectorAll('input[data-brand]').forEach(cb => {
        cb.addEventListener('change', () => {
          const b = cb.getAttribute('data-brand');
          if (cb.checked) state.shop.brands.add(b); else state.shop.brands.delete(b);
          state.shop.visibleCount = PAGE_SIZE;
          renderShop();
        });
      });
    }
    renderBrandList('');
    const bSearch = document.getElementById('brandSearchInput');
    if(bSearch) bSearch.oninput = (e) => renderBrandList(e.target.value);

    document.querySelectorAll('#pricePresets button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#pricePresets button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.shop.priceMin = parseFloat(btn.getAttribute('data-min'));
        state.shop.priceMax = parseFloat(btn.getAttribute('data-max'));
        state.shop.visibleCount = PAGE_SIZE;
        renderShop();
      });
    });

    const sortSel = document.getElementById('sortSelect');
    if(sortSel){
      sortSel.value = state.shop.sort;
      sortSel.onchange = (e) => { state.shop.sort = e.target.value; renderShop(); };
    }
  }

  function renderShop(){
    const shopTitle = document.getElementById('shopTitle');
    if(shopTitle) shopTitle.textContent = state.shop.category ? CATEGORY_LABELS[state.shop.category] : 'All Fragrances';
    const shopBread = document.getElementById('shopBreadcrumb');
    if(shopBread) shopBread.textContent = state.shop.category ? CATEGORY_LABELS[state.shop.category] : 'Shop';

    const list = shopFilteredList();
    const resCount = document.getElementById('resultCount');
    if(resCount) resCount.textContent = list.length.toLocaleString() + (list.length===1?' result':' results');

    const grid = document.getElementById('shopGrid');
    if(!grid) return;
    if (list.length === 0){
      grid.innerHTML = '<div class="empty-state">No products match your filters. Try adjusting your selection.</div>';
      document.getElementById('loadMoreWrap').style.display = 'none';
      return;
    }
    const visible = list.slice(0, state.shop.visibleCount);
    grid.innerHTML = visible.map(productCard).join('');
    wireCardEvents(grid);
    document.getElementById('loadMoreWrap').style.display = visible.length < list.length ? 'block' : 'none';
  }

  const loadMoreBtn = document.getElementById('loadMoreBtn');
  if(loadMoreBtn){
    loadMoreBtn.addEventListener('click', () => {
      state.shop.visibleCount += PAGE_SIZE;
      renderShop();
    });
  }

  function renderWishlistPage(){
    const grid = document.getElementById('wishlistGrid');
    if(!grid) return;
    const items = wishlist.map(id => state.byId[id]).filter(Boolean);
    if (items.length === 0){
      grid.innerHTML = '<div class="wishlist-empty">Your wishlist is empty. <a href="/shop" style="text-decoration:underline;">Start browsing</a> to save your favorites.</div>';
      return;
    }
    grid.innerHTML = items.map(productCard).join('');
    wireCardEvents(grid);
  }
  const wishTog = document.getElementById('wishToggle');
  if(wishTog) wishTog.addEventListener('click', () => go('/wishlist'));

  // ---------------- Product detail view ----------------
  let pdQty = 1;
  let pdCtaObserver = null;
  function renderProductDetail(id){
    const p = state.bySlug[id] || state.byId[id];
    if (!p){ show404(); return; }
    pdQty = 1;
    document.getElementById('pdQtyVal').textContent = '1';
    document.getElementById('pdBreadcrumb').innerHTML = `<a href="/">Home</a> / <a href="/shop/${CATEGORY_PATH[p.category]}">${CATEGORY_LABELS[p.category]||'Shop'}</a> / ${p.name}`;
    const pdImg = document.getElementById('pdImage');
    pdImg.src = p.image;
    pdImg.alt = p.name + ' by ' + p.brand + (p.size ? ' ' + p.size : '') + ' bottle';
    pdImg.onerror = function(){ this.parentElement.innerHTML = svgPlaceholder(); };
    document.getElementById('pdBrand').textContent = p.brand;
    document.getElementById('pdName').textContent = p.name;
    document.getElementById('pdSize').textContent = [p.size, p.type].filter(Boolean).join(' · ');
    document.getElementById('pdPrice').textContent = fmt(p.price);
    document.getElementById('pdDesc').textContent = p.desc || 'No additional description available for this fragrance.';

    updateSEOTags({
      title: `${p.name} by ${p.brand}${p.size ? ' ' + p.size : ''} — ${fmt(p.price)} | RangOutlet`,
      description: `Buy ${p.brand} ${p.name}${p.size ? ' ' + p.size : ''} for ${fmt(p.price)}. 100% authentic, free shipping on orders over $50. Shop now at RangOutlet.`,
      image: p.image,
      product: p
    });

    document.getElementById('pdAddBtn').onclick = () => { addToCart(p.id, pdQty); toast('Added to bag ✓'); };
    document.getElementById('pdBuyNowBtn').onclick = () => { addToCart(p.id, pdQty); openDrawer(); };
    document.getElementById('pdQtyMinus').onclick = () => { pdQty = Math.max(1, pdQty-1); document.getElementById('pdQtyVal').textContent = pdQty; };
    document.getElementById('pdQtyPlus').onclick = () => { pdQty += 1; document.getElementById('pdQtyVal').textContent = pdQty; };

    const wishBtn = document.getElementById('pdWishBtn');
    wishBtn.classList.toggle('active', isWished(p.id));
    wishBtn.onclick = () => { toggleWish(p.id); wishBtn.classList.toggle('active', isWished(p.id)); };

    initZoom(p.image);
    document.getElementById('pdFullscreenBtn').onclick = () => openLightbox(p.image, p.name);
    pdImg.onclick = () => openLightbox(p.image, p.name);

    document.getElementById('stickyCtaName').textContent = p.name;
    document.getElementById('stickyCtaPrice').textContent = fmt(p.price);
    document.getElementById('stickyCtaBtn').onclick = () => { addToCart(p.id, 1); toast('Added to bag ✓'); };
    if (pdCtaObserver) pdCtaObserver.disconnect();
    if ('IntersectionObserver' in window){
      pdCtaObserver = new IntersectionObserver((entries) => {
        entries.forEach(e => document.getElementById('stickyCta').classList.toggle('show', !e.isIntersecting));
      }, { threshold: 0 });
      pdCtaObserver.observe(document.getElementById('pdAddBtn'));
    }

    const related = state.all.filter(x => x.brand === p.brand && x.id !== p.id).slice(0, 10);
    const relScroll = document.getElementById('relatedScroll');
    if(relScroll){
      relScroll.innerHTML = related.map(productCard).join('');
      wireCardEvents(relScroll);
    }
    window.scrollTo(0,0);
  }

  // ---------------- Image zoom ----------------
  function initZoom(imageUrl){
    const wrap = document.getElementById('pdImageWrap');
    const lens = document.getElementById('zoomLens');
    const panel = document.getElementById('zoomPanel');
    if(!wrap || !lens || !panel) return;
    panel.style.backgroundImage = `url(${imageUrl})`;
    panel.style.backgroundSize = '250%';

    wrap.onmousemove = (e) => {
      if (window.matchMedia('(max-width: 1099px)').matches) return;
      const rect = wrap.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      lens.style.display = 'block';
      lens.style.left = Math.max(0, Math.min(x - 60, rect.width - 120)) + 'px';
      lens.style.top = Math.max(0, Math.min(y - 60, rect.height - 120)) + 'px';
      const percX = (x / rect.width) * 100, percY = (y / rect.height) * 100;
      panel.style.backgroundPosition = `${percX}% ${percY}%`;
    };
    wrap.onmouseleave = () => { lens.style.display = 'none'; };

    const img = document.getElementById('pdImage');
    if(!img) return;
    img.style.transform = 'scale(1)';
    img.style.transition = 'transform .15s ease';
    let scale = 1, lastTap = 0, startDist = 0, lastScale = 1;
    img.ontouchend = (e) => {
      const now = Date.now();
      if (now - lastTap < 300){
        scale = scale > 1 ? 1 : 2.2;
        img.style.transform = `scale(${scale})`;
      }
      lastTap = now;
    };
    img.ontouchstart = (e) => {
      if (e.touches.length === 2){
        startDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        lastScale = scale;
      }
    };
    img.ontouchmove = (e) => {
      if (e.touches.length === 2){
        e.preventDefault();
        const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        scale = Math.max(1, Math.min(lastScale * (dist/startDist), 3));
        img.style.transform = `scale(${scale})`;
      }
    };
  }

  function openLightbox(src, alt){
    document.getElementById('lightboxImg').src = src;
    document.getElementById('lightboxImg').alt = alt;
    document.getElementById('lightbox').classList.add('open');
  }
  function closeLightbox(){ document.getElementById('lightbox').classList.remove('open'); }
  const lbClose = document.getElementById('lightboxClose');
  if(lbClose) lbClose.addEventListener('click', closeLightbox);
  const lb = document.getElementById('lightbox');
  if(lb) lb.addEventListener('click', (e) => { if (e.target.id === 'lightbox') closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  // ---------------- Cart ----------------
  let cart = {};
  try { const saved = localStorage.getItem('rangoutlet_cart'); if (saved) cart = JSON.parse(saved); } catch(e){ cart = {}; }
  function saveCart(){ try { localStorage.setItem('rangoutlet_cart', JSON.stringify(cart)); } catch(e){} }
  function addToCart(id, qty){ qty = qty || 1; cart[id] = (cart[id]||0) + qty; saveCart(); renderCart(); }
  function changeQty(id, delta){ if (!cart[id]) return; cart[id] += delta; if (cart[id] <= 0) delete cart[id]; saveCart(); renderCart(); }
  function removeItem(id){ delete cart[id]; saveCart(); renderCart(); }

  function cartSubtotal(){
    return Object.keys(cart).reduce((sum, id) => { const p = state.byId[id]; return p ? sum + p.price*cart[id] : sum; }, 0);
  }
  function computeShipping(subtotal){
    if (state.promo && state.promo.type === 'freeship') return 0;
    return subtotal >= FREE_SHIP_THRESHOLD || subtotal === 0 ? 0 : FLAT_SHIPPING;
  }
  function computeDiscount(subtotal){
    if (!state.promo) return 0;
    if (state.promo.type === 'percent') return subtotal * (state.promo.value/100);
    if (state.promo.type === 'flat') return subtotal >= (state.promo.minOrder||0) ? state.promo.value : 0;
    return 0;
  }

  function renderCart(){
    const ids = Object.keys(cart);
    const countBadge = document.getElementById('cartCount');
    const totalQty = ids.reduce((s,id)=>s+cart[id],0);
    if(countBadge){
      countBadge.hidden = totalQty === 0;
      countBadge.textContent = totalQty;
    }

    const itemsEl = document.getElementById('drawerItems');
    if(itemsEl){
      if (ids.length === 0){
        itemsEl.innerHTML = `<div class="empty-msg">Your bag is empty.<br>Add a fragrance to get started.</div>`;
      } else {
        itemsEl.innerHTML = ids.map(id => {
          const p = state.byId[id]; if (!p) return '';
          const qty = cart[id];
          return `<div class="line-item">
            <div class="thumb"><img src="${p.image}" alt="" onerror="this.style.display='none'"></div>
            <div style="flex-grow:1;">
              <h4>${p.name}</h4>
              <div class="lb">${p.brand}</div>
              <div class="qty-row">
                <button class="qty-btn" data-act="minus" data-id="${id}">–</button>
                <span>${qty}</span>
                <button class="qty-btn" data-act="plus" data-id="${id}">+</button>
                <button class="remove-link" data-id="${id}">Remove</button>
              </div>
            </div>
            <div class="line-price">${fmt(p.price*qty)}</div>
          </div>`;
        }).join('');
        itemsEl.querySelectorAll('.qty-btn').forEach(btn => btn.addEventListener('click', () => changeQty(btn.getAttribute('data-id'), btn.getAttribute('data-act')==='plus'?1:-1)));
        itemsEl.querySelectorAll('.remove-link').forEach(btn => btn.addEventListener('click', () => removeItem(btn.getAttribute('data-id'))));
      }
    }

    const subtotal = cartSubtotal();
    const shipping = computeShipping(subtotal);
    const discount = computeDiscount(subtotal);
    const total = Math.max(0, subtotal + shipping - discount);

    if(document.getElementById('sumSubtotal')) document.getElementById('sumSubtotal').textContent = fmt(subtotal);
    if(document.getElementById('sumShipping')) document.getElementById('sumShipping').textContent = shipping === 0 ? 'Free' : fmt(shipping);
    if(document.getElementById('sumDiscountRow')) document.getElementById('sumDiscountRow').style.display = discount > 0 ? 'flex' : 'none';
    if(document.getElementById('sumDiscount')) document.getElementById('sumDiscount').textContent = '-' + fmt(discount);
    if(document.getElementById('sumTotal')) document.getElementById('sumTotal').textContent = fmt(total);
  }

  const pApply = document.getElementById('promoApply');
  if(pApply){
    pApply.addEventListener('click', () => {
      const code = document.getElementById('promoInput').value.trim().toUpperCase();
      const msg = document.getElementById('promoMsg');
      if (!code){ msg.textContent = ''; return; }
      const found = PROMO_CODES[code];
      if (!found){ msg.textContent = 'Invalid code.'; msg.style.color = 'var(--error)'; state.promo = null; }
      else { state.promo = found; msg.textContent = 'Applied: ' + found.label; msg.style.color = 'var(--success)'; }
      renderCart();
    });
  }

  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('overlay');
  function openDrawer(){ if(drawer) drawer.classList.add('open'); if(overlay) overlay.classList.add('open'); }
  function closeDrawer(){ if(drawer) drawer.classList.remove('open'); if(overlay) overlay.classList.remove('open'); }
  const cTog = document.getElementById('cartToggle');
  if(cTog) cTog.addEventListener('click', openDrawer);
  const cDraw = document.getElementById('closeDrawer');
  if(cDraw) cDraw.addEventListener('click', closeDrawer);
  if(overlay) overlay.addEventListener('click', closeDrawer);

  // ---------------- Backend Order Logging ----------------
  const ORDER_WEBHOOK_URL = 'https://orders-api.khatrihemant.workers.dev/api/orders';

  function generateOrderId(){
    const d = new Date();
    const dateStr = d.getFullYear().toString() + String(d.getMonth()+1).padStart(2,'0') + String(d.getDate()).padStart(2,'0');
    let orders = [];
    try { orders = JSON.parse(localStorage.getItem('rangoutlet_orders') || '[]'); } catch(e){}
    const todayCount = orders.filter(o => o.orderId && o.orderId.includes(dateStr)).length;
    return `RO-${dateStr}-${String(todayCount+1).padStart(3,'0')}`;
  }

  function saveOrder(orderData){
    try {
      const orders = JSON.parse(localStorage.getItem('rangoutlet_orders') || '[]');
      orders.unshift(orderData);
      localStorage.setItem('rangoutlet_orders', JSON.stringify(orders));
    } catch(e){ console.error('Failed to save order locally:', e); }

    if (ORDER_WEBHOOK_URL && ORDER_WEBHOOK_URL.includes('workers.dev')){
      fetch(ORDER_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      })
      .then(res => res.json())
      .then(data => console.log('✓ Order synced to admin dashboard:', data))
      .catch(e => console.warn('Could not sync order to admin:', e));
    }
  }

  // ---------------- PayPal Buttons ----------------
  function renderPayPalButtons(){
    const fbNote = document.getElementById('paypalFallbackNote');
    if (!window.paypal){ if(fbNote) fbNote.style.display = 'block'; return; }
    window.paypal.Buttons({
      style: { color: 'gold', shape: 'pill', label: 'paypal', height: 45 },
      createOrder: function(data, actions){
        const subtotalCents = Object.keys(cart).reduce((sum, id) => {
          const p = state.byId[id]; return p ? sum + Math.round(p.price*100)*cart[id] : sum;
        }, 0);
        if (subtotalCents <= 0){ toast('Your bag is empty.'); return Promise.reject(new Error('Empty cart')); }
        const subtotal = subtotalCents/100;
        const shippingCents = Math.round(computeShipping(subtotal)*100);
        const discountCents = Math.round(computeDiscount(subtotal)*100);
        const totalCents = subtotalCents + shippingCents - discountCents;

        const preOrderId = generateOrderId();
        sessionStorage.setItem('pending_order_id', preOrderId);

        return actions.order.create({
          purchase_units: [{
            invoice_id: preOrderId,
            custom_id: preOrderId,
            amount: {
              currency_code: 'USD',
              value: (totalCents/100).toFixed(2),
              breakdown: {
                item_total: { currency_code: 'USD', value: (subtotalCents/100).toFixed(2) },
                shipping: { currency_code: 'USD', value: (shippingCents/100).toFixed(2) },
                discount: { currency_code: 'USD', value: (discountCents/100).toFixed(2) }
              }
            },
            items: Object.keys(cart).map(id => {
              const p = state.byId[id];
              return { name: `${p.brand} ${p.name}`.slice(0,127), unit_amount: { currency_code: 'USD', value: p.price.toFixed(2) }, quantity: String(cart[id]), category: 'PHYSICAL_GOODS' };
            })
          }],
          application_context: { brand_name: 'RangOutlet', shipping_preference: 'GET_FROM_FILE' }
        });
      },
      onApprove: function(data, actions){
        return actions.order.capture().then(function(details){
          const capture = details.purchase_units?.[0]?.payments?.captures?.[0];
          const status = capture?.status;
          if (status && status !== 'COMPLETED'){
            toast('Payment is pending review — you\'ll get an update by email.');
          }
          const name = details.payer?.name?.given_name || '';
          toast('Payment complete — thank you' + (name?', '+name:'') + '!');

          const orderData = {
            orderId: sessionStorage.getItem('pending_order_id') || generateOrderId(),
            orderDate: new Date().toISOString(),
            status: status === 'COMPLETED' ? 'paid' : 'pending',
            paypalOrderId: details.id,
            paypalTransactionId: capture?.id || details.id,
            paymentStatus: status || '',
            customer: {
              name: [details.payer?.name?.given_name, details.payer?.name?.surname].filter(Boolean).join(' '),
              email: details.payer?.email_address || ''
            },
            shippingAddress: {
              fullName: details.purchase_units?.[0]?.shipping?.name?.full_name || '',
              addressLine1: details.purchase_units?.[0]?.shipping?.address?.address_line_1 || '',
              addressLine2: details.purchase_units?.[0]?.shipping?.address?.address_line_2 || '',
              city: details.purchase_units?.[0]?.shipping?.address?.admin_area_2 || '',
              state: details.purchase_units?.[0]?.shipping?.address?.admin_area_1 || '',
              zipCode: details.purchase_units?.[0]?.shipping?.address?.postal_code || '',
              country: details.purchase_units?.[0]?.shipping?.address?.country_code || ''
            },
            items: Object.keys(cart).map(id => {
              const p = state.byId[id];
              return { id, name: p.name, brand: p.brand, size: p.size, quantity: cart[id], unitPrice: p.price, lineTotal: +(p.price*cart[id]).toFixed(2) };
            }),
            subtotal: cartSubtotal(),
            shipping: computeShipping(cartSubtotal()),
            discount: computeDiscount(cartSubtotal()),
            promoCode: state.promo ? document.getElementById('promoInput').value.trim().toUpperCase() : null,
            total: Math.max(0, cartSubtotal() + computeShipping(cartSubtotal()) - computeDiscount(cartSubtotal())),
            fulfillment: { status: 'unfulfilled', trackingNumber: '', carrier: '', notes: '' }
          };

          saveOrder(orderData);
          sessionStorage.removeItem('pending_order_id');

          cart = {}; state.promo = null; saveCart(); renderCart(); closeDrawer();
        }).catch(function(err){
          console.error('Capture failed:', err);
          toast('We could not process your payment. Please try again or contact support.');
        });
      },
      onError: function(err){
        console.error('PayPal SDK error:', err);
        toast('Something went wrong with PayPal. Please refresh and try again.');
      },
      onCancel: function(){ toast('Checkout cancelled. Your bag is still saved.'); }
    }).render('#paypal-button-container');
  }
  window.addEventListener('load', () => setTimeout(renderPayPalButtons, 400));

  const newsForm = document.getElementById('newsletterForm');
  if(newsForm){
    newsForm.addEventListener('submit', (e) => {
      e.preventDefault(); toast('Thanks for subscribing!'); e.target.reset();
    });
  }

  // ---------------- Search ----------------
  const searchToggle = document.getElementById('searchToggle');
  const searchPanel = document.getElementById('searchPanel');
  if(searchToggle && searchPanel){
    searchToggle.addEventListener('click', () => {
      const open = searchPanel.classList.toggle('open');
      searchToggle.setAttribute('aria-expanded', open);
      if (open) document.getElementById('navSearchInput').focus();
    });
  }
  const nSearch = document.getElementById('navSearchInput');
  if(nSearch){
    nSearch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter'){
        state.shop.query = e.target.value.trim();
        state.shop.visibleCount = PAGE_SIZE;
        go('/shop');
        searchPanel.classList.remove('open');
      }
    });
  }

  // ---------------- Dynamic SEO meta tags ----------------
  function updateSEOTags(pageData){
    document.title = pageData.title;
    const mDesc = document.getElementById('metaDescription');
    if(mDesc) mDesc.setAttribute('content', pageData.description);
    const cLink = document.getElementById('canonicalLink');
    if(cLink) cLink.setAttribute('href', pageData.url || window.location.href);
    const ogT = document.getElementById('ogTitle');
    if(ogT) ogT.setAttribute('content', pageData.title);
    const ogD = document.getElementById('ogDescription');
    if(ogD) ogD.setAttribute('content', pageData.description);
    const ogI = document.getElementById('ogImage');
    if(ogI) ogI.setAttribute('content', pageData.image || '');
    const ogU = document.getElementById('ogUrl');
    if(ogU) ogU.setAttribute('content', pageData.url || window.location.href);

    const ld = [];
    if (pageData.product){
      const p = pageData.product;
      ld.push({
        '@context': 'https://schema.org', '@type': 'Product', name: p.name,
        brand: { '@type': 'Brand', name: p.brand }, description: p.desc || pageData.description,
        image: p.image, sku: p.id,
        offers: { '@type': 'Offer', price: p.price.toFixed(2), priceCurrency: 'USD',
          availability: 'https://schema.org/InStock', seller: { '@type': 'Organization', name: 'RangOutlet' },
          url: window.location.href }
      });
    }
    if (pageData.breadcrumb){
      ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: pageData.breadcrumb.map((b,i) => ({ '@type':'ListItem', position:i+1, name:b.name, item:b.url })) });
    }
    const ldDyn = document.getElementById('ldDynamic');
    if(ldDyn) ldDyn.textContent = JSON.stringify(ld.length === 1 ? ld[0] : ld);
  }

  // ---------------- Order tracking ----------------
  const trkBtn = document.getElementById('trackSubmitBtn');
  if(trkBtn){
    trkBtn.addEventListener('click', () => {
      const orderId = document.getElementById('trackOrderId').value.trim().toUpperCase();
      const email = document.getElementById('trackEmail').value.trim().toLowerCase();
      const resultEl = document.getElementById('trackResult');
      if (!orderId || !email){ resultEl.innerHTML = '<p style="color:var(--error);">Please enter both your Order ID and email.</p>'; return; }
      let orders = [];
      try { orders = JSON.parse(localStorage.getItem('rangoutlet_orders') || '[]'); } catch(e){}
      const order = orders.find(o => o.orderId === orderId && (o.customer?.email||'').toLowerCase() === email);
      if (!order){
        resultEl.innerHTML = `<p>We couldn't find that order on this device. Note: order lookup currently only works on the same browser/device the order was placed on, unless a cloud sync is configured. Check your Order ID and email, or contact <a href="mailto:support@rangoutlet.com">support@rangoutlet.com</a>.</p>`;
        return;
      }
      const steps = [
        { label: 'Order Placed', done: true },
        { label: 'Payment Confirmed', done: order.status === 'paid' },
        { label: 'Processing', done: order.fulfillment.status !== 'unfulfilled' },
        { label: 'Shipped', done: ['shipped','delivered'].includes(order.fulfillment.status) },
        { label: 'Delivered', done: order.fulfillment.status === 'delivered' }
      ];
      resultEl.innerHTML = `
        <h3 style="margin-bottom:6px;">Order #${order.orderId}</h3>
        <p style="color:var(--text-dim);margin-bottom:20px;">Placed ${new Date(order.orderDate).toLocaleDateString()}</p>
        ${steps.map(s => `<div style="padding:8px 0;">${s.done?'✅':'○'} ${s.label}</div>`).join('')}
        ${order.fulfillment.trackingNumber ? `<p style="margin-top:14px;">Tracking (${order.fulfillment.carrier||'carrier'}): <strong>${order.fulfillment.trackingNumber}</strong></p>` : ''}
      `;
    });
  }

  // ---------------- Cookie banner ----------------
  const cookieBanner = document.getElementById('cookieBanner');
  if (cookieBanner && !localStorage.getItem('rangoutlet_cookie_choice')){
    setTimeout(() => cookieBanner.classList.add('show'), 800);
  }
  const cAccept = document.getElementById('cookieAccept');
  if(cAccept) cAccept.addEventListener('click', () => {
    try { localStorage.setItem('rangoutlet_cookie_choice', 'all'); } catch(e){}
    if(cookieBanner) cookieBanner.classList.remove('show');
  });
  const cDecline = document.getElementById('cookieDecline');
  if(cDecline) cDecline.addEventListener('click', () => {
    try { localStorage.setItem('rangoutlet_cookie_choice', 'essential'); } catch(e){}
    if(cookieBanner) cookieBanner.classList.remove('show');
  });

  // ---------------- Announcement bar ----------------
  const annClose = document.getElementById('announceClose');
  if(annClose){
    annClose.addEventListener('click', () => {
      document.getElementById('announceBar').classList.add('hide');
      try { sessionStorage.setItem('rangoutlet_announce_dismissed', '1'); } catch(e){}
    });
  }
  try { if (sessionStorage.getItem('rangoutlet_announce_dismissed')) document.getElementById('announceBar').classList.add('hide'); } catch(e){}

  // ---------------- Back to top ----------------
  const backToTopBtn = document.getElementById('backToTop');
  let backToTopTicking = false;
  window.addEventListener('scroll', () => {
    if (!backToTopBtn || backToTopTicking) return;
    backToTopTicking = true;
    requestAnimationFrame(() => {
      backToTopBtn.classList.toggle('show', window.scrollY > 500);
      backToTopTicking = false;
    });
  }, { passive: true });
  if(backToTopBtn) backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // ---------------- Router ----------------
  const SITE_URL = 'https://www.rangoutlet.com';
  const CATEGORY_PATH = { mens:'mens-cologne', womens:'womens-perfume', unisex:'unisex-fragrances', 'gift-sets':'gift-sets' };
  const PATH_CATEGORY = Object.fromEntries(Object.entries(CATEGORY_PATH).map(([k,v]) => [v,k]));

  const views = ['home','shop','product','about','faq','notfound','wishlist','track','privacy','terms','shipping-returns'];
  function showView(name){
    views.forEach(v => {
      const el = document.getElementById('view-'+v);
      if(el) el.hidden = (v !== name);
    });
    window.scrollTo(0,0);
  }
  function show404(){
    showView('notfound');
    updateSEOTags({ title: 'Page not found — RangOutlet', description: 'The page you are looking for could not be found.' });
  }

  function go(path){
    if (window.location.pathname + window.location.search !== path){
      window.history.pushState({}, '', path);
    }
    route();
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('/') || href.startsWith('//')) return;
    if (a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    go(href);
  });

  window.addEventListener('popstate', route);

  function route(){
    let path = window.location.pathname;
    const parts = path.split('/').filter(Boolean);
    document.querySelectorAll('nav.main-links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === path));
    const sCta = document.getElementById('stickyCta');
    if(sCta) sCta.classList.remove('show');

    if (parts.length === 0){
      showView('home');
      updateSEOTags({ title: 'RangOutlet — Premium Fragrances. Outlet Prices.', description: 'Authentic designer fragrances at outlet prices. Free shipping over $50.', url: SITE_URL + '/' });
      renderHome();
    } else if (parts[0] === 'shop'){
      const catPath = parts[1] || '';
      state.shop.category = PATH_CATEGORY[catPath] || '';
      state.shop.visibleCount = PAGE_SIZE;
      showView('shop');
      const label = state.shop.category ? (CATEGORY_LABELS[state.shop.category]||'Shop') : 'All Fragrances';
      updateSEOTags({ title: `${label} — Outlet Prices | RangOutlet`, description: `Shop ${label.toLowerCase()} fragrances at outlet prices, up to 80% off retail. 100% authentic. Free shipping over $50.`,
        url: SITE_URL + path,
        breadcrumb: [{name:'Home',url:SITE_URL+'/'},{name:'Shop',url:SITE_URL+'/shop'}] });
      populateShopFilters(); renderShop(); observeFades();
    } else if (parts[0] === 'products' && parts[1]){
      showView('product'); renderProductDetail(parts[1]);
    } else if (parts[0] === 'about-us'){
      showView('about'); updateSEOTags({ title: 'About — RangOutlet', description: 'Learn about RangOutlet, our authenticity guarantee, and how we keep designer fragrance prices low.', url: SITE_URL+path });
    } else if (parts[0] === 'faq'){
      showView('faq'); updateSEOTags({ title: 'FAQ — RangOutlet', description: 'Answers to common questions about authenticity, shipping, returns, and payment at RangOutlet.', url: SITE_URL+path });
    } else if (parts[0] === 'wishlist'){
      showView('wishlist'); updateSEOTags({ title: 'Your Wishlist — RangOutlet', description: 'Fragrances you have saved for later.', url: SITE_URL+path });
      renderWishlistPage();
    } else if (parts[0] === 'track-order'){
      showView('track'); updateSEOTags({ title: 'Track Your Order — RangOutlet', description: 'Check the status and tracking information for your RangOutlet order.', url: SITE_URL+path });
    } else if (parts[0] === 'privacy'){
      showView('privacy'); updateSEOTags({ title: 'Privacy Policy — RangOutlet', description: 'How RangOutlet collects, uses, and protects your information.', url: SITE_URL+path });
    } else if (parts[0] === 'terms'){
      showView('terms'); updateSEOTags({ title: 'Terms of Service — RangOutlet', description: 'The terms that govern purchases made on RangOutlet.', url: SITE_URL+path });
    } else if (parts[0] === 'shipping-and-returns'){
      showView('shipping-returns'); updateSEOTags({ title: 'Shipping & Returns — RangOutlet', description: 'RangOutlet shipping timelines, free shipping threshold, and our 30-day return policy.', url: SITE_URL+path });
    } else {
      show404();
    }
  }

  function legacyHashToPath(hash){
    const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts.length === 0) return '/';
    if (parts[0] === 'shop') return parts[1] ? `/shop/${CATEGORY_PATH[parts[1]]||parts[1]}` : '/shop';
    if (parts[0] === 'product' && parts[1]){
      const p = state.byId[parts[1]];
      return p ? `/products/${p.slug||p.id}` : '/shop';
    }
    if (parts[0] === 'about') return '/about-us';
    if (parts[0] === 'track') return '/track-order';
    if (parts[0] === 'shipping-returns') return '/shipping-and-returns';
    if (['faq','privacy','terms','wishlist'].includes(parts[0])) return '/' + parts[0];
    return '/';
  }

  // ---------------- Init ----------------
  loadCatalog().then(() => {
    renderCart(); renderWishBadge();
    if (window.location.hash && window.location.hash !== '#'){
      const cleanPath = legacyHashToPath(window.location.hash);
      window.history.replaceState({}, '', cleanPath);
    }
    route();
  });
})();
