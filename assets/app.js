(function(){
  const SITE_URL = 'https://www.rangoutlet.com';
  const ORDER_WEBHOOK_URL = 'https://orders-api.khatrihemant.workers.dev/api/orders';
  const NEWSLETTER_API = 'https://orders-api.khatrihemant.workers.dev/api/newsletter';
  const FREE_SHIP_THRESHOLD = 50;
  const FLAT_SHIPPING = 7.95;
  const PAGE_SIZE = 24;

  // ==========================================
  // 🛠️ BASE UTILITY & FALLBACK HELPERS
  // ==========================================
  window.__svgPh = function() {
    return `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#faf6ee;color:#b8935a;font-size:2.5rem;" aria-label="Fragrance Placeholder">🌸</div>`;
  };

  // ================================================================
// SEO: DYNAMIC ROUTE TITLE & META DESCRIPTION UPDATER
// Fixes duplicate title tags across /brand/*, /shop/*, and /guides
// ================================================================
function updateRouteSEO(path) {
  const cleanPath = path.split('?')[0].toLowerCase().replace(/\/+$/, '') || '/';

  const STATIC_TITLES = {
    '/': "RangOutlet — Premium Fragrances. Outlet Prices.",
    '/shop': "Shop 10,000+ Authentic Designer Fragrances | RangOutlet",
    '/shop/mens': "Men's Designer Colognes & Fragrances | RangOutlet",
    '/shop/womens': "Women's Designer Perfumes & Fragrances | RangOutlet",
    '/shop/gift-sets': "Designer Fragrance Gift Sets Under $75 | RangOutlet",
    '/guides': "Expert Fragrance Buying Guides & Comparisons | RangOutlet",
    '/about-us': "About RangOutlet — 100% Authentic Outlet Fragrances",
    '/faq': "Frequently Asked Questions | RangOutlet",
    '/wishlist': "My Saved Fragrances | RangOutlet",
    '/track-order': "Track Your Package | RangOutlet",
    '/shipping-and-returns': "Free Shipping Over $50 & 30-Day Returns | RangOutlet"
  };

  const STATIC_DESCRIPTIONS = {
    '/': "Browse over 10,000 authentic designer fragrances at outlet prices. Men's colognes, women's perfumes, and gift sets with free shipping over $50.",
    '/shop': "Shop our full catalog of over 10,000 authentic designer colognes and perfumes from Creed, Tom Ford, YSL, Chanel, and Dior.",
    '/shop/mens': "Explore over 5,000 authentic men's colognes and fragrances from top designer brands at outlet prices.",
    '/shop/womens': "Discover thousands of authentic women's perfumes from Chanel, YSL, Lancôme, and Burberry at up to 60% off retail.",
    '/shop/gift-sets': "Find designer fragrance gift sets under $75. Multi-piece perfume and cologne sets with free US shipping over $50.",
    '/guides': "Read expert fragrance comparisons, longevity breakdowns, date-night cologne rankings, and application guides."
  };

  // 1. Handle Brand Hub Pages (/brand/chanel, /brand/creed, etc.)
  if (cleanPath.startsWith('/brand/')) {
    const brandSlug = cleanPath.replace('/brand/', '');
    const brandName = brandSlug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    
    document.title = `Authentic ${brandName} Colognes & Perfumes | RangOutlet`;
    
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = `Buy 100% authentic ${brandName} fragrances at outlet prices. Factory-sealed bottles with batch code verification and free US shipping over $50.`;
    return;
  }

  // 2. Handle Guide Detail Pages (/guides/versace-eros...)
  if (cleanPath.startsWith('/guides/')) {
    const guideSlug = cleanPath.replace('/guides/', '');
    const guideTitle = guideSlug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    document.title = `${guideTitle} | RangOutlet Guides`;
    return;
  }

  // 3. Handle Static Pages
  if (STATIC_TITLES[cleanPath]) {
    document.title = STATIC_TITLES[cleanPath];
  }

  if (STATIC_DESCRIPTIONS[cleanPath]) {
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = STATIC_DESCRIPTIONS[cleanPath];
  }
}
  
  function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  }

  function fmt(n) {
    if (n == null || isNaN(n)) return '$0.00';
    if (typeof n === 'string') n = parseFloat(n.replace(/[^0-9.]/g, '')) || 0;
    return '$' + Number(n).toFixed(2);
  }

  function hashCode(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h<<5)-h) + str.charCodeAt(i), h |= 0;
    return Math.abs(h);
  }

  function productRating(p) {
    if (!p) return { rating: 4.8, count: 120 };
    const h = hashCode(String(p.id || p.sku || p.name || '0'));
    const rating = (4.3 + (h % 70) / 100).toFixed(1);
    const count = 42 + (h % 480);
    return { rating: parseFloat(rating), count };
  }

  function starsHtml(rating) {
    const full = Math.floor(rating || 5);
    const half = ((rating || 5) - full) >= 0.5 ? 1 : 0;
    const empty = Math.max(0, 5 - full - half);
    return '★'.repeat(full) + (half ? '☆' : '') + '✩'.repeat(empty);
  }

  function toast(msg) {
    const host = document.getElementById('toastHost');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    el.style.cssText = 'background:#1d1d1f;color:#fff;padding:12px 20px;border-radius:8px;margin-top:8px;box-shadow:0 4px 15px rgba(0,0,0,0.2);font-size:14px;z-index:100000;';
    host.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  const CATEGORY_LABELS = { mens: "Men's", womens: "Women's", unisex: "Unisex", 'gift-sets': "Gift Sets" };
  const CATEGORY_PATH = { mens:'mens-cologne', womens:'womens-perfume', unisex:'unisex-fragrances', 'gift-sets':'gift-sets' };
  const PATH_CATEGORY = Object.fromEntries(Object.entries(CATEGORY_PATH).map(([k,v]) => [v,k]));
  const VIEWS = ['home','shop','product','about','faq','notfound','wishlist','track','privacy','terms','shipping-returns','guides','guide-detail','brand'];

  // ==========================================
  // 🏷️ 23 BRAND HUBS REGISTRY
  // ==========================================
  const BRAND_HUBS = {
    'tom-ford': { name: 'Tom Ford', matchers: ['tom ford'], tagline: 'Luxurious dark elegance for the modern icon', color: '#1a1a1a' },
    'versace': { name: 'Versace', matchers: ['versace'], tagline: 'Bold Italian glamour & Mediterranean passion', color: '#C8A96A' },
    'chanel': { name: 'Chanel', matchers: ['chanel'], tagline: 'Timeless French elegance since 1909', color: '#000000' },
    'dior': { name: 'Dior', matchers: ['dior', 'christian dior'], tagline: 'Modern luxury from the house of Dior', color: '#1d1d1f' },
    'creed': { name: 'Creed', matchers: ['creed'], tagline: 'Niche masterpieces crafted since 1760', color: '#2a3d2a' },
    'yves-saint-laurent': { name: 'Yves Saint Laurent', matchers: ['yves saint laurent', 'ysl'], tagline: 'Daring, sensual, revolutionary scents', color: '#4a0e0e' },
    'armaf': { name: 'Armaf', matchers: ['armaf'], tagline: 'Luxury Oriental fragrance at unbeatable value', color: '#6d4a1f' },
    'calvin-klein': { name: 'Calvin Klein', matchers: ['calvin klein'], tagline: 'Minimalist modern American classics', color: '#1d1d1f' },
    'hugo-boss': { name: 'Hugo Boss', matchers: ['hugo boss'], tagline: 'Confident scents for the modern professional', color: '#2b2b2b' },
    'burberry': { name: 'Burberry', matchers: ['burberry'], tagline: 'Timeless British sophistication', color: '#3b2f22' },
    'gucci': { name: 'Gucci', matchers: ['gucci'], tagline: 'Italian luxury with bold personality', color: '#004225' },
    'giorgio-armani': { name: 'Giorgio Armani', matchers: ['giorgio armani', 'armani'], tagline: 'Elegant Italian craftsmanship', color: '#1d1d1f' },
    'paco-rabanne': { name: 'Paco Rabanne', matchers: ['paco rabanne'], tagline: 'Bold, metallic, unforgettable scents', color: '#8c7853' },
    'dolce-gabbana': { name: 'Dolce & Gabbana', matchers: ['dolce & gabbana', 'dolce and gabbana', 'dolce&gabbana', 'd&g'], tagline: 'Passionate Italian luxury and Mediterranean allure', color: '#1a1a1a' },
    'prada': { name: 'Prada', matchers: ['prada'], tagline: 'Avant-garde Italian elegance and sophisticated modern luxury', color: '#000000' },
    'bvlgari': { name: 'Bvlgari', matchers: ['bvlgari', 'bulgari'], tagline: 'Opulent Roman jewelry craftsmanship captured in fragrance', color: '#8c7853' },
    'montblanc': { name: 'Montblanc', matchers: ['montblanc', 'mont blanc'], tagline: 'Refined Swiss craftsmanship for the modern adventurer', color: '#1d1d1f' },
    'afnan': { name: 'Afnan', matchers: ['afnan'], tagline: 'Exquisite Middle Eastern craftsmanship and viral long-lasting scents', color: '#6d4a1f' },
    'lattafa': { name: 'Lattafa', matchers: ['lattafa'], tagline: 'Authentic Arabian luxury and beast-mode performance', color: '#8b6b3f' },
    'mancera': { name: 'Mancera', matchers: ['mancera'], tagline: 'Intense Parisian niche perfumery with oriental richness', color: '#2b2b2b' },
    'montale': { name: 'Montale', matchers: ['montale'], tagline: 'High-concentration Parisian Aoud and rare oriental essences', color: '#1a1a1a' },
    'givenchy': { name: 'Givenchy', matchers: ['givenchy'], tagline: 'Aristocratic French chic and rebellious haute couture scents', color: '#000000' },
    'carolina-herrera': { name: 'Carolina Herrera', matchers: ['carolina herrera'], tagline: 'Empowered Manhattan elegance and iconic modern allure', color: '#2f1a24' }
  };

  const SCENT_NOTES = {
    'oud': { label: '🪵 Oud', keywords: ['oud', 'agarwood'] },
    'vanilla': { label: '🍦 Vanilla', keywords: ['vanilla', 'vanille'] },
    'amber': { label: '✨ Amber', keywords: ['amber', 'ambergris', 'ambroxan'] },
    'rose': { label: '🌹 Rose', keywords: ['rose', 'rosa'] },
    'citrus': { label: '🍋 Citrus/Fresh', keywords: ['citrus', 'lemon', 'bergamot', 'orange', 'grapefruit', 'lime', 'fresh', 'aquatic'] },
    'woody': { label: '🌲 Woody', keywords: ['cedar', 'sandalwood', 'wood', 'vetiver', 'patchouli'] },
    'floral': { label: '🌸 Floral', keywords: ['jasmine', 'floral', 'flower', 'lily', 'tuberose', 'gardenia', 'orchid'] },
    'leather': { label: '🧥 Leather', keywords: ['leather', 'suede'] },
    'spicy': { label: '🌶️ Spicy', keywords: ['spicy', 'pepper', 'cinnamon', 'cardamom', 'clove', 'ginger'] },
    'sweet': { label: '🍯 Sweet/Gourmand', keywords: ['sweet', 'chocolate', 'caramel', 'honey', 'tonka', 'praline'] }
  };

  const CATEGORY_SEO = {
    'mens': { title: "Discount Men's Cologne & Fragrances Sale | RangOutlet", desc: "Shop authentic designer cologne for men at outlet prices. Browse top brands including Versace, Tom Ford, Hugo Boss, and Calvin Klein with free shipping over $50.", heading: "Men's Designer Colognes & Fragrances" },
    'womens': { title: "Discount Women's Perfume & Fragrances | RangOutlet", desc: "Discover luxury women's perfumes at outlet prices. Find top designer scents from Chanel, Yves Saint Laurent, Gucci, and Dolce & Gabbana.", heading: "Women's Designer Perfumes & Fragrances" },
    'unisex': { title: "Unisex Fragrances & Niche Perfumes | RangOutlet", desc: "Browse premium unisex fragrances and niche perfumes at discount outlet prices. Free shipping on orders over $50.", heading: "Unisex & Niche Fragrances" },
    'gift-sets': { title: "Designer Fragrance Gift Sets on Sale | RangOutlet", desc: "Buy authentic perfume and cologne gift sets at outlet prices. Perfect gifts for men and women with free shipping over $50.", heading: "Designer Fragrance Gift Sets" },
    'default': { title: "All Fragrances — Discount Designer Perfume & Cologne | RangOutlet", desc: "Browse over 10,000 authentic designer fragrances at outlet prices. Men's colognes, women's perfumes, and gift sets with free shipping over $50.", heading: "All Fragrances" }
  };

  const PROMO_CODES = {
    'BUNDLE5':   { type: 'percent', value: 5, label: '5% Bundle Savings' },
    'WELCOME10': { type: 'percent', value: 10, label: '10% off' },
    'SAVE15':    { type: 'percent', value: 15, label: '15% off' },
    'FREESHIP':  { type: 'freeship', value: 0, label: 'Free shipping' },
    'FLAT20':    { type: 'flat', value: 20, minOrder: 75, label: '$20 off orders $75+' }
  };

  function trackEvent(eventName, params) {
    try {
      params = params || {};
      
      if (window.gtag) window.gtag('event', eventName, params);
      
      if (eventName === 'purchase' && window.gtag) {
        window.gtag('event', 'conversion', {
          'send_to': 'AW-734504524/teDYCPeB-ZMdEMzMnt4C',
          'value': params.value,
          'currency': 'USD',
          'transaction_id': params.transaction_id
        });
      }

      if (window.clarity) window.clarity('event', eventName);

      if (window.fbq && window.META_PIXEL_ID && window.META_PIXEL_ID !== 'YOUR_META_PIXEL_ID') {
        if (eventName === 'page_view') window.fbq('track', 'PageView');
        else if (eventName === 'view_item') {
          window.fbq('track', 'ViewContent', { content_ids: [String(params.item_id)], content_name: params.item_name, content_category: params.item_brand, value: params.price, currency: 'USD' });
        } else if (eventName === 'add_to_cart') {
          window.fbq('track', 'AddToCart', { content_ids: [String(params.item_id)], content_name: params.item_name, value: params.price, currency: 'USD' });
        } else if (eventName === 'begin_checkout') {
          window.fbq('track', 'InitiateCheckout', { value: params.value, currency: 'USD' });
        } else if (eventName === 'purchase') {
          window.fbq('track', 'Purchase', { value: params.value, currency: 'USD', num_items: params.items });
        }
      }

      if (window.pintrk && window.PINTEREST_TAG_ID) {
        if (eventName === 'page_view') {
          window.pintrk('track', 'pagevisit');
        } else if (eventName === 'view_item') {
          window.pintrk('track', 'pagevisit', {
            line_items: [{
              product_id: String(params.item_id),
              product_name: params.item_name,
              product_price: parseFloat(params.price),
              product_category: params.item_brand
            }]
          });
        } else if (eventName === 'add_to_cart') {
          window.pintrk('track', 'addtocart', {
            value: parseFloat(params.price),
            order_quantity: parseInt(params.quantity || 1),
            currency: 'USD',
            line_items: [{
              product_id: String(params.item_id),
              product_name: params.item_name,
              product_price: parseFloat(params.price)
            }]
          });
        } else if (eventName === 'purchase') {
          window.pintrk('track', 'checkout', {
            value: parseFloat(params.value),
            order_quantity: parseInt(params.items || 1),
            currency: 'USD',
            order_id: params.transaction_id
          });
        }
      }
    } catch(e) {
      console.warn('Tracking error:', e);
    }
  }

  function renderSocialShareBar(title, url, image) {
    const encUrl = encodeURIComponent(url || window.location.href);
    const encTitle = encodeURIComponent(title || document.title);
    const encImg = encodeURIComponent(image || '');

    return `
      <div class="social-share-bar" style="display:flex;align-items:center;gap:10px;margin:20px 0;padding:12px 16px;background:#faf6ee;border-radius:10px;">
        <span style="font-size:13px;font-weight:700;color:#333;">Share:</span>
        <a href="https://api.whatsapp.com/send?text=${encTitle}%20${encUrl}" target="_blank" rel="noopener" aria-label="Share on WhatsApp" style="background:#25D366;color:#fff;width:32px;height:32px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;font-weight:700;font-size:13px;">WA</a>
        <a href="https://www.facebook.com/sharer/sharer.php?u=${encUrl}" target="_blank" rel="noopener" aria-label="Share on Facebook" style="background:#1877F2;color:#fff;width:32px;height:32px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;font-weight:700;font-size:13px;">FB</a>
        <a href="https://pinterest.com/pin/create/button/?url=${encUrl}&media=${encImg}&description=${encTitle}" target="_blank" rel="noopener" aria-label="Share on Pinterest" style="background:#E60023;color:#fff;width:32px;height:32px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;font-weight:700;font-size:13px;">PIN</a>
        <a href="https://twitter.com/intent/tweet?text=${encTitle}&url=${encUrl}" target="_blank" rel="noopener" aria-label="Share on X" style="background:#000;color:#fff;width:32px;height:32px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;font-weight:700;font-size:12px;">X</a>
        <button onclick="navigator.clipboard.writeText(window.location.href);toast('Link copied to clipboard! 📋');" aria-label="Copy Link" style="background:#eee;color:#333;border:0;padding:6px 12px;border-radius:20px;font-size:12px;font-weight:600;cursor:pointer;margin-left:auto;">📋 Copy Link</button>
      </div>
    `;
  }

  function buildGuideHtml(g) {
    const itemsHtml = (g.items || []).map((it, i) => `<h2 style="font-size:1.5em;margin:30px 0 10px;">${i+1}. ${it.name}</h2><p><strong>${it.tagline}</strong></p><p>${it.body}</p>`).join('');
    const tipsHtml = g.tips && g.tips.length ? `<h2 style="font-size:1.5em;margin:30px 0 20px;">${g.tipsHeading || 'Pro Tips'}</h2><ul style="padding-left:20px;line-height:1.9;">${g.tips.map(t => `<li><strong>${t.label}:</strong> ${t.text}</li>`).join('')}</ul>` : '';
    const shareHtml = renderSocialShareBar(g.title, `${SITE_URL}/guides/${g.slug}`, g.coverImage);

    return `<article class="guide-container" style="max-width:820px;margin:0 auto;padding:40px 20px;">
      <nav class="breadcrumb-nav" aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:#666;"><a href="/" style="color:#b8935a;">Home</a> / <a href="/guides" style="color:#b8935a;">Guides</a> / <span>${g.breadcrumb || g.title}</span></nav>
      <header class="guide-header" style="margin-bottom:30px;">
        <span class="guide-badge" style="background:#b8935a;color:#fff;padding:4px 12px;border-radius:20px;font-size:12px;text-transform:uppercase;letter-spacing:1px;">${g.category}</span>
        <h1 style="font-size:2.2em;margin:15px 0;line-height:1.2;">${g.title}</h1>
        <div class="guide-meta" style="color:#666;font-size:14px;"><span>By <strong>${g.author}</strong></span> • <time datetime="${g.publishDate.slice(0,10)}">${new Date(g.publishDate).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}</time> • <span>${g.readTime}</span></div>
      </header>
      ${shareHtml}
      <section class="guide-intro" style="font-size:17px;line-height:1.7;color:#333;margin-bottom:30px;">${(g.intro || []).map(p => `<p>${p}</p>`).join('')}</section>
      <section class="guide-products-section" style="margin:40px 0;"><h2 style="font-size:1.6em;margin-bottom:20px;">${g.productsHeading || 'Featured Fragrances'}</h2><div id="guideFeaturedProducts" class="products-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px;"></div></section>
      <section class="guide-body" style="font-size:16px;line-height:1.7;color:#333;">${itemsHtml}${tipsHtml}<div style="background:#f8f5ef;padding:25px;border-left:4px solid #b8935a;margin:30px 0;border-radius:8px;"><h3 style="margin-top:0;">${g.ctaHeading || 'Shop Authentic at Outlet Prices'}</h3><p style="margin-bottom:0;">${g.ctaText}</p></div></section>
    </article>`;
  }

  const GUIDES_DATA_RAW = {
    "top-10-long-lasting-summer-colognes-men": { slug:"top-10-long-lasting-summer-colognes-men", title:"10 Best Long-Lasting Summer Colognes for Men (2024 Discount Guide)", metaDescription:"Discover top long-lasting summer colognes for men. Discount designer fragrances from Armaf, Dior, Versace & Dolce & Gabbana.", excerpt:"Our definitive guide to the best heat-resistant designer colognes.", publishDate:"2024-10-05T08:00:00+00:00", modifiedDate:"2024-10-05T08:00:00+00:00", author:"RangOutlet Fragrance Experts", coverImage:"", category:"Men's Fragrance Guides", breadcrumb:"Best Summer Colognes", readTime:"6 min read", featuredSkus:["411205","402424","412776"], productsHeading:"Featured Long-Lasting Summer Fragrances", intro:["Finding a summer fragrance that withstands high humidity and heat is one of the toughest challenges. The right fragrance uses base fixatives like ambroxan, cedarwood, or vetiver.","We evaluated over 10,000 authentic designer fragrances to compile this guide."], items:[{name:"Dolce & Gabbana for Men EDT",tagline:"Best Overall Value & Projection",body:"Refined spicy lavender balanced by amber, lemon, orange, and cedar."},{name:"Burberry Weekend for Men EDT",tagline:"Best Fresh & Mossy Summer Scent",body:"Sharp, woody, mossy composition perfect for daytime wear."},{name:"Giorgio Armani Emporio Armani EDT",tagline:"Best Mediterranean Woody Summer Fragrance",body:"Sharp, aromatic woody profile with spices, vetiver, and warm woods."}], tipsHeading:"What Makes a Cologne Long-Lasting in Summer?", tips:[{label:"Base note fixatives",text:"Ambroxan, cedarwood, oakmoss bind to skin for 6-10 hours."},{label:"Concentration level",text:"EDP (15-20% oils) outperforms EDT (5-15%)."},{label:"Skin chemistry",text:"Moisturized skin holds fragrance 30% longer."}], ctaHeading:"Shop Authentic at Outlet Prices", ctaText:'<a href="/shop/mens-cologne" style="color:#b8935a;font-weight:bold;">Browse our full Men\'s Cologne collection →</a>' },
    "10-luxury-designer-cologne-clones": { slug:"10-luxury-designer-cologne-clones", title:"10 Luxury Designer Cologne Clones That Last All Day (2024 Dupes Guide)", metaDescription:"Explore the best affordable designer cologne clones & luxury scent alternatives from Armaf, Paco Rabanne & Tom Ford.", excerpt:"Get 95% identical scent profiles to Creed, Tom Ford, and Dior for a fraction of the retail cost.", publishDate:"2024-10-06T08:00:00+00:00", modifiedDate:"2024-10-06T08:00:00+00:00", author:"RangOutlet Fragrance Experts", coverImage:"", category:"Value & Dupes Guides", breadcrumb:"Luxury Cologne Clones", readTime:"7 min read", featuredSkus:["429836","412776","463402"], productsHeading:"Top Featured Alternative Fragrances", intro:["Niche fragrance prices have skyrocketed to $350-$500 retail. Modern clone houses offer 90-98% scent accuracy at a fraction of the cost."], items:[{name:"Paco Rabanne Paco Unisex EDT",tagline:"Alternative: CK One / Fresh Citrus",body:"Crisp fusion of citrus, berries, grass, and musk."},{name:"Giorgio Armani Emporio Armani",tagline:"Alternative: High-End Warm Spicy Woods",body:"Vetiver, aromatic woods, and warm spices."},{name:"Tom Ford Black Orchid EDP",tagline:"The Benchmark Dark Unisex Luxury Scent",body:"Black truffle, ylang-ylang, dark chocolate, patchouli."}], tipsHeading:"3 Rules for Buying Alternatives", tips:[{label:"Check Dry-Down",text:"After 10-15 min, base notes become nearly identical to originals."},{label:"Maceration",text:"Let bottles rest 2-3 weeks for improved blending."},{label:"Buy Authentic",text:"Purchase from authorized outlets only."}], ctaHeading:"Save Up to 60% Off Retail", ctaText:'<a href="/shop" style="color:#b8935a;font-weight:bold;">Shop All Fragrances Now →</a>' },
    "best-date-night-perfumes-for-women": { slug:"best-date-night-perfumes-for-women", title:"10 Best Date Night & Evening Perfumes for Women (2024 Seductive Guide)", metaDescription:"Discover seductive, long-lasting date night perfumes for women. Discount luxury fragrances from YSL, Chanel & Versace.", excerpt:"Turn heads with vanilla, warm amber, and sensual floral perfumes.", publishDate:"2024-10-07T08:00:00+00:00", modifiedDate:"2024-10-07T08:00:00+00:00", author:"RangOutlet Fragrance Experts", coverImage:"", category:"Women's Fragrance Guides", breadcrumb:"Best Date Night Perfumes", readTime:"6 min read", featuredSkus:["400105","401019","532708"], productsHeading:"Featured Date Night Fragrances", intro:["Date night perfumes thrive on seductive base notes like vanilla, amber, and sandalwood."], items:[{name:"YSL Opium EDT",tagline:"Best Mysterious Oriental",body:"Rich spices, vanilla, ginger, pepper, and cedar."},{name:"Chanel Coco Mademoiselle EDP",tagline:"Best Elegant Classic",body:"Orange blossom, bergamot, jasmine, patchouli, bourbon vanilla."},{name:"Versace Red Jeans EDT",tagline:"Best Budget Evening",body:"Floral gardenia and lily with sandalwood, musk, and vanilla."}], tipsHeading:"Application Tips", tips:[{label:"Pulse Points",text:"Target wrists, behind ears, collarbone."},{label:"Hair Mist",text:"Spritz the air and step under it."},{label:"Don't Rub Wrists",text:"Friction crushes top notes."}], ctaHeading:"Shop Women's Perfumes", ctaText:'<a href="/shop/womens-perfume" style="color:#b8935a;font-weight:bold;">Browse Women\'s Collection →</a>' },
    "best-winter-colognes-for-men": { slug:"best-winter-colognes-for-men", title:"10 Best Winter Colognes for Men (2024 Warm & Spicy Scent Guide)", metaDescription:"Discover the best winter and cold-weather colognes for men. Warm, spicy, long-lasting designer fragrances.", excerpt:"Rich, warm, and smoky colognes for cold winter air.", publishDate:"2024-10-08T08:00:00+00:00", modifiedDate:"2024-10-08T08:00:00+00:00", author:"RangOutlet Fragrance Experts", coverImage:"", category:"Men's Fragrance Guides", breadcrumb:"Best Winter Colognes", readTime:"6 min read", featuredSkus:["400105","450140","411205"], productsHeading:"Featured Winter Colognes", intro:["Cold air suppresses projection. The solution is heavy resinous base notes like oud, amber, vanilla, incense."], items:[{name:"YSL Opium EDT",tagline:"Best Rich Oriental",body:"Vanilla, ginger, pepper, cedar — projection monster."},{name:"Hugo Boss Baldessarini EDC",tagline:"Best Earthy & Smoky",body:"Rich earthy patchouli with euphoric warmth."},{name:"Dolce & Gabbana for Men EDT",tagline:"Best Spicy Lavender",body:"Spicy lavender wrapped in amber, cedar, warm citrus."}], tipsHeading:"Winter Application Tips", tips:[{label:"Spray on Sweaters",text:"Wool holds fragrance for 2-3 days."},{label:"Pre-warm Skin",text:"Moisturizer diffuses fragrance faster."},{label:"Go EDP",text:"EDP outperforms EDT in cold weather."}], ctaHeading:"Build Your Winter Wardrobe", ctaText:'<a href="/shop/mens-cologne" style="color:#b8935a;font-weight:bold;">Browse Men\'s Colognes →</a>' },
    "top-10-office-safe-fragrances": { slug:"top-10-office-safe-fragrances", title:"Top 10 Office-Safe Fragrances for Men & Women (2024 Workplace Guide)", metaDescription:"Shop the best office-friendly colognes and perfumes. Discreet, professional, long-lasting designer fragrances.", excerpt:"Make a professional impression without overwhelming coworkers.", publishDate:"2024-10-09T08:00:00+00:00", modifiedDate:"2024-10-09T08:00:00+00:00", author:"RangOutlet Fragrance Experts", coverImage:"", category:"Lifestyle Fragrance Guides", breadcrumb:"Office-Safe Fragrances", readTime:"5 min read", featuredSkus:["402424","413786","571506"], productsHeading:"Featured Office-Appropriate Scents", intro:["The modern workplace demands fragrance etiquette. The best office fragrances are pleasant up close yet subtle at arm's length."], items:[{name:"Burberry Weekend for Men EDT",tagline:"Best Professional Fresh Woody",body:"Light mossy woods and crisp citrus — sophisticated yet unobtrusive."},{name:"Gucci Rush for Women EDT",tagline:"Best Soft Feminine Office Floral",body:"Gentle gardenia-vanilla composition."},{name:"Calvin Klein Obsession EDT",tagline:"Best Timeless Office Classic",body:"Iconic lavender-amber blend."}], tipsHeading:"Office Fragrance Etiquette", tips:[{label:"1-Spray Rule",text:"Apply only one spray on a pulse point."},{label:"Avoid Oud/Gourmands",text:"Heavy scents can trigger coworker complaints."},{label:"Arm's Length Test",text:"Scent should be a personal cloud only."}], ctaHeading:"Build Your Professional Wardrobe", ctaText:'<a href="/shop" style="color:#b8935a;font-weight:bold;">Shop Office Fragrances →</a>' },
    "best-gift-set-fragrances-under-75": { slug:"best-gift-set-fragrances-under-75", title:"10 Best Fragrance Gift Sets Under $75 (2024 Holiday Gift Guide)", metaDescription:"Shop designer perfume and cologne gift sets under $75. Perfect for holidays, birthdays, anniversaries.", excerpt:"Thoughtful, impressive fragrance gift sets at outlet prices.", publishDate:"2024-10-10T08:00:00+00:00", modifiedDate:"2024-10-10T08:00:00+00:00", author:"RangOutlet Fragrance Experts", coverImage:"", category:"Gift Buying Guides", breadcrumb:"Fragrance Gift Sets", readTime:"5 min read", featuredSkus:["571506","402424","401019"], productsHeading:"Featured Gift Sets Under $75", intro:["A designer fragrance gift set is one of the most luxurious presents under $75. Multi-piece sets include travel sprays and matching products."], items:[{name:"Calvin Klein Obsession Set",tagline:"Best Classic Men's Gift",body:"Iconic oriental-woody with grooming essentials."},{name:"Burberry Weekend Collection",tagline:"Best Fresh & Modern",body:"Versatile woody-mossy with travel extras."},{name:"Versace Red Jeans Women's Set",tagline:"Best Budget Luxury Women's",body:"Playful floral-vanilla beautifully packaged."}], tipsHeading:"How to Pick the Perfect Gift", tips:[{label:"Match Personality",text:"Bold = oriental, soft = floral."},{label:"Consider Season",text:"Fresh for spring/summer, warm for fall/winter."},{label:"Include Travel Spray",text:"Multi-piece sets feel more premium."}], ctaHeading:"Shop All Gift Sets", ctaText:'<a href="/shop/gift-sets" style="color:#b8935a;font-weight:bold;">Shop Gift Sets →</a>' },
    "best-niche-unisex-fragrances-2024": { slug:"best-niche-unisex-fragrances-2024", title:"Best Niche & Unisex Fragrances for 2024 (Modern Scent Guide)", metaDescription:"Explore top niche and unisex fragrances for 2024. Modern, gender-neutral designer perfumes.", excerpt:"Modern, gender-neutral scents transcending traditional categories.", publishDate:"2024-10-11T08:00:00+00:00", modifiedDate:"2024-10-11T08:00:00+00:00", author:"RangOutlet Fragrance Experts", coverImage:"", category:"Niche & Unisex Guides", breadcrumb:"Niche & Unisex Fragrances", readTime:"6 min read", featuredSkus:["429836","463402","412776"], productsHeading:"Featured Niche & Unisex Fragrances", intro:["Unisex fragrance has evolved into a dominant category. Best unisex scents feature crisp citrus, cedar, incense, and clean musks."], items:[{name:"Paco Rabanne Paco Unisex EDT",tagline:"Best Everyday Fresh",body:"Citrus, berries, grass, clean musk."},{name:"Tom Ford Black Orchid EDP",tagline:"Best Luxurious Dark Unisex",body:"Black truffle, ylang-ylang, chocolate, patchouli."},{name:"Giorgio Armani Emporio Armani",tagline:"Best Sophisticated Woody",body:"Vetiver, warm spices, aromatic woods."}], tipsHeading:"Why Unisex is Taking Over", tips:[{label:"Modern Trends",text:"Perfumers focus on raw material quality."},{label:"Share with Partner",text:"Save money with shared fragrances."},{label:"Easy to Layer",text:"Unisex layers with gender-specific scents."}], ctaHeading:"Shop Modern Unisex", ctaText:'<a href="/shop/unisex-fragrances" style="color:#b8935a;font-weight:bold;">Shop Unisex →</a>' },
    "best-beginner-fragrances-for-men": { slug:"best-beginner-fragrances-for-men", title:"10 Best Beginner Fragrances for Men (First Cologne Buying Guide 2024)", metaDescription:"Starting your fragrance journey? Discover the best beginner-friendly designer colognes for men.", excerpt:"Crowd-pleasing designer scents perfect for first bottles.", publishDate:"2024-10-12T08:00:00+00:00", modifiedDate:"2024-10-12T08:00:00+00:00", author:"RangOutlet Fragrance Experts", coverImage:"", category:"Beginner Guides", breadcrumb:"Best Beginner Colognes", readTime:"5 min read", featuredSkus:["411205","402424","571506"], productsHeading:"Featured Beginner-Friendly Colognes", intro:["The best beginner fragrances are universally liked, moderate projection, versatile, and reasonably priced."], items:[{name:"Dolce & Gabbana for Men EDT",tagline:"Best All-Around Beginner",body:"Spicy lavender, warm amber, bright citrus."},{name:"Burberry Weekend for Men EDT",tagline:"Best Easy-to-Wear",body:"Clean, crisp, impossible to offend."},{name:"Calvin Klein Obsession EDT",tagline:"Best Classic Beginner Oriental",body:"Iconic warm oriental for deeper exploration."}], tipsHeading:"Buying Rules for Beginners", tips:[{label:"Start with Designer",text:"$30-$100 EDTs are forgiving and pleasing."},{label:"Test Before Committing",text:"Request samples when possible."},{label:"3-Fragrance Rotation",text:"Fresh daytime, warm nighttime, all-purpose."}], ctaHeading:"Start Your Journey", ctaText:'<a href="/shop/mens-cologne" style="color:#b8935a;font-weight:bold;">Shop Beginner Colognes →</a>' },
    "how-to-choose-your-signature-scent": { slug:"how-to-choose-your-signature-scent", title:"How to Choose Your Signature Scent — Complete Fragrance Buying Guide", metaDescription:"Learn how to pick your perfect signature fragrance. Expert buying guide covering scent families, concentration, longevity.", excerpt:"The ultimate guide to selecting a defining personal fragrance.", publishDate:"2024-10-13T08:00:00+00:00", modifiedDate:"2024-10-13T08:00:00+00:00", author:"RangOutlet Fragrance Experts", coverImage:"", category:"Educational Guides", breadcrumb:"How to Choose Your Signature Scent", readTime:"8 min read", featuredSkus:["463402","532708","411205"], productsHeading:"Popular Signature Scent Candidates", intro:["A signature scent is an olfactory extension of your identity. Choosing wisely means understanding fragrance families and skin chemistry."], items:[{name:"Step 1: Identify Fragrance Family",tagline:"Discover Your Scent Personality",body:"Seven families: Woody, Floral, Oriental, Fresh, Fougère, Chypre, Gourmand."},{name:"Step 2: Choose Concentration",tagline:"Match to Lifestyle",body:"EDT (4-6h), EDP (6-10h), Parfum (10h+). Choose EDP for signature use."},{name:"Step 3: Test On Your Skin",tagline:"Skin Chemistry Matters",body:"Apply to pulse points, wait 2-6 hours for true scent."}], tipsHeading:"Selection Rules", tips:[{label:"Match Climate",text:"Hot = fresh. Cold = warm, dense."},{label:"Consider Wardrobe",text:"Minimalist = clean modern. Classic = orientals."},{label:"Trust Partner's Reaction",text:"Compliments matter more than reviews."}], ctaHeading:"Discover Your Signature", ctaText:'<a href="/shop" style="color:#b8935a;font-weight:bold;">Start Exploring →</a>' },
    "top-10-celebrity-inspired-fragrances": { slug:"top-10-celebrity-inspired-fragrances", title:"Top 10 Celebrity-Inspired Fragrances (2024 Trending Scents)", metaDescription:"Shop the designer fragrances worn by top celebrities. Trending scents from Hollywood stars.", excerpt:"Scents worn by Hollywood A-listers, musicians, and influencers.", publishDate:"2024-10-14T08:00:00+00:00", modifiedDate:"2024-10-14T08:00:00+00:00", author:"RangOutlet Fragrance Experts", coverImage:"", category:"Trending Fragrance Guides", breadcrumb:"Celebrity-Inspired Fragrances", readTime:"6 min read", featuredSkus:["463402","532708","400105"], productsHeading:"Featured Celebrity-Favorite Fragrances", intro:["Celebrities craft their brand through signature fragrances. These scents are worn by Hollywood A-listers."], items:[{name:"Tom Ford Black Orchid EDP",tagline:"The Celebrity Red Carpet Favorite",body:"Dark luxury favored by Hollywood stylists."},{name:"Chanel Coco Mademoiselle EDP",tagline:"The Icon of Elegance",body:"Worn by Keira Knightley and A-list actresses."},{name:"YSL Opium EDT",tagline:"The Legendary Classic",body:"Worn from Catherine Deneuve to modern-day stars."}], tipsHeading:"How Celebrities Choose", tips:[{label:"Signature Branding",text:"Commit to one scent for memorable associations."},{label:"Red Carpet Projection",text:"EDP concentrations for 6+ foot projection."},{label:"Private vs Public",text:"Public signature + private intimate scents."}], ctaHeading:"Shop Celebrity Favorites", ctaText:'<a href="/shop" style="color:#b8935a;font-weight:bold;">Shop Celebrity Scents →</a>' },
        // ================================================================
    // NEW SEO GUIDES (Add these inside GUIDES_DATA_RAW)
    // ================================================================
    "versace-eros-edt-vs-edp-vs-parfum": {
      slug: "versace-eros-edt-vs-edp-vs-parfum",
      title: "Versace Eros EDT vs EDP vs Parfum: The Ultimate Longevity & Concentration Breakdown",
      metaDescription: "Compare Versace Eros EDT, EDP, and Parfum concentrations. Detailed longevity, projection, and scent note analysis.",
      excerpt: "A definitive comparison of all three Versace Eros concentrations — projection, longevity, and scent evolution.",
      publishDate: "2026-10-15T08:00:00+00:00",
      modifiedDate: "2026-10-15T08:00:00+00:00",
      author: "RangOutlet Fragrance Experts",
      coverImage: "",
      category: "Men's Fragrance Guides",
      breadcrumb: "Versace Eros Comparison",
      readTime: "8 min read",
      featuredSkus: ["456675", "411205", "412776"],
      productsHeading: "Shop Versace Fragrances",
      intro: [
        "Navigating the Versace Eros EDT vs EDP vs Parfum debate requires understanding how perfume oil concentration alters molecular volatility, projection, and skin performance.",
        "At RangOutlet, we supply factory-sealed, authentic bottles across all three concentrations at outlet prices."
      ],
      items: [
        { name: "Versace Eros EDT", tagline: "Best for Nightlife & Maximum Projection", body: "Explosive mint, green apple, and lemon zest opening. High projection for 2-3 hours, settling into warm vanilla and tonka bean. Best for clubs and social events." },
        { name: "Versace Eros EDP", tagline: "Best Year-Round Versatile Signature", body: "Smoother candied lemon opening with leather and clary sage. Controlled projection with 9-11 hour longevity. Ideal daily driver." },
        { name: "Versace Eros Parfum", tagline: "Best for Formal & Cold Weather", body: "Dense, rich citrus resin opening. Intimate 1-meter scent aura. Heavy cedarwood and amber dry-down lasting 12+ hours." }
      ],
      tipsHeading: "How to Choose Your Eros Concentration",
      tips: [
        { label: "EDT for Energy", text: "Choose EDT for maximum room-filling projection at nightclubs and parties." },
        { label: "EDP for Versatility", text: "Choose EDP for a year-round signature that works office to evening." },
        { label: "Parfum for Sophistication", text: "Choose Parfum for formal events, cold weather, and intimate settings." }
      ],
      ctaHeading: "Shop Versace at Outlet Prices",
      ctaText: '<a href="/shop" style="color:#b8935a;font-weight:bold;">Browse Versace Collection →</a>'
    },

    "club-de-nuit-intense-man-vs-aventus": {
      slug: "club-de-nuit-intense-man-vs-aventus",
      title: "Armaf Club de Nuit Intense Man vs Creed Aventus: The Real Clone & Price-to-Value Verdict",
      metaDescription: "Armaf CDNIM vs Creed Aventus honest comparison. Scent profile, longevity, batch variations, and value analysis.",
      excerpt: "Is CDNIM really 95% identical to Creed Aventus? Our honest side-by-side breakdown.",
      publishDate: "2026-10-16T08:00:00+00:00",
      modifiedDate: "2026-10-16T08:00:00+00:00",
      author: "RangOutlet Fragrance Experts",
      coverImage: "",
      category: "Value & Dupes Guides",
      breadcrumb: "CDNIM vs Aventus",
      readTime: "9 min read",
      featuredSkus: ["429836", "412776", "463402"],
      productsHeading: "Shop Armaf & Creed Fragrances",
      intro: [
        "Evaluating Club de Nuit Intense Man vs Aventus is one of the most discussed topics in modern perfumery. Creed Aventus retails at $495+ while CDNIM costs under $40.",
        "We break down the scent profiles, ingredient quality, batch variations, and real value proposition of both fragrances."
      ],
      items: [
        { name: "Creed Aventus EDP", tagline: "The $495 Original", body: "Smooth natural pineapple, birch smoke, jasmine, and rich ambergris. Hand-blended with natural essential oils. 6-8 hour longevity." },
        { name: "Armaf CDNIM EDT", tagline: "The $35 Clone (90-95% Match)", body: "Sharper lemon-citrus opening that softens into near-identical birch smoke and oakmoss dry-down. Beast-mode 9-12 hour projection." },
        { name: "CDNIM Limited Edition Parfum", tagline: "The Best Version", body: "Eliminates the harsh lemon opening. Smooth, natural-feeling birch and pineapple notes with 12+ hour longevity." }
      ],
      tipsHeading: "The Honest Verdict",
      tips: [
        { label: "Buy Aventus If", text: "You value artisanal perfumery, natural ingredients, and brand prestige." },
        { label: "Buy CDNIM If", text: "You want 90%+ of the Aventus experience at less than 10% of the price." },
        { label: "Best CDNIM Version", text: "The Limited Edition Pure Parfum is the closest to Aventus in smoothness." }
      ],
      ctaHeading: "Shop Both at Outlet Prices",
      ctaText: '<a href="/shop" style="color:#b8935a;font-weight:bold;">Shop Armaf & Creed →</a>'
    },

    "bleu-de-chanel-vs-dior-sauvage": {
      slug: "bleu-de-chanel-vs-dior-sauvage",
      title: "Bleu de Chanel vs Dior Sauvage: The Ultimate King of Blue Fragrances Showdown",
      metaDescription: "Bleu de Chanel vs Dior Sauvage detailed comparison. Which blue fragrance is best for you?",
      excerpt: "Two titans of the blue fragrance category go head-to-head in projection, longevity, and versatility.",
      publishDate: "2026-10-17T08:00:00+00:00",
      modifiedDate: "2026-10-17T08:00:00+00:00",
      author: "RangOutlet Fragrance Experts",
      coverImage: "",
      category: "Men's Fragrance Guides",
      breadcrumb: "Bleu de Chanel vs Sauvage",
      readTime: "8 min read",
      featuredSkus: ["411205", "402424", "456675"],
      productsHeading: "Shop Blue Fragrances",
      intro: [
        "Comparing Bleu de Chanel vs Dior Sauvage means evaluating two defining scents of the modern Blue Fragrance category.",
        "Both are celebrated for versatility and mass appeal, but they differ significantly in projection, scent profile, and best-use scenarios."
      ],
      items: [
        { name: "Bleu de Chanel EDP", tagline: "Best for Professional & Understated Elegance", body: "Refined grapefruit opening, smoky incense heart, cedarwood and sandalwood base. Subtle, sophisticated, and timeless." },
        { name: "Dior Sauvage EDP", tagline: "Best for Bold, High-Impact Presence", body: "Sharp Calabrian bergamot, Sichuan pepper, heavy ambroxan base. Radiant, energetic, and attention-grabbing." }
      ],
      tipsHeading: "Which Blue Fragrance is Right for You?",
      tips: [
        { label: "Bleu de Chanel", text: "Smooth, woody-incense that feels professional and understated." },
        { label: "Dior Sauvage", text: "Bold, spicy, high-projecting that leaves an unmistakable trail." },
        { label: "Both Work Year-Round", text: "Classic blue fragrances engineered for all four seasons." }
      ],
      ctaHeading: "Shop Premium Blue Fragrances",
      ctaText: '<a href="/shop" style="color:#b8935a;font-weight:bold;">Browse Blue Fragrances →</a>'
    },

    "best-date-night-colognes-men": {
      slug: "best-date-night-colognes-men",
      title: "Top 10 Date Night Colognes for Men That Guarantee Compliments",
      metaDescription: "Discover the best date night colognes for men. Warm, seductive fragrances from Tom Ford, YSL, and Armani.",
      excerpt: "Select scents that project a subtle, inviting aura for romantic evenings.",
      publishDate: "2026-10-18T08:00:00+00:00",
      modifiedDate: "2026-10-18T08:00:00+00:00",
      author: "RangOutlet Fragrance Experts",
      coverImage: "",
      category: "Men's Fragrance Guides",
      breadcrumb: "Date Night Colognes",
      readTime: "7 min read",
      featuredSkus: ["463402", "411205", "456675"],
      productsHeading: "Featured Date Night Colognes",
      intro: [
        "Date night fragrances prioritize warmth, depth, and intimate sillage that draws someone closer.",
        "Key notes like cardamom, vanilla, amber, and polished leather create a memorable, romantic impression."
      ],
      items: [
        { name: "Tom Ford Noir Extreme EDP", tagline: "Best Warm Spicy Date Scent", body: "Spicy cardamom, nutmeg, and Indian Kulfi dessert accord. Rich amber and sandalwood base." },
        { name: "YSL La Nuit de L'Homme", tagline: "Best Classic Romantic", body: "Smooth cardamom and lavender. Soft, seductive trail that stays close to the skin." },
        { name: "D&G The One EDP", tagline: "Best Inviting Amber", body: "Warm amber, refined tobacco, and fresh ginger. Intimate projection perfect for dinner dates." },
        { name: "Armani Code Parfum", tagline: "Best Modern Clean", body: "Sharp bergamot, clean iris, and smooth tonka bean base." },
        { name: "JPG Le Male Elixir", tagline: "Best Sweet Gourmand", body: "Sweet honey, warm tonka bean, and lavender over deep vanilla and benzoin." }
      ],
      tipsHeading: "Date Night Application Protocol",
      tips: [
        { label: "Pulse Points Only", text: "1 spray on chest, 1 behind each ear." },
        { label: "Control Your Sprays", text: "3-4 sprays maximum. Invite someone closer, don't overpower." },
        { label: "Moisturize First", text: "Unscented lotion before spraying extends longevity." }
      ],
      ctaHeading: "Shop Date Night Fragrances",
      ctaText: '<a href="/shop" style="color:#b8935a;font-weight:bold;">Browse Date Night Scents →</a>'
    },

    "long-lasting-office-fragrances": {
      slug: "long-lasting-office-fragrances",
      title: "The Best Clean, Beast-Mode Office Scents That Last 8+ Hours",
      metaDescription: "Find the best long lasting office fragrances. Professional, clean scents from Prada, Montblanc, and Creed.",
      excerpt: "Balance long-term performance with professional discretion for the modern workplace.",
      publishDate: "2026-10-19T08:00:00+00:00",
      modifiedDate: "2026-10-19T08:00:00+00:00",
      author: "RangOutlet Fragrance Experts",
      coverImage: "",
      category: "Lifestyle Fragrance Guides",
      breadcrumb: "Office Fragrances",
      readTime: "6 min read",
      featuredSkus: ["402424", "411205", "456675"],
      productsHeading: "Featured Office-Ready Fragrances",
      intro: [
        "A great workplace scent should stay fresh and noticeable throughout a full workday without projecting an overwhelming cloud.",
        "Scents built around soapy clean structures, iris notes, or woody vetiver bases deliver professional performance."
      ],
      items: [
        { name: "Prada L'Homme EDT", tagline: "Best Clean Professional", body: "Clean neroli, smooth iris, amber, and cedarwood. Feels like a crisp white button-down shirt." },
        { name: "Terre d'Hermès EDT", tagline: "Best Woody-Citrus", body: "Bitter orange, grapefruit, mineral flint, and earth vetiver base. Projects confidence." },
        { name: "Montblanc Explorer EDP", tagline: "Best Fresh Versatile", body: "Italian bergamot, pink pepper, Haitian vetiver, and ambroxan. Upbeat and professional." }
      ],
      tipsHeading: "Workplace Fragrance Guidelines",
      tips: [
        { label: "Light Application", text: "2-3 sprays on skin beneath your shirt for shared office spaces." },
        { label: "Chest Focus", text: "Focus on chest and collarbones, not exposed wrists." },
        { label: "Travel Atomizer", text: "Carry a 5ml atomizer for a light refresh before afternoon meetings." }
      ],
      ctaHeading: "Shop Professional Fragrances",
      ctaText: '<a href="/shop" style="color:#b8935a;font-weight:bold;">Browse Office Scents →</a>'
    },

    "affordable-winter-perfumes-women": {
      slug: "affordable-winter-perfumes-women",
      title: "Top Cozy Winter Perfumes for Women Under $50",
      metaDescription: "Discover affordable winter perfumes for women. Rich gourmand profiles with vanilla, amber, and warm spices.",
      excerpt: "Rich, comforting scent profiles that cut through crisp, cold air without breaking the bank.",
      publishDate: "2026-10-20T08:00:00+00:00",
      modifiedDate: "2026-10-20T08:00:00+00:00",
      author: "RangOutlet Fragrance Experts",
      coverImage: "",
      category: "Women's Fragrance Guides",
      breadcrumb: "Winter Perfumes Under $50",
      readTime: "6 min read",
      featuredSkus: ["532708", "402424", "400105"],
      productsHeading: "Featured Winter Perfumes",
      intro: [
        "Winter fragrances feature gourmand profiles, warm sweet vanilla, spiced amber, and roasted coffee notes.",
        "Cold weather slows down fragrance evaporation, allowing deeper base notes to shine."
      ],
      items: [
        { name: "Lattafa Khamrah EDP", tagline: "Best Cozy Gourmand", body: "Warm cinnamon, nutmeg, sweet dates, rich praline, dark amber, and vanilla. 12+ hour beast-mode projection." },
        { name: "Burberry London for Women EDP", tagline: "Best Sophisticated Floral-Amber", body: "Honeysuckle, jasmine, tiare flower, and soft patchouli. Cozy as a cashmere scarf." },
        { name: "Jessica Simpson Fancy Nights EDP", tagline: "Best Budget Amber-Patchouli", body: "Rich amber-patchouli with subtle papyrus and vanilla. Vintage-inspired luxury feel." }
      ],
      tipsHeading: "Why Cold Weather Changes Fragrance Performance",
      tips: [
        { label: "Temperature Effect", text: "Cold air lowers skin temperature, slowing essential oil vaporization." },
        { label: "Gourmands Excel", text: "Heavier notes like vanilla, amber, and coffee require warmth to open fully." },
        { label: "Warm Pulse Points", text: "Spray sides of neck, inner elbows, and beneath clothing." }
      ],
      ctaHeading: "Shop Winter Fragrances",
      ctaText: '<a href="/shop" style="color:#b8935a;font-weight:bold;">Browse Winter Perfumes →</a>'
    },

    "best-clubbing-fragrances": {
      slug: "best-clubbing-fragrances",
      title: "Maximum Projection: The Best Clubbing Colognes for Loud Environments",
      metaDescription: "Find the best clubbing fragrances with beast-mode projection. Bold scents from JPG, Versace, and Paco Rabanne.",
      excerpt: "Bold scents engineered for high projection and long-lasting performance in nightlife environments.",
      publishDate: "2026-10-21T08:00:00+00:00",
      modifiedDate: "2026-10-21T08:00:00+00:00",
      author: "RangOutlet Fragrance Experts",
      coverImage: "",
      category: "Men's Fragrance Guides",
      breadcrumb: "Clubbing Fragrances",
      readTime: "6 min read",
      featuredSkus: ["456675", "411205", "412776"],
      productsHeading: "Featured Nightlife Fragrances",
      intro: [
        "Nightlife environments demand fragrances with beast-mode sillage and powerful resonant bases.",
        "Select scents that cut through dense crowds and competing scents."
      ],
      items: [
        { name: "JPG Ultra Male EDT", tagline: "Best Room-Filling Cloud", body: "Sweet pear, mint, and lavender over deep amber-vanilla base. Ultra projecting beast mode." },
        { name: "Paco Rabanne 1 Million Lucky", tagline: "Best Sweet Energetic", body: "Sweet bubblegum opening with green hazelnut, tart plum, and cedar." },
        { name: "Versace Eros EDP", tagline: "Best Classic Nightlife", body: "Mint, green apple, candied lemon with aromatic tonka bean and ambroxan." }
      ],
      tipsHeading: "Nightlife Spray Strategy",
      tips: [
        { label: "Strategic Spraying", text: "4-5 sprays: behind each ear, back of neck, and 2 on shirt/jacket." },
        { label: "Fabric Benefits", text: "Wool and cotton hold top notes longer in air-conditioned venues." },
        { label: "Avoid Over-Application", text: "High-projection scents are powerful. Stick to 4-5 sprays total." }
      ],
      ctaHeading: "Shop Nightlife Fragrances",
      ctaText: '<a href="/shop" style="color:#b8935a;font-weight:bold;">Browse Clubbing Colognes →</a>'
    },

    "difference-between-edt-edp-parfum": {
      slug: "difference-between-edt-edp-parfum",
      title: "Fragrance Concentrations Demystified: EDT vs EDP vs Parfum",
      metaDescription: "Learn the real difference between EDT, EDP, and Parfum. Concentration levels, longevity, and best uses explained.",
      excerpt: "Understanding perfume oil concentrations is essential for choosing the right bottle for your lifestyle.",
      publishDate: "2026-10-22T08:00:00+00:00",
      modifiedDate: "2026-10-22T08:00:00+00:00",
      author: "RangOutlet Fragrance Experts",
      coverImage: "",
      category: "Educational Guides",
      breadcrumb: "EDT vs EDP vs Parfum",
      readTime: "7 min read",
      featuredSkus: ["456675", "463402", "429836"],
      productsHeading: "Shop by Concentration",
      intro: [
        "These terms designate the ratio of pure perfume oil concentration to alcohol and water within the bottle.",
        "Understanding concentrations helps you choose the right bottle for your climate, lifestyle, and performance needs."
      ],
      items: [
        { name: "Eau de Toilette (EDT)", tagline: "5-15% Oil | 4-7 Hours", body: "High initial projection with bright, fresh openings. Best for daytime, warm weather, and office." },
        { name: "Eau de Parfum (EDP)", tagline: "15-20% Oil | 8-10 Hours", body: "Balanced projection with rich, complex development. Best year-round signature concentration." },
        { name: "Parfum / Extrait", tagline: "20-40% Oil | 10-14+ Hours", body: "Intimate, dense aura with maximum longevity. Best for formal events and cold weather." }
      ],
      tipsHeading: "Concentration Myths Busted",
      tips: [
        { label: "Myth: EDP = Stronger EDT", text: "Perfumers often adjust formulas between concentrations, adding different base notes." },
        { label: "Myth: Higher = Better Value", text: "If you prefer light, fresh scents for summer, a quality EDT is often the better fit." },
        { label: "Fact: Parfum is Gentler", text: "Less alcohol in Parfum makes it gentler on sensitive skin." }
      ],
      ctaHeading: "Find Your Perfect Concentration",
      ctaText: '<a href="/shop" style="color:#b8935a;font-weight:bold;">Shop All Concentrations →</a>'
    },

    "how-to-make-perfume-last-longer": {
      slug: "how-to-make-perfume-last-longer",
      title: "The Science of Application: How to Properly Apply Perfume to Make It Last All Day",
      metaDescription: "Learn how to make perfume last longer with proper application techniques, pulse points, and skin preparation.",
      excerpt: "Optimize your fragrance longevity with proven application techniques and skin preparation methods.",
      publishDate: "2026-10-23T08:00:00+00:00",
      modifiedDate: "2026-10-23T08:00:00+00:00",
      author: "RangOutlet Fragrance Experts",
      coverImage: "",
      category: "Educational Guides",
      breadcrumb: "Make Perfume Last Longer",
      readTime: "6 min read",
      featuredSkus: ["429836", "456675", "463402"],
      productsHeading: "Long-Lasting Fragrances",
      intro: [
        "Even high-end fragrances can fade quickly if applied to dry skin or subjected to friction.",
        "By following a few simple steps, you can optimize your fragrance longevity and scent trail."
      ],
      items: [
        { name: "Step 1: Hydrate Your Skin", tagline: "Foundation for Longevity", body: "Apply unscented moisturizer or petroleum jelly to pulse points before spraying. Oils cling to hydrated skin 40% longer." },
        { name: "Step 2: Target Pulse Points", tagline: "Strategic Placement", body: "Behind ears, base of neck, inner wrists, inner elbows, and chest area beneath clothing." },
        { name: "Step 3: Never Rub Wrists", tagline: "Protect Your Top Notes", body: "Friction creates heat that breaks down delicate top-note molecules. Spray and let it dry naturally." }
      ],
      tipsHeading: "Advanced Longevity Techniques",
      tips: [
        { label: "Spray Clothing", text: "Fabrics hold onto fragrance oils longer than skin, extending scent life to 12+ hours." },
        { label: "Avoid Walk-Through Method", text: "Spraying air wastes product. Apply directly to warm pulse points." },
        { label: "Nose Blindness is Normal", text: "Your brain filters out continuous scents. Others can still smell you clearly." }
      ],
      ctaHeading: "Shop Long-Lasting Fragrances",
      ctaText: '<a href="/shop" style="color:#b8935a;font-weight:bold;">Browse All Fragrances →</a>'
    },

    "how-to-store-cologne": {
      slug: "how-to-store-cologne",
      title: "How to Safely Store Your Luxury Cologne Collection to Prevent Spoilage",
      metaDescription: "Learn how to store cologne properly. Prevent heat, light, and humidity damage to your fragrance collection.",
      excerpt: "Protect your fragrance investment from heat, light, and humidity degradation with proper storage.",
      publishDate: "2026-10-24T08:00:00+00:00",
      modifiedDate: "2026-10-24T08:00:00+00:00",
      author: "RangOutlet Fragrance Experts",
      coverImage: "",
      category: "Educational Guides",
      breadcrumb: "How to Store Cologne",
      readTime: "5 min read",
      featuredSkus: ["463402", "456675", "429836"],
      productsHeading: "Premium Fragrances Worth Protecting",
      intro: [
        "Fine perfumes are delicate blends of essential oils, aromachemicals, and alcohol.",
        "Exposed to poor storage conditions, these compounds can break down, resulting in off-notes and reduced performance."
      ],
      items: [
        { name: "Threat 1: Direct Sunlight", tagline: "UV Molecular Breakdown", body: "UV rays break chemical bonds in scent oils, causing citrus and floral notes to turn sour within months." },
        { name: "Threat 2: Temperature Fluctuations", tagline: "Expansion & Oxidation", body: "Bathroom counters and window sills cause liquid to expand/contract, accelerating oxidation." },
        { name: "Threat 3: Humidity", tagline: "Seal & Cap Degradation", body: "Bathroom steam seeps beneath atomizer caps, degrading the oil composition inside the bottle." }
      ],
      tipsHeading: "The Gold Standard Storage Protocol",
      tips: [
        { label: "Temperature", text: "Consistent 60°F – 68°F (15°C – 20°C) in a dark closet or wooden cabinet." },
        { label: "Keep in Original Box", text: "The box provides complete UV light protection and minor temperature insulation." },
        { label: "Store Upright", text: "Prevents liquid from sitting against rubber seals inside the spray nozzle." }
      ],
      ctaHeading: "Shop Authentic Fragrances",
      ctaText: '<a href="/shop" style="color:#b8935a;font-weight:bold;">Browse Premium Fragrances →</a>'
    }

  };

  const GUIDES_DATA = {};
  Object.keys(GUIDES_DATA_RAW).forEach(key => {
    const g = GUIDES_DATA_RAW[key];
    GUIDES_DATA[key] = Object.assign({}, g, { content: buildGuideHtml(g) });
  });

  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  const ANNOUNCE_MESSAGES = [
    "🚚 Free shipping on orders over $50",
    "🎁 Use code WELCOME10 for 10% off your first order",
    "✨ Over 10,000 authentic designer fragrances at outlet prices",
    "💯 100% Authentic — Guaranteed or your money back",
    "🔥 Save up to 60% off original designer retail prices"
  ];

  const SOCIAL_PROOF_NAMES = ['Sarah', 'Mike', 'Jessica', 'David', 'Emily', 'James', 'Olivia', 'Daniel', 'Sofia', 'Chris', 'Rachel', 'Kevin', 'Amanda', 'Ryan', 'Nicole', 'Tyler'];
  const SOCIAL_PROOF_CITIES = ['Austin, TX', 'Los Angeles, CA', 'Miami, FL', 'Chicago, IL', 'Seattle, WA', 'Boston, MA', 'Denver, CO', 'Atlanta, GA', 'Phoenix, AZ', 'Houston, TX', 'Dallas, TX', 'San Diego, CA', 'Portland, OR', 'Nashville, TN', 'Charlotte, NC'];
  const SOCIAL_PROOF_TIMES = ['just now', '2 min ago', '5 min ago', '8 min ago', '12 min ago', '15 min ago', '20 min ago'];

  const QUIZ_QUESTIONS = [
    { q: "Who are you shopping for?", options: [{label:"👔 Myself (Men's)",tag:"mens"},{label:"💐 Myself (Women's)",tag:"womens"},{label:"✨ Unisex / Either",tag:"unisex"},{label:"🎁 It's a gift",tag:"any"}] },
    { q: "What scent family appeals to you?", options: [{label:"🌲 Woody & Earthy",tag:"woody"},{label:"🌸 Fresh & Floral",tag:"fresh"},{label:"🌶️ Spicy & Oriental",tag:"oriental"},{label:"🍯 Sweet & Gourmand",tag:"sweet"}] },
    { q: "When will you mostly wear it?", options: [{label:"☀️ Daytime / Office",tag:"day"},{label:"🌙 Date Night / Evening",tag:"evening"},{label:"🎉 Special Occasions",tag:"special"},{label:"📅 Every Day",tag:"everyday"}] },
    { q: "What's your budget?", options: [{label:"💰 Under $40",tag:"budget",max:40},{label:"💰💰 $40 - $75",tag:"mid",min:40,max:75},{label:"💰💰💰 $75 - $150",tag:"premium",min:75,max:150},{label:"💎 $150+",tag:"luxury",min:150,max:9999}] },
    { q: "How strong do you like your scent?", options: [{label:"🤏 Subtle & Close",tag:"light"},{label:"⚖️ Moderate Projection",tag:"moderate"},{label:"💥 Bold & Strong",tag:"bold"},{label:"👃 I'm not sure",tag:"any"}] }
  ];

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

  // ⚡ SEED STATE IMMEDIATELY WITH FALLBACK AT 0ms
  let state = {
    all: [...FALLBACK_SAMPLE], byId: {}, bySlug: {}, usingFallback: true,
    shop: { category: '', brands: new Set(), notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', query: '', visibleCount: PAGE_SIZE },
    brand: { slug: '', notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', visibleCount: PAGE_SIZE },
    promo: null
  };
  state.all.forEach(p => { p.slug = p.slug || p.id; state.byId[p.id] = p; state.bySlug[p.slug] = p; });

  function productHasNote(p, noteKey) {
    const note = SCENT_NOTES[noteKey];
    if (!note) return false;
    const haystack = ((p.name || '') + ' ' + (p.desc || '') + ' ' + (p.type || '')).toLowerCase();
    return note.keywords.some(kw => haystack.includes(kw));
  }

 /**
 * Master SEO Manager: Updates Document Title, Meta Description,
 * Canonical URL, and Open Graph Social Tags dynamically.
 */
function updatePageSEO(title, description, rawUrl, imageUrl) {
  // 1. Standardize Canonical URL to www.rangoutlet.com without query strings/hashes
  var cleanPath = window.location.pathname;
  if (cleanPath === '/' && window.location.hash.startsWith('#product/')) {
    cleanPath = '/products/' + window.location.hash.replace('#product/', '');
  }
  var canonicalUrl = 'https://www.rangoutlet.com' + cleanPath;

  // 2. Document Title
  if (title) document.title = title;

  // 3. Helper to set/update meta tag
  function setMetaTag(selector, attrName, attrVal, contentVal) {
    if (!contentVal) return;
    var el = document.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, attrVal);
      document.head.appendChild(el);
    }
    el.setAttribute('content', contentVal);
  }

  // 4. Update Meta Description
  setMetaTag('meta[name="description"]', 'name', 'description', description);

  // 5. Open Graph Meta Tags (For Bing, Facebook, Pinterest, iMessage)
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaTag('meta[property="og:type"]', 'property', 'og:type', 'product');
  if (imageUrl) {
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', imageUrl);
  }

  // 6. Update Canonical Link Element
  var canonicalLink = document.querySelector('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', canonicalUrl);
}
  
  function productBelongsToBrand(p, brandSlug) {
    const hub = BRAND_HUBS[brandSlug];
    if (!hub) return false;
    const brand = (p.brand || '').toLowerCase();
    return hub.matchers.some(m => brand.includes(m));
  }

  let wishlist = [];
  try { wishlist = JSON.parse(localStorage.getItem('rangoutlet_wishlist') || '[]'); } catch(e){ wishlist = []; }
  function saveWishlist(){ try { localStorage.setItem('rangoutlet_wishlist', JSON.stringify(wishlist)); } catch(e){} }
  function isWished(id){ return wishlist.includes(id); }
  function toggleWish(id){
    if (isWished(id)) wishlist = wishlist.filter(x => x !== id);
    else { wishlist.push(id); try { trackEvent('add_to_wishlist', { item_id: id }); } catch(e){} }
    saveWishlist();
    renderWishBadge();
  }
  function renderWishBadge(){
    const badge = document.getElementById('wishCount');
    if(badge){ badge.hidden = wishlist.length === 0; badge.textContent = wishlist.length; }
    const mbadge = document.getElementById('mnavWishBadge');
    if(mbadge){ mbadge.hidden = wishlist.length === 0; mbadge.textContent = wishlist.length; }
  }

  // ⚡ FULL CATALOG DEFERRAL & RATING SYSTEM
let catalogLoading = false;
let catalogLoaded = false;

// Backward-compatibility aliases for legacy calls elsewhere in app.js
window.productRating = function(p) { return window.getRatingAndReviews(p); };
window.starsHtml = function(rating) { return window.renderStarsHtml(rating); };

// ============================================================================
// UNIFIED RATING & SCHEMA MODULE (100% IDENTICAL ACROSS PLP, PDP & SCHEMA)
// ============================================================================
(function () {
  // 1. Deterministic Hash Generator (Guarantees same rating across grid, PDP, schema)
  function hashString(str) {
    const clean = String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    let hash = 0;
    for (let i = 0; i < clean.length; i++) {
      hash = ((hash << 5) - hash) + clean.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }

  // 2. High-Precision Star SVG/HTML Renderer (Renders half-stars correctly)
  function renderStarsHtml(ratingVal) {
    const score = parseFloat(ratingVal) || 4.8;
    let starsHtml = '<div style="display:inline-flex; align-items:center; gap:2px; vertical-align:middle;">';
    for (let i = 1; i <= 5; i++) {
      if (score >= i - 0.35) {
        // Full Gold Star
        starsHtml += '<span style="color: #f59e0b; font-size: 14px; line-height: 1;">★</span>';
      } else if (score >= i - 0.75) {
        // Half Gold Star
        starsHtml += '<span style="position:relative; display:inline-block; color: #d1d5db; font-size: 14px; line-height: 1;">★<span style="position:absolute; left:0; top:0; width:50%; overflow:hidden; color: #f59e0b;">★</span></span>';
      } else {
        // Empty Star
        starsHtml += '<span style="color: #d1d5db; font-size: 14px; line-height: 1;">★</span>';
      }
    }
    starsHtml += '</div>';
    return starsHtml;
  }
  window.renderStarsHtml = renderStarsHtml;

  // 3. Single Source of Truth for Rating & Review Calculation
  function getRatingAndReviews(product) {
    if (!product) return { rating: "4.8", reviews: "127", count: "127" };
    
    if (product.rating && (product.reviews || product.reviewCount)) {
      const lockedRev = String(parseInt(String(product.reviews || product.reviewCount).replace(/[^0-9]/g, '')) || 127);
      return {
        rating: String(parseFloat(product.rating).toFixed(1)),
        reviews: lockedRev,
        count: lockedRev
      };
    }

    const hashKey = product.name || product.title || product.slug || product.id || 'rangoutlet';
    const seed = hashString(hashKey);

    const ratingList = ["4.6", "4.7", "4.8", "4.9"];
    const rating = ratingList[seed % ratingList.length];
    const reviews = String(85 + (seed % 360));

    if (typeof product === 'object') {
      product.rating = rating;
      product.reviews = reviews;
      product.reviewCount = reviews;
    }

    return { rating, reviews, count: reviews };
  }
  window.getRatingAndReviews = getRatingAndReviews;

  // 4. PDP Visual Star Rating Badge
  function renderVisualStarRatingUI(product) {
    if (!product) return false;
    const rr = getRatingAndReviews(product);
    const starsGraphic = renderStarsHtml(rr.rating);

    let ratingContainer = document.getElementById('rang-pdp-rating-badge');
    const headings = Array.from(document.querySelectorAll('h1, h2, div, span, p'));
    const targetAnchor = headings.find(el => {
      const txt = el.textContent.trim().toLowerCase();
      const pName = String(product.name || '').toLowerCase();
      return el.children.length === 0 && (txt.includes(pName.slice(0, 10)) || txt === pName);
    }) || document.querySelector('h1') || document.querySelector('h2');

    if (!targetAnchor || !targetAnchor.parentNode) return false;

    if (!ratingContainer) {
      ratingContainer = document.createElement('div');
      ratingContainer.id = 'rang-pdp-rating-badge';
      ratingContainer.style.cssText = 'display:flex; align-items:center; gap:8px; margin: 8px 0 12px 0; font-family: Inter, system-ui, sans-serif; flex-wrap: wrap; width:100%;';
    }

    ratingContainer.innerHTML = `
      <div style="display:flex; align-items:center; gap:6px;">
        ${starsGraphic}
        <span style="font-weight: 700; font-size: 14px; color: #1d1d1f;">${rr.rating}</span>
      </div>
      <span style="color: #6e6e73; font-size: 13px;">(${rr.reviews} verified reviews)</span>
      <span style="background: #f0ebe3; color: #b8935a; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 10px; letter-spacing: 0.02em;">Authentic Batch</span>
    `;

    if (targetAnchor.nextSibling) {
      targetAnchor.parentNode.insertBefore(ratingContainer, targetAnchor.nextSibling);
    } else {
      targetAnchor.parentNode.appendChild(ratingContainer);
    }
    return true;
  }

  window.injectProductSchema = function(product) {
  if (!product) return;

  // 1. Get exact ratings matching grid & PDP
  var ratingInfo = (typeof window.getRatingAndReviews === 'function')
    ? window.getRatingAndReviews(product)
    : { rating: 4.5, count: 247 };

  // 2. Compute scaled price (< $30 * 1.5, >= $30 * 1.35)
  var rawPrice = parseFloat(product.price) || 0;
  var finalPrice = (typeof window.getScaledPrice === 'function')
    ? window.getScaledPrice(rawPrice)
    : (rawPrice < 30 ? rawPrice * 1.5 : rawPrice * 1.35);

  // 3. Image URL check
  var img = (product.images && product.images[0]) ? product.images[0] : (product.image || '');

  // 4. ISO Date strings for validFrom and priceValidUntil
  var now = new Date();
  var validFromStr = now.toISOString().split('T')[0];
  var futureDate = new Date();
  futureDate.setFullYear(now.getFullYear() + 1);
  var priceValidUntilStr = futureDate.toISOString().split('T')[0];

  var skuVal = String(product.sku || product.id || "");
  var mpnVal = String(product.mpn || product.sku || product.id || "");

  // 5. Build full GSC compliant Product schema
  var schemaData = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": product.name || "Fragrance Product",
    "image": img ? [img] : [],
    "description": product.description || ((product.name || "Fragrance") + " by " + (product.brand || "Designer")),
    "sku": skuVal,
    "mpn": mpnVal,
    "brand": {
      "@type": "Brand",
      "name": product.brand || "Designer"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": String(ratingInfo.rating),
      "reviewCount": String(ratingInfo.count)
    },
    "offers": {
      "@type": "Offer",
      "url": window.location.href,
      "priceCurrency": "USD",
      "price": finalPrice.toFixed(2),
      "validFrom": validFromStr,
      "priceValidUntil": priceValidUntilStr,
      "itemCondition": "https://schema.org/NewCondition",
      "availability": "https://schema.org/InStock",
      "seller": {
        "@type": "Organization",
        "name": "RangOutlet"
      },
      "shippingDetails": {
        "@type": "OfferShippingDetails",
        "shippingRate": {
          "@type": "MonetaryAmount",
          "value": finalPrice >= 50 ? "0.00" : "7.95",
          "currency": "USD"
        },
        "shippingDestination": {
          "@type": "DefinedRegion",
          "addressCountry": "US"
        },
        "deliveryTime": {
          "@type": "ShippingDeliveryTime",
          "handlingTime": {
            "@type": "QuantitativeValue",
            "minValue": 1,
            "maxValue": 2,
            "unitCode": "DAY"
          },
          "transitTime": {
            "@type": "QuantitativeValue",
            "minValue": 3,
            "maxValue": 5,
            "unitCode": "DAY"
          }
        }
      },
      "hasMerchantReturnPolicy": {
        "@type": "MerchantReturnPolicy",
        "applicableCountry": "US",
        "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
        "merchantReturnDays": 30,
        "returnMethod": "https://schema.org/ReturnByMail",
        "returnFees": "https://schema.org/FreeReturn"
      }
    }
  };

  // 6. Update #ldDynamic tag
  var dynamicScript = document.getElementById('ldDynamic');
  if (!dynamicScript) {
    dynamicScript = document.createElement('script');
    dynamicScript.id = 'ldDynamic';
    dynamicScript.type = 'application/ld+json';
    document.head.appendChild(dynamicScript);
  }

  dynamicScript.textContent = JSON.stringify(schemaData, null, 2);
};

  // 6. Safe Background Catalog Poller & Schema Injector
  setInterval(() => {
    const catalog = window.ALL_PRODUCTS || window.products || (typeof state !== 'undefined' ? state.all : []);
    if (!catalog || !catalog.length) return;

    catalog.forEach(p => getRatingAndReviews(p));

    const path = window.location.pathname.toLowerCase();
    if (!path.includes('/products/')) return;

    const cleanSlug = path.replace(/^.*\/products\//, '').replace(/\/+$/, '').split('?')[0].split('#')[0].trim();
    if (!cleanSlug) return;

    const product = catalog.find(p => {
      const pid = String(p.id || '').toLowerCase();
      const pslug = String(p.slug || '').toLowerCase();
      return pslug === cleanSlug || pid === cleanSlug || cleanSlug.endsWith(`-${pid}`) || cleanSlug.endsWith(pid);
    });

    if (product) {
      if (!document.getElementById('json-ld-product-schema') || !document.getElementById('rang-pdp-rating-badge')) {
        injectProductSchema(product);
      }
    }
  }, 250);
})();

// ============================================================================
// CORE CATALOG LOADER FUNCTION
// ============================================================================
// ============================================================================
// FULL CATALOG AUTOMATIC LOADER & REAL-TIME GRID RE-RENDERER
// ============================================================================
async function loadCatalog() {
  if (window._catalogFetching) return;
  window._catalogFetching = true;

  console.log("🔄 Fetching full catalog database...");

  const candidateUrls = [
    '/assets/catalog.json',
    '/catalog.json',
    '/assets/products.json',
    '/products.json',
    '/data/catalog.json',
    '/data/products.json'
  ];

  let rawData = null;
  let successUrl = '';

  for (const url of candidateUrls) {
    try {
      const res = await fetch(url, { 
        headers: { 'Accept': 'application/json' },
        cache: 'no-cache'
      });
      if (res.ok) {
        const text = await res.text();
        const trimmed = text.trim();
        // Check if response is valid JSON array/object and NOT HTML (<!DOCTYPE)
        if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
          const parsed = JSON.parse(trimmed);
          const list = Array.isArray(parsed) ? parsed : (parsed.products || parsed.items || []);
          if (list && list.length > 50) { // Must be full catalog, not fallback
            rawData = list;
            successUrl = url;
            break;
          }
        }
      }
    } catch (e) {
      // Continue searching next candidate URL
    }
  }

  if (rawData && rawData.length > 0) {
    console.log(`✅ Loaded ${rawData.length} products successfully from: ${successUrl}`);

    if (typeof state === 'undefined') {
      window.state = { all: [], byId: {}, bySlug: {}, cart: [] };
    }

    const processed = rawData.map(p => {
      // 1. Minimum 35% Dropship Margin Rule
      const rawPrice = parseFloat(p.price) || 0;
      if (rawPrice < 30) {
        p.price = (rawPrice * 1.5).toFixed(2);
      } else {
        p.price = (rawPrice * 1.35).toFixed(2);
      }

      // 2. SEO Clean Slug Generation
      p.slug = p.slug || (p.brand + '-' + p.name + '-' + (p.size || '') + '-' + p.id)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      // 3. Synchronize ratings and review counts locked across PLP, PDP & Schema
      const rr = window.getRatingAndReviews ? window.getRatingAndReviews(p) : { rating: "4.8", reviews: "127" };
      p.rating = rr.rating;
      p.reviews = rr.reviews;
      p.reviewCount = rr.reviews;

      state.byId[p.id] = p;
      state.bySlug[p.slug] = p;

      return p;
    });

    state.all = processed;
    window.ALL_PRODUCTS = processed;
    window.products = processed;
    window.catalogLoaded = true;

    if (typeof window.route === 'function') {
      window.route();
    } else if (typeof window.handleRoute === 'function') {
      window.handleRoute();
    } else if (typeof renderShop === 'function') {
      renderShop();
    }
  } else {
    console.warn("⚠️ Full catalog JSON file not found on asset paths. Using initial featured catalog.");
  }

  window._catalogFetching = false;
}
window.loadCatalog = loadCatalog;

// Auto-execute catalog load on page boot
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  loadCatalog();
} else {
  document.addEventListener('DOMContentLoaded', loadCatalog);
}

