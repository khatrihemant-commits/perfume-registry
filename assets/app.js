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
        img.style.transform = 
