(function(){
  // ==== Config & Constants ====
  const SITE_URL = 'https://www.rangoutlet.com';
  const ORDER_WEBHOOK_URL = 'https://orders-api.khatrihemant.workers.dev/api/orders';
  const NEWSLETTER_API = 'https://orders-api.khatrihemant.workers.dev/api/newsletter';
  const FREE_SHIP_THRESHOLD = 50;
  const FLAT_SHIPPING = 7.95;
  const PAGE_SIZE = 24;

  const CATEGORY_LABELS = { mens: "Men's", womens: "Women's", unisex: "Unisex", 'gift-sets': "Gift Sets" };
  const CATEGORY_PATH = { mens:'mens-cologne', womens:'womens-perfume', unisex:'unisex-fragrances', 'gift-sets':'gift-sets' };
  const PATH_CATEGORY = Object.fromEntries(Object.entries(CATEGORY_PATH).map(([k,v]) => [v,k]));
  const VIEWS = ['home','shop','product','about','faq','notfound','wishlist','track','privacy','terms','shipping-returns','guides','guide-detail'];

  const CATEGORY_SEO = {
    'mens': {
      title: "Discount Men's Cologne & Fragrances Sale | RangOutlet",
      desc: "Shop authentic designer cologne for men at outlet prices. Browse top brands including Versace, Tom Ford, Hugo Boss, and Calvin Klein with free shipping over $50.",
      heading: "Men's Designer Colognes & Fragrances"
    },
    'womens': {
      title: "Discount Women's Perfume & Fragrances | RangOutlet",
      desc: "Discover luxury women's perfumes at outlet prices. Find top designer scents from Chanel, Yves Saint Laurent, Gucci, and Dolce & Gabbana.",
      heading: "Women's Designer Perfumes & Fragrances"
    },
    'unisex': {
      title: "Unisex Fragrances & Niche Perfumes | RangOutlet",
      desc: "Browse premium unisex fragrances and niche perfumes at discount outlet prices. Free shipping on orders over $50.",
      heading: "Unisex & Niche Fragrances"
    },
    'gift-sets': {
      title: "Designer Fragrance Gift Sets on Sale | RangOutlet",
      desc: "Buy authentic perfume and cologne gift sets at outlet prices. Perfect gifts for men and women with free shipping over $50.",
      heading: "Designer Fragrance Gift Sets"
    },
    'default': {
      title: "All Fragrances — Discount Designer Perfume & Cologne | RangOutlet",
      desc: "Browse over 10,000 authentic designer fragrances at outlet prices. Men's colognes, women's perfumes, and gift sets with free shipping over $50.",
      heading: "All Fragrances"
    }
  };

  const PROMO_CODES = {
    'WELCOME10': { type: 'percent', value: 10, label: '10% off' },
    'SAVE15':    { type: 'percent', value: 15, label: '15% off' },
    'FREESHIP':  { type: 'freeship', value: 0, label: 'Free shipping' },
    'FLAT20':    { type: 'flat', value: 20, minOrder: 75, label: '$20 off orders $75+' }
  };

  // ==========================================
  // RANGOUTLET GUIDES & CONTENT REGISTRY
  // ==========================================
  const GUIDES_DATA = {
    "top-10-long-lasting-summer-colognes-men": {
      slug: "top-10-long-lasting-summer-colognes-men",
      title: "10 Best Long-Lasting Summer Colognes for Men (2024 Discount Guide)",
      metaDescription: "Discover top long-lasting summer colognes for men. Discount designer fragrances from Armaf, Dior, Versace & Dolce & Gabbana with fast shipping at RangOutlet.",
      excerpt: "Our definitive guide to the best heat-resistant designer colognes that last 8+ hours in summer humidity.",
      publishDate: "2024-10-05T08:00:00+00:00",
      modifiedDate: "2024-10-05T08:00:00+00:00",
      author: "RangOutlet Fragrance Experts",
      coverImage: "https://www.rangoutlet.com/assets/images/guides/summer-colognes-banner.jpg",
      category: "Men's Fragrance Guides",
      readTime: "6 min read",
      featuredSkus: ["411205", "402424", "412776"],
      content: `
        <article class="guide-container" style="max-width:820px;margin:0 auto;padding:40px 20px;">
          <nav class="breadcrumb-nav" aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:#666;">
            <a href="/" style="color:#b8935a;">Home</a> / 
            <a href="/guides" style="color:#b8935a;">Guides</a> / 
            <span>Best Summer Colognes</span>
          </nav>

          <header class="guide-header" style="margin-bottom:30px;">
            <span class="guide-badge" style="background:#b8935a;color:#fff;padding:4px 12px;border-radius:20px;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Fragrance Buying Guide</span>
            <h1 style="font-size:2.2em;margin:15px 0;line-height:1.2;">10 Best Long-Lasting Summer Colognes for Men</h1>
            <div class="guide-meta" style="color:#666;font-size:14px;">
              <span>By <strong>RangOutlet Fragrance Team</strong></span> • 
              <time datetime="2024-10-05">October 5, 2024</time> • 
              <span>6 min read</span>
            </div>
          </header>

          <section class="guide-intro" style="font-size:17px;line-height:1.7;color:#333;margin-bottom:30px;">
            <p>Finding a summer fragrance that withstands high humidity and heat without evaporating after two hours is one of the toughest challenges for cologne buyers. High temperatures cause light citrus top notes to break down fast—unless the fragrance is formulated with strong base fixatives like ambroxan, cedarwood, or vetiver.</p>
            <p>We evaluated over 10,000 authentic designer fragrances in our catalog to compile this definitive guide to long-lasting summer colognes for men—all available at genuine discount outlet prices.</p>
          </section>

          <section class="guide-products-section" style="margin:40px 0;">
            <h2 style="font-size:1.6em;margin-bottom:20px;">Featured Long-Lasting Summer Fragrances</h2>
            <div id="guideFeaturedProducts" class="products-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px;"></div>
          </section>

          <section class="guide-body" style="font-size:16px;line-height:1.7;color:#333;">
            <h2 style="font-size:1.5em;margin:30px 0 10px;">1. Dolce & Gabbana for Men EDT</h2>
            <p><strong>Best Overall Value & Projection</strong></p>
            <p>With refined spicy lavender top notes balanced by amber, lemon, orange, and cedar in the base, Dolce & Gabbana for Men holds up remarkably well in heat. The amber-cedar foundation anchors the lighter citrus elements, giving 7-9 hour performance in warm weather.</p>

            <h2 style="font-size:1.5em;margin:30px 0 10px;">2. Burberry Weekend for Men EDT</h2>
            <p><strong>Best Fresh & Mossy Summer Scent</strong></p>
            <p>Burberry Weekend's sharp, woody, mossy composition with crisp woods and bright citrus makes it ideal for daytime wear from spring through late summer. Perfect for office environments where strong projection isn't appropriate.</p>

            <h2 style="font-size:1.5em;margin:30px 0 10px;">3. Giorgio Armani Emporio Armani EDT</h2>
            <p><strong>Best Mediterranean Woody Summer Fragrance</strong></p>
            <p>With a sharp, aromatic woody profile featuring spices, vetiver, and warm Mediterranean woods, Emporio Armani provides sophistication and heat resistance for the modern gentleman.</p>

            <h2 style="font-size:1.5em;margin:30px 0 20px;">What Makes a Cologne Long-Lasting in Summer?</h2>
            <p>Three key factors determine summer cologne performance:</p>
            <ul style="padding-left:20px;line-height:1.9;">
              <li><strong>Base note fixatives:</strong> Ambroxan, cedarwood, oakmoss, and musk molecules bind to skin and release slowly over 6-10 hours.</li>
              <li><strong>Concentration level:</strong> Eau de Parfum (EDP) formulations contain 15-20% fragrance oils versus 5-15% in EDT, delivering longer wear.</li>
              <li><strong>Skin chemistry:</strong> Properly moisturized skin holds fragrance up to 30% longer than dry skin — apply unscented moisturizer first.</li>
            </ul>

            <div style="background:#f8f5ef;padding:25px;border-left:4px solid #b8935a;margin:30px 0;border-radius:8px;">
              <h3 style="margin-top:0;">Shop Authentic at Outlet Prices</h3>
              <p style="margin-bottom:0;">Every fragrance featured here is 100% authentic, direct from authorized distributors. <a href="/shop/mens-cologne" style="color:#b8935a;font-weight:bold;">Browse our full Men's Cologne collection →</a></p>
            </div>
          </section>
        </article>
      `
    },
    "10-luxury-designer-cologne-clones": {
      slug: "10-luxury-designer-cologne-clones",
      title: "10 Luxury Designer Cologne Clones That Last All Day (2024 Dupes Guide)",
      metaDescription: "Explore the best affordable designer cologne clones & luxury scent alternatives from Armaf, Paco Rabanne & Tom Ford. Long-lasting scent dupes at outlet prices.",
      excerpt: "Get 95% identical scent profiles to Creed, Tom Ford, and Dior for a fraction of the retail cost. Our top rated clone list.",
      publishDate: "2024-10-06T08:00:00+00:00",
      modifiedDate: "2024-10-06T08:00:00+00:00",
      author: "RangOutlet Fragrance Experts",
      coverImage: "https://www.rangoutlet.com/assets/images/guides/cologne-clones-banner.jpg",
      category: "Value & Dupes Guides",
      readTime: "7 min read",
      featuredSkus: ["429836", "412776", "463402"],
      content: `
        <article class="guide-container" style="max-width:820px;margin:0 auto;padding:40px 20px;">
          <nav class="breadcrumb-nav" aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:#666;">
            <a href="/" style="color:#b8935a;">Home</a> / 
            <a href="/guides" style="color:#b8935a;">Guides</a> / 
            <span>Luxury Cologne Clones</span>
          </nav>

          <header class="guide-header" style="margin-bottom:30px;">
            <span class="guide-badge" style="background:#b8935a;color:#fff;padding:4px 12px;border-radius:20px;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Fragrance Value Guide</span>
            <h1 style="font-size:2.2em;margin:15px 0;line-height:1.2;">10 Luxury Designer Cologne Clones That Last All Day</h1>
            <div class="guide-meta" style="color:#666;font-size:14px;">
              <span>By <strong>RangOutlet Fragrance Team</strong></span> • 
              <time datetime="2024-10-06">October 6, 2024</time> • 
              <span>7 min read</span>
            </div>
          </header>

          <section class="guide-intro" style="font-size:17px;line-height:1.7;color:#333;margin-bottom:30px;">
            <p>Niche and luxury fragrance prices have skyrocketed, with flagship bottles from Creed, Tom Ford, and Parfums de Marly routinely retailing between $350 and $500. Fortunately, the fragrance industry has seen a massive evolution in high-performing alternative formulations ("clones" or "dupes").</p>
            <p>Modern clone houses utilize high concentration Eau de Parfum (EDP) oil ratios that mimic expensive scent DNA with 90% to 98% accuracy—often outperforming the original in longevity and sillage.</p>
          </section>

          <section class="guide-products-section" style="margin:40px 0;">
            <h2 style="font-size:1.6em;margin-bottom:20px;">Top Featured Alternative Fragrances</h2>
            <div id="guideFeaturedProducts" class="products-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px;"></div>
          </section>

          <section class="guide-body" style="font-size:16px;line-height:1.7;color:#333;">
            <h2 style="font-size:1.5em;margin:30px 0 10px;">1. Paco Rabanne Paco Unisex EDT</h2>
            <p><strong>Alternative Target: CK One / Fresh Citrus Niche Profiles</strong></p>
            <p>Opening with a crisp fusion of citrus, green grass, berries, and a warm musky undertone, Paco delivers an effortless clean-linen aesthetic that outperforms typical lightweight summer colognes while remaining highly versatile.</p>

            <h2 style="font-size:1.5em;margin:30px 0 10px;">2. Giorgio Armani Emporio Armani</h2>
            <p><strong>Alternative Target: High-End Warm Spicy Woods</strong></p>
            <p>Featuring an intricate blend of vetiver, aromatic woods, and warm spices, this fragrance offers the complex depth of $300+ niche woody scents at a fraction of the cost.</p>

            <h2 style="font-size:1.5em;margin:30px 0 10px;">3. Tom Ford Black Orchid EDP</h2>
            <p><strong>The Benchmark Dark Unisex Luxury Scent</strong></p>
            <p>While Black Orchid is a standalone designer icon, its rich blend of black truffle, ylang-ylang, dark chocolate, and patchouli is frequently copied by niche houses. Getting the original designer bottle at outlet prices provides the ultimate value proposition.</p>

            <h2 style="font-size:1.5em;margin:30px 0 20px;">3 Rules for Buying Cologne Alternatives</h2>
            <ol style="padding-left:20px;line-height:1.9;">
              <li><strong>Check the Dry-Down:</strong> Clones may open slightly harsher due to alcohol content, but after 10–15 minutes on skin, the mid and base notes become nearly indistinguishable from $400 originals.</li>
              <li><strong>Maceration Helps:</strong> Let new clone bottles rest in a dark drawer for 2-3 weeks after your first spray. Oxygen exposure improves fragrance oil blending and longevity over time.</li>
              <li><strong>Always Buy Authentic:</strong> Ensure you are purchasing legitimate, sealed bottles from authorized outlets rather than unauthorized marketplace sellers.</li>
            </ol>

            <div style="background:#f8f5ef;padding:25px;border-left:4px solid #b8935a;margin:30px 0;border-radius:8px;">
              <h3 style="margin-top:0;">Save Up to 60% Off Designer Retail</h3>
              <p style="margin-bottom:0;">Explore over 10,000 authentic discount fragrances in our catalog. <a href="/shop" style="color:#b8935a;font-weight:bold;">Shop All Fragrances Now →</a></p>
            </div>
          </section>
        </article>
      `
    }
  };

  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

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

  function fmt(n){ return '$' + Number(n).toFixed(2); }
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

  function observeFades(){
    const els = document.querySelectorAll('.fade-up');
    els.forEach(el => el.classList.add('in'));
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

  // ---------------- Shop view & Category SEO ----------------
  function updateCategorySEO(catKey) {
    const seo = CATEGORY_SEO[catKey] || CATEGORY_SEO['default'];
    document.title = seo.title;

    const metaDesc = document.getElementById('metaDescription');
    if (metaDesc) metaDesc.setAttribute('content', seo.desc);

    const ogTitle = document.getElementById('ogTitle');
    if (ogTitle) ogTitle.setAttribute('content', seo.title);

    const ogDesc = document.getElementById('ogDescription');
    if (ogDesc) ogDesc.setAttribute('content', seo.desc);

    const ogUrl = document.getElementById('ogUrl');
    if (ogUrl) ogUrl.setAttribute('content', window.location.href);

    const canonical = document.getElementById('canonicalLink');
    if (canonical) canonical.setAttribute('href', window.location.href);

    const shopTitle = document.getElementById('shopTitle');
    if (shopTitle) shopTitle.textContent = seo.heading;
  }

  function updateCategoryBreadcrumbSchema(catKey) {
    let script = document.getElementById('ldCategoryBreadcrumb');
    if (!script) {
      script = document.createElement('script');
      script.id = 'ldCategoryBreadcrumb';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const items = [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
      { "@type": "ListItem", "position": 2, "name": "Shop", "item": `${SITE_URL}/shop` }
    ];

    if (catKey && CATEGORY_PATH[catKey]) {
      items.push({
        "@type": "ListItem",
        "position": 3,
        "name": CATEGORY_LABELS[catKey] || catKey,
        "item": `${SITE_URL}/shop/${CATEGORY_PATH[catKey]}`
      });
    }

    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": items
    });
  }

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
    updateCategorySEO(state.shop.category);
    updateCategoryBreadcrumbSchema(state.shop.category);

    const shopBread = document.getElementById('shopBreadcrumb');
    if(shopBread) shopBread.textContent = state.shop.category ? CATEGORY_LABELS[state.shop.category] : 'Shop';

    const list = shopFilteredList();
    const resCount = document.getElementById('resultCount');
    if(resCount) resCount.textContent = list.length.toLocaleString() + (list.length===1?' result':' results');

    const grid = document.getElementById('shopGrid');
    if(!grid) return;
    if (list.length === 0){
      grid.innerHTML = '<div class="empty-state">No products match your filters. Try adjusting your selection.</div>';
      const lmWrap = document.getElementById('loadMoreWrap');
      if(lmWrap) lmWrap.style.display = 'none';
      return;
    }
    const visible = list.slice(0, state.shop.visibleCount);
    grid.innerHTML = visible.map(productCard).join('');
    wireCardEvents(grid);
    const lmWrap = document.getElementById('loadMoreWrap');
    if(lmWrap) lmWrap.style.display = visible.length < list.length ? 'block' : 'none';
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

  // ==========================================
  // GUIDES ROUTER, RENDERER & SCHEMA ENGINE
  // ==========================================
  function renderGuidesIndex() {
    document.title = "Fragrance Buying Guides & Reviews | RangOutlet";
    const indexDesc = "Expert fragrance buying guides, scent reviews, and perfume comparisons from the RangOutlet team. Find your signature scent at outlet prices.";
    
    const metaDesc = document.getElementById('metaDescription');
    if (metaDesc) metaDesc.setAttribute('content', indexDesc);
    
    const ogTitle = document.getElementById('ogTitle');
    if (ogTitle) ogTitle.setAttribute('content', "Fragrance Buying Guides | RangOutlet");
    
    const ogDesc = document.getElementById('ogDescription');
    if (ogDesc) ogDesc.setAttribute('content', indexDesc);
    
    const ogUrl = document.getElementById('ogUrl');
    if (ogUrl) ogUrl.setAttribute('content', `${SITE_URL}/guides`);
    
    const canonical = document.getElementById('canonicalLink');
    if (canonical) canonical.setAttribute('href', `${SITE_URL}/guides`);

    let container = document.getElementById('view-guides');
    if (!container) {
      container = document.createElement('section');
      container.id = 'view-guides';
      container.hidden = true;
      const main = document.querySelector('main') || document.body;
      main.appendChild(container);
    }

    const guideCards = Object.values(GUIDES_DATA).map(g => `
      <article class="guide-card" style="background:#fff;border:1px solid #eee;border-radius:12px;overflow:hidden;cursor:pointer;transition:transform 0.2s, box-shadow 0.2s;" onmouseover="this.style.transform='translateY(-4px)';this.style.boxShadow='0 8px 20px rgba(0,0,0,0.08)';" onmouseout="this.style.transform='';this.style.boxShadow='';" onclick="window.__goGuide('${g.slug}')">
        <div style="height:180px;background:linear-gradient(135deg,#b8935a 0%, #8b6b3f 100%);display:flex;align-items:center;justify-content:center;color:#fff;font-size:3em;">📖</div>
        <div style="padding:20px;">
          <span style="font-size:11px;color:#b8935a;text-transform:uppercase;letter-spacing:1px;font-weight:600;">${g.category || 'Guide'}</span>
          <h3 style="margin:8px 0;font-size:1.15em;line-height:1.3;color:#222;">${g.title}</h3>
          <p style="color:#666;font-size:14px;line-height:1.5;margin:10px 0;">${g.excerpt || g.metaDescription.slice(0,120)}</p>
          <div style="color:#999;font-size:13px;margin-top:12px;">${g.readTime || '5 min read'} • By ${g.author}</div>
        </div>
      </article>
    `).join('');

    container.innerHTML = `
      <div style="max-width:1200px;margin:0 auto;padding:40px 20px;">
        <nav aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:#666;">
          <a href="/" style="color:#b8935a;">Home</a> / <span>Guides</span>
        </nav>
        <header style="text-align:center;margin-bottom:40px;">
          <h1 style="font-size:2.4em;margin-bottom:12px;">Fragrance Buying Guides</h1>
          <p style="color:#666;font-size:1.1em;max-width:640px;margin:0 auto;">Expert reviews, scent comparisons, and buying guides to help you find your signature fragrance at outlet prices.</p>
        </header>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:24px;">
          ${guideCards}
        </div>
      </div>
    `;
    
    injectGuidesIndexSchema();
  }

  function injectGuidesIndexSchema() {
    let script = document.getElementById('ldGuides');
    if (!script) {
      script = document.createElement('script');
      script.id = 'ldGuides';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const schema = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "Fragrance Buying Guides",
      "description": "Expert fragrance buying guides and perfume reviews from RangOutlet.",
      "url": `${SITE_URL}/guides`,
      "breadcrumb": {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
          { "@type": "ListItem", "position": 2, "name": "Guides", "item": `${SITE_URL}/guides` }
        ]
      },
      "hasPart": Object.values(GUIDES_DATA).map(g => ({
        "@type": "BlogPosting",
        "headline": g.title,
        "url": `${SITE_URL}/guides/${g.slug}`,
        "datePublished": g.publishDate,
        "author": { "@type": "Organization", "name": g.author }
      }))
    };
    script.textContent = JSON.stringify(schema);
  }

  function renderGuideDetail(slug) {
    const guide = GUIDES_DATA[slug];
    if (!guide) { show404(); return; }

    document.title = guide.title + " | RangOutlet";

    const metaDesc = document.getElementById('metaDescription');
    if (metaDesc) metaDesc.setAttribute('content', guide.metaDescription);

    const ogTitle = document.getElementById('ogTitle');
    if (ogTitle) ogTitle.setAttribute('content', guide.title);

    const ogDesc = document.getElementById('ogDescription');
    if (ogDesc) ogDesc.setAttribute('content', guide.metaDescription);

    const ogUrl = document.getElementById('ogUrl');
    if (ogUrl) ogUrl.setAttribute('content', `${SITE_URL}/guides/${guide.slug}`);

    const ogImage = document.getElementById('ogImage');
    if (ogImage && guide.coverImage) ogImage.setAttribute('content', guide.coverImage);

    const canonical = document.getElementById('canonicalLink');
    if (canonical) canonical.setAttribute('href', `${SITE_URL}/guides/${guide.slug}`);

    let container = document.getElementById('view-guide-detail');
    if (!container) {
      container = document.createElement('section');
      container.id = 'view-guide-detail';
      container.hidden = true;
      const main = document.querySelector('main') || document.body;
      main.appendChild(container);
    }
    container.innerHTML = guide.content;

    if (guide.featuredSkus && guide.featuredSkus.length > 0) {
      const prodContainer = document.getElementById('guideFeaturedProducts');
      if (prodContainer) {
        const matching = state.all.filter(p => guide.featuredSkus.includes(String(p.id)));
        if (matching.length > 0) {
          prodContainer.innerHTML = matching.map(productCard).join('');
          wireCardEvents(prodContainer);
        } else {
          prodContainer.innerHTML = '<p style="color:#999;grid-column:1/-1;">Featured products loading...</p>';
        }
      }
    }

    injectGuideSchema(guide);
    window.scrollTo(0, 0);
  }

  function injectGuideSchema(guide) {
    let script = document.getElementById('ldGuideDetail');
    if (!script) {
      script = document.createElement('script');
      script.id = 'ldGuideDetail';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const schema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BlogPosting",
          "@id": `${SITE_URL}/guides/${guide.slug}#article`,
          "isPartOf": { "@type": "WebPage", "@id": `${SITE_URL}/guides/${guide.slug}` },
          "headline": guide.title,
          "description": guide.metaDescription,
          "image": guide.coverImage ? [guide.coverImage] : [],
          "datePublished": guide.publishDate,
          "dateModified": guide.modifiedDate,
          "mainEntityOfPage": `${SITE_URL}/guides/${guide.slug}`,
          "author": {
            "@type": "Organization",
            "name": guide.author,
            "url": SITE_URL
          },
          "publisher": {
            "@type": "Organization",
            "name": "RangOutlet",
            "url": SITE_URL,
            "logo": {
              "@type": "ImageObject",
              "url": `${SITE_URL}/assets/images/logo.png`
            }
          }
        },
        {
          "@type": "BreadcrumbList",
          "@id": `${SITE_URL}/guides/${guide.slug}#breadcrumb`,
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
            { "@type": "ListItem", "position": 2, "name": "Guides", "item": `${SITE_URL}/guides` },
            { "@type": "ListItem", "position": 3, "name": guide.title, "item": `${SITE_URL}/guides/${guide.slug}` }
          ]
        }
      ]
    };
    script.textContent = JSON.stringify(schema);
  }

  function clearGuideSchema() {
    const detail = document.getElementById('ldGuideDetail');
    if (detail) detail.remove();
    const index = document.getElementById('ldGuides');
    if (index) index.remove();
  }

  window.__goGuide = function(slug) {
    go('/guides/' + slug);
  };

  // ---------------- Product Detail & Video Rendering ----------------
  let pdQty = 1;
  function renderProductDetail(id){
    const p = state.bySlug[id] || state.byId[id];
    if (!p){ show404(); return; }
    pdQty = 1;
    if(document.getElementById('pdQtyVal')) document.getElementById('pdQtyVal').textContent = '1';
    if(document.getElementById('pdBreadcrumb')) document.getElementById('pdBreadcrumb').innerHTML = `<a href="/">Home</a> / <a href="/shop/${CATEGORY_PATH[p.category]}">${CATEGORY_LABELS[p.category]||'Shop'}</a> / ${p.name}`;

    const pdImg = document.getElementById('pdImage');
    const videoApiUrl = `https://orders-api.khatrihemant.workers.dev/api/video?id=${p.id}`;

    let pdVideo = document.getElementById('pdVideo');
    if (!pdVideo && pdImg && pdImg.parentElement) {
      pdVideo = document.createElement('video');
      pdVideo.id = 'pdVideo';
      pdVideo.autoplay = true;
      pdVideo.loop = true;
      pdVideo.muted = true;
      pdVideo.playsInline = true;
      pdVideo.style.cssText = "width:100%; height:100%; object-fit:contain; border-radius:12px; display:none;";
      pdImg.parentElement.insertBefore(pdVideo, pdImg);
    }

    fetch(videoApiUrl, { method: 'HEAD' })
      .then(res => {
        if (res.ok && pdVideo && pdImg) {
          pdVideo.src = videoApiUrl;
          pdVideo.style.display = 'block';
          pdImg.style.display = 'none';
          injectGoogleVideoSchema(p, videoApiUrl);
        } else {
          if (pdVideo) pdVideo.style.display = 'none';
          if (pdImg) {
            pdImg.style.display = 'block';
            pdImg.src = p.image;
            pdImg.alt = p.name + ' by ' + p.brand;
          }
        }
      })
      .catch(() => {
        if (pdVideo) pdVideo.style.display = 'none';
        if (pdImg) { pdImg.style.display = 'block'; pdImg.src = p.image; }
      });

    if(document.getElementById('pdBrand')) document.getElementById('pdBrand').textContent = p.brand;
    if(document.getElementById('pdName')) document.getElementById('pdName').textContent = p.name;
    if(document.getElementById('pdSize')) document.getElementById('pdSize').textContent = [p.size, p.type].filter(Boolean).join(' · ');
    if(document.getElementById('pdPrice')) document.getElementById('pdPrice').textContent = fmt(p.price);
    if(document.getElementById('pdDesc')) document.getElementById('pdDesc').textContent = p.desc || 'No additional description available for this fragrance.';

    const addBtn = document.getElementById('pdAddBtn');
    if(addBtn) addBtn.onclick = () => { addToCart(p.id, pdQty); toast('Added to bag ✓'); };
    const buyBtn = document.getElementById('pdBuyNowBtn');
    if(buyBtn) buyBtn.onclick = () => { addToCart(p.id, pdQty); openDrawer(); };

    const minusBtn = document.getElementById('pdQtyMinus');
    if(minusBtn) minusBtn.onclick = () => { pdQty = Math.max(1, pdQty-1); document.getElementById('pdQtyVal').textContent = pdQty; };
    const plusBtn = document.getElementById('pdQtyPlus');
    if(plusBtn) plusBtn.onclick = () => { pdQty += 1; document.getElementById('pdQtyVal').textContent = pdQty; };

    const wishBtn = document.getElementById('pdWishBtn');
    if(wishBtn){
      wishBtn.classList.toggle('active', isWished(p.id));
      wishBtn.onclick = () => { toggleWish(p.id); wishBtn.classList.toggle('active', isWished(p.id)); };
    }

    if(document.getElementById('stickyCtaName')) document.getElementById('stickyCtaName').textContent = p.name;
    if(document.getElementById('stickyCtaPrice')) document.getElementById('stickyCtaPrice').textContent = fmt(p.price);
    if(document.getElementById('stickyCtaBtn')) document.getElementById('stickyCtaBtn').onclick = () => { addToCart(p.id, 1); toast('Added to bag ✓'); };

    const related = state.all.filter(x => x.brand === p.brand && x.id !== p.id).slice(0, 10);
    const relScroll = document.getElementById('relatedScroll');
    if(relScroll){
      relScroll.innerHTML = related.map(productCard).join('');
      wireCardEvents(relScroll);
    }
    updateProductSchema(p);
    window.scrollTo(0,0);
  }

  function updateProductSchema(product) {
    const ldScript = document.getElementById('ldDynamic');
    if (!ldScript || !product) return;

    const img = product.image
      ? (product.image.startsWith('http') ? product.image : SITE_URL + product.image)
      : '';

    const schema = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": `${product.brand} ${product.name}${product.size ? ' ' + product.size : ''}`.trim(),
      "image": img ? [img] : [],
      "description": product.desc || `${product.brand} ${product.name} — authentic designer fragrance at outlet prices.`,
      "sku": product.id || product.sku || '',
      "brand": {
        "@type": "Brand",
        "name": product.brand || "RangOutlet"
      },
      "offers": {
        "@type": "Offer",
        "url": window.location.href,
        "priceCurrency": "USD",
        "price": Number(product.price || 0).toFixed(2),
        "priceValidUntil": "2027-12-31",
        "itemCondition": "https://schema.org/NewCondition",
        "availability": "https://schema.org/InStock",
        "seller": {
          "@type": "Organization",
          "name": "RangOutlet"
        }
      }
    };

    if (product.gtin || product.upc || product.barcode) {
      schema.gtin13 = String(product.gtin || product.upc || product.barcode);
    }

    ldScript.textContent = JSON.stringify(schema);

    const title = `${product.brand} ${product.name}${product.size ? ' ' + product.size : ''} | RangOutlet`;
    const desc = product.desc
      ? product.desc.slice(0, 155)
      : `Buy authentic ${product.brand} ${product.name} at outlet prices. Free shipping over $50.`;

    document.title = title;

    const metaDesc = document.getElementById('metaDescription');
    if (metaDesc) metaDesc.setAttribute('content', desc);

    const ogTitle = document.getElementById('ogTitle');
    if (ogTitle) ogTitle.setAttribute('content', title);

    const ogDesc = document.getElementById('ogDescription');
    if (ogDesc) ogDesc.setAttribute('content', desc);

    const ogImage = document.getElementById('ogImage');
    if (ogImage && img) ogImage.setAttribute('content', img);

    const ogUrl = document.getElementById('ogUrl');
    if (ogUrl) ogUrl.setAttribute('content', window.location.href);

    const canonical = document.getElementById('canonicalLink');
    if (canonical) canonical.setAttribute('href', window.location.href);
  }

  function clearProductSchema() {
    const ldScript = document.getElementById('ldDynamic');
    if (ldScript) ldScript.textContent = '{}';

    const vidSchema = document.getElementById('googleVideoSchema');
    if (vidSchema) vidSchema.remove();
  }

  function injectGoogleVideoSchema(product, videoUrl) {
    let existingSchema = document.getElementById('googleVideoSchema');
    if (existingSchema) existingSchema.remove();

    const schemaScript = document.createElement('script');
    schemaScript.id = 'googleVideoSchema';
    schemaScript.type = 'application/ld+json';
    schemaScript.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "VideoObject",
      "name": `${product.brand} ${product.name} ${product.size || ''} Showcase Video`,
      "description": `Watch authentic ${product.brand} ${product.name} fragrance showcase at outlet pricing on RangOutlet.`,
      "thumbnailUrl": [product.image],
      "uploadDate": new Date().toISOString(),
      "contentUrl": videoUrl,
      "embedUrl": window.location.href,
      "publisher": { "@type": "Organization", "name": "RangOutlet" }
    });
    document.head.appendChild(schemaScript);
  }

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

  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('overlay');
  function openDrawer(){ if(drawer) drawer.classList.add('open'); if(overlay) overlay.classList.add('open'); }
  function closeDrawer(){ if(drawer) drawer.classList.remove('open'); if(overlay) overlay.classList.remove('open'); }
  const cTog = document.getElementById('cartToggle');
  if(cTog) cTog.addEventListener('click', openDrawer);
  const cDraw = document.getElementById('closeDrawer');
  if(cDraw) cDraw.addEventListener('click', closeDrawer);
  if(overlay) overlay.addEventListener('click', closeDrawer);

  // ---------------- Backend Order Syncing ----------------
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
    } catch(e){}

    if (ORDER_WEBHOOK_URL){
      fetch(ORDER_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      })
      .then(res => res.json())
      .then(data => console.log('✓ Order logged to Cloudflare:', data))
      .catch(e => console.warn('Order save failed:', e));
    }
  }

  // ---------------- PayPal Checkout ----------------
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
          const name = details.payer?.name?.given_name || '';
          toast('Payment complete — thank you' + (name?', '+name:'') + '!');

          const pu = details.purchase_units?.[0] || {};
          const ship = pu.shipping || {};
          const shipAddr = ship.address || {};
          const shipName = ship.name?.full_name || [details.payer?.name?.given_name, details.payer?.name?.surname].filter(Boolean).join(' ');

          const subtotal = cartSubtotal();
          const shippingAmt = computeShipping(subtotal);
          const discountAmt = computeDiscount(subtotal);
          const totalAmt = Math.max(0, subtotal + shippingAmt - discountAmt);

          const orderData = {
            orderId: sessionStorage.getItem('pending_order_id') || generateOrderId(),
            orderDate: new Date().toISOString(),
            status: status === 'COMPLETED' ? 'paid' : 'pending',
            paypalOrderId: details.id,
            paypalTransactionId: capture?.id || details.id,

            customer: {
              name: [details.payer?.name?.given_name, details.payer?.name?.surname].filter(Boolean).join(' '),
              email: details.payer?.email_address || '',
              phone: details.payer?.phone?.phone_number?.national_number || ''
            },

            shippingAddress: {
              name: shipName || '',
              line1: shipAddr.address_line_1 || '',
              line2: shipAddr.address_line_2 || '',
              city: shipAddr.admin_area_2 || '',
              state: shipAddr.admin_area_1 || '',
              postal_code: shipAddr.postal_code || '',
              country: shipAddr.country_code || ''
            },

            items: Object.keys(cart).map(id => {
              const p = state.byId[id];
              return {
                id,
                name: p.name,
                brand: p.brand,
                size: p.size,
                quantity: cart[id],
                unitPrice: p.price,
                cost: p.cost != null ? Number(p.cost) : 0,
                lineTotal: +(p.price * cart[id]).toFixed(2)
              };
            }),

            itemsTotal: +subtotal.toFixed(2),
            shipping: +shippingAmt.toFixed(2),
            discount: +discountAmt.toFixed(2),
            total: +totalAmt.toFixed(2),

            promo: state.promo ? { code: state.promo.code || '', type: state.promo.type, value: state.promo.value } : null
          };

          saveOrder(orderData);
          sessionStorage.removeItem('pending_order_id');
          cart = {}; saveCart(); renderCart(); closeDrawer();
        });
      }
    }).render('#paypal-button-container');
  }

  // ---------------- Newsletter Form ----------------
  function initNewsletterForm() {
    const form = document.getElementById('newsletterForm');
    if (!form) return;

    const input = form.querySelector('input[type="email"]');
    const btn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = (input.value || '').trim().toLowerCase();

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        toast('Please enter a valid email address');
        return;
      }

      const originalText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Saving...';

      try {
        const res = await fetch(NEWSLETTER_API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            source: window.location.pathname || '/',
            subscribedAt: new Date().toISOString()
          })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
          toast('You\'re on the list! ✓');
          input.value = '';
        } else if (res.status === 409) {
          toast('You\'re already subscribed!');
          input.value = '';
        } else {
          toast(data.error || 'Something went wrong — try again');
        }
      } catch (err) {
        toast('Network error — please try again');
      } finally {
        btn.disabled = false;
        btn.textContent = originalText;
      }
    });
  }

  // ---------------- SEARCH BAR FUNCTIONALITY ----------------
  const searchToggle = document.getElementById('searchToggle');
  const searchPanel = document.getElementById('searchPanel');
  const navSearchInput = document.getElementById('navSearchInput');

  if (searchToggle && searchPanel) {
    searchToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = searchPanel.classList.toggle('open');
      searchToggle.setAttribute('aria-expanded', isOpen);
      if (isOpen && navSearchInput) navSearchInput.focus();
    });

    document.addEventListener('click', (e) => {
      if (!searchPanel.contains(e.target) && !searchToggle.contains(e.target)) {
        searchPanel.classList.remove('open');
        if (searchToggle) searchToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (navSearchInput) {
    navSearchInput.addEventListener('input', (e) => {
      const query = e.target.value.trim().toLowerCase();
      let resultsBox = document.getElementById('navSearchResults');
      
      if (!resultsBox && searchPanel) {
        resultsBox = document.createElement('div');
        resultsBox.id = 'navSearchResults';
        resultsBox.className = 'search-results-dropdown';
        searchPanel.appendChild(resultsBox);
      }

      if (!query || query.length < 2) {
        if (resultsBox) resultsBox.style.display = 'none';
        return;
      }

      const matches = state.all.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.brand.toLowerCase().includes(query) ||
        (p.category && p.category.toLowerCase().includes(query))
      ).slice(0, 6);

      if (matches.length === 0) {
        resultsBox.innerHTML = `<div class="search-no-res">No fragrances found for "${query}"</div>`;
      } else {
        resultsBox.innerHTML = matches.map(p => `
          <div class="search-res-item" onclick="window.__goProduct('${p.slug || p.id}')">
            <img src="${p.image}" alt="${p.name}" onerror="this.style.display='none'">
            <div style="flex-grow:1;">
              <div class="s-brand">${p.brand}</div>
              <div class="s-name">${p.name} ${p.size || ''}</div>
            </div>
            <div class="s-price">$${p.price.toFixed(2)}</div>
          </div>
        `).join('');
      }
      resultsBox.style.display = 'block';
    });

    navSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = navSearchInput.value.trim();
        if (q) {
          state.shop.query = q;
          state.shop.visibleCount = PAGE_SIZE;
          if (searchPanel) searchPanel.classList.remove('open');
          const resBox = document.getElementById('navSearchResults');
          if (resBox) resBox.style.display = 'none';
          
          go('/shop');
          populateShopFilters();
          renderShop();
        }
      }
    });
  }

  window.__goProduct = function(slug) {
    if (searchPanel) searchPanel.classList.remove('open');
    const resBox = document.getElementById('navSearchResults');
    if (resBox) resBox.style.display = 'none';
    go('/products/' + slug);
  };

  // ---------------- Router ----------------
  function showView(name){
    if (name !== 'product') clearProductSchema();
    if (name !== 'shop') {
      const bcScript = document.getElementById('ldCategoryBreadcrumb');
      if (bcScript) bcScript.remove();
    }
    if (name !== 'guides' && name !== 'guide-detail') {
      clearGuideSchema();
    }

    VIEWS.forEach(v => {
      const el = document.getElementById('view-'+v);
      if(el) el.hidden = (v !== name);
    });
    window.scrollTo(0,0);
  }

  function show404(){ showView('notfound'); }

  function go(path){
    if (window.location.pathname !== path){
      window.history.pushState({}, '', path);
    }
    route();
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('/') || href.startsWith('//')) return;
    if (a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    go(href);
  });

  window.addEventListener('popstate', route);

  function route(){
    let path = window.location.pathname;
    const parts = path.split('/').filter(Boolean);

    if (parts.length === 0){
      showView('home');
      renderHome();
    } else if (parts[0] === 'shop'){
      const catPath = parts[1] || '';
      state.shop.category = PATH_CATEGORY[catPath] || '';
      state.shop.visibleCount = PAGE_SIZE;
      showView('shop');
      populateShopFilters(); renderShop(); observeFades();
    } else if (parts[0] === 'products' && parts[1]){
      showView('product'); renderProductDetail(parts[1]);
    } else if (parts[0] === 'guides'){
      if (parts[1]) {
        renderGuideDetail(parts[1]);
        showView('guide-detail');
      } else {
        renderGuidesIndex();
        showView('guides');
      }
    } else if (parts[0] === 'about-us'){ showView('about');
    } else if (parts[0] === 'faq'){ showView('faq');
    } else if (parts[0] === 'wishlist'){ showView('wishlist'); renderWishlistPage();
    } else if (parts[0] === 'track-order'){ showView('track');
    } else if (parts[0] === 'privacy'){ showView('privacy');
    } else if (parts[0] === 'terms'){ showView('terms');
    } else if (parts[0] === 'shipping-and-returns'){ showView('shipping-returns');
    } else { show404(); }
  }

  // ---------------- Init ----------------
  loadCatalog().then(() => {
    renderCart(); renderWishBadge();
    route();
    initNewsletterForm();
    setTimeout(renderPayPalButtons, 500);
  });
})();