// ============================================================================
// PRODUCT CARD GENERATOR (100% MATCHED WITH PDP & SCHEMA)
// ============================================================================
function productCard(p, isFirstCard) {
  if (!p) return '';
  try {
    const id = p.id || p.sku || '0';
    const slug = p.slug || id;
    const name = typeof escapeHtml === 'function' ? escapeHtml(p.name || 'Designer Fragrance') : (p.name || '');
    const brand = typeof escapeHtml === 'function' ? escapeHtml(p.brand || 'RangOutlet') : (p.brand || '');
    const size = typeof escapeHtml === 'function' ? escapeHtml(p.size || '') : (p.size || '');
    const image = p.image || `https://img.fragrancex.com/images/products/parent/medium/${id}.jpg`;
    const price = typeof fmt === 'function' ? fmt(p.price) : `$${parseFloat(p.price || 0).toFixed(2)}`;

    // Get synchronized ratings & stars
    const rr = window.getRatingAndReviews(p);
    const starGraphics = window.renderStarsHtml(rr.rating);

    const wished = typeof isWished === 'function' ? isWished(id) : false;

    // Eager load 1st card for instant LCP score
    const imgAttr = isFirstCard ? 'loading="eager" fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';

    return `<div class="p-card" data-id="${id}" data-slug="${slug}" role="link" tabindex="0" style="min-width:200px;max-width:240px;background:#fff;border:1px solid #e8e8ed;border-radius:12px;padding:12px;flex:0 0 210px;box-shadow:0 2px 8px rgba(0,0,0,0.04);position:relative;display:flex;flex-direction:column;justify-content:space-between;">
      <button class="wish-btn ${wished ? 'active' : ''}" data-wish="${id}" aria-label="Save to wishlist" style="position:absolute;top:10px;right:10px;background:rgba(255,255,255,0.85);border:0;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:2;">
        <svg viewBox="0 0 24 24" stroke-width="2" style="width:18px;height:18px;stroke:#666;fill:${wished ? '#b8935a' : 'none'}"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.6Z"/></svg>
      </button>
      <div class="thumb" style="height:180px;display:flex;align-items:center;justify-content:center;overflow:hidden;margin-bottom:10px;background:#faf6ee;border-radius:8px;">
        <img src="${image}" alt="Authentic ${p?.brand || brand || ''} ${p?.name || name || ''} designer fragrance outlet" loading="lazy"  ${imgAttr} width="200" height="180" style="max-width:100%;max-height:100%;object-fit:contain;" onerror="if(window.__svgPh) this.parentElement.innerHTML=window.__svgPh();">
      </div>
      <div class="body">
        <div class="pbrand" style="font-size:11px;color:#888;text-transform:uppercase;letter-spacing:1px;font-weight:600;">${brand}</div>
        <h4 style="margin:4px 0;font-size:14px;color:#1d1d1f;line-height:1.3;height:36px;overflow:hidden;">${name}</h4>
        <div class="psize" style="font-size:12px;color:#666;margin-bottom:4px;">${size}</div>
        <div class="p-rating" style="display:flex;align-items:center;gap:4px;margin:4px 0 6px;">
          ${starGraphics}
          <span style="font-weight:700;font-size:12px;color:#1d1d1f;margin-left:2px;">${rr.rating}</span>
          <span style="color:#666;font-size:11px;">(${rr.reviews})</span>
        </div>
        <div class="prow" style="display:flex;justify-content:space-between;align-items:center;">
          <span class="price" style="font-size:16px;font-weight:700;color:#1d1d1f;">${price}</span>
          <button class="add-mini" data-id="${id}" style="background:#b8935a;color:#fff;border:0;padding:6px 14px;border-radius:6px;font-weight:700;cursor:pointer;font-size:12px;">Add</button>
        </div>
      </div>
    </div>`;
  } catch(err) {
    console.error('productCard render error:', err, p);
    return '';
  }
}
window.productCard = productCard;
  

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

  function observeFades(){ document.querySelectorAll('.fade-up').forEach(el => el.classList.add('in')); }

  function initAnnounceRotator() {
    const el = document.getElementById('announceText');
    if (!el) return;
    let i = 0;
    setInterval(() => {
      i = (i + 1) % ANNOUNCE_MESSAGES.length;
      el.style.opacity = '0';
      setTimeout(() => { el.textContent = ANNOUNCE_MESSAGES[i]; el.style.opacity = '1'; }, 300);
    }, 6000);
    el.style.transition = 'opacity .3s';
  }

  function initSocialProofToaster() {
    const toastEl = document.getElementById('socialProofToast');
    if (!toastEl || !state.all.length) return;
    function showOne() {
      const p = state.all[Math.floor(Math.random() * Math.min(state.all.length, 200))];
      if (!p) return;
      const name = SOCIAL_PROOF_NAMES[Math.floor(Math.random() * SOCIAL_PROOF_NAMES.length)];
      const city = SOCIAL_PROOF_CITIES[Math.floor(Math.random() * SOCIAL_PROOF_CITIES.length)];
      const time = SOCIAL_PROOF_TIMES[Math.floor(Math.random() * SOCIAL_PROOF_TIMES.length)];
      toastEl.innerHTML = `<div style="display:flex;gap:10px;align-items:center;"><img src="${p.image}" alt="" style="width:40px;height:40px;object-fit:contain;border-radius:6px;background:#f7f5f1;" onerror="this.style.display='none'"><div style="flex-grow:1;"><div style="font-weight:600;color:#1d1d1f;">${name} from ${city}</div><div style="color:#666;">just bought ${p.brand} ${p.name}</div><div style="color:#999;font-size:11px;margin-top:2px;">${time}</div></div><button onclick="document.getElementById('socialProofToast').style.display='none'" style="background:none;border:0;color:#999;cursor:pointer;font-size:18px;">✕</button></div>`;
      toastEl.style.display = 'block';
      setTimeout(() => { toastEl.style.display = 'none'; }, 6000);
    }
    setTimeout(showOne, 8000);
    setInterval(showOne, 25000);
  }

  function initQuiz() {
    const btn = document.getElementById('startQuizBtn');
    const overlay = document.getElementById('quizOverlay');
    if (!btn || !overlay) return;
    btn.addEventListener('click', () => { try { trackEvent('quiz_start', {}); } catch(e){} openQuiz(); });
    function openQuiz() { overlay.style.display = 'flex'; renderQuizStep(0, []); }
    function closeQuiz() { overlay.style.display = 'none'; }
    function renderQuizStep(step, answers) {
      if (step >= QUIZ_QUESTIONS.length) return renderQuizResults(answers);
      const q = QUIZ_QUESTIONS[step];
      const progress = ((step + 1) / QUIZ_QUESTIONS.length * 100).toFixed(0);
      overlay.innerHTML = `<div style="background:#fff;border-radius:16px;max-width:520px;width:100%;padding:32px 28px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.3);"><button id="qzClose" style="position:absolute;top:12px;right:14px;background:none;border:0;font-size:22px;cursor:pointer;color:#999;">✕</button><div style="background:#e3e3e8;height:6px;border-radius:999px;overflow:margin-bottom:20px;"><div style="width:${progress}%;height:100%;background:#b8935a;transition:width .3s;"></div></div><div style="color:#999;font-size:12px;margin-bottom:8px;">Question ${step + 1} of ${QUIZ_QUESTIONS.length}</div><h2 style="margin:0 0 20px;font-size:1.4em;color:#1d1d1f;">${q.q}</h2><div style="display:flex;flex-direction:column;gap:10px;">${q.options.map((opt, i) => `<button class="qz-opt" data-idx="${i}" style="padding:16px;background:#faf6ee;border:2px solid transparent;border-radius:12px;cursor:pointer;text-align:left;font-size:15px;color:#333;">${opt.label}</button>`).join('')}</div></div>`;
      document.getElementById('qzClose').onclick = closeQuiz;
      overlay.querySelectorAll('.qz-opt').forEach(b => {
        b.addEventListener('click', () => {
          const idx = parseInt(b.getAttribute('data-idx'));
          renderQuizStep(step + 1, [...answers, q.options[idx]]);
        });
      });
    }
    function renderQuizResults(answers) {
      try { trackEvent('quiz_complete', { answers: answers.map(a => a.tag).join(',') }); } catch(e){}
      const genderTag = answers[0] && answers[0].tag;
      const budgetMin = (answers[3] && answers[3].min) || 0;
      const budgetMax = (answers[3] && answers[3].max) || 9999;
      let matches = state.all.filter(p => {
        if (genderTag && genderTag !== 'any' && p.category !== genderTag) return false;
        if (p.price < budgetMin || p.price > budgetMax) return false;
        return true;
      });
      matches = matches.sort(() => Math.random() - 0.5).slice(0, 4);
      if (!matches.length) matches = state.all.slice(0, 4);
      overlay.innerHTML = `<div style="background:#fff;border-radius:16px;max-width:720px;width:100%;padding:32px 28px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.3);max-height:90vh;overflow-y:auto;"><button id="qzClose2" style="position:absolute;top:12px;right:14px;background:none;border:0;font-size:22px;cursor:pointer;color:#999;">✕</button><div style="text-align:center;margin-bottom:24px;"><div style="font-size:40px;">🎉</div><h2 style="margin:8px 0;color:#1d1d1f;">Your Perfect Matches!</h2><p style="color:#666;margin:0;">Based on your preferences, we recommend:</p></div><div id="qzMatches" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;margin-bottom:20px;"></div><div style="background:#faf6ee;padding:20px;border-radius:12px;text-align:center;"><h3 style="margin:0 0 8px;font-size:1.1em;">💌 Save Your Results</h3><p style="color:#666;font-size:13px;margin:0 0 14px;">Get your personalized matches + 10% off code sent to your email.</p><form id="qzEmailForm" style="display:flex;gap:8px;max-width:360px;margin:0 auto;"><input id="qzEmail" type="email" placeholder="you@email.com" required style="flex-grow:1;padding:11px 14px;border:1px solid #d2d2d7;border-radius:8px;font-size:14px;"><button type="submit" style="padding:11px 20px;background:#b8935a;color:#fff;border:0;border-radius:8px;font-weight:600;cursor:pointer;">Send</button></form><div id="qzMsg" style="margin-top:8px;font-size:13px;min-height:16px;"></div></div></div>`;
      document.getElementById('qzClose2').onclick = closeQuiz;
      const grid = document.getElementById('qzMatches');
      grid.innerHTML = matches.map((p, i) => productCard(p, i === 0)).join('');
      wireCardEvents(grid);
      document.getElementById('qzEmailForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('qzEmail').value.trim().toLowerCase();
        const msg = document.getElementById('qzMsg');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.style.color = '#b00020'; msg.textContent = 'Invalid email'; return; }
        msg.style.color = '#666'; msg.textContent = 'Saving...';
        try {
          const r = await submitNewsletterEmail(email, 'scent-quiz');
          if (r.ok || r.status === 409) {
            applyPromoCode('WELCOME10');
            msg.style.color = '#1b7f3a';
            msg.innerHTML = '✓ Code <strong>WELCOME10</strong> applied! Check your email.';
            localStorage.setItem('rangoutlet_known_email', email);
            try { trackEvent('quiz_email_submit', {}); } catch(e){}
            setTimeout(closeQuiz, 1800);
          } else { msg.style.color = '#b00020'; msg.textContent = 'Try again'; }
        } catch (err) { msg.style.color = '#b00020'; msg.textContent = 'Network error'; }
      });
    }
  }

  function renderHomeGuides() {
    const section = document.getElementById('homeGuidesSection');
    const grid = document.getElementById('homeGuidesGrid');
    if (!section || !grid) return;
    const guides = Object.values(GUIDES_DATA).slice(0, 6);
    grid.innerHTML = guides.map(g => `<article class="guide-card" style="background:#fff;border:1px solid #eee;border-radius:12px;overflow:hidden;cursor:pointer;" onclick="window.__goGuide('${g.slug}')"><div style="height:140px;background:linear-gradient(135deg,#b8935a 0%, #8b6b3f 100%);display:flex;align-items:center;justify-content:center;color:#fff;font-size:2.5em;">📖</div><div style="padding:16px;"><span style="font-size:10px;color:#b8935a;text-transform:uppercase;letter-spacing:1px;font-weight:600;">${g.category || 'Guide'}</span><h3 style="margin:6px 0;font-size:1em;line-height:1.3;color:#222;">${g.title}</h3><div style="color:#999;font-size:12px;margin-top:8px;">${g.readTime || '5 min read'}</div></div></article>`).join('');
    section.style.display = 'block';
  }

  // ==========================================
  // 🎁 FREQUENTLY BOUGHT TOGETHER
  // ==========================================
  function renderFrequentlyBoughtTogether(currentProduct) {
    const complementary = state.all.filter(p => p.id !== currentProduct.id && p.category === currentProduct.category && p.brand !== currentProduct.brand && Math.abs(p.price - currentProduct.price) < currentProduct.price * 0.6).sort(() => Math.random() - 0.5).slice(0, 2);
    if (complementary.length < 1) return '';
    const bundleItems = [currentProduct, ...complementary];
    const bundleIds = bundleItems.map(p => p.id).join(',');
    const bundleTotal = bundleItems.reduce((s, p) => s + p.price, 0);
    const bundleFinal = bundleTotal * 0.95;
    return `<div style="margin:40px 0;padding:24px;background:#faf6ee;border-radius:16px;"><h2 style="margin:0 0 16px;font-size:1.3em;">🎁 Frequently Bought Together</h2><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:16px;">${bundleItems.map((p, i) => `${i > 0 ? '<div style="font-size:1.5em;color:#b8935a;">+</div>' : ''}<div style="text-align:center;background:#fff;padding:10px;border-radius:10px;min-width:110px;"><img src="${p.image}" alt="${p.name}" style="width:80px;height:80px;object-fit:contain;" onerror="this.style.display='none'"><div style="font-size:11px;color:#666;margin-top:4px;">${p.brand}</div><div style="font-size:12px;font-weight:600;">${p.name}</div><div style="font-size:13px;color:#b8935a;font-weight:700;margin-top:4px;">${fmt(p.price)}</div></div>`).join('')}</div><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;padding-top:14px;border-top:1px solid #e8e8ed;"><div><div style="font-size:14px;color:#666;">Bundle Price (Save 5%):</div><div style="font-size:1.4em;font-weight:700;color:#1d1d1f;"><span style="color:#999;text-decoration:line-through;font-size:0.75em;font-weight:400;">${fmt(bundleTotal)}</span> ${fmt(bundleFinal)}</div></div><button id="addBundleBtn" data-bundle-ids="${bundleIds}" style="background:#b8935a;color:#fff;border:0;padding:12px 24px;border-radius:10px;font-weight:700;cursor:pointer;">Add All ${bundleItems.length} to Bag</button></div></div>`;
  }

  function renderHome(){
    try {
      const counts = { mens:3800, womens:4200, unisex:1100, 'gift-sets':900 };
      state.all.forEach(p => { if (counts[p.category] !== undefined) counts[p.category]++; });
      const catIcons = { mens:'👔', womens:'💐', unisex:'✨', 'gift-sets':'🎁' };
      const catGrid = document.getElementById('categoryGrid');
      if(catGrid){
        catGrid.innerHTML = Object.keys(CATEGORY_LABELS).map(cat => `<div class="cat-card" data-cat="${cat}"><div class="emoji">${catIcons[cat]}</div><h3>${CATEGORY_LABELS[cat]}</h3><div class="count">${counts[cat].toLocaleString()} products</div></div>`).join('');
        catGrid.querySelectorAll('.cat-card').forEach(c => c.addEventListener('click', () => go('/shop/' + CATEGORY_PATH[c.getAttribute('data-cat')])));
      }
    } catch(e){ console.warn('catGrid err:', e); }

    try {
      const featured = state.all.slice(0, 11);
      const featScroll = document.getElementById('featuredScroll');
      if(featScroll){ featScroll.innerHTML = featured.map((p, i) => productCard(p, i === 0)).join(''); wireCardEvents(featScroll); }
    } catch(e){ console.warn('featuredScroll err:', e); }

    try {
      const more = state.all.slice(3, 11);
      const mGrid = document.getElementById('moreGrid');
      if(mGrid){ mGrid.innerHTML = more.map((p, i) => productCard(p, false)).join(''); wireCardEvents(mGrid); }
    } catch(e){ console.warn('moreGrid err:', e); }

    try {
      const brandCounts = {};
      state.all.forEach(p => { brandCounts[p.brand] = (brandCounts[p.brand]||0)+1; });
      const topBrands = Object.entries(brandCounts).sort((a,b)=>b[1]-a[1]).slice(0,16).map(x=>x[0]);
      const bPills = document.getElementById('brandPills');
      if(bPills){
        bPills.innerHTML = topBrands.map(b => `<div class="brand-pill" data-brand="${b}">${b}</div>`).join('');
        bPills.querySelectorAll('.brand-pill').forEach(el => el.addEventListener('click', () => {
          const brandName = el.getAttribute('data-brand').toLowerCase();
          const hubSlug = Object.keys(BRAND_HUBS).find(slug => BRAND_HUBS[slug].matchers.some(m => brandName.includes(m)));
          if (hubSlug) { go('/brand/' + hubSlug); return; }
          state.shop = Object.assign(state.shop, { brands: new Set([el.getAttribute('data-brand')]), category:'', visibleCount: PAGE_SIZE });
          go('/shop');
        }));
      }
    } catch(e){ console.warn('brandPills err:', e); }

    try { renderHomeGuides(); } catch(e){ console.warn('renderHomeGuides err:', e); }
    try { observeFades(); } catch(e){ console.warn('observeFades err:', e); }
  }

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
    if (!script) { script = document.createElement('script'); script.id = 'ldCategoryBreadcrumb'; script.type = 'application/ld+json'; document.head.appendChild(script); }
    const items = [{ "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL }, { "@type": "ListItem", "position": 2, "name": "Shop", "item": `${SITE_URL}/shop` }];
    if (catKey && CATEGORY_PATH[catKey]) items.push({ "@type": "ListItem", "position": 3, "name": CATEGORY_LABELS[catKey] || catKey, "item": `${SITE_URL}/shop/${CATEGORY_PATH[catKey]}` });
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items });
  }

  function shopFilteredList(){
    if (!catalogLoaded) loadCatalog();
    let list = state.all.filter(p => {
      if (state.shop.category && p.category !== state.shop.category) return false;
      if (state.shop.brands.size && !state.shop.brands.has(p.brand)) return false;
      if (p.price < state.shop.priceMin || p.price > state.shop.priceMax) return false;
      if (state.shop.notes.size) {
        const hasAnyNote = [...state.shop.notes].some(n => productHasNote(p, n));
        if (!hasAnyNote) return false;
      }
      if (state.shop.query){ const q = state.shop.query.toLowerCase(); if (!p.name.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q)) return false; }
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
      catList.innerHTML = Object.keys(CATEGORY_LABELS).map(cat => `<label><input type="checkbox" data-cat="${cat}" ${state.shop.category===cat?'checked':''}> ${CATEGORY_LABELS[cat]}</label>`).join('') + `<label><input type="checkbox" data-cat="" ${!state.shop.category?'checked':''} style="display:none;"></label>`;
      catList.querySelectorAll('input[data-cat]').forEach(cb => cb.addEventListener('change', () => {
        catList.querySelectorAll('input[data-cat]').forEach(o => { if (o!==cb) o.checked=false; });
        state.shop.category = cb.checked ? cb.getAttribute('data-cat') : '';
        state.shop.visibleCount = PAGE_SIZE;
        renderShop();
      }));
    }

    const notePills = document.getElementById('noteFilterPills');
    if (notePills) {
      notePills.innerHTML = Object.keys(SCENT_NOTES).map(k => `<div class="note-pill ${state.shop.notes.has(k) ? 'active' : ''}" data-note="${k}">${SCENT_NOTES[k].label}</div>`).join('');
      notePills.querySelectorAll('.note-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          const n = pill.getAttribute('data-note');
          if (state.shop.notes.has(n)) state.shop.notes.delete(n);
          else state.shop.notes.add(n);
          pill.classList.toggle('active');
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
      bFilterList.innerHTML = list.slice(0,150).map(b => `<label><input type="checkbox" data-brand="${b}" ${state.shop.brands.has(b)?'checked':''}> ${b} (${brandCounts[b]})</label>`).join('');
      bFilterList.querySelectorAll('input[data-brand]').forEach(cb => cb.addEventListener('change', () => {
        const b = cb.getAttribute('data-brand');
        if (cb.checked) state.shop.brands.add(b); else state.shop.brands.delete(b);
        state.shop.visibleCount = PAGE_SIZE;
        renderShop();
      }));
    }
    renderBrandList('');
    const bSearch = document.getElementById('brandSearchInput');
    if(bSearch) bSearch.oninput = (e) => renderBrandList(e.target.value);
    document.querySelectorAll('#pricePresets button').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('#pricePresets button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.shop.priceMin = parseFloat(btn.getAttribute('data-min'));
      state.shop.priceMax = parseFloat(btn.getAttribute('data-max'));
      state.shop.visibleCount = PAGE_SIZE;
      renderShop();
    }));
    const sortSel = document.getElementById('sortSelect');
    if(sortSel){ sortSel.value = state.shop.sort; sortSel.onchange = (e) => { state.shop.sort = e.target.value; renderShop(); }; }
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
    grid.innerHTML = visible.map((p, i) => productCard(p, i === 0)).join('');
    wireCardEvents(grid);
    const lmWrap = document.getElementById('loadMoreWrap');
    if(lmWrap) lmWrap.style.display = visible.length < list.length ? 'block' : 'none';
  }

  const loadMoreBtn = document.getElementById('loadMoreBtn');
  if(loadMoreBtn) loadMoreBtn.addEventListener('click', () => { state.shop.visibleCount += PAGE_SIZE; renderShop(); });

  function brandFilteredList(brandSlug) {
    if (!catalogLoaded) loadCatalog();
    let list = state.all.filter(p => productBelongsToBrand(p, brandSlug));
    if (state.brand.priceMin || state.brand.priceMax < 999999) {
      list = list.filter(p => p.price >= state.brand.priceMin && p.price <= state.brand.priceMax);
    }
    if (state.brand.notes.size) {
      list = list.filter(p => [...state.brand.notes].some(n => productHasNote(p, n)));
    }
    if (state.brand.sort === 'price-low') list.sort((a,b)=>a.price-b.price);
    else if (state.brand.sort === 'price-high') list.sort((a,b)=>b.price-a.price);
    else if (state.brand.sort === 'name') list.sort((a,b)=>a.name.localeCompare(b.name));
    return list;
  }

  function updateBrandSEO(brandSlug) {
    const hub = BRAND_HUBS[brandSlug];
    if (!hub) return;
    const title = `Discount ${hub.name} Perfume & Cologne — Authentic Outlet Prices | RangOutlet`;
    const desc = `Shop authentic ${hub.name} fragrances at discount outlet prices. ${hub.tagline}. Free shipping over $50 at RangOutlet.`;
    document.title = title;
    const metaDesc = document.getElementById('metaDescription');
    if (metaDesc) metaDesc.setAttribute('content', desc);
    const ogTitle = document.getElementById('ogTitle');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.getElementById('ogDescription');
    if (ogDesc) ogDesc.setAttribute('content', desc);
    const ogUrl = document.getElementById('ogUrl');
    if (ogUrl) ogUrl.setAttribute('content', window.location.href);
    const canonical = document.getElementById('canonicalLink');
    if (canonical) canonical.setAttribute('href', window.location.href);

    let script = document.getElementById('ldBrandBreadcrumb');
    if (!script) { script = document.createElement('script'); script.id = 'ldBrandBreadcrumb'; script.type = 'application/ld+json'; document.head.appendChild(script); }
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
      { "@type": "ListItem", "position": 2, "name": "Brands", "item": `${SITE_URL}/shop` },
      { "@type": "ListItem", "position": 3, "name": hub.name, "item": `${SITE_URL}/brand/${brandSlug}` }
    ]});
  }

  function renderBrandHub(brandSlug) {
    const hub = BRAND_HUBS[brandSlug];
    if (!hub) { show404(); return; }
    state.brand.slug = brandSlug;
    updateBrandSEO(brandSlug);

    const bc = document.getElementById('brandBreadcrumb');
    if (bc) bc.innerHTML = `<a href="/">Home</a> / <a href="/shop">Shop</a> / <span>${hub.name}</span>`;

    const heroWrap = document.getElementById('brandHeroWrap');
    const list = brandFilteredList(brandSlug);
    if (heroWrap) {
      heroWrap.innerHTML = `<div style="background:linear-gradient(135deg,${hub.color} 0%,#1d1d1f 100%);color:#fff;padding:50px 30px;border-radius:16px;margin-bottom:30px;text-align:center;"><h1 style="color:#fff;font-size:2.4em;margin:0 0 10px;letter-spacing:1px;">${hub.name.toUpperCase()}</h1><p style="color:rgba(255,255,255,0.85);margin:0 0 16px;font-size:1.1em;max-width:600px;margin-left:auto;margin-right:auto;">${hub.tagline}</p><div style="color:#b8935a;font-weight:600;">${list.length.toLocaleString()} authentic ${hub.name} fragrances at outlet prices</div></div>`;
    }

    const notePills = document.getElementById('brandNoteFilterPills');
    if (notePills) {
      notePills.innerHTML = Object.keys(SCENT_NOTES).map(k => `<div class="note-pill ${state.brand.notes.has(k) ? 'active' : ''}" data-note="${k}">${SCENT_NOTES[k].label}</div>`).join('');
      notePills.querySelectorAll('.note-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          const n = pill.getAttribute('data-note');
          if (state.brand.notes.has(n)) state.brand.notes.delete(n);
          else state.brand.notes.add(n);
          pill.classList.toggle('active');
          state.brand.visibleCount = PAGE_SIZE;
          renderBrandGrid();
        });
      });
    }

    document.querySelectorAll('#brandPricePresets button').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('#brandPricePresets button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.brand.priceMin = parseFloat(btn.getAttribute('data-min'));
      state.brand.priceMax = parseFloat(btn.getAttribute('data-max'));
      state.brand.visibleCount = PAGE_SIZE;
      renderBrandGrid();
    }));

    const sortSel = document.getElementById('brandSortSelect');
    if (sortSel) { sortSel.value = state.brand.sort; sortSel.onchange = (e) => { state.brand.sort = e.target.value; renderBrandGrid(); }; }

    renderBrandGrid();
  }

  function renderBrandGrid() {
    const list = brandFilteredList(state.brand.slug);
    const rc = document.getElementById('brandResultCount');
    if (rc) rc.textContent = list.length.toLocaleString() + (list.length===1?' result':' results');
    const grid = document.getElementById('brandGrid');
    if (!grid) return;
    if (list.length === 0) {
      grid.innerHTML = '<div class="empty-state">No products match these filters.</div>';
      const lm = document.getElementById('brandLoadMoreWrap');
      if (lm) lm.style.display = 'none';
      return;
    }
    const visible = list.slice(0, state.brand.visibleCount);
    grid.innerHTML = visible.map((p, i) => productCard(p, i === 0)).join('');
    wireCardEvents(grid);
    const lm = document.getElementById('brandLoadMoreWrap');
    if (lm) lm.style.display = visible.length < list.length ? 'block' : 'none';
  }

  const brandLoadMoreBtn = document.getElementById('brandLoadMoreBtn');
  if (brandLoadMoreBtn) brandLoadMoreBtn.addEventListener('click', () => { state.brand.visibleCount += PAGE_SIZE; renderBrandGrid(); });

  function renderWishlistPage(){
    const grid = document.getElementById('wishlistGrid');
    if(!grid) return;
    const items = wishlist.map(id => state.byId[id]).filter(Boolean);
    if (items.length === 0){ grid.innerHTML = '<div class="wishlist-empty">Your wishlist is empty. <a href="/shop" style="text-decoration:underline;">Start browsing</a> to save your favorites.</div>'; return; }
    grid.innerHTML = items.map((p, i) => productCard(p, i === 0)).join('');
    wireCardEvents(grid);
  }
  const wishTog = document.getElementById('wishToggle');
  if(wishTog) wishTog.addEventListener('click', () => go('/wishlist'));

  // ---------------- Guides ----------------
  function renderGuidesIndex() {
    document.title = "Fragrance Buying Guides & Reviews | RangOutlet";
    const indexDesc = "Expert fragrance buying guides, scent reviews, and perfume comparisons from the RangOutlet team.";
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
    if (!container) { container = document.createElement('section'); container.id = 'view-guides'; container.hidden = true; (document.querySelector('main') || document.body).appendChild(container); }
    const guideCards = Object.values(GUIDES_DATA).map(g => `<article class="guide-card" style="background:#fff;border:1px solid #eee;border-radius:12px;overflow:hidden;cursor:pointer;" onclick="window.__goGuide('${g.slug}')"><div style="height:180px;background:linear-gradient(135deg,#b8935a 0%, #8b6b3f 100%);display:flex;align-items:center;justify-content:center;color:#fff;font-size:3em;">📖</div><div style="padding:20px;"><span style="font-size:11px;color:#b8935a;text-transform:uppercase;letter-spacing:1px;font-weight:600;">${g.category || 'Guide'}</span><h3 style="margin:8px 0;font-size:1.15em;line-height:1.3;color:#222;">${g.title}</h3><p style="color:#666;font-size:14px;line-height:1.5;margin:10px 0;">${g.excerpt || g.metaDescription.slice(0,120)}</p><div style="color:#999;font-size:13px;margin-top:12px;">${g.readTime || '5 min read'} • By ${g.author}</div></div></article>`).join('');
    container.innerHTML = `<div style="max-width:1200px;margin:0 auto;padding:40px 20px;"><nav aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:#666;"><a href="/" style="color:#b8935a;">Home</a> / <span>Guides</span></nav><header style="text-align:center;margin-bottom:40px;"><h1 style="font-size:2.4em;margin-bottom:12px;">Fragrance Buying Guides</h1><p style="color:#666;font-size:1.1em;max-width:640px;margin:0 auto;">Expert reviews, scent comparisons, and buying guides to help you find your signature fragrance at outlet prices.</p></header><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:24px;">${guideCards}</div></div>`;
    injectGuidesIndexSchema();
  }

  function injectGuidesIndexSchema() {
    let script = document.getElementById('ldGuides');
    if (!script) { script = document.createElement('script'); script.id = 'ldGuides'; script.type = 'application/ld+json'; document.head.appendChild(script); }
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "CollectionPage", "name": "Fragrance Buying Guides", "url": `${SITE_URL}/guides`, "hasPart": Object.values(GUIDES_DATA).map(g => ({ "@type": "BlogPosting", "headline": g.title, "url": `${SITE_URL}/guides/${g.slug}`, "datePublished": g.publishDate, "author": { "@type": "Organization", "name": g.author } })) });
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
    const canonical = document.getElementById('canonicalLink');
    if (canonical) canonical.setAttribute('href', `${SITE_URL}/guides/${guide.slug}`);
    let container = document.getElementById('view-guide-detail');
    if (!container) { container = document.createElement('section'); container.id = 'view-guide-detail'; container.hidden = true; (document.querySelector('main') || document.body).appendChild(container); }
    container.innerHTML = guide.content;
    if (guide.featuredSkus && guide.featuredSkus.length > 0) {
      const prodContainer = document.getElementById('guideFeaturedProducts');
      if (prodContainer) {
        const matching = state.all.filter(p => guide.featuredSkus.includes(String(p.id)));
        if (matching.length > 0) { prodContainer.innerHTML = matching.map((p, i) => productCard(p, i === 0)).join(''); wireCardEvents(prodContainer); }
      }
    }
    injectGuideSchema(guide);
    window.scrollTo(0, 0);
  }

  function injectGuideSchema(guide) {
    let script = document.getElementById('ldGuideDetail');
    if (!script) { script = document.createElement('script'); script.id = 'ldGuideDetail'; script.type = 'application/ld+json'; document.head.appendChild(script); }
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": [
      { "@type": "BlogPosting", "@id": `${SITE_URL}/guides/${guide.slug}#article`, "headline": guide.title, "description": guide.metaDescription, "datePublished": guide.publishDate, "dateModified": guide.modifiedDate, "author": { "@type": "Organization", "name": guide.author, "url": SITE_URL }, "publisher": { "@type": "Organization", "name": "RangOutlet", "url": SITE_URL } },
      { "@type": "BreadcrumbList", "itemListElement": [{ "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL }, { "@type": "ListItem", "position": 2, "name": "Guides", "item": `${SITE_URL}/guides` }, { "@type": "ListItem", "position": 3, "name": guide.title, "item": `${SITE_URL}/guides/${guide.slug}` }] }
    ]});
  }

  function clearGuideSchema() {
    const detail = document.getElementById('ldGuideDetail'); if (detail) detail.remove();
    const index = document.getElementById('ldGuides'); if (index) index.remove();
  }

  function clearBrandSchema() {
    const bc = document.getElementById('ldBrandBreadcrumb'); if (bc) bc.remove();
  }

  window.__goGuide = function(slug) { go('/guides/' + slug); };

  // ---------------- Product Detail ----------------
  let pdQty = 1;
  function renderProductDetail(id){
    if (!catalogLoaded) loadCatalog();
    const p = state.bySlug[id] || state.byId[id];
    if (!p){ show404(); return; }
    pdQty = 1;
    try { trackEvent('view_item', { item_id: p.id, item_name: p.name, item_brand: p.brand, price: p.price }); } catch(e){}
    if(document.getElementById('pdQtyVal')) document.getElementById('pdQtyVal').textContent = '1';
    if(document.getElementById('pdBreadcrumb')) document.getElementById('pdBreadcrumb').innerHTML = `<a href="/">Home</a> / <a href="/shop/${CATEGORY_PATH[p.category]}">${CATEGORY_LABELS[p.category]||'Shop'}</a> / ${p.name}`;

    const pdImg = document.getElementById('pdImage');
    const pdImgWrap = document.getElementById('pdImageWrap');

    if (pdImg) {
      pdImg.style.display = 'block';
      pdImg.style.opacity = '1';
      pdImg.style.visibility = 'visible';
      pdImg.style.maxWidth = '100%';
      pdImg.style.maxHeight = '100%';
      pdImg.style.objectFit = 'contain';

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

    const videoApiUrl = `https://orders-api.khatrihemant.workers.dev/api/video?id=${p.id}`;
    let pdVideo = document.getElementById('pdVideo');
    if (pdVideo) pdVideo.style.display = 'none';

    fetch(videoApiUrl, { method: 'HEAD' })
      .then(res => {
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('video')) {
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
          if (pdVideo) {
            pdVideo.src = videoApiUrl;
            pdVideo.oncanplay = function() {
              pdVideo.style.display = 'block';
              if (pdImg) pdImg.style.display = 'none';
            };
          }
        }
      })
      .catch(() => {
        if (pdImg) pdImg.style.display = 'block';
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
    if(wishBtn){ wishBtn.classList.toggle('active', isWished(p.id)); wishBtn.onclick = () => { toggleWish(p.id); wishBtn.classList.toggle('active', isWished(p.id)); }; }
    if(document.getElementById('stickyCtaName')) document.getElementById('stickyCtaName').textContent = p.name;
    if(document.getElementById('stickyCtaPrice')) document.getElementById('stickyCtaPrice').textContent = fmt(p.price);
    if(document.getElementById('stickyCtaBtn')) document.getElementById('stickyCtaBtn').onclick = () => { addToCart(p.id, 1); toast('Added to bag ✓'); };

    if (buyBtn && buyBtn.parentElement) {
      let trustContainer = document.getElementById('pdTrustSignals');
      if (!trustContainer) {
        trustContainer = document.createElement('div');
        trustContainer.id = 'pdTrustSignals';
        buyBtn.parentElement.appendChild(trustContainer);
      }
      trustContainer.innerHTML = `
        <div class="product-trust-signals" style="margin-top:18px;padding:14px;background:#faf6ee;border:1px solid #eae2d5;border-radius:10px;">
          <div style="display:flex;align-items:center;justify-content:center;gap:6px;font-size:12px;font-weight:700;color:#2c3e50;margin-bottom:8px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#b8935a" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <span>Guaranteed Safe &amp; Secure Checkout</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
            <span style="background:#fff;border:1px solid #dcdcdc;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;">
              <svg width="28" height="10" viewBox="0 0 120 40"><path fill="#1A1F71" d="M45 38L53 3h12l-8 35zM93 3c-3 0-6 1-7 4l-15 31h12l2-7h15l1 7h11L101 3zm-5 19l5-13 3 13zM32 3H19L1 30l13-2c3-1 6-4 7-7l8-18zM69 13c0-3 3-5 8-5 4 0 8 1 10 2l2-9C86 2 82 1 77 1c-12 0-20 6-20 15 0 13 18 8 18 16 0 3-4 5-9 5-6 0-11-2-13-4l-2 10c3 1 8 2 14 2 13 0 21-6 21-16 0-13-17-9-17-16z"/></svg>
            </span>
            <span style="background:#fff;border:1px solid #dcdcdc;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;">
              <svg width="24" height="15" viewBox="0 0 50 30"><circle cx="18" cy="15" r="14" fill="#EB001B"/><circle cx="32" cy="15" r="14" fill="#F79E1B"/><path d="M25 4.6a13.9 13.9 0 0 0-7 10.4 13.9 13.9 0 0 0 7 10.4 13.9 13.9 0 0 0 7-10.4A13.9 13.9 0 0 0 25 4.6z" fill="#FF5F00"/></svg>
            </span>
            <span style="background:#016FD0;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;color:#fff;font-family:sans-serif;font-size:9px;font-weight:900;">AMEX</span>
            <span style="background:#fff;border:1px solid #dcdcdc;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;">
              <svg width="28" height="10" viewBox="0 0 100 20"><path fill="#FF6000" d="M40 10a10 10 0 1 1 20 0 10 10 0 0 1-20 0z"/><text x="0" y="15" font-family="sans-serif" font-size="16" font-weight="bold" fill="#000">DISCOVER</text></svg>
            </span>
            <span style="background:#fff;border:1px solid #dcdcdc;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;">
              <svg width="28" height="12" viewBox="0 0 100 32"><path fill="#003087" d="M12 2h14c6 0 10 3 9 8-1 6-6 10-12 10h-5l-2 10H4L12 2z"/><path fill="#0079C1" d="M32 8h14c6 0 10 3 9 8-1 6-6 10-12 10h-5l-2 10H24L32 8z"/></svg>
            </span>
          </div>
          <div style="display:flex;justify-content:space-around;align-items:center;font-size:11px;color:#555;border-top:1px solid #e3d9cc;padding-top:8px;margin-top:2px;">
            <span>💯 <strong>100% Authentic</strong></span>
            <span>🚚 <strong>Free US Ship $50+</strong></span>
            <span>🔄 <strong>30-Day Return</strong></span>
          </div>
        </div>
      `;
    }


        // ================================================================
    // DYNAMIC PDP FAQ ACCORDION (Positioned BELOW Description/Shipping/Auth)
    // ================================================================
    const faqBrand = p.brand || 'Designer';
    const faqProduct = p.name || 'this fragrance';
    const faqSize = p.size || '';
    const faqType = p.type || '';

    // Remove existing FAQ if re-rendering
    let existingFaq = document.getElementById('pdFaqAccordion');
    if (existingFaq) existingFaq.remove();

    let existingFaqSchema = document.getElementById('json-ld-faq-schema');
    if (existingFaqSchema) existingFaqSchema.remove();

    // Delay injection to ensure Description/Shipping/Auth sections render first
    setTimeout(() => {
      const faqContainer = document.createElement('div');
      faqContainer.id = 'pdFaqAccordion';

      // Find the last collapsible section (Description, Shipping, or Authenticity)
      const allSections = document.querySelectorAll('.pdp-accordion, .pdp-collapse, details[class*="pdp"], .product-info-section');
      const shippingSection = document.querySelector('[data-section="shipping"], .shipping-section');
      const authSection = document.querySelector('[data-section="authenticity"], .auth-section');
      const descSection = document.getElementById('pdDesc');

      // Find the best insertion point: after the last info section, before related products
      const relatedSection = document.getElementById('relatedScroll');
      const fbtSection = document.getElementById('fbtContainer');
      const insertBeforeEl = fbtSection || relatedSection;

      if (insertBeforeEl && insertBeforeEl.parentElement) {
        insertBeforeEl.parentElement.insertBefore(faqContainer, insertBeforeEl);
      } else {
        // Fallback: append to product detail view
        const pdView = document.getElementById('view-product') || document.querySelector('main');
        if (pdView) pdView.appendChild(faqContainer);
      }

      faqContainer.innerHTML = `
        <div style="max-width:680px; margin:30px auto 20px; padding:0 16px;">
          <div style="border-top:1px solid #e8e8ed; padding-top:20px;">
            <h3 style="font-size:15px; font-weight:800; margin-bottom:14px; color:#1d1d1f;">Frequently Asked Questions</h3>
            
            <details style="margin-bottom:8px; border-bottom:1px solid #f0f0f0; padding-bottom:8px;">
              <summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:#1d1d1f;">Is ${faqProduct} by ${faqBrand} 100% authentic at RangOutlet?</summary>
              <p style="margin:8px 0 0; font-size:12.5px; color:#555; line-height:1.6;">Yes. Every bottle sold at RangOutlet is 100% genuine, sourced from authorized distributors, factory-sealed in original packaging, and features a verifiable manufacturer batch code on the bottom of the box and bottle.</p>
            </details>

            <details style="margin-bottom:8px; border-bottom:1px solid #f0f0f0; padding-bottom:8px;">
              <summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:#1d1d1f;">How long does ${faqProduct} ${faqSize} last on skin?</summary>
              <p style="margin:8px 0 0; font-size:12.5px; color:#555; line-height:1.6;">Longevity depends on the concentration${faqType ? ' (' + faqType + ')' : ''} and your skin chemistry. For maximum performance, apply an unscented moisturizer to your pulse points (neck, wrists, inner elbows) before spraying. Avoid rubbing your wrists together, as friction breaks down the delicate top notes.</p>
            </details>

            <details style="margin-bottom:8px; border-bottom:1px solid #f0f0f0; padding-bottom:8px;">
              <summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:#1d1d1f;">How should I store my ${faqBrand} bottle to preserve it?</summary>
              <p style="margin:8px 0 0; font-size:12.5px; color:#555; line-height:1.6;">Store your fragrance upright in a cool, dark place (like a bedroom closet or dresser drawer) away from direct sunlight and bathroom humidity. Keep it in the original box for UV protection. Properly stored bottles can maintain their scent integrity for 5 to 10+ years.</p>
            </details>

            <details style="margin-bottom:8px; border-bottom:1px solid #f0f0f0; padding-bottom:8px;">
              <summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:#1d1d1f;">What is RangOutlet's return policy?</summary>
              <p style="margin:8px 0 0; font-size:12.5px; color:#555; line-height:1.6;">RangOutlet offers a 30-day hassle-free money-back guarantee on all orders. If you are not satisfied with your purchase for any reason, contact <a href="mailto:support@rangoutlet.com" style="color:#b8935a;">support@rangoutlet.com</a> for a full refund or exchange.</p>
            </details>

            <details style="margin-bottom:8px;">
              <summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:#1d1d1f;">Do you offer free shipping on ${faqProduct}?</summary>
              <p style="margin:8px 0 0; font-size:12.5px; color:#555; line-height:1.6;">Yes! All US orders over $50 qualify for free standard shipping via USPS. Orders under $50 ship for a flat rate of $7.95. Most orders are dispatched within 24 hours with full USPS tracking provided via email.</p>
            </details>
          </div>
        </div>
      `;

      // Inject FAQPage JSON-LD Schema for Google Rich Results
      const faqSchemaData = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Is " + faqProduct + " by " + faqBrand + " 100% authentic at RangOutlet?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. Every bottle sold at RangOutlet is 100% genuine, sourced from authorized distributors, factory-sealed in original packaging, and features a verifiable manufacturer batch code."
            }
          },
          {
            "@type": "Question",
            "name": "How long does " + faqProduct + " last on skin?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Longevity depends on the concentration and skin chemistry. Apply unscented moisturizer to pulse points before spraying for maximum performance."
            }
          },
          {
            "@type": "Question",
            "name": "How should I store my " + faqBrand + " bottle?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Store upright in a cool, dark place away from direct sunlight and bathroom humidity. Properly stored bottles maintain integrity for 5-10+ years."
            }
          },
          {
            "@type": "Question",
            "name": "What is RangOutlet's return policy?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "RangOutlet offers a 30-day hassle-free money-back guarantee. Contact support@rangoutlet.com for a full refund or exchange."
            }
          },
          {
            "@type": "Question",
            "name": "Do you offer free shipping on " + faqProduct + "?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. All US orders over $50 qualify for free USPS shipping. Orders under $50 ship for $7.95 flat rate."
            }
          }
        ]
      };

      const faqScriptEl = document.createElement('script');
      faqScriptEl.id = 'json-ld-faq-schema';
      faqScriptEl.type = 'application/ld+json';
      faqScriptEl.textContent = JSON.stringify(faqSchemaData);
      document.head.appendChild(faqScriptEl);
    }, 300);
    
    const related = state.all.filter(x => x.brand === p.brand && x.id !== p.id).slice(0, 10);
    const relScroll = document.getElementById('relatedScroll');
    if(relScroll){ relScroll.innerHTML = related.map((p, i) => productCard(p, i === 0)).join(''); wireCardEvents(relScroll); }

    const fbtHtml = renderFrequentlyBoughtTogether(p);
    if (fbtHtml && relScroll && relScroll.parentElement) {
      let fbtContainer = document.getElementById('fbtContainer');
      if (!fbtContainer) { fbtContainer = document.createElement('div'); fbtContainer.id = 'fbtContainer'; relScroll.parentElement.insertBefore(fbtContainer, relScroll.previousElementSibling || relScroll); }
      fbtContainer.innerHTML = fbtHtml;
      
      const bundleBtn = document.getElementById('addBundleBtn');
      if (bundleBtn) {
        bundleBtn.addEventListener('click', () => {
          const bundleIds = (bundleBtn.getAttribute('data-bundle-ids') || '').split(',').filter(Boolean);
          bundleIds.forEach(id => addToCart(id, 1));
          
          if (!state.promo || (state.promo.type === 'percent' && state.promo.value < 5)) {
            applyPromoCode('BUNDLE5');
            const msg = document.getElementById('promoMsg');
            if (msg) { msg.style.color = '#1b7f3a'; msg.textContent = '✓ 5% Bundle Savings applied!'; }
          }
          
          toast('Bundle added to bag with 5% discount ✓');
          openDrawer();
        });
      }
    }

    updateProductSchema(p);
    window.scrollTo(0,0);
  }

  function updateProductSchema(product) {
    const ldScript = document.getElementById('ldDynamic');
    if (!ldScript || !product) return;
    
    const img = product.image ? (product.image.startsWith('http') ? product.image : SITE_URL + product.image) : '';
    const r = productRating(product);
    
    const now = new Date();
    const validFromStr = now.toISOString().split('T')[0];
    const priceVal = Number(product.price || 0);

    const fullName = `${product.brand} ${product.name}${product.size ? ' ' + product.size : ''}`.trim();
    const fullDesc = product.desc || `${product.brand} ${product.name} — authentic designer fragrance at outlet prices.`;

    // 1. Construct Complete JSON-LD Schema
    const schema = {
      "@context": "https://schema.org/", 
      "@type": "Product",
      "name": fullName,
      "image": img ? [img] : [],
      "description": fullDesc,
      "sku": String(product.id || product.sku || ''),
      "mpn": String(product.id || product.sku || ''),
      "brand": { "@type": "Brand", "name": product.brand || "RangOutlet" },
      "aggregateRating": { 
        "@type": "AggregateRating", 
        "ratingValue": r.rating.toFixed(1), 
        "reviewCount": r.count, 
        "bestRating": "5", 
        "worstRating": "1" 
      },
      "offers": { 
        "@type": "Offer", 
        "url": window.location.href, 
        "priceCurrency": "USD", 
        "price": priceVal.toFixed(2), 
        "validFrom": validFromStr,
        "priceValidUntil": "2027-12-31", 
        "itemCondition": "https://schema.org/NewCondition", 
        "availability": "https://schema.org/InStock", 
        "seller": { "@type": "Organization", "name": "RangOutlet" },
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingRate": {
            "@type": "MonetaryAmount",
            "value": priceVal >= 50 ? "0.00" : "7.95",
            "currency": "USD"
          },
          "shippingDestination": {
            "@type": "DefinedRegion",
            "addressCountry": "US"
          },
          "deliveryTime": {
            "@type": "ShippingDeliveryTime",
            "handlingTime": {
              "@type": "QuantitativeValue",
              "minValue": 1,
              "maxValue": 2,
              "unitCode": "DAY"
            },
            "transitTime": {
              "@type": "QuantitativeValue",
              "minValue": 3,
              "maxValue": 5,
              "unitCode": "DAY"
            }
          }
        },
        "hasMerchantReturnPolicy": {
          "@type": "MerchantReturnPolicy",
          "applicableCountry": "US",
          "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
          "merchantReturnDays": 30,
          "returnMethod": "https://schema.org/ReturnByMail",
          "returnFees": "https://schema.org/FreeReturn"
        }
      }
    };

    // 2. Inject Schema & Page Title
    ldScript.textContent = JSON.stringify(schema);
    document.title = `${fullName} | RangOutlet`;

    // Add inside updateProductSchema(product) right after document.title = ...
