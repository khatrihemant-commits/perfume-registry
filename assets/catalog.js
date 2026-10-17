// ============================================================================
// catalog-v2.js — Constants, State, Catalog, Rendering (literal split from app.js)
// ============================================================================

window.SITE_URL = 'https://www.rangoutlet.com';
window.ORDER_WEBHOOK_URL = 'https://orders-api.khatrihemant.workers.dev/api/orders';
window.NEWSLETTER_API = 'https://orders-api.khatrihemant.workers.dev/api/newsletter';
window.FREE_SHIP_THRESHOLD = 50;
window.FLAT_SHIPPING = 7.95;
window.PAGE_SIZE = 24;

const SITE_URL = window.SITE_URL;
const ORDER_WEBHOOK_URL = window.ORDER_WEBHOOK_URL;
const NEWSLETTER_API = window.NEWSLETTER_API;
const FREE_SHIP_THRESHOLD = window.FREE_SHIP_THRESHOLD;
const FLAT_SHIPPING = window.FLAT_SHIPPING;
const PAGE_SIZE = window.PAGE_SIZE;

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

  if (cleanPath.startsWith('/guides/')) {
    const guideSlug = cleanPath.replace('/guides/', '');
    const guideTitle = guideSlug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    document.title = `${guideTitle} | RangOutlet Guides`;
    return;
  }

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
window.updateRouteSEO = updateRouteSEO;

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}
window.escapeHtml = escapeHtml;

function fmt(n) {
  if (n == null || isNaN(n)) return '$0.00';
  if (typeof n === 'string') n = parseFloat(n.replace(/[^0-9.]/g, '')) || 0;
  return '$' + Number(n).toFixed(2);
}
window.fmt = fmt;

function hashCode(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = ((h<<5)-h) + str.charCodeAt(i), h |= 0;
  return Math.abs(h);
}
window.hashCode = hashCode;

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
window.toast = toast;

const CATEGORY_LABELS = { mens: "Men's", womens: "Women's", unisex: "Unisex", 'gift-sets': "Gift Sets" };
const CATEGORY_PATH = { mens:'mens-cologne', womens:'womens-perfume', unisex:'unisex-fragrances', 'gift-sets':'gift-sets' };
const PATH_CATEGORY = Object.fromEntries(Object.entries(CATEGORY_PATH).map(([k,v]) => [v,k]));
const VIEWS = ['home','shop','product','about','faq','notfound','wishlist','track','privacy','terms','shipping-returns','guides','guide-detail','brand'];
window.CATEGORY_LABELS = CATEGORY_LABELS;
window.CATEGORY_PATH = CATEGORY_PATH;
window.PATH_CATEGORY = PATH_CATEGORY;
window.VIEWS = VIEWS;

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
window.BRAND_HUBS = BRAND_HUBS;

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
window.SCENT_NOTES = SCENT_NOTES;

const CATEGORY_SEO = {
  'mens': { title: "Discount Men's Cologne & Fragrances Sale | RangOutlet", desc: "Shop authentic designer cologne for men at outlet prices. Browse top brands including Versace, Tom Ford, Hugo Boss, and Calvin Klein with free shipping over $50.", heading: "Men's Designer Colognes & Fragrances" },
  'womens': { title: "Discount Women's Perfume & Fragrances | RangOutlet", desc: "Discover luxury women's perfumes at outlet prices. Find top designer scents from Chanel, Yves Saint Laurent, Gucci, and Dolce & Gabbana.", heading: "Women's Designer Perfumes & Fragrances" },
  'unisex': { title: "Unisex Fragrances & Niche Perfumes | RangOutlet", desc: "Browse premium unisex fragrances and niche perfumes at discount outlet prices. Free shipping on orders over $50.", heading: "Unisex & Niche Fragrances" },
  'gift-sets': { title: "Designer Fragrance Gift Sets on Sale | RangOutlet", desc: "Buy authentic perfume and cologne gift sets at outlet prices. Perfect gifts for men and women with free shipping over $50.", heading: "Designer Fragrance Gift Sets" },
  'default': { title: "All Fragrances — Discount Designer Perfume & Cologne | RangOutlet", desc: "Browse over 10,000 authentic designer fragrances at outlet prices. Men's colognes, women's perfumes, and gift sets with free shipping over $50.", heading: "All Fragrances" }
};
window.CATEGORY_SEO = CATEGORY_SEO;

const PROMO_CODES = {
  'BUNDLE5':   { type: 'percent', value: 5, label: '5% Bundle Savings' },
  'WELCOME10': { type: 'percent', value: 10, label: '10% off' },
  'SAVE15':    { type: 'percent', value: 15, label: '15% off' },
  'FREESHIP':  { type: 'freeship', value: 0, label: 'Free shipping' },
  'FLAT20':    { type: 'flat', value: 20, minOrder: 75, label: '$20 off orders $75+' }
};
window.PROMO_CODES = PROMO_CODES;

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
window.trackEvent = trackEvent;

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
window.renderSocialShareBar = renderSocialShareBar;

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
window.buildGuideHtml = buildGuideHtml;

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
window.GUIDES_DATA_RAW = GUIDES_DATA_RAW;
window.GUIDES_DATA = GUIDES_DATA;