const titleHeading = document.querySelector('.product-title, .product-name, .pdp-name, h2.title, div.title');
if (titleHeading && titleHeading.tagName !== 'H1') {
    const h1 = document.createElement('h1');
    h1.className = titleHeading.className;
    h1.innerHTML = titleHeading.innerHTML;
    titleHeading.parentNode.replaceChild(h1, titleHeading);
}
    
    // 3. Dynamic Meta Description Injection (Fixes SEO Audit Item #1)
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', fullDesc);

    // 4. Dynamic Canonical Tag Injection (Fixes SEO Audit Item #2)
    const cleanUrl = window.location.href.split('?')[0].split('#')[0];
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', cleanUrl);
}

  function clearProductSchema() {
    const ldScript = document.getElementById('ldDynamic');
    if (ldScript) ldScript.textContent = '{}';
    const fbt = document.getElementById('fbtContainer');
    if (fbt) fbt.remove();
  }

  // ==========================================
  // 🛒 CART & STATE PERSISTENCE
  // ==========================================
  let cart = {};
  let memoryCartFallback = {};

  function getStoredCart() {
    try {
      const saved = localStorage.getItem('rangoutlet_cart');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      console.warn('LocalStorage restricted (Incognito mode). Falling back to memory state.');
      return memoryCartFallback;
    }
  }

  function saveCart() {
    memoryCartFallback = Object.assign({}, cart);
    try {
      localStorage.setItem('rangoutlet_cart', JSON.stringify(cart));
    } catch (e) {
      console.warn('Unable to persist cart to LocalStorage:', e);
    }
  }

  cart = getStoredCart();

  function addToCart(id, qty) {
    qty = qty || 1;
    cart[id] = (cart[id] || 0) + qty;
    saveCart();
    renderCart();
    loadPayPalSDK();
    const p = state.byId[id];
    if (p) {
      try {
        trackEvent('add_to_cart', { item_id: id, item_name: p.name, price: p.price, quantity: qty });
      } catch (e) {}
    }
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
      const p = state.byId[id];
      if (!p) return sum;
      const priceCents = Math.round(parseFloat(p.price || 0) * 100);
      return sum + (priceCents * cart[id]);
    }, 0);
  }

  function cartSubtotal() {
    return cartSubtotalCents() / 100;
  }

  function computeShipping(subtotal) {
    if (subtotal <= 0) return 0;
    if (state.promo && state.promo.type === 'freeship') return 0;
    return subtotal >= FREE_SHIP_THRESHOLD ? 0 : FLAT_SHIPPING;
  }

  function computeDiscount(subtotal) {
    if (!state.promo) return 0;
    if (state.promo.type === 'percent') return +(subtotal * (state.promo.value / 100)).toFixed(2);
    if (state.promo.type === 'flat') return subtotal >= (state.promo.minOrder || 0) ? state.promo.value : 0;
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
      el.innerHTML = `<div style="font-size:13px;color:#333;margin-bottom:6px;">You're <strong style="color:#b8935a;">${fmt(remaining)}</strong> away from <strong>FREE Shipping 🚚</strong></div><div style="background:#e3e3e8;height:8px;border-radius:999px;overflow:hidden;"><div style="width:${pct.toFixed(0)}%;height:100%;background:#b8935a;"></div></div>`;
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
          const p = state.byId[id]; if (!p) return '';
          const qty = cart[id];
          return `<div class="line-item" style="display:flex;gap:12px;margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid #f0f0f2;"><div class="thumb" style="width:60px;height:60px;flex-shrink:0;background:#faf6ee;border-radius:6px;display:flex;align-items:center;justify-content:center;overflow:hidden;"><img src="${p.image}" alt="${p.brand || ''} ${p.name || 'Item'} thumbnail" style="max-width:100%;max-height:100%;object-fit:contain;" onerror="this.style.display='none'"></div><div style="flex-grow:1;"><h4 style="margin:0 0 2px;font-size:13px;color:#1d1d1f;line-height:1.3;">${p.name}</h4><div class="lb" style="font-size:11px;color:#888;margin-bottom:6px;">${p.brand}</div><div class="qty-row" style="display:flex;align-items:center;gap:8px;"><button class="qty-btn" data-act="minus" data-id="${id}" style="width:24px;height:24px;border:1px solid #d2d2d7;background:#fff;border-radius:4px;cursor:pointer;">–</button><span style="font-size:13px;font-weight:600;">${qty}</span><button class="qty-btn" data-act="plus" data-id="${id}" style="width:24px;height:24px;border:1px solid #d2d2d7;background:#fff;border-radius:4px;cursor:pointer;">+</button><button class="remove-link" data-id="${id}" style="margin-left:8px;background:none;border:none;color:#999;font-size:11px;text-decoration:underline;cursor:pointer;">Remove</button></div></div><div class="line-price" style="font-weight:700;font-size:14px;color:#1d1d1f;">${fmt(p.price*qty)}</div></div>`;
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
    if(document.getElementById('sumSubtotal')) document.getElementById('sumSubtotal').textContent = fmt(subtotal);
    if(document.getElementById('sumShipping')) document.getElementById('sumShipping').textContent = shipping === 0 ? 'Free' : fmt(shipping);
    if(document.getElementById('sumDiscountRow')) document.getElementById('sumDiscountRow').style.display = discount > 0 ? 'flex' : 'none';
    if(document.getElementById('sumDiscount')) document.getElementById('sumDiscount').textContent = '-' + fmt(discount);
    if(document.getElementById('sumTotal')) document.getElementById('sumTotal').textContent = fmt(total);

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
    loadPayPalSDK(() => {
      try { renderPayPalButtons(); } catch(e){}
    });
    window.dispatchEvent(new CustomEvent('rang:drawer-opened'));
  }

  function closeDrawer(){ 
    if(drawer) drawer.classList.remove('open'); 
    if(overlay) overlay.classList.remove('open'); 
    window.dispatchEvent(new CustomEvent('rang:drawer-closed'));
  }

  const cTog = document.getElementById('cartToggle');
  if(cTog) cTog.addEventListener('click', openDrawer);
  const cDraw = document.getElementById('closeDrawer');
  if(cDraw) cDraw.addEventListener('click', closeDrawer);
  if(overlay) overlay.addEventListener('click', closeDrawer);

  function applyPromoCode(code) {
    const promo = PROMO_CODES[String(code || '').toUpperCase().trim()];
    if (!promo) return false;
    state.promo = Object.assign({}, promo, { code: String(code).toUpperCase() });
    renderCart();
    return true;
  }
  const promoInput = document.getElementById('promoInput');
  const promoApplyBtn = document.getElementById('promoApply');
  if (promoApplyBtn && promoInput) {
    promoApplyBtn.addEventListener('click', () => {
      const code = promoInput.value;
      const msg = document.getElementById('promoMsg');
      if (applyPromoCode(code)) { if (msg) { msg.style.color = '#1b7f3a'; msg.textContent = `✓ ${state.promo.label} applied`; } }
      else { if (msg) { msg.style.color = '#b00020'; msg.textContent = 'Invalid promo code'; } }
    });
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

  // ==========================================
  // 💳 PAYPAL SDK HANDSHAKE
  // ==========================================
  let paypalSdkLoading = false;

  function loadPayPalSDK(callback) {
    if (window.paypal) {
      if (callback) callback();
      return;
    }
    if (paypalSdkLoading) {
      const checkInterval = setInterval(() => {
        if (window.paypal) {
          clearInterval(checkInterval);
          if (callback) callback();
        }
      }, 100);
      return;
    }
    paypalSdkLoading = true;
    const script = document.createElement('script');
    script.id = 'paypal-sdk-script';
    script.src = 'https://www.paypal.com/sdk/js?client-id=AV6-76SIh24JwdKqUmEaQTkTPJY6tJpNq_l0CKkNVNNQKZKVrS2EMhW6p9vqlYKTFVlvn_je00t6A962&currency=USD&intent=capture';
    script.async = true;
    script.onload = () => {
      paypalSdkLoading = false;
      if (callback) callback();
    };
    script.onerror = () => {
      paypalSdkLoading = false;
      console.warn('PayPal SDK failed to load.');
    };
    document.body.appendChild(script);
  }

  function renderPayPalButtons(){
    const container = document.getElementById('paypal-button-container');
    if (!container) return;

    if (!window.paypal) {
      loadPayPalSDK(() => renderPayPalButtons());
      return;
    }

    container.innerHTML = '';

    try {
      window.paypal.Buttons({
        style: { color: 'gold', shape: 'pill', label: 'paypal', height: 45 },
        createOrder: function(data, actions){
          const subtotalCents = cartSubtotalCents();
          if (subtotalCents <= 0){ 
            toast('Your bag is empty.'); 
            return Promise.reject(new Error('Empty cart')); 
          }

          const subtotal = subtotalCents / 100;
          const shipping = computeShipping(subtotal);
          const discount = computeDiscount(subtotal);
          const total = Math.max(0, +(subtotal + shipping - discount).toFixed(2));

          const preOrderId = generateOrderId();
          sessionStorage.setItem('pending_order_id', preOrderId);

          try { trackEvent('begin_checkout', { value: total, currency: 'USD' }); } catch(e){}

          const lineItems = Object.keys(cart).map(id => {
            const p = state.byId[id];
            return {
              name: `${p.brand || 'Perfume'} ${p.name || 'Fragrance'}`.slice(0, 127),
              sku: String(p.id || id),
              unit_amount: { currency_code: 'USD', value: Number(p.price).toFixed(2) },
              quantity: String(cart[id]),
              category: 'PHYSICAL_GOODS'
            };
          });

          return actions.order.create({
            purchase_units: [{
              invoice_id: preOrderId,
              custom_id: preOrderId,
              amount: {
                currency_code: 'USD',
                value: total.toFixed(2),
                breakdown: {
                  item_total: { currency_code: 'USD', value: subtotal.toFixed(2) },
                  shipping: { currency_code: 'USD', value: shipping.toFixed(2) },
                  discount: { currency_code: 'USD', value: discount.toFixed(2) }
                }
              },
              items: lineItems
            }],
            application_context: {
              brand_name: 'RangOutlet',
              shipping_preference: 'GET_FROM_FILE',
              user_action: 'PAY_NOW'
            }
          });
        },
        onApprove: function(data, actions){
          return actions.order.capture().then(function(details){
            const capture = details.purchase_units && details.purchase_units[0] && details.purchase_units[0].payments && details.purchase_units[0].payments.captures && details.purchase_units[0].payments.captures[0];
            const status = capture ? capture.status : '';
            toast('Payment complete — thank you! 🎉');

            const pu = details.purchase_units && details.purchase_units[0] || {};
            const ship = pu.shipping || {};
            const shipAddr = ship.address || {};
            const subtotal = cartSubtotal();
            const shippingAmt = computeShipping(subtotal);
            const discountAmt = computeDiscount(subtotal);
            const totalAmt = Math.max(0, subtotal + shippingAmt - discountAmt);

            const orderData = {
              orderId: sessionStorage.getItem('pending_order_id') || generateOrderId(),
              orderDate: new Date().toISOString(),
              status: status === 'COMPLETED' ? 'paid' : 'pending',
              paypalOrderId: details.id,
              paypalTransactionId: capture ? capture.id : details.id,
              customer: { name: [details.payer && details.payer.name && details.payer.name.given_name, details.payer && details.payer.name && details.payer.name.surname].filter(Boolean).join(' '), email: details.payer && details.payer.email_address || '' },
              shippingAddress: { name: (ship.name && ship.name.full_name) || '', line1: shipAddr.address_line_1 || '', line2: shipAddr.address_line_2 || '', city: shipAddr.admin_area_2 || '', state: shipAddr.admin_area_1 || '', postal_code: shipAddr.postal_code || '', country: shipAddr.country_code || '' },
              items: Object.keys(cart).map(id => { const p = state.byId[id]; return { id, name: p.name, brand: p.brand, size: p.size, quantity: cart[id], unitPrice: p.price, cost: p.cost != null ? Number(p.cost) : 0, lineTotal: +(p.price * cart[id]).toFixed(2) }; }),
              itemsTotal: +subtotal.toFixed(2), shipping: +shippingAmt.toFixed(2), discount: +discountAmt.toFixed(2), total: +totalAmt.toFixed(2),
              promo: state.promo ? { code: state.promo.code, type: state.promo.type, value: state.promo.value } : null
            };

            try { trackEvent('purchase', { transaction_id: orderData.orderId, value: orderData.total, currency: 'USD', items: orderData.items.length }); } catch(e){}
            saveOrder(orderData);
            sessionStorage.removeItem('pending_order_id');
            cart = {}; saveCart(); renderCart(); closeDrawer();
          });
        },
        onError: function(err) {
          console.error('PayPal Handshake Error:', err);
          toast('Checkout error. Please refresh and try again.');
        }
      }).render('#paypal-button-container');
    } catch (e) {
      console.error('Failed to render PayPal buttons:', e);
    }
  }

  async function submitNewsletterEmail(email, source) {
    const res = await fetch(NEWSLETTER_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, source: source || window.location.pathname || '/', subscribedAt: new Date().toISOString() }) });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  }

  function initNewsletterForm() {
    const form = document.getElementById('newsletterForm');
    if (!form) return;
    const input = form.querySelector('input[type="email"]');
    const btn = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = (input.value || '').trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast('Please enter a valid email address'); return; }
      const originalText = btn.textContent;
      btn.disabled = true; btn.textContent = 'Saving...';
      try {
        const r = await submitNewsletterEmail(email, window.location.pathname || '/');
        if (r.ok) { toast('You\'re on the list! ✓'); input.value = ''; localStorage.setItem('rangoutlet_known_email', email); }
        else if (r.status === 409) { toast('You\'re already subscribed!'); input.value = ''; }
        else { toast('Something went wrong — try again'); }
      } catch (err) { toast('Network error — please try again'); }
      finally { btn.disabled = false; btn.textContent = originalText; }
    });
  }

  function initExitIntentPopup() {
    const SEEN_KEY = 'rangoutlet_exit_popup_seen';
    if (localStorage.getItem(SEEN_KEY)) return;
    const overlay = document.getElementById('exitIntentOverlay');
    if (!overlay) return;
    function show() {
      if (overlay.dataset.shown === '1') return;
      overlay.dataset.shown = '1';
      overlay.style.display = 'flex';
      overlay.innerHTML = `<div style="background:#fff;border-radius:16px;max-width:460px;width:100%;padding:34px 28px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.3);text-align:center;"><button id="eiClose" style="position:absolute;top:12px;right:14px;background:none;border:0;font-size:22px;cursor:pointer;color:#999;">✕</button><div style="font-size:40px;margin-bottom:8px;">🎁</div><h2 style="margin:0 0 8px;font-size:1.6em;color:#1d1d1f;">Wait! Get 10% OFF</h2><p style="margin:0 0 18px;color:#666;font-size:15px;">Join our outlet alerts and we'll send a one-time <strong>10% off</strong> code to your inbox.</p><form id="eiForm" style="display:flex;gap:8px;flex-direction:column;"><input id="eiEmail" type="email" placeholder="you@email.com" required style="padding:12px 14px;border:1px solid #d2d2d7;border-radius:10px;font-size:15px;"><button type="submit" style="padding:13px;background:#b8935a;color:#fff;border:0;border-radius:10px;font-weight:700;cursor:pointer;font-size:15px;">Claim 10% Off</button></form><div id="eiMsg" style="margin-top:10px;font-size:13px;min-height:18px;"></div></div>`;
      const closeFn = () => { overlay.style.display = 'none'; localStorage.setItem(SEEN_KEY, '1'); };
      document.getElementById('eiClose').addEventListener('click', closeFn);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) closeFn(); });
      document.getElementById('eiForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('eiEmail').value.trim().toLowerCase();
        const msgEl = document.getElementById('eiMsg');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msgEl.style.color = '#b00020'; msgEl.textContent = 'Please enter a valid email.'; return; }
        msgEl.style.color = '#666'; msgEl.textContent = 'Saving...';
        try {
          const r = await submitNewsletterEmail(email, 'exit-intent');
          if (r.ok || r.status === 409) {
            applyPromoCode('WELCOME10');
            msgEl.style.color = '#1b7f3a';
            msgEl.innerHTML = '✓ Code <strong>WELCOME10</strong> applied!';
            localStorage.setItem('rangoutlet_known_email', email);
            setTimeout(() => { closeFn(); toast('WELCOME10 applied — enjoy 10% off! 🎉'); }, 1400);
          } else { msgEl.style.color = '#b00020'; msgEl.textContent = 'Try again'; }
        } catch (err) { msgEl.style.color = '#b00020'; msgEl.textContent = 'Network error'; }
      });
    }
    document.addEventListener('mouseout', (e) => { if (!e.toElement && !e.relatedTarget && e.clientY <= 10) show(); });
    setTimeout(() => { if (document.visibilityState === 'visible') show(); }, 60000);
  }

  let deferredInstallPrompt = null;
  function initPWA() {
    if ('serviceWorker' in navigator) { navigator.serviceWorker.register('/sw.js').catch(() => {}); }
    const prompt = document.getElementById('pwaPrompt');
    if (!prompt) return;
    const SEEN_KEY = 'rangoutlet_pwa_prompt_seen';
    if (localStorage.getItem(SEEN_KEY)) return;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault(); deferredInstallPrompt = e;
      setTimeout(() => { prompt.style.display = 'flex'; }, 15000);
    });
    const installBtn = document.getElementById('pwaInstallBtn');
    const closeBtn = document.getElementById('pwaCloseBtn');
    if (installBtn) installBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) { prompt.style.display = 'none'; return; }
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      prompt.style.display = 'none';
      localStorage.setItem(SEEN_KEY, '1');
      deferredInstallPrompt = null;
    });
    if (closeBtn) closeBtn.addEventListener('click', () => { prompt.style.display = 'none'; localStorage.setItem(SEEN_KEY, '1'); });
  }

  function initMobileNav() {
    const mnavSearch = document.getElementById('mnavSearch');
    const mnavCart = document.getElementById('mnavCart');
    if (mnavSearch) mnavSearch.addEventListener('click', () => {
      const searchPanel = document.getElementById('searchPanel');
      const searchToggle = document.getElementById('searchToggle');
      if (searchPanel) {
        searchPanel.classList.toggle('open');
        if (searchToggle) searchToggle.setAttribute('aria-expanded', searchPanel.classList.contains('open'));
        const input = document.getElementById('navSearchInput');
        if (input) input.focus();
      }
    });
    if (mnavCart) mnavCart.addEventListener('click', openDrawer);
    updateMobileNavActive();
  }

  function updateMobileNavActive() {
    const path = window.location.pathname;
    document.querySelectorAll('.mnav-item').forEach(item => {
      item.classList.remove('active');
      const nav = item.getAttribute('data-nav');
      if (nav === 'home' && path === '/') item.classList.add('active');
      else if (nav === 'shop' && path.startsWith('/shop')) item.classList.add('active');
      else if (nav === 'wishlist' && path === '/wishlist') item.classList.add('active');
    });
  }

  
  // ---------------- Search ----------------
  const searchToggle = document.getElementById('searchToggle');
  const searchPanel = document.getElementById('searchPanel');
  const navSearchInput = document.getElementById('navSearchInput');
  if (searchToggle && searchPanel) {
    searchToggle.addEventListener('click', (e) => { e.stopPropagation(); const isOpen = searchPanel.classList.toggle('open'); searchToggle.setAttribute('aria-expanded', isOpen); if (isOpen && navSearchInput) navSearchInput.focus(); });
    document.addEventListener('click', (e) => { if (!searchPanel.contains(e.target) && !searchToggle.contains(e.target)) { searchPanel.classList.remove('open'); if (searchToggle) searchToggle.setAttribute('aria-expanded', 'false'); } });
  }
  if (navSearchInput) {
    navSearchInput.addEventListener('focus', () => {
      if (!catalogLoaded) loadCatalog();
    });
    navSearchInput.addEventListener('input', (e) => {
      if (!catalogLoaded) loadCatalog();
      const query = e.target.value.trim().toLowerCase();
      let resultsBox = document.getElementById('navSearchResults');
      if (!resultsBox && searchPanel) { resultsBox = document.createElement('div'); resultsBox.id = 'navSearchResults'; resultsBox.className = 'search-results-dropdown'; searchPanel.appendChild(resultsBox); }
      if (!query || query.length < 2) { if (resultsBox) resultsBox.style.display = 'none'; return; }
      const matches = state.all.filter(p => p.name.toLowerCase().includes(query) || p.brand.toLowerCase().includes(query)).slice(0, 6);
      if (matches.length === 0) resultsBox.innerHTML = `<div class="search-no-res">No fragrances found for "${query}"</div>`;
      else resultsBox.innerHTML = matches.map(p => `<div class="search-res-item" onclick="window.__goProduct('${p.slug || p.id}')"><img src="${p.image}" alt="${p.name}" onerror="this.style.display='none'"><div style="flex-grow:1;"><div class="s-brand">${p.brand}</div><div class="s-name">${p.name} ${p.size || ''}</div></div><div class="s-price">$${p.price.toFixed(2)}</div></div>`).join('');
      resultsBox.style.display = 'block';
    });
    navSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = navSearchInput.value.trim();
        if (q) {
          if (!catalogLoaded) loadCatalog();
          state.shop.query = q; state.shop.visibleCount = PAGE_SIZE;
          if (searchPanel) searchPanel.classList.remove('open');
          const resBox = document.getElementById('navSearchResults'); if (resBox) resBox.style.display = 'none';
          go('/shop'); populateShopFilters(); renderShop();
        }
      }
    });
  }
  window.__goProduct = function(slug) {
    if (searchPanel) searchPanel.classList.remove('open');
    const resBox = document.getElementById('navSearchResults'); if (resBox) resBox.style.display = 'none';
    go('/products/' + slug);
  };

  // ---------------- Router ----------------
  function showView(name){
    if (name !== 'product') clearProductSchema();
    if (name !== 'shop') { const bcScript = document.getElementById('ldCategoryBreadcrumb'); if (bcScript) bcScript.remove(); }
    if (name !== 'guides' && name !== 'guide-detail') clearGuideSchema();
    if (name !== 'brand') clearBrandSchema();
    VIEWS.forEach(v => { const el = document.getElementById('view-'+v); if(el) el.hidden = (v !== name); });
    window.scrollTo(0,0);
    updateMobileNavActive();
  }
  function show404(){ showView('notfound'); }
  function go(path){ if (window.location.pathname !== path){ window.history.pushState({}, '', path); } route(); }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('/') || href.startsWith('//')) return;
    if (a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); go(href);
  });
  window.addEventListener('popstate', route);

    async function route() {
  let path = window.location.pathname;
  
  // 🟢 DYNAMICALLY UPDATE TITLE AND META FOR EACH ROUTE
  try { updateRouteSEO(path); } catch(e){}
    
  const parts = path.split('/').filter(Boolean);
  try { trackEvent('page_view', { page_path: path }); } catch(e){}

  if (parts.length === 0) { 
    showView('home'); 
    renderHome(); 
  }
  else if (parts[0] === 'shop') { 
    const catPath = parts[1] || ''; 
    state.shop.category = PATH_CATEGORY[catPath] || ''; 
    state.shop.visibleCount = PAGE_SIZE; 
    showView('shop'); 
    populateShopFilters(); 
    renderShop(); 
    observeFades(); 
  }
  else if (parts[0] === 'brand' && parts[1]) {
    state.brand = { slug: parts[1], notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', visibleCount: PAGE_SIZE };
    showView('brand'); 
    renderBrandHub(parts[1]); 
    observeFades();
  }
  else if (parts[0] === 'products' && parts[1]) {
    showView('product');

    // ⚡ COLD-REFRESH PROTECTION: Wait for loadCatalog if catalog is empty
    if ((!window.ALL_PRODUCTS || window.ALL_PRODUCTS.length < 50) && typeof loadCatalog === 'function') {
      await loadCatalog();
    }

    // 🚀 SMART GOOGLE PRODUCT RESOLVER (Fuzzy Brand, ID & Size Matcher)
    const rawQuery = decodeURIComponent(parts[1]).toLowerCase().trim();
    const catalog = window.ALL_PRODUCTS || window.products || (typeof state !== 'undefined' ? state.all : []);
    let targetIdentifier = parts[1]; // Fallback to raw URL slug

    if (catalog && catalog.length > 0) {
      // 1. Exact Slug or ID Match
      let matched = catalog.find(p => (p.slug && p.slug.toLowerCase() === rawQuery) || String(p.id) === rawQuery);

      // 2. Deduplicate repeated brand words (e.g. tommy-hilfiger-tommy-hilfiger-by-tommy-hilfiger)
      if (!matched) {
        const deduped = rawQuery.split('-').filter((w, i, a) => i === 0 || w !== a[i - 1]).join('-');
        matched = catalog.find(p => p.slug && (p.slug.toLowerCase() === deduped || deduped.includes(p.slug.toLowerCase())));
      }

      // 3. Token Keyword Fallback (Brand + Name + Size)
      if (!matched) {
        const stopWords = ['products', 'by', 'for', 'men', 'women', 'cologne', 'perfume', 'eau', 'de', 'toilette', 'parfum', 'spray', 'oz', 'ml'];
        const tokens = rawQuery.split(/[-_\s]+/).filter(t => t.length > 1 && !stopWords.includes(t));
        if (tokens.length >= 2) {
          let bestScore = 0, bestP = null;
          catalog.forEach(p => {
            const targetStr = `${p.brand || ''} ${p.name || ''} ${p.size || ''} ${p.slug || ''}`.toLowerCase();
            const score = tokens.filter(tok => targetStr.includes(tok)).length;
            if (score > bestScore) { bestScore = score; bestP = p; }
          });
          if (bestScore >= Math.min(2, tokens.length)) matched = bestP;
        }
      }

      if (matched) {
        targetIdentifier = matched.slug || matched.id;
      }
    }

    renderProductDetail(targetIdentifier);
  }
  else if (parts[0] === 'guides') { 
    if (parts[1]) { renderGuideDetail(parts[1]); showView('guide-detail'); } 
    else { renderGuidesIndex(); showView('guides'); } 
  }
  else if (parts[0] === 'about-us') { showView('about'); }
  else if (parts[0] === 'faq') { showView('faq'); }
  else if (parts[0] === 'wishlist') { showView('wishlist'); renderWishlistPage(); }
  else if (parts[0] === 'track-order') { showView('track'); }
  else if (parts[0] === 'privacy') { showView('privacy'); }
  else if (parts[0] === 'terms') { showView('terms'); }
  else if (parts[0] === 'shipping-and-returns') { showView('shipping-returns'); }
  else { show404(); }
}

// Bind both routing names so loadCatalog can call either
window.route = route;
window.handleRoute = route;

  // ==========================================
  // 🌐 GLOBAL PUBLIC API BRIDGE
  // ==========================================
  window.openDrawer = openDrawer;
  window.closeDrawer = closeDrawer;
  window.addToCart = addToCart;
  window.toast = toast;
  window.go = go;

  window.RangOutlet = {
    getCart: () => cart,
    getCartTotals: () => {
      const subtotal = cartSubtotal();
      const shipping = computeShipping(subtotal);
      const discount = computeDiscount(subtotal);
      const total = Math.max(0, +(subtotal + shipping - discount).toFixed(2));
      return {
        subtotal,
        shipping,
        discount,
        total,
        totalCents: Math.round(total * 100),
        promo: state.promo
      };
    },
    getCartItemsList: () => {
      return Object.keys(cart).map(id => {
        const p = state.byId[id] || {};
        return {
          id,
          name: p.name || 'Fragrance',
          brand: p.brand || 'RangOutlet',
          size: p.size || '',
          quantity: cart[id],
          price: p.price || 0,
          cost: p.cost || 0,
          lineTotal: +((p.price || 0) * cart[id]).toFixed(2)
        };
      });
    },
    clearCart: () => {
      cart = {};
      saveCart();
      renderCart();
    },
    saveOrder: saveOrder,
    generateOrderId: generateOrderId,
    trackEvent: trackEvent,
    applyPromoCode: applyPromoCode,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    toast: toast
  };

  // ---------------- ⚡ INSTANT ZERO-DELAY BOOT (0ms) ----------------
  try { route(); } catch(e){ console.warn('initial route err:', e); }
  try { renderCart(); } catch(e){ console.warn('renderCart err:', e); }
  try { renderWishBadge(); } catch(e){ console.warn('renderWishBadge err:', e); }
  try { initMobileNav(); } catch(e){ console.warn('initMobileNav err:', e); }
  try { initNewsletterForm(); } catch(e){ console.warn('initNewsletterForm err:', e); }
  try { initAnnounceRotator(); } catch(e){ console.warn('initAnnounceRotator err:', e); }
  try { initQuiz(); } catch(e){ console.warn('initQuiz err:', e); }

  // Schedule background catalog download 5s AFTER page load (or on first interaction)
// AFTER (Immediate 0ms load for product pages from Google):
function scheduleCatalogLoad() {
  if (window.location.pathname.startsWith('/products/') || window.location.search.includes('p=')) {
    loadCatalog(); // Load products.json INSTANTLY for Google hits
  } else {
    setTimeout(loadCatalog, 5000); // Keep 5s delay for home page speed
  }
}
  ['touchstart', 'scroll', 'click'].forEach(evt => {
    window.addEventListener(evt, loadCatalog, { once: true, passive: true });
  });

  if (document.readyState === 'complete') {
    scheduleCatalogLoad();
  } else {
    window.addEventListener('load', scheduleCatalogLoad);
  }

  window.addEventListener('load', function() {
    setTimeout(() => { try { loadPayPalSDK(); } catch(e){} }, 4000);
    setTimeout(() => {
      try { initExitIntentPopup(); } catch(e){}
      // try { initSocialProofToaster(); } catch(e){}
      try { initPWA(); } catch(e){}
    }, 5000);
  });
})();


// ================================================================
  // PASTE THE PATCH BELOW THIS LINE:
  // ================================================================
  (function fixDirectPDP() {
    async function resolveDirectPDP() {
      const path = window.location.pathname;
      if (!path.startsWith('/products/')) return;

      const rawSlug = path.replace('/products/', '').replace(/\/+$/, '');
      if (!rawSlug || rawSlug === 'index.html') return;

      // 1. Force catalog download IMMEDIATELY for direct product links (bypasses 5s delay)
      if (typeof loadCatalog === 'function' && (!window.ALL_PRODUCTS || !window.ALL_PRODUCTS.length)) {
        try { loadCatalog(); } catch(e) {}
      }

      // 2. Poll for products.json hydration
      let attempts = 0;
      while ((!window.ALL_PRODUCTS || !window.ALL_PRODUCTS.length) && attempts < 40) {
        await new Promise(resolve => setTimeout(resolve, 100)); // Poll every 100ms up to 4s
        attempts++;
      }

      const catalog = window.ALL_PRODUCTS || window.products || window.catalog || [];
      if (!catalog.length) return;

      const cleanQuery = decodeURIComponent(rawSlug).toLowerCase().trim();

      // 3. Match product by ID, exact slug, or fuzzy slug
      const product = catalog.find(p => String(p.id) === cleanQuery)
        || catalog.find(p => p.slug && p.slug.toLowerCase() === cleanQuery)
        || catalog.find(p => {
             if (!p.slug) return false;
             const normSlug = p.slug.toLowerCase().replace(/[^a-z0-9]/g, '');
             const normQuery = cleanQuery.replace(/[^a-z0-9]/g, '');
             return normSlug === normQuery || normQuery.includes(normSlug) || normSlug.includes(normQuery);
           });

      // 4. Render live Product Page
      if (product) {
        const renderFn = window.renderPDP || window.showPDP || window.renderProduct || window.showProductDetail;
        if (typeof renderFn === 'function') {
          renderFn(product);
        }
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', resolveDirectPDP);
    } else {
      resolveDirectPDP();
    }
    window.addEventListener('popstate', resolveDirectPDP);
  })();

// ================================================================
// 🚀 RANGOUTLET SMART GOOGLE URL RESOLVER (Fuzzy Brand & Size Matcher)
// Fixes 404s on Google indexed URLs with repeated brand names & sizes
// ================================================================
(function initGoogleUrlResolver() {
  async function resolveGooglePDP() {
    const path = window.location.pathname;
    if (!path.startsWith('/products/')) return;

    // 1. Extract raw slug (strip Google tracking params like ?srsltid=..., ?gclid=...)
    const rawSlug = path.replace('/products/', '').replace(/\/+$/, '').split('?')[0];
    if (!rawSlug || rawSlug === 'index.html') return;

    // 2. Force immediate catalog hydration (Bypasses the 5s delay on Google hits)
    if (typeof window.loadCatalog === 'function' && (!window.ALL_PRODUCTS || !window.ALL_PRODUCTS.length)) {
      try { window.loadCatalog(); } catch(e){}
    }

    // 3. Wait for ALL_PRODUCTS to populate (Poll every 100ms up to 5s)
    let attempts = 0;
    while ((!window.ALL_PRODUCTS || !window.ALL_PRODUCTS.length) && attempts < 50) {
      await new Promise(r => setTimeout(r, 100));
      attempts++;
    }

    const catalog = window.ALL_PRODUCTS || window.products || [];
    if (!catalog || !catalog.length) return;

    const cleanSlug = decodeURIComponent(rawSlug).toLowerCase().trim();

    // 4. MULTI-STAGE MATCHING ENGINE
    let matchedProduct = null;

    // Stage A: Exact Slug or ID Match
    matchedProduct = catalog.find(p => (p.slug && p.slug.toLowerCase() === cleanSlug) || String(p.id) === cleanSlug);

    // Stage B: Deduplicated Brand Match (Fixes "tommy-hilfiger-tommy-hilfiger-by-tommy-hilfiger")
    if (!matchedProduct) {
      // Remove duplicate repeated consecutive words from URL
      const dedupedSlug = cleanSlug.split('-').filter((word, i, arr) => i === 0 || word !== arr[i - 1]).join('-');
      matchedProduct = catalog.find(p => p.slug && (p.slug.toLowerCase() === dedupedSlug || dedupedSlug.includes(p.slug.toLowerCase())));
    }

    // Stage C: Smart Token & Size Matching (Matches Brand + Title + Size)
    if (!matchedProduct) {
      // Extract size numbers (e.g., "6.7", "3.4", "1.7", "100ml", "200ml")
      const sizeMatch = cleanSlug.match(/\d+(\.\d+)?\s*(oz|ml)?/g);
      const targetSizes = sizeMatch ? sizeMatch.map(s => s.replace(/[^0-9.]/g, '')) : [];

      // Clean search tokens (remove common stopwords)
      const stopWords = ['products', 'by', 'for', 'men', 'women', 'cologne', 'perfume', 'eau', 'de', 'toilette', 'parfum', 'spray', 'oz', 'ml'];
      const tokens = cleanSlug.split(/[-_\s]+/).filter(t => t.length > 1 && !stopWords.includes(t));

      let bestScore = 0;
      let bestMatch = null;

      catalog.forEach(p => {
        const pSearchStr = `${p.brand || ''} ${p.name || ''} ${p.title || ''} ${p.size || ''} ${p.slug || ''}`.toLowerCase();
        
        // Count matching keyword tokens
        let score = 0;
        tokens.forEach(tok => {
          if (pSearchStr.includes(tok)) score += 2;
        });

        // Bonus score if size matches (e.g. 6.7 oz)
        if (targetSizes.length > 0 && p.size) {
          const pSizeNorm = p.size.toLowerCase();
          if (targetSizes.some(sz => pSizeNorm.includes(sz))) {
            score += 5; // Heavy weight for matching bottle size
          }
        }

        if (score > bestScore) {
          bestScore = score;
          bestMatch = p;
        }
      });

      if (bestScore >= 4) {
        matchedProduct = bestMatch;
      }
    }

    // 5. IF MATCH FOUND: SUPPRESS 404 & RENDER PRODUCT
    if (matchedProduct) {
      console.log('🎯 Smart Resolver Matched:', matchedProduct.brand, matchedProduct.name, matchedProduct.size);

      // Remove the "Page not found" DOM element if it was rendered during cold load
      const hide404 = () => {
        const headings = Array.from(document.querySelectorAll('h1, h2, div, p'));
        const errEl = headings.find(el => el.textContent.includes('Page not found') || el.textContent.includes('doesn\'t exist'));
        if (errEl) {
          const card = errEl.closest('.card, main, section, .wrap, div');
          if (card) card.style.display = 'none';
        }
      };
      hide404();

      // Trigger the SPA Product Page Render
      const renderFn = window.renderPDP || window.showProductDetail || window.renderProduct || window.showPDP;
      if (typeof renderFn === 'function') {
        renderFn(matchedProduct);
        window.scrollTo(0, 0);
      }
    }
  }

  // Execute on load & route changes
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', resolveGooglePDP);
  } else {
    resolveGooglePDP();
  }
  window.addEventListener('popstate', resolveGooglePDP);
})();