const yr = document.getElementById('year');
if (yr) yr.textContent = new Date().getFullYear();

const ANNOUNCE_MESSAGES = [
  "🚚 Free shipping on orders over $50",
  "🎁 Use code WELCOME10 for 10% off your first order",
  "✨ Over 10,000 authentic designer fragrances at outlet prices",
  "💯 100% Authentic — Guaranteed or your money back",
  "🔥 Save up to 60% off original designer retail prices"
];
window.ANNOUNCE_MESSAGES = ANNOUNCE_MESSAGES;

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
window.QUIZ_QUESTIONS = QUIZ_QUESTIONS;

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
window.FALLBACK_SAMPLE = FALLBACK_SAMPLE;

// ⚡ SEED STATE IMMEDIATELY WITH FALLBACK AT 0ms
let state = {
  all: [...FALLBACK_SAMPLE], byId: {}, bySlug: {}, usingFallback: true,
  shop: { category: '', brands: new Set(), notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', query: '', visibleCount: PAGE_SIZE },
  brand: { slug: '', notes: new Set(), priceMin: 0, priceMax: 999999, sort: 'featured', visibleCount: PAGE_SIZE },
  promo: null
};
state.all.forEach(p => { p.slug = p.slug || p.id; state.byId[p.id] = p; state.bySlug[p.slug] = p; });
window.state = state;

function productHasNote(p, noteKey) {
  const note = SCENT_NOTES[noteKey];
  if (!note) return false;
  const haystack = ((p.name || '') + ' ' + (p.desc || '') + ' ' + (p.type || '')).toLowerCase();
  return note.keywords.some(kw => haystack.includes(kw));
}
window.productHasNote = productHasNote;

function productBelongsToBrand(p, brandSlug) {
  const hub = BRAND_HUBS[brandSlug];
  if (!hub) return false;
  const brand = (p.brand || '').toLowerCase();
  return hub.matchers.some(m => brand.includes(m));
}
window.productBelongsToBrand = productBelongsToBrand;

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
window.isWished = isWished;
window.toggleWish = toggleWish;
window.renderWishBadge = renderWishBadge;

// ⚡ FULL CATALOG DEFERRAL & RATING SYSTEM
let catalogLoading = false;
let catalogLoaded = false;
window.catalogLoading = catalogLoading;
window.catalogLoaded = catalogLoaded;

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
        if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
          const parsed = JSON.parse(trimmed);
          const list = Array.isArray(parsed) ? parsed : (parsed.products || parsed.items || []);
          if (list && list.length > 50) {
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
      const rawPrice = parseFloat(p.price) || 0;
      if (rawPrice < 30) {
        p.price = (rawPrice * 1.5).toFixed(2);
      } else {
        p.price = (rawPrice * 1.35).toFixed(2);
      }

      p.slug = p.slug || (p.brand + '-' + p.name + '-' + (p.size || '') + '-' + p.id)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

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

    const rr = window.getRatingAndReviews(p);
    const starGraphics = window.renderStarsHtml(rr.rating);

    const wished = typeof isWished === 'function' ? isWished(id) : false;

    const imgAttr = isFirstCard ? 'loading="eager" fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';

    return `<div class="p-card" data-id="${id}" data-slug="${slug}" role="link" tabindex="0" style="min-width:200px;max-width:240px;background:#fff;border:1px solid #e8e8ed;border-radius:12px;padding:12px;flex:0 0 210px;box-shadow:0 2px 8px rgba(0,0,0,0.04);position:relative;display:flex;flex-direction:column;justify-content:space-between;">
      <button class="wish-btn ${wished ? 'active' : ''}" data-wish="${id}" aria-label="Save to wishlist" style="position:absolute;top:10px;right:10px;background:rgba(255,255,255,0.85);border:0;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:2;">
        <svg viewBox="0 0 24 24" stroke-width="2" style="width:18px;height:18px;stroke:#666;fill:${wished ? '#b8935a' : 'none'}"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.6Z"/></svg>
      </button>
      <div class="thumb" style="height:180px;display:flex;align-items:center;justify-content:center;overflow:hidden;margin-bottom:10px;background:#faf6ee;border-radius:8px;">
        <img src="${image}" alt="${name}" ${imgAttr} width="200" height="180" style="max-width:100%;max-height:100%;object-fit:contain;" onerror="if(window.__svgPh) this.parentElement.innerHTML=window.__svgPh();">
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
window.wireCardEvents = wireCardEvents;

function observeFades(){ document.querySelectorAll('.fade-up').forEach(el => el.classList.add('in')); }
window.observeFades = observeFades;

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
window.initAnnounceRotator = initAnnounceRotator;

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
window.initSocialProofToaster = initSocialProofToaster;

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
window.initQuiz = initQuiz;

function renderHomeGuides() {
  const section = document.getElementById('homeGuidesSection');
  const grid = document.getElementById('homeGuidesGrid');
  if (!section || !grid) return;
  const guides = Object.values(GUIDES_DATA).slice(0, 6);
  grid.innerHTML = guides.map(g => `<article class="guide-card" style="background:#fff;border:1px solid #eee;border-radius:12px;overflow:hidden;cursor:pointer;" onclick="window.__goGuide('${g.slug}')"><div style="height:140px;background:linear-gradient(135deg,#b8935a 0%, #8b6b3f 100%);display:flex;align-items:center;justify-content:center;color:#fff;font-size:2.5em;">📖</div><div style="padding:16px;"><span style="font-size:10px;color:#b8935a;text-transform:uppercase;letter-spacing:1px;font-weight:600;">${g.category || 'Guide'}</span><h3 style="margin:6px 0;font-size:1em;line-height:1.3;color:#222;">${g.title}</h3><div style="color:#999;font-size:12px;margin-top:8px;">${g.readTime || '5 min read'}</div></div></article>`).join('');
  section.style.display = 'block';
}
window.renderHomeGuides = renderHomeGuides;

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
window.renderFrequentlyBoughtTogether = renderFrequentlyBoughtTogether;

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
window.renderHome = renderHome;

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
window.updateCategorySEO = updateCategorySEO;

function updateCategoryBreadcrumbSchema(catKey) {
  let script = document.getElementById('ldCategoryBreadcrumb');
  if (!script) { script = document.createElement('script'); script.id = 'ldCategoryBreadcrumb'; script.type = 'application/ld+json'; document.head.appendChild(script); }
  const items = [{ "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL }, { "@type": "ListItem", "position": 2, "name": "Shop", "item": `${SITE_URL}/shop` }];
  if (catKey && CATEGORY_PATH[catKey]) items.push({ "@type": "ListItem", "position": 3, "name": CATEGORY_LABELS[catKey] || catKey, "item": `${SITE_URL}/shop/${CATEGORY_PATH[catKey]}` });
  script.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items });
}
window.updateCategoryBreadcrumbSchema = updateCategoryBreadcrumbSchema;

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
window.shopFilteredList = shopFilteredList;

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
window.populateShopFilters = populateShopFilters;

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
window.renderShop = renderShop;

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
window.brandFilteredList = brandFilteredList;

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
window.updateBrandSEO = updateBrandSEO;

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
window.renderBrandHub = renderBrandHub;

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
window.renderBrandGrid = renderBrandGrid;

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
window.renderWishlistPage = renderWishlistPage;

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
window.renderGuidesIndex = renderGuidesIndex;

function injectGuidesIndexSchema() {
  let script = document.getElementById('ldGuides');
  if (!script) { script = document.createElement('script'); script.id = 'ldGuides'; script.type = 'application/ld+json'; document.head.appendChild(script); }
  script.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "CollectionPage", "name": "Fragrance Buying Guides", "url": `${SITE_URL}/guides`, "hasPart": Object.values(GUIDES_DATA).map(g => ({ "@type": "BlogPosting", "headline": g.title, "url": `${SITE_URL}/guides/${g.slug}`, "datePublished": g.publishDate, "author": { "@type": "Organization", "name": g.author } })) });
}
window.injectGuidesIndexSchema = injectGuidesIndexSchema;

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
window.renderGuideDetail = renderGuideDetail;

function injectGuideSchema(guide) {
  let script = document.getElementById('ldGuideDetail');
  if (!script) { script = document.createElement('script'); script.id = 'ldGuideDetail'; script.type = 'application/ld+json'; document.head.appendChild(script); }
  script.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": [
    { "@type": "BlogPosting", "@id": `${SITE_URL}/guides/${guide.slug}#article`, "headline": guide.title, "description": guide.metaDescription, "datePublished": guide.publishDate, "dateModified": guide.modifiedDate, "author": { "@type": "Organization", "name": guide.author, "url": SITE_URL }, "publisher": { "@type": "Organization", "name": "RangOutlet", "url": SITE_URL } },
    { "@type": "BreadcrumbList", "itemListElement": [{ "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL }, { "@type": "ListItem", "position": 2, "name": "Guides", "item": `${SITE_URL}/guides` }, { "@type": "ListItem", "position": 3, "name": guide.title, "item": `${SITE_URL}/guides/${guide.slug}` }] }
  ]});
}
window.injectGuideSchema = injectGuideSchema;

function clearGuideSchema() {
  const detail = document.getElementById('ldGuideDetail'); if (detail) detail.remove();
  const index = document.getElementById('ldGuides'); if (index) index.remove();
}
window.clearGuideSchema = clearGuideSchema;

function clearBrandSchema() {
  const bc = document.getElementById('ldBrandBreadcrumb'); if (bc) bc.remove();
}
window.clearBrandSchema = clearBrandSchema;

window.__goGuide = function(slug) { go('/guides/' + slug); };