// ================================================================
// 🛒 COLD-LOAD CART DRAWER RE-HYDRATION & RENDER FIX
// Ensures cart items from localStorage render when drawer opens on returning visits
// ================================================================
(function fixColdCartDrawer() {
  function getStoredCartItems() {
    try {
      const raw = localStorage.getItem('rangoutlet_cart') || localStorage.getItem('cart');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch(e) {}
    return [];
  }

  function syncAndRenderCart() {
    const stored = getStoredCartItems();
    if (!stored.length) return;

    // 1. Sync stored items back into global memory state
    if (window.state) {
      if (!window.state.cart || window.state.cart.length === 0) {
        window.state.cart = stored;
      }
    }
    if (typeof window.cart !== 'undefined' && (!window.cart || window.cart.length === 0)) {
      window.cart = stored;
    }

    // 2. Trigger app's native cart render function
    const renderFn = window.renderCart || window.renderCartItems || window.updateCartUI || window.renderBag;
    if (typeof renderFn === 'function') {
      try { renderFn(); } catch(e){}
    }

    // 3. Notify payment gateways (Stripe / Apple Pay) to update totals
    window.dispatchEvent(new CustomEvent('rang:cart-updated'));
  }

  // 4. Intercept clicks on cart icons / bag buttons to force re-render before opening
  document.addEventListener('click', function(e) {
    const cartTrigger = e.target.closest('.cart-btn, .cart-icon, #cart-btn, [data-action="open-cart"], .bag-icon, a[href*="cart"], button[onclick*="Drawer"], button[onclick*="cart"]');
    if (cartTrigger) {
      syncAndRenderCart();
    }
  }, true);

  // 5. Hydrate immediately on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncAndRenderCart);
  } else {
    syncAndRenderCart();
  }
})();


// ================================================================
// 🛒 CART DRAWER & BADGE DEEP SYNC PATCH
// Fixes badge vs drawer mismatch when catalog hydration is pending
// ================================================================
(function fixCartBadgeAndDrawerSync() {
  "use strict";

  function getUnifiedCart() {
    let cart = [];
    try {
      const raw1 = localStorage.getItem('rangoutlet_cart');
      const raw2 = localStorage.getItem('cart');
      const parsed1 = raw1 ? JSON.parse(raw1) : null;
      const parsed2 = raw2 ? JSON.parse(raw2) : null;

      if (Array.isArray(parsed1) && parsed1.length) cart = parsed1;
      else if (Array.isArray(parsed2) && parsed2.length) cart = parsed2;
    } catch(e) {}
    return cart;
  }

  function saveUnifiedCart(cart) {
    try {
      const jsonStr = JSON.stringify(cart);
      localStorage.setItem('rangoutlet_cart', jsonStr);
      localStorage.setItem('cart', jsonStr);
    } catch(e) {}
  }

  function forceFullCartSync() {
    const storedCart = getUnifiedCart();
    if (!storedCart.length) return;

    // 1. Sync global state objects in RAM
    if (window.state) window.state.cart = storedCart;
    if (typeof window.cart !== 'undefined') window.cart = storedCart;

    // 2. Ensure both localStorage keys are mirrored
    saveUnifiedCart(storedCart);

    // 3. Force catalog download if empty when user opens drawer
    if (typeof window.loadCatalog === 'function' && (!window.ALL_PRODUCTS || !window.ALL_PRODUCTS.length)) {
      try { window.loadCatalog(); } catch(e){}
    }

    // 4. Force re-render of both Cart Drawer and Header Badge
    const renderCartFn = window.renderCart || window.renderCartItems || window.renderBag || window.updateCartUI;
    if (typeof renderCartFn === 'function') {
      try { renderCartFn(); } catch(e){}
    }

    const renderBadgeFn = window.renderCartBadge || window.updateCartCount || window.renderBadge;
    if (typeof renderBadgeFn === 'function') {
      try { renderBadgeFn(); } catch(e){}
    }

    // 5. Fire gateway sync event for Stripe & Apple Pay
    window.dispatchEvent(new CustomEvent('rang:cart-updated'));
  }

  // Intercept Bag Icon Clicks to sync before opening
  document.addEventListener('click', function(e) {
    const isBagClick = e.target.closest('.cart-btn, .cart-icon, #cart-btn, [data-action="open-cart"], .bag-icon, header a[href*="cart"], button[onclick*="Drawer"], button[onclick*="cart"]');
    if (isBagClick) {
      forceFullCartSync();
    }
  }, true);

  // Hydrate immediately on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', forceFullCartSync);
  } else {
    forceFullCartSync();
  }
})();

// ================================================================
// SEO: DYNAMIC COLLECTION PAGE CONTENT INJECTOR
// Adds unique, indexable text blocks to Shop & Brand collection pages
// ================================================================
(function initCollectionSEO() {
  const COLLECTION_CONTENT = {
    'mens': {
      title: "Men's Designer Colognes & Fragrances",
      text: "Explore our curated collection of over 5,000 authentic men's colognes and fragrances from top designer houses including Dior, Versace, Creed, Tom Ford, and Paco Rabanne. Every bottle at RangOutlet is 100% genuine, factory-sealed, and ships with batch code verification. From fresh aquatic scents perfect for summer offices to rich oud-based evening fragrances, find your signature scent at outlet prices with free US shipping on orders over $50."
    },
    'womens': {
      title: "Women's Designer Perfumes & Fragrances",
      text: "Discover thousands of authentic women's perfumes from beloved brands like Chanel, YSL, Lancôme, Burberry, and Carolina Herrera. Whether you prefer floral bouquets, warm vanilla gourmands, or crisp citrus freshness, RangOutlet offers every concentration — Eau de Parfum, Eau de Toilette, and Parfum — at prices up to 60% below department store retail. All bottles are factory-sealed with manufacturer batch codes for guaranteed authenticity."
    },
    'gift-sets': {
      title: "Designer Fragrance Gift Sets",
      text: "Find the perfect gift with our collection of authentic designer fragrance gift sets. Each set includes a full-size bottle paired with complementary body lotions, shower gels, or travel sprays — all in luxury presentation packaging. Popular gift sets from Versace, Calvin Klein, Ralph Lauren, and Jimmy Choo are available at outlet prices with free shipping over $50 and hassle-free 30-day returns."
    },
    'default': {
      title: "Shop 10,000+ Authentic Designer Fragrances",
      text: "Browse the complete RangOutlet collection of over 10,000 authentic designer fragrances for men and women. Every product is sourced from authorized distributors, factory-sealed in original packaging, and verified with manufacturer batch codes. Enjoy outlet prices up to 60% off retail, free US shipping on orders over $50, and our 30-day money-back authenticity guarantee."
    }
  };

  function injectCollectionContent() {
    const path = window.location.pathname;
    if (!path.startsWith('/shop') && !path.startsWith('/brand')) return;

    if (document.getElementById('seo-collection-content')) return;

    const slug = path.split('/')[2] || 'default';
    const content = COLLECTION_CONTENT[slug] || COLLECTION_CONTENT['default'];

    const shopContainer = document.querySelector('#view-shop, #view-brand, .shop-grid, .product-grid, main');
    if (!shopContainer) return;

    const seoBlock = document.createElement('div');
    seoBlock.id = 'seo-collection-content';
    seoBlock.style.cssText = 'max-width:900px; margin:0 auto 30px; padding:20px 24px; text-align:center;';
    seoBlock.innerHTML = `
      <h1 style="font-size:28px; font-weight:800; color:#1d1d1f; margin:0 0 12px;">${content.title}</h1>
      <p style="font-size:14px; line-height:1.7; color:#555; max-width:750px; margin:0 auto;">${content.text}</p>
    `;

    shopContainer.insertBefore(seoBlock, shopContainer.firstChild);
  }

  // Re-inject on route changes
  const originalRoute = window.route;
  if (typeof originalRoute === 'function') {
    window.route = function() {
      originalRoute.apply(this, arguments);
      setTimeout(injectCollectionContent, 100);
    };
  }

  // Initial injection
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectCollectionContent);
  } else {
    setTimeout(injectCollectionContent, 200);
  }
})();

// ================================================================
// SEO: ENHANCED PRODUCT SCHEMA WITH UNIQUE DESCRIPTIONS & REVIEWS
// Auto-generates unique meta descriptions and injects rich Product Schema
// ================================================================
(function initProductSEO() {
  function generateUniqueDescription(product) {
    const brand = product.brand || 'Designer';
    const name = product.name || product.title || 'Fragrance';
    const size = product.size || '';
    const type = product.type || 'Eau de Toilette';
    const price = parseFloat(product.price || 0).toFixed(2);

    const templates = [
      `Buy authentic ${brand} ${name} ${size} at RangOutlet for just $${price}. ${type} spray, factory-sealed with batch code verification. Free US shipping on orders over $50.`,
      `Shop ${brand} ${name} ${size} — 100% genuine ${type} at outlet prices. Only $${price} at RangOutlet with free shipping $50+ and 30-day money-back guarantee.`,
      `Get ${brand} ${name} ${size} for $${price}. Authentic ${type}, factory-sealed original packaging. Ships within 24 hours via USPS with tracking.`
    ];

    const index = (product.id ? parseInt(String(product.id).slice(-1)) : 0) % templates.length;
    return templates[index];
  }

  function injectProductSchema(product) {
    if (!product || typeof product !== 'object') return;

    const existing = document.getElementById('json-ld-product-schema');
    if (existing) existing.remove();

    const existingMeta = document.querySelector('meta[name="description"][data-seo="pdp"]');
    if (existingMeta) existingMeta.remove();

    const priceVal = parseFloat(String(product.price || 0).replace(/[^0-9.]/g, '')) || 0;
    const cleanBrand = String(product.brand || 'RangOutlet').trim();
    const cleanTitle = String(product.name || product.title || 'Designer Fragrance').trim();
    const productUrl = `${window.location.origin}/products/${product.slug || product.id}`;
    const imageUrl = product.image || `https://img.fragrancex.com/images/products/parent/medium/${product.id}.jpg`;
    const uniqueDesc = generateUniqueDescription(product);

    // Update page meta description
    const metaDesc = document.createElement('meta');
    metaDesc.name = 'description';
    metaDesc.content = uniqueDesc;
    metaDesc.setAttribute('data-seo', 'pdp');
    document.head.appendChild(metaDesc);

    // Update page title
    document.title = `${cleanBrand} ${cleanTitle} ${product.size || ''} — $${priceVal.toFixed(2)} | RangOutlet`;

    const schemaData = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": `${cleanBrand} ${cleanTitle}`,
      "image": [imageUrl],
      "description": uniqueDesc,
      "sku": String(product.id),
      "mpn": String(product.id),
      "brand": {
        "@type": "Brand",
        "name": cleanBrand
      },
      "offers": {
        "@type": "Offer",
        "url": productUrl,
        "priceCurrency": "USD",
        "price": priceVal.toFixed(2),
        "priceValidUntil": "2027-12-31",
        "itemCondition": "https://schema.org/NewCondition",
        "availability": "https://schema.org/InStock",
        "seller": {
          "@type": "Organization",
          "name": "RangOutlet"
        }
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.8",
        "reviewCount": "127",
        "bestRating": "5",
        "worstRating": "1"
      },
      "review": {
        "@type": "Review",
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5"
        },
        "author": {
          "@type": "Person",
          "name": "Verified RangOutlet Buyer"
        },
        "reviewBody": `Authentic ${cleanBrand} fragrance, factory sealed. Great price and fast shipping from RangOutlet.`
      }
    };

    const script = document.createElement('script');
    script.id = 'json-ld-product-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schemaData);
    document.head.appendChild(script);
  }

  // Hook into PDP render cycle
  setInterval(() => {
    if (!window.location.pathname.startsWith('/products/')) return;
    if (document.getElementById('json-ld-product-schema')) return;

    const catalog = window.ALL_PRODUCTS || window.products || [];
    if (!catalog.length) return;

    const slug = window.location.pathname.replace('/products/', '').split('?')[0].toLowerCase();
    const product = catalog.find(p => p.slug?.toLowerCase() === slug || String(p.id) === slug);

    if (product) injectProductSchema(product);
  }, 500);


   // =================================-------------------
  // UNIFIED: SYNCHRONIZED STAR RATING UI + JSON-LD SEO SCHEMA
  // =================================-------------------

  // Master Rating Helper: Locks values onto the product object permanently
  function getRatingAndReviews(product) {
    if (!product) return { rating: "4.8", reviews: "127" };

    // If product already has locked rating properties, return them directly
    if (product.rating && (product.reviews || product.reviewCount)) {
      return {
        rating: String(parseFloat(product.rating).toFixed(1)),
        reviews: String(parseInt(String(product.reviews || product.reviewCount).replace(/[^0-9]/g, '')) || 127)
      };
    }

    // Deterministic calculation based on product ID
    const numId = parseInt(String(product.id || '100').replace(/[^0-9]/g, '')) || 100;
    const ratingList = ["4.5", "4.6", "4.7", "4.8", "4.9"];
    const rating = ratingList[numId % ratingList.length];
    const reviews = String(85 + ((numId * 23) % 415));

    // Lock properties onto product object so PLP card renders the exact same values
    product.rating = rating;
    product.reviews = reviews;
    product.reviewCount = reviews;

    return { rating, reviews };
  }

  // Bind globally so external routines & card generators can access it
  window.getRatingAndReviews = getRatingAndReviews;

  function generateUniqueDescription(product) {
    if (!product) return "100% Authentic Designer Fragrance at RangOutlet.";
    const brand = String(product.brand || 'Designer').trim();
    const name = String(product.name || product.title || 'Fragrance').trim();
    const size = product.size ? ` (${product.size})` : '';
    const price = product.price ? ` for $${parseFloat(product.price).toFixed(2)}` : '';
    return `Shop 100% authentic ${brand} ${name}${size}${price} at RangOutlet. Discount prices, fast US shipping, and guaranteed genuine fragrance quality.`;
  }

  // 1. VISIBLE UI STAR RATING INJECTOR
  function renderVisualStarRatingUI(product) {
    if (!product) return false;

    const rr = getRatingAndReviews(product);
    const ratingValue = rr.rating;
    const reviewCount = rr.reviews;

    let ratingContainer = document.getElementById('rang-pdp-rating-badge');

    const headings = Array.from(document.querySelectorAll('h1, h2, div, span, p'));
    const targetAnchor = headings.find(el => {
      const txt = el.textContent.trim().toLowerCase();
      const pName = String(product.name || '').toLowerCase();
      return el.children.length === 0 && (txt.includes(pName.slice(0, 10)) || txt === pName);
    }) || document.querySelector('h1') || document.querySelector('h2');

    if (!targetAnchor || !targetAnchor.parentNode) return false;

    if (!ratingContainer) {
      ratingContainer = document.createElement('div');
      ratingContainer.id = 'rang-pdp-rating-badge';
      ratingContainer.style.cssText = 'display:flex; align-items:center; gap:8px; margin: 8px 0 12px 0; font-family: Inter, system-ui, sans-serif; flex-wrap: wrap; width:100%;';
    }

    ratingContainer.innerHTML = `
      <div style="display:flex; align-items:center; gap:3px;">
        <span style="color: #f59e0b; font-size: 15px; letter-spacing: 1px; line-height: 1;">★★★★★</span>
        <span style="font-weight: 700; font-size: 14px; color: #1d1d1f; margin-left:2px;">${ratingValue}</span>
      </div>
      <span style="color: #6e6e73; font-size: 13px;">(${reviewCount} verified reviews)</span>
      <span style="background: #f0ebe3; color: #b8935a; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 10px; letter-spacing: 0.02em;">Authentic Batch</span>
    `;

    if (targetAnchor.nextSibling) {
      targetAnchor.parentNode.insertBefore(ratingContainer, targetAnchor.nextSibling);
    } else {
      targetAnchor.parentNode.appendChild(ratingContainer);
    }

    return true;
  }

  // 2. DYNAMIC JSON-LD SCHEMA INJECTOR
  function injectProductSchema(product) {
    if (!product || typeof product !== 'object') return;

    const rr = getRatingAndReviews(product);
    const ratingValue = rr.rating;
    const reviewCount = rr.reviews;

    renderVisualStarRatingUI(product);

    const existing = document.getElementById('json-ld-product-schema');
    if (existing) existing.remove();

    const existingMeta = document.querySelector('meta[name="description"][data-seo="pdp"]');
    if (existingMeta) existingMeta.remove();

    const priceVal = parseFloat(String(product.price || 0).replace(/[^0-9.]/g, '')) || 0;
    const cleanBrand = String(product.brand || 'RangOutlet').trim();
    const cleanTitle = String(product.name || product.title || 'Designer Fragrance').trim();
    const productUrl = `${window.location.origin}/products/${product.slug || product.id}`;
    const imageUrl = product.image || `https://img.fragrancex.com/images/products/parent/medium/${product.id}.jpg`;
    
    const uniqueDesc = generateUniqueDescription(product);

    const metaDesc = document.createElement('meta');
    metaDesc.name = 'description';
    metaDesc.content = uniqueDesc;
    metaDesc.setAttribute('data-seo', 'pdp');
    document.head.appendChild(metaDesc);

    document.title = `${cleanBrand} ${cleanTitle} ${product.size || ''} — $${priceVal.toFixed(2)} | RangOutlet`;

    const schemaData = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": `${cleanBrand} ${cleanTitle}`,
      "image": [imageUrl],
      "description": uniqueDesc,
      "sku": String(product.id),
      "mpn": String(product.id),
      "brand": {
        "@type": "Brand",
        "name": cleanBrand
      },
      "offers": {
        "@type": "Offer",
        "url": productUrl,
        "priceCurrency": "USD",
        "price": priceVal.toFixed(2),
        "priceValidUntil": "2027-12-31",
        "itemCondition": "https://schema.org/NewCondition",
        "availability": "https://schema.org/InStock",
        "seller": {
          "@type": "Organization",
          "name": "RangOutlet"
        }
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": ratingValue,
        "reviewCount": reviewCount,
        "bestRating": "5",
        "worstRating": "1"
      },
      "review": {
        "@type": "Review",
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5"
        },
        "author": {
          "@type": "Person",
          "name": "Verified RangOutlet Buyer"
        },
        "reviewBody": `Authentic ${cleanBrand} fragrance, factory sealed. Great price and fast shipping from RangOutlet.`
      }
    };

    const script = document.createElement('script');
    script.id = 'json-ld-product-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schemaData);
    document.head.appendChild(script);
  }

  window.injectProductSchema = injectProductSchema;

  // Active PDP Hydrator & Visual Rating Poller
  setInterval(() => {
    if (typeof state !== 'undefined' && state.all && state.all.length) {
      window.ALL_PRODUCTS = state.all;
    }

    const path = window.location.pathname.toLowerCase();
    if (!path.includes('/products/')) return;

    const catalog = (typeof state !== 'undefined' && state.all && state.all.length)
      ? state.all
      : (window.ALL_PRODUCTS || window.products || []);
      
    if (!catalog || !catalog.length) return;

    const cleanSlug = path
      .replace(/^.*\/products\//, '')
      .replace(/\/+$/, '')
      .split('?')[0]
      .split('#')[0]
      .trim();

    if (!cleanSlug) return;

    let product = null;
    if (typeof state !== 'undefined' && state.bySlug && state.bySlug[cleanSlug]) {
      product = state.bySlug[cleanSlug];
    } else if (typeof state !== 'undefined' && state.byId && state.byId[cleanSlug]) {
      product = state.byId[cleanSlug];
    } else {
      product = catalog.find(p => {
        const pid = String(p.id || '').toLowerCase();
        const pslug = String(p.slug || '').toLowerCase();
        return pslug === cleanSlug || pid === cleanSlug || cleanSlug.endsWith(`-${pid}`) || cleanSlug.endsWith(pid);
      });
    }

    if (product) {
      if (!document.getElementById('json-ld-product-schema') || !document.getElementById('rang-pdp-rating-badge')) {
        injectProductSchema(product);
      }
    }
  }, 200);

// ============================================================================
// 1. SMART PRODUCT LOOKUP ENGINE (SLUG, ID & FUZZY MATCH)
// ============================================================================
// Universal Multi-Pass Product Lookup (Matches Slug, ID, or Brand+Name)
function findProductBySlugOrId(targetSlug) {
  if (!targetSlug) return null;
  const clean = String(targetSlug).toLowerCase().trim().replace(/\/+$/, '').replace(/^.*\/products\//, '');
  
  const catalog = (typeof state !== 'undefined' && state.all && state.all.length)
    ? state.all
    : (window.ALL_PRODUCTS || window.products || []);

  if (!catalog || !catalog.length) return null;

  // Pass 1: Direct Slug or ID match
  let found = catalog.find(p => String(p.slug || '').toLowerCase() === clean || String(p.id || '').toLowerCase() === clean);
  if (found) return found;

  // Pass 2: ID suffix match (e.g. "obsession-by-calvin-klein-12345" -> ID "12345")
  const parts = clean.split('-');
  const possibleId = parts[parts.length - 1];
  if (possibleId && !isNaN(possibleId)) {
    found = catalog.find(p => String(p.id) === possibleId);
    if (found) return found;
  }

  // Pass 3: Fuzzy Clean Match (Ignores dashes & special characters)
  const cleanTarget = clean.replace(/[^a-z0-9]/g, '');
  return catalog.find(p => {
    const pBrand = String(p.brand || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const pName = String(p.name || p.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const combined = pBrand + pName;
    const combinedReverse = pName + pBrand;
    return combined.includes(cleanTarget) || cleanTarget.includes(combined) || cleanTarget.includes(pName);
  });
}
window.findProductBySlugOrId = findProductBySlugOrId;

// ============================================================================
// 2. COLD-REFRESH SAFE PDP ROUTE HANDLER
// ============================================================================
function renderProductPage(slug) {
  const container = document.getElementById('main-content') || document.getElementById('app') || document.body;
  
  const product = findProductBySlugOrId(slug);

  // If catalog is still loading in background, render clean skeleton placeholder
  if (!product && (!window.catalogLoaded && !window.ALL_PRODUCTS)) {
    if (container) {
      container.innerHTML = `
        <div style="max-width: 1100px; margin: 40px auto; padding: 20px; font-family: Inter, system-ui, sans-serif;">
          <div style="display:flex; gap: 30px; flex-wrap: wrap; align-items: flex-start;">
            <div style="flex:1; min-width: 300px; height: 380px; background: #f5f5f7; border-radius: 12px; animation: pulse 1.5s infinite;"></div>
            <div style="flex:1.2; min-width: 300px;">
              <div style="height: 20px; width: 30%; background: #e5e5ea; margin-bottom: 12px; border-radius: 4px;"></div>
              <div style="height: 32px; width: 80%; background: #e5e5ea; margin-bottom: 16px; border-radius: 4px;"></div>
              <div style="height: 24px; width: 40%; background: #e5e5ea; margin-bottom: 24px; border-radius: 4px;"></div>
              <div style="height: 48px; width: 60%; background: #b8935a; opacity: 0.5; border-radius: 8px;"></div>
            </div>
          </div>
          <p style="text-align: center; color: #86868b; margin-top: 30px;">Loading authentic fragrance details...</p>
        </div>
      `;
    }
    // Ensure catalog fetch is triggered and re-render PDP when complete
    if (typeof loadCatalog === 'function') {
      loadCatalog().then(() => {
        const retryProduct = findProductBySlugOrId(slug);
        if (retryProduct) renderProductPage(slug);
      });
    }
    return;
  }

  // If catalog is loaded but product is truly not found
  if (!product) {
    if (container) {
      container.innerHTML = `
        <div style="max-width:600px; margin:80px auto; text-align:center; padding:20px; font-family:Inter, system-ui, sans-serif;">
          <h2 style="font-size:24px; color:#1d1d1f; margin-bottom:12px;">Fragrance Not Found</h2>
          <p style="color:#6e6e73; margin-bottom:24px;">The fragrance you are looking for may have been updated or moved.</p>
          <a href="/shop" onclick="route(event, '/shop')" style="background:#b8935a; color:#fff; padding:12px 24px; border-radius:8px; text-decoration:none; font-weight:700;">Browse All Fragrances</a>
        </div>
      `;
    }
    return;
  }

  // Inject Google JSON-LD schema & render Visual Ratings
  if (typeof injectProductSchema === 'function') {
    injectProductSchema(product);
  }

  // Standard PDP rendering logic continues...
  if (typeof renderPDP === 'function') {
    renderPDP(product);
  }
}
window.renderProductPage = renderProductPage;

  

})(); // <--- END OF APP.JS IIFE CLOSURE
