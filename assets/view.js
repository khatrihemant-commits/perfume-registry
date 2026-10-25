// ============================================================
// view.js — Product Cards, Render Functions, Quiz, Universal Brand & Slug Resolver (v3.22)
// LOAD ORDER: 3rd (depends on config.js + core.js)
// MERGED: v3.17 variantLabel + v3.18 DOM bloat reduction + v3.19 fuzzy slug
//       + v3.20 guides/PDP + v3.21 agentic a11y + v3.22 parameter stripping & brand aliases
// ============================================================

(function () {
  "use strict";

  const SITE_URL = window.SITE_URL || 'https://www.perfumeregistry.com';
  const PAGE_SIZE = window.PAGE_SIZE || 24;
  const CATEGORY_LABELS = window.CATEGORY_LABELS || {};
  const CATEGORY_PATH = window.CATEGORY_PATH || {};
  const CATEGORY_SEO = window.CATEGORY_SEO || {};
  const BRAND_HUBS = window.BRAND_HUBS || {};
  const SCENT_NOTES = window.SCENT_NOTES || {};
  const ANNOUNCE_MESSAGES = window.ANNOUNCE_MESSAGES || [];
  const SOCIAL_PROOF_NAMES = window.SOCIAL_PROOF_NAMES || [];
  const SOCIAL_PROOF_CITIES = window.SOCIAL_PROOF_CITIES || [];
  const SOCIAL_PROOF_TIMES = window.SOCIAL_PROOF_TIMES || [];
  const QUIZ_QUESTIONS = window.QUIZ_QUESTIONS || [];

  // WCAG AA-safe text tokens (light backgrounds)
  const C = {
    text: '#1d1d1f',
    body: '#2c2c2e',
    muted: '#3a3a3c',
    faint: '#3a3a3c',
    gold: '#8b6b3f',
    goldBright: '#b8935a',
    border: '#e8e8ed',
    cream: '#faf6ee',
    ok: '#1b7f3a',
    err: '#b00020'
  };

  const PRIMARY_HOME_TITLE = "PerfumeRegistry | Authentic Luxury Fragrances & Perfumes Outlet";

  function setDocumentTitle(title) {
    document.title = title || PRIMARY_HOME_TITLE;
  }
  window.setDocumentTitle = setDocumentTitle;

  // Universal Parameter & Route Sanitizer
  window.sanitizeSlug = function(slug) {
    if (!slug) return '';
    return String(slug)
      .split('?')[0]
      .split('#')[0]
      .toLowerCase()
      .replace(/^\/brand\//, '')
      .replace(/^\/products\//, '')
      .replace(/^\/guides\//, '')
      .replace(/\/$/, '')
      .trim();
  };

  // Brand Name & Alias Mapping
  const BRAND_ALIASES = {
    'ysl': ['yves saint laurent', 'ysl', 'saint laurent'],
    'yves-saint-laurent': ['yves saint laurent', 'ysl', 'saint laurent'],
    'mfk': ['maison francis kurkdjian', 'francis kurkdjian', 'mfk'],
    'maison-francis-kurkdjian': ['maison francis kurkdjian', 'francis kurkdjian', 'mfk'],
    'parfums-de-marly': ['parfums de marly', 'marly', 'de marly'],
    'dolce-and-gabbana': ['dolce', 'gabbana', 'd&g', 'dolce & gabbana', 'dolce and gabbana'],
    'd-and-g': ['dolce', 'gabbana', 'd&g', 'dolce & gabbana', 'dolce and gabbana']
  };
  window.BRAND_ALIASES = BRAND_ALIASES;

  window.productBelongsToBrand = function(product, brandSlug) {
    if (!product || !product.brand) return false;
    const cleanSlug = window.sanitizeSlug(brandSlug);
    const productBrand = String(product.brand).toLowerCase();

    const aliases = BRAND_ALIASES[cleanSlug];
    if (aliases && aliases.some(alias => productBrand.includes(alias))) return true;

    const hub = BRAND_HUBS[cleanSlug];
    if (hub && hub.matchers && hub.matchers.some(m => productBrand.includes(m.toLowerCase()))) return true;

    const slugWords = cleanSlug.replace(/-/g, ' ');
    const cleanProductBrand = productBrand.replace(/[^a-z0-9]/g, '');
    const cleanSlugBrand = cleanSlug.replace(/[^a-z0-9]/g, '');

    return productBrand.includes(slugWords) || cleanProductBrand.includes(cleanSlugBrand) || cleanSlugBrand.includes(cleanProductBrand);
  };

  const DEFAULT_GUIDES_DATA = {
    'best-office-colognes-for-men': {
      slug: 'best-office-colognes-for-men',
      title: 'Best Office Colognes for Men (2025 Professional Fragrance Guide)',
      category: 'Buying Guide',
      author: 'PerfumeRegistry Fragrance Experts',
      publishDate: '2025-01-15',
      modifiedDate: '2025-03-20',
      readTime: '6 min read',
      metaDescription: 'Discover subtle, long-lasting office colognes for men. Featuring Bleus, subtle woods, and clean citrus scents perfect for workplace settings with verified batch codes.',
      excerpt: 'Selecting the ideal workplace fragrance requires balancing longevity with sillage. Subtle scents offer sophisticated notes without overpowering colleagues.',
      featuredSkus: [],
      content: `
        <div style="max-width:900px;margin:0 auto;padding:40px 20px;">
          <nav aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:${C.muted};">
            <a href="/" style="color:${C.goldBright};">Home</a> / <a href="/guides" style="color:${C.goldBright};">Guides</a> / <span>Best Office Colognes for Men</span>
          </nav>
          <h1 style="font-size:2.4em;margin-bottom:16px;color:${C.text};font-family:serif;">Best Office Colognes for Men (2025 Professional Fragrance Guide)</h1>
          <div style="color:${C.muted};font-size:13px;margin-bottom:24px;">By PerfumeRegistry Fragrance Experts • Updated March 2025 • 6 min read</div>
          <div style="margin-bottom:30px;">
            <img src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=1200&auto=format&fit=crop&q=80" alt="Best Office Colognes for Men Professional Bottle Display" width="1200" height="450" loading="lazy" decoding="async" style="width:100%;max-height:450px;object-fit:cover;border-radius:12px;box-shadow:0 4px 16px rgba(0,0,0,0.08);" />
          </div>
          <p style="font-size:1.15em;line-height:1.7;color:${C.body};font-style:italic;margin-bottom:24px;">Selecting the ideal workplace fragrance requires balancing longevity with sillage. A great office cologne projects clean, professional confidence without overpowering conference rooms or close cubicle environments.</p>
          <div style="font-size:16px;line-height:1.8;color:${C.body};">
            <h2 style="font-size:1.5em;color:${C.text};margin:28px 0 12px;font-family:serif;">1. Prada L'Homme Eau de Toilette</h2>
            <p style="margin-bottom:16px;">Featuring clean iris, neroli, and airy amber, Prada L'Homme is widely regarded by fragrance collectors as the ultimate workplace scent—fresh, crisp, elegant, and entirely non-offensive.</p>
            <h2 style="font-size:1.5em;color:${C.text};margin:28px 0 12px;font-family:serif;">2. Bleu de Chanel Eau de Parfum</h2>
            <p style="margin-bottom:16px;">A versatile masterclass combining fresh Calabrian bergamot, grapefruit, and dry cedarwood notes. Perfect for executive boardrooms, client dinners, and everyday office rotation.</p>
            <h2 style="font-size:1.5em;color:${C.text};margin:28px 0 12px;font-family:serif;">3. Creed Green Irish Tweed</h2>
            <p style="margin-bottom:16px;">Classic, refined, and effortlessly regal. Lemon verbena and peppermint over a bed of ambergris and Florentine iris create a timeless executive impression that lasts 10+ hours.</p>
          </div>
          <div id="guideFeaturedProducts" role="list" style="margin-top:40px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;"></div>
        </div>
      `
    },
    'longest-lasting-summer-perfumes': {
      slug: 'longest-lasting-summer-perfumes',
      title: 'Longest Lasting Summer Perfumes & Fresh Scents',
      category: 'Buying Guide',
      author: 'PerfumeRegistry Fragrance Experts',
      publishDate: '2025-02-01',
      modifiedDate: '2025-03-20',
      readTime: '5 min read',
      metaDescription: 'Explore fresh, high-concentration summer perfumes that withstand heat. Top citrus, aquatic, and solar floral notes with 8+ hour longevity at outlet prices.',
      excerpt: 'Summer heat typically evaporates light citrus notes quickly. High-concentration EDPs and Extraits lock onto skin for all-day warm weather performance.',
      featuredSkus: [],
      content: `
        <div style="max-width:900px;margin:0 auto;padding:40px 20px;">
          <nav aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:${C.muted};">
            <a href="/" style="color:${C.goldBright};">Home</a> / <a href="/guides" style="color:${C.goldBright};">Guides</a> / <span>Longest Lasting Summer Perfumes</span>
          </nav>
          <h1 style="font-size:2.4em;margin-bottom:16px;color:${C.text};font-family:serif;">Longest Lasting Summer Perfumes & Fragrances</h1>
          <div style="color:${C.muted};font-size:13px;margin-bottom:24px;">By PerfumeRegistry Fragrance Experts • Updated March 2025 • 5 min read</div>
          <div style="margin-bottom:30px;">
            <img src="https://images.unsplash.com/photo-1594035910387-fea47794261f?w=1200&auto=format&fit=crop&q=80" alt="Longest Lasting Summer Perfumes Bottle Display" width="1200" height="450" loading="lazy" decoding="async" style="width:100%;max-height:450px;object-fit:cover;border-radius:12px;box-shadow:0 4px 16px rgba(0,0,0,0.08);" />
          </div>
          <p style="font-size:1.15em;line-height:1.7;color:${C.body};font-style:italic;margin-bottom:24px;">High summer temperatures cause light citrus and aquatic notes to evaporate rapidly. To achieve 8+ hour longevity in heat, choose perfumes with resinous base accords and elevated oil concentrations.</p>
          <div style="font-size:16px;line-height:1.8;color:${C.body};">
            <h2 style="font-size:1.5em;color:${C.text};margin:28px 0 12px;font-family:serif;">1. Creed Aventus</h2>
            <p style="margin-bottom:16px;">Birch, blackcurrant, pineapple, and oakmoss create an unbeatable warm-weather signature with incredible projection, endurance, and sillage.</p>
            <h2 style="font-size:1.5em;color:${C.text};margin:28px 0 12px;font-family:serif;">2. Dolce & Gabbana Light Blue Eau Intense</h2>
            <p style="margin-bottom:16px;">Enriched with sea salt, lemon, and amber woods, the Eau Intense formulation locks onto skin for all-day beach and high-heat summer performance.</p>
            <h2 style="font-size:1.5em;color:${C.text};margin:28px 0 12px;font-family:serif;">3. Tom Ford Costa Azzurra</h2>
            <p style="margin-bottom:16px;">Combining salty ocean air with evergreen cypress and warm oak, offering a luxurious Mediterranean summer scent trail that resists heat evaporation.</p>
          </div>
          <div id="guideFeaturedProducts" role="list" style="margin-top:40px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;"></div>
        </div>
      `
    },
    'top-winter-fragrances-for-women': {
      slug: 'top-winter-fragrances-for-women',
      title: 'Top Winter Fragrances for Women: Warm Gourmands & Spices',
      category: 'Buying Guide',
      author: 'PerfumeRegistry Fragrance Experts',
      publishDate: '2025-01-20',
      modifiedDate: '2025-03-20',
      readTime: '5 min read',
      metaDescription: 'Wrap yourself in rich winter perfumes. Discover warm gourmand vanilla, dark amber, and cozy spice scents with luxury batch verification at PerfumeRegistry.',
      excerpt: 'Cold winter air calls for cozy, enveloping accords. Rich gourmands, warm vanilla, dark amber, and oriental spices thrive in low temperatures.',
      featuredSkus: [],
      content: `
        <div style="max-width:900px;margin:0 auto;padding:40px 20px;">
          <nav aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:${C.muted};">
            <a href="/" style="color:${C.goldBright};">Home</a> / <a href="/guides" style="color:${C.goldBright};">Guides</a> / <span>Top Winter Fragrances for Women</span>
          </nav>
          <h1 style="font-size:2.4em;margin-bottom:16px;color:${C.text};font-family:serif;">Best Winter Perfumes for Women: Cozy & Warm Scents</h1>
          <div style="color:${C.muted};font-size:13px;margin-bottom:24px;">By PerfumeRegistry Fragrance Experts • Updated March 2025 • 5 min read</div>
          <div style="margin-bottom:30px;">
            <img src="https://images.unsplash.com/photo-1541643600914-78b084683601?w=1200&auto=format&fit=crop&q=80" alt="Top Winter Perfumes for Women Bottle Display" width="1200" height="450" loading="lazy" decoding="async" style="width:100%;max-height:450px;object-fit:cover;border-radius:12px;box-shadow:0 4px 16px rgba(0,0,0,0.08);" />
          </div>
          <p style="font-size:1.15em;line-height:1.7;color:${C.body};font-style:italic;margin-bottom:24px;">Cold winter air demands rich accord pyramids featuring warm amber, tonka bean, Madagascar vanilla, and spicy cardamom that cut through low temperatures.</p>
          <div style="font-size:16px;line-height:1.8;color:${C.body};">
            <h2 style="font-size:1.5em;color:${C.text};margin:28px 0 12px;font-family:serif;">1. Yves Saint Laurent Black Opium</h2>
            <p style="margin-bottom:16px;">Rich black coffee, warm vanilla, and white flowers form an intoxicating cold-weather perfume ideal for cozy evening wear and winter events.</p>
            <h2 style="font-size:1.5em;color:${C.text};margin:28px 0 12px;font-family:serif;">2. Maison Francis Kurkdjian Baccarat Rouge 540</h2>
            <p style="margin-bottom:16px;">Saffron, jasmine, and cedarwood create an iconic amber floral trail that projects beautifully off winter coats and heavy knits.</p>
            <h2 style="font-size:1.5em;color:${C.text};margin:28px 0 12px;font-family:serif;">3. Tom Ford Black Orchid</h2>
            <p style="margin-bottom:16px;">Dark florals, plum, patchouli, and rich dark chocolate deliver an opulent, long-lasting winter scent statement with 12+ hour sillage.</p>
          </div>
          <div id="guideFeaturedProducts" role="list" style="margin-top:40px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;"></div>
        </div>
      `
    }
  };

  const GUIDES_DATA = Object.assign({}, DEFAULT_GUIDES_DATA, window.GUIDES_DATA || {});
  window.GUIDES_DATA = GUIDES_DATA;

  function enforceSingleH1(preferredH1) {
    setTimeout(() => {
      const h1s = Array.from(document.querySelectorAll('h1'));
      if (h1s.length > 1) {
        h1s.forEach((h1, idx) => {
          if (preferredH1 ? h1 !== preferredH1 : idx > 0) {
            const h2 = document.createElement('h2');
            Array.from(h1.attributes).forEach(attr => h2.setAttribute(attr.name, attr.value));
            h2.innerHTML = h1.innerHTML;
            if (h1.parentNode) h1.parentNode.replaceChild(h2, h1);
          }
        });
      }
    }, 50);
  }
  window.enforceSingleH1 = enforceSingleH1;

  function markAsProductList(el) {
    if (!el) return;
    el.setAttribute('role', 'list');
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', 'Products');
  }

  const BRAND_EDITORIALS = {
    'creed': {
      title: 'Creed Luxury Fragrances & Colognes Outlet',
      heading: 'Authentic Creed Perfumes & Colognes at Outlet Prices',
      text: 'Founded in London in 1760, the House of Creed has crafted hand-blended artisanal fragrances for European monarchies for over two centuries. Renowned for iconic masterworks like Creed Aventus, Silver Mountain Water, Green Irish Tweed, and Millésime Impérial, Creed utilizes rare, natural ingredients harvested across six continents. At PerfumeRegistry, every Creed bottle is 100% genuine, factory-sealed in original luxury packaging, and verified with batch codes etched directly into the glass bottom. Browse our hand-selected Creed inventory available for fast US delivery with free shipping on orders over $50.'
    },
    'tom-ford': {
      title: 'Tom Ford Private Blend & Designer Colognes Outlet',
      heading: 'Authentic Tom Ford Perfumes & Colognes at Outlet Prices',
      text: 'Tom Ford fragrances represent the pinnacle of modern luxury, sensuality, and provocative sophistication. Featuring acclaimed collections such as the Tom Ford Private Blend series—including Black Orchid, Tobacco Vanille, Oud Wood, Lost Cherry, and Tuscan Leather—each scent is engineered using rich amber, rare woods, and exotic spices for exceptional sillage. Sourced directly through verified distribution networks, PerfumeRegistry brings you 100% authentic Tom Ford Eau de Parfum and Eau de Toilette sprays at discounted outlet prices backed by our 30-day money-back guarantee.'
    },
    'chanel': {
      title: 'Chanel Luxury Perfumes & Colognes Outlet',
      heading: 'Authentic Chanel Fragrances at Outlet Prices',
      text: 'Chanel stands as an undisputed titan in French haute parfumerie. From the legendary floral bouquet of Chanel No. 5 to the magnetic aquatic freshness of Bleu de Chanel, Coco Mademoiselle, and the sporty elegance of Allure Homme Sport, Chanel fragrances are crafted with timeless precision in Grasse, France. Every bottle at PerfumeRegistry features factory batch verification, original cellophane seals, and full-volume atomizers. Discover genuine Chanel perfumes at outlet savings with complimentary shipping over $50.'
    },
    'dior': {
      title: 'Christian Dior Designer Fragrances Outlet',
      heading: 'Authentic Dior Colognes & Perfumes at Outlet Prices',
      text: 'Christian Dior fragrances embody French couture glamour and cutting-edge olfactory artistry. Anchored by world-renowned bestsellers like Dior Sauvage, Miss Dior, J\'adore, and Fahrenheit, Dior blends raw Calabrian bergamot, spicy ambroxan, and delicate florals. Sourced from authorized suppliers, PerfumeRegistry offers authentic Dior Eau de Parfum, Parfum, and Eau de Toilette concentrations at outlet pricing with batch code authenticity guaranteed.'
    },
    'versace': {
      title: 'Versace Italian Luxury Fragrances Outlet',
      heading: 'Authentic Versace Perfumes & Colognes at Outlet Prices',
      text: 'Versace fragrances showcase bold Italian glamour, vibrant Mediterranean citrus notes, and sensual woody undertones. Renowned for classics such as Versace Eros, Bright Crystal, Dylan Blue, and Man Au Fraiche, each bottle features signature Medusa iconography and premium glass sculpting. Enjoy factory-sealed, 100% genuine Versace colognes and perfumes at PerfumeRegistry with fast 2-5 day US delivery.'
    },
    'ysl': {
      title: 'Yves Saint Laurent (YSL) Perfumes & Colognes Outlet',
      heading: 'Authentic YSL Designer Fragrances at Outlet Prices',
      text: 'Yves Saint Laurent fragrances balance daring edgy sophistication with sensual refinement. Featuring iconic compositions like YSL Y Eau de Parfum, Black Opium, Libre, and La Nuit de L\'Homme, YSL combines crisp bergamot, rich coffee, and delicate white florals. Sourced with full batch traceability, PerfumeRegistry delivers authentic YSL fragrances at outlet prices with guaranteed fast dispatch.'
    },
    'yves-saint-laurent': {
      title: 'Yves Saint Laurent (YSL) Perfumes & Colognes Outlet',
      heading: 'Authentic YSL Designer Fragrances at Outlet Prices',
      text: 'Yves Saint Laurent fragrances balance daring edgy sophistication with sensual refinement. Featuring iconic compositions like YSL Y Eau de Parfum, Black Opium, Libre, and La Nuit de L\'Homme, YSL combines crisp bergamot, rich coffee, and delicate white florals. Sourced with full batch traceability, PerfumeRegistry delivers authentic YSL fragrances at outlet prices with guaranteed fast dispatch.'
    },
    'maison-francis-kurkdjian': {
      title: 'Maison Francis Kurkdjian Niche Haute Parfumerie Outlet',
      heading: 'Authentic MFK Perfumes at Direct Outlet Prices',
      text: 'Maison Francis Kurkdjian represents contemporary French niche perfumery at its absolute finest. Master perfumer Francis Kurkdjian creates olfactory poems, led by the legendary Baccarat Rouge 540, Grand Soir, Gentle Fluidity, and 724. Blending radiant ambergris, Egyptian jasmine, Virginia cedarwood, and rich gourmand notes, MFK scents provide unparalleled trail and elegance. Buy verified authentic MFK fragrances at direct outlet prices from PerfumeRegistry.'
    },
    'mfk': {
      title: 'Maison Francis Kurkdjian Niche Haute Parfumerie Outlet',
      heading: 'Authentic MFK Perfumes at Direct Outlet Prices',
      text: 'Maison Francis Kurkdjian represents contemporary French niche perfumery at its absolute finest. Master perfumer Francis Kurkdjian creates olfactory poems, led by the legendary Baccarat Rouge 540, Grand Soir, Gentle Fluidity, and 724. Blending radiant ambergris, Egyptian jasmine, Virginia cedarwood, and rich gourmand notes, MFK scents provide unparalleled trail and elegance. Buy verified authentic MFK fragrances at direct outlet prices from PerfumeRegistry.'
    },
    'parfums-de-marly': {
      title: 'Parfums de Marly Royal French Niche Perfumes Outlet',
      heading: 'Authentic Parfums de Marly Colognes at Outlet Prices',
      text: 'Parfums de Marly revives the splendour of the 18th-century French Royal Court, famed for its extravagant equestrian fragrance celebrations. Iconic creations like Layton, Delina, Percival, Herod, and Pegasus unite rich spices, creamy vanilla, delicate florals, and precious woods. Celebrated worldwide for beast-mode performance and lavish presentation, Parfums de Marly represents ultimate niche luxury at PerfumeRegistry.'
    },
    'burberry': {
      title: 'Burberry Fragrances Outlet | Her Elixir, Touch & Burberry Her Outlet Prices',
      heading: 'Authentic Burberry Perfumes & Colognes at Outlet Prices',
      text: 'Burberry fragrances blend British heritage with contemporary cosmopolitan elegance. From the vibrant fruity floral of Burberry Her to the sensual intensity of Her Elixir de Parfum and the woody freshness of Burberry Touch for Men, each Burberry scent captures the spirit of London modernity. Sourced from authorized distributors, PerfumeRegistry offers 100% authentic Burberry fragrances with batch code verification and 30-day money back guarantee.'
    },
    'calvin-klein': {
      title: 'Calvin Klein Designer Fragrance Outlet',
      heading: 'Authentic Calvin Klein Perfumes & Colognes at Outlet Prices',
      text: 'Calvin Klein fragrances embody minimalist American luxury and sensual modern design. From the iconic oriental woody notes of Obsession to the fresh romance of Eternity and the groundbreaking unisex composition of CK One, Calvin Klein scents define generations. Sourced through authorized channels, PerfumeRegistry offers authentic Calvin Klein fragrances at outlet pricing with batch code authenticity guaranteed.'
    }
  };

  function generateOlfactoryNotes(p) {
    if (p.topNotes && p.heartNotes && p.baseNotes) {
      return {
        top: p.topNotes,
        heart: p.heartNotes,
        base: p.baseNotes,
        family: p.family || 'Designer Olfactory Composition',
        longevity: p.longevity || '8 - 12 Hours (Long Lasting)',
        sillage: p.sillage || 'Strong Projection'
      };
    }
    const brand = String(p.brand || '').toLowerCase();
    const name = String(p.name || p.title || '').toLowerCase();
    const cat = String(p.category || '').toLowerCase();

    if (name.includes('aventus') || (brand.includes('creed') && cat.includes('men'))) {
      return {
        top: 'Italian Bergamot, French Apple, Blackcurrant Leaves, Royal Pineapple',
        heart: 'Moroccan Jasmine, Birch Wood, Patchouli, Juniper Berries',
        base: 'Oakmoss, Ambergris, Soft Vanilla, Musk',
        family: 'Fruity Chypre / Woody Aromatic',
        longevity: '10 - 14 Hours',
        sillage: 'Heavy Distinction'
      };
    }
    if (name.includes('sauvage') || name.includes('bleu') || name.includes('eros') || name.includes('dylan')) {
      return {
        top: 'Calabrian Bergamot, Pink Pepper, Spicy Cardamom, Lemon Zest',
        heart: 'Sichuan Pepper, Lavender, Geranium, Vetiver, Patchouli',
        base: 'Ambroxan, Cedarwood, Labdanum, Warm Musk',
        family: 'Fresh Aquatic / Amber Woody',
        longevity: '9 - 12 Hours',
        sillage: 'Radiant Projection'
      };
    }
    if (name.includes('tobacco') || name.includes('vanille') || name.includes('oud') || name.includes('spicebomb')) {
      return {
        top: 'Tobacco Leaf, Spicy Cardamom, Pink Pepper, Cinnamon',
        heart: 'Tonka Bean, Tobacco Blossom, Vanilla, Cocoa Accord',
        base: 'Dry Fruit Accord, Precious Woods, Amber, Oud Wood',
        family: 'Warm Spicy Gourmand',
        longevity: '12 - 16 Hours',
        sillage: 'Enveloping Trail'
      };
    }
    if (cat.includes('women') || name.includes('crystal') || name.includes('bloom') || name.includes('flora') || name.includes('libre')) {
      return {
        top: 'Juicy Pomegranate, Yuzu Citrus, Mandarin Orange, Water Accord',
        heart: 'Magnolia, Lotus Flower, Damask Rose, French Jasmine',
        base: 'Vegetal Amber, Mahogany Wood, Soft White Musk, Vanilla',
        family: 'Floral Oriental / Fresh Fruity',
        longevity: '8 - 10 Hours',
        sillage: 'Elegant Soft Projection'
      };
    }
    return {
      top: 'Sparkling Citrus, Fresh Bergamot, Crisp Apple',
      heart: 'Aromatic Lavender, Spicy Cardamom, Jasmine Petals',
      base: 'Cedarwood, Warm Amber, Vetiver, White Musk',
      family: 'Fresh Woody Aromatic',
      longevity: '8 - 12 Hours',
      sillage: 'Moderate to Strong Projection'
    };
  }
  window.generateOlfactoryNotes = generateOlfactoryNotes;

  document.querySelectorAll('h1').forEach(h1 => {
    if (!h1.textContent.trim()) {
      h1.textContent = 'Authentic Designer Fragrances | PerfumeRegistry';
    }
  });

  window.productCard = function (p, isFirstCard) {
    if (!p) return '';
    try {
      const id = p.id || p.sku || '0';
      const slug = p.slug || id;
      const esc = typeof window.escapeHtml === 'function' ? window.escapeHtml : function (s) { return String(s || ''); };
      const name = esc(p.name || 'Designer Fragrance');
      const brand = esc(p.brand || 'PerfumeRegistry');
      const variant = typeof window.variantLabel === 'function' ? esc(window.variantLabel(p)) : esc(p.size || '');
      const image = p.image || `https://img.fragrancex.com/images/products/parent/medium/${id}.jpg`;
      const price = typeof window.fmt === 'function' ? window.fmt(p.price) : `$${parseFloat(p.price || 0).toFixed(2)}`;
      const rr = window.getRatingAndReviews(p);
      const starGraphics = window.renderStarsHtml(rr.rating);
      const wished = typeof window.isWished === 'function' ? window.isWished(id) : false;
      const imgAttr = isFirstCard
        ? 'loading="eager" fetchpriority="high" decoding="async"'
        : 'loading="lazy" decoding="async"';
      const altTag = `${brand} ${name} ${variant ? variant + ' ' : ''}- 100% Authentic Designer Fragrance Outlet Bottle`;

      return `<div class="p-card" data-id="${id}" data-slug="${slug}" role="listitem" tabindex="0" style="min-width:200px;max-width:240px;background:#fff;border:1px solid ${C.border};border-radius:12px;padding:12px;flex:0 0 210px;box-shadow:0 2px 8px rgba(0,0,0,0.04);position:relative;display:flex;flex-direction:column;justify-content:space-between;">
        <button class="wish-btn ${wished ? 'active' : ''}" data-wish="${id}" aria-label="Save ${brand} ${name} to wishlist" style="position:absolute;top:10px;right:10px;background:rgba(255,255,255,0.85);border:0;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:2;">
          <svg viewBox="0 0 24 24" stroke-width="2" aria-hidden="true" style="width:18px;height:18px;stroke:${C.muted};fill:${wished ? C.goldBright : 'none'}"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.6Z"/></svg>
        </button>
        <div class="thumb" style="height:180px;display:flex;align-items:center;justify-content:center;overflow:hidden;margin-bottom:10px;background:${C.cream};border-radius:8px;">
          <img src="${image}" alt="${altTag}" ${imgAttr} width="200" height="180" style="max-width:100%;max-height:100%;object-fit:contain;" onerror="if(window.__svgPh) this.parentElement.innerHTML=window.__svgPh();">
        </div>
        <div class="body">
          <div class="pbrand" style="font-size:11px;color:${C.muted};text-transform:uppercase;letter-spacing:1px;font-weight:600;">${brand}</div>
          <div class="pname" style="margin:4px 0;font-size:14px;color:${C.text};line-height:1.3;height:36px;overflow:hidden;font-weight:600;">${name}</div>
          <div class="psize" style="font-size:11.5px;color:${C.gold};font-weight:600;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${variant || 'Authentic Fragrance'}</div>
          <div class="p-rating" style="display:flex;align-items:center;gap:4px;margin:4px 0 6px;">
            ${starGraphics}
            <span style="font-weight:700;font-size:12px;color:${C.text};margin-left:2px;">${rr.rating}</span>
            <span style="color:${C.muted};font-size:11px;">(${rr.reviews})</span>
          </div>
          <div class="prow" style="display:flex;justify-content:space-between;align-items:center;">
            <span class="price" style="font-size:16px;font-weight:700;color:${C.text};">${price}</span>
            <button class="add-mini" data-id="${id}" aria-label="Add ${brand} ${name} to bag" style="background:${C.goldBright};color:#fff;border:0;padding:6px 14px;border-radius:6px;font-weight:700;cursor:pointer;font-size:12px;">Add</button>
          </div>
        </div>
      </div>`;
    } catch (err) {
      console.error('productCard render error:', err, p);
      return '';
    }
  };

  window.wireCardEvents = function (container) {
    if (!container) return;
    markAsProductList(container);
    container.querySelectorAll('.p-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.add-mini') || e.target.closest('.wish-btn')) return;
        window.go('/products/' + card.getAttribute('data-slug'));
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          window.go('/products/' + card.getAttribute('data-slug'));
        }
      });
    });
    container.querySelectorAll('[data-wish]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.toggleWish(btn.getAttribute('data-wish'));
        btn.classList.toggle('active', window.isWished(btn.getAttribute('data-wish')));
      });
    });
    container.querySelectorAll('.add-mini').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.addToCart(btn.getAttribute('data-id'));
        const original = btn.textContent;
        btn.textContent = '✓'; btn.classList.add('added');
        setTimeout(() => { btn.textContent = original; btn.classList.remove('added'); }, 1000);
      });
    });
  };

  window.observeFades = function () { document.querySelectorAll('.fade-up').forEach(el => el.classList.add('in')); };

  window.initAnnounceRotator = function () {
    const el = document.getElementById('announceText');
    if (!el) return;
    let i = 0;
    setInterval(() => {
      i = (i + 1) % ANNOUNCE_MESSAGES.length;
      el.style.opacity = '0';
      setTimeout(() => { el.textContent = ANNOUNCE_MESSAGES[i]; el.style.opacity = '1'; }, 300);
    }, 6000);
    el.style.transition = 'opacity .3s';
  };

  window.initSocialProofToaster = function () {
    const toastEl = document.getElementById('socialProofToast');
    if (!toastEl || !window.state.all.length) return;
    function showOne() {
      const p = window.state.all[Math.floor(Math.random() * Math.min(window.state.all.length, 200))];
      if (!p) return;
      const name = SOCIAL_PROOF_NAMES[Math.floor(Math.random() * SOCIAL_PROOF_NAMES.length)];
      const city = SOCIAL_PROOF_CITIES[Math.floor(Math.random() * SOCIAL_PROOF_CITIES.length)];
      const time = SOCIAL_PROOF_TIMES[Math.floor(Math.random() * SOCIAL_PROOF_TIMES.length)];
      const variantStr = typeof window.variantLabel === 'function' ? window.variantLabel(p) : (p.size || '');
      toastEl.innerHTML = `<div style="display:flex;gap:10px;align-items:center;"><img src="${p.image}" alt="${p.brand} ${p.name} Authentic Bottle" width="40" height="40" loading="lazy" decoding="async" style="width:40px;height:40px;object-fit:contain;border-radius:6px;background:#f7f5f1;" onerror="this.style.display='none'"><div style="flex-grow:1;"><div style="font-weight:600;color:${C.text};">${name} from ${city}</div><div style="color:${C.muted};">just bought ${p.brand} ${p.name} ${variantStr ? '(' + variantStr + ')' : ''}</div><div style="color:${C.muted};font-size:11px;margin-top:2px;">${time}</div></div><button type="button" aria-label="Dismiss notification" onclick="document.getElementById('socialProofToast').style.display='none'" style="background:none;border:0;color:${C.muted};cursor:pointer;font-size:18px;">✕</button></div>`;
      toastEl.style.display = 'block';
      setTimeout(() => { toastEl.style.display = 'none'; }, 6000);
    }
    setTimeout(showOne, 8000);
    setInterval(showOne, 25000);
  };

  window.initQuiz = function () {
    const btn = document.getElementById('startQuizBtn');
    const overlay = document.getElementById('quizOverlay');
    if (!btn || !overlay) return;
    btn.addEventListener('click', () => { try { window.trackEvent('quiz_start', {}); } catch (e) { } openQuiz(); });
    function openQuiz() { overlay.style.display = 'flex'; renderQuizStep(0, []); }
    function closeQuiz() { overlay.style.display = 'none'; }
    function renderQuizStep(step, answers) {
      if (step >= QUIZ_QUESTIONS.length) return renderQuizResults(answers);
      const q = QUIZ_QUESTIONS[step];
      const progress = ((step + 1) / QUIZ_QUESTIONS.length * 100).toFixed(0);
      overlay.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Scent quiz" style="background:#fff;border-radius:16px;max-width:520px;width:100%;padding:32px 28px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.3);"><button type="button" id="qzClose" aria-label="Close quiz" style="position:absolute;top:12px;right:14px;background:none;border:0;font-size:22px;cursor:pointer;color:${C.muted};">✕</button><div style="background:#e3e3e8;height:6px;border-radius:999px;overflow:hidden;margin-bottom:20px;"><div style="width:${progress}%;height:100%;background:${C.goldBright};transition:width .3s;"></div></div><div style="color:${C.muted};font-size:12px;margin-bottom:8px;">Question ${step + 1} of ${QUIZ_QUESTIONS.length}</div><h2 style="margin:0 0 20px;font-size:1.4em;color:${C.text};">${q.q}</h2><div style="display:flex;flex-direction:column;gap:10px;">${q.options.map((opt, i) => `<button type="button" class="qz-opt" data-idx="${i}" style="padding:16px;background:${C.cream};border:2px solid transparent;border-radius:12px;cursor:pointer;text-align:left;font-size:15px;color:${C.body};">${opt.label}</button>`).join('')}</div></div>`;
      document.getElementById('qzClose').onclick = closeQuiz;
      overlay.querySelectorAll('.qz-opt').forEach(b => {
        b.addEventListener('click', () => {
          const idx = parseInt(b.getAttribute('data-idx'));
          renderQuizStep(step + 1, [...answers, q.options[idx]]);
        });
      });
    }
    function renderQuizResults(answers) {
      try { window.trackEvent('quiz_complete', { answers: answers.map(a => a.tag).join(',') }); } catch (e) { }
      const genderTag = answers[0] && answers[0].tag;
      const budgetMin = (answers[3] && answers[3].min) || 0;
      const budgetMax = (answers[3] && answers[3].max) || 9999;
      let matches = window.state.all.filter(p => {
        if (genderTag && genderTag !== 'any' && p.category !== genderTag) return false;
        if (p.price < budgetMin || p.price > budgetMax) return false;
        return true;
      });
      matches = matches.sort(() => Math.random() - 0.5).slice(0, 4);
      if (!matches.length) matches = window.state.all.slice(0, 4);
      overlay.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Quiz results" style="background:#fff;border-radius:16px;max-width:720px;width:100%;padding:32px 28px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.3);max-height:90vh;overflow-y:auto;"><button type="button" id="qzClose2" aria-label="Close quiz" style="position:absolute;top:12px;right:14px;background:none;border:0;font-size:22px;cursor:pointer;color:${C.muted};">✕</button><div style="text-align:center;margin-bottom:24px;"><div style="font-size:40px;" aria-hidden="true">🎉</div><h2 style="margin:8px 0;color:${C.text};">Your Perfect Matches!</h2><p style="color:${C.muted};margin:0;">Based on your preferences, we recommend:</p></div><div id="qzMatches" role="list" aria-label="Quiz product matches" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;margin-bottom:20px;"></div><div style="background:${C.cream};padding:20px;border-radius:12px;text-align:center;"><h3 style="margin:0 0 8px;font-size:1.1em;color:${C.text};">Save Your Results</h3><p style="color:${C.muted};font-size:13px;margin:0 0 14px;">Get your personalized matches + 10% off code sent to your email.</p><form id="qzEmailForm" style="display:flex;gap:8px;max-width:360px;margin:0 auto;"><input id="qzEmail" type="email" name="email" autocomplete="email" placeholder="you@email.com" aria-label="Email address" required style="flex-grow:1;padding:11px 14px;border:1px solid #d2d2d7;border-radius:8px;font-size:14px;"><button type="submit" style="padding:11px 20px;background:${C.goldBright};color:#fff;border:0;border-radius:8px;font-weight:600;cursor:pointer;">Send</button></form><div id="qzMsg" style="margin-top:8px;font-size:13px;min-height:16px;" role="status"></div></div></div>`;
      document.getElementById('qzClose2').onclick = closeQuiz;
      const grid = document.getElementById('qzMatches');
      grid.innerHTML = matches.map((p, i) => window.productCard(p, i === 0)).join('');
      window.wireCardEvents(grid);
      document.getElementById('qzEmailForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('qzEmail').value.trim().toLowerCase();
        const msg = document.getElementById('qzMsg');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.style.color = C.err; msg.textContent = 'Invalid email'; return; }
        msg.style.color = C.muted; msg.textContent = 'Saving...';
        try {
          const r = await window.submitNewsletterEmail(email, 'scent-quiz');
          if (r.ok || r.status === 409) {
            window.applyPromoCode('WELCOME10');
            msg.style.color = C.ok;
            msg.innerHTML = '✓ Code <strong>WELCOME10</strong> applied! Check your email.';
            localStorage.setItem('PerfumeRegistry_known_email', email);
            try { window.trackEvent('quiz_email_submit', {}); } catch (e) { }
            setTimeout(closeQuiz, 1800);
          } else { msg.style.color = C.err; msg.textContent = 'Try again'; }
        } catch (err) { msg.style.color = C.err; msg.textContent = 'Network error'; }
      });
    }
  };

  window.renderHomeGuides = function () {
    const section = document.getElementById('homeGuidesSection');
    const grid = document.getElementById('homeGuidesGrid');
    if (!section || !grid) return;
    const guides = Object.values(GUIDES_DATA).slice(0, 6);
    grid.innerHTML = guides.map(g => `<article class="guide-card" style="background:#fff;border:1px solid #eee;border-radius:12px;overflow:hidden;cursor:pointer;" onclick="window.__goGuide('${g.slug}')"><div style="height:140px;background:linear-gradient(135deg,${C.goldBright} 0%, ${C.gold} 100%);display:flex;align-items:center;justify-content:center;color:#fff;font-size:2.5em;" aria-hidden="true">📖</div><div style="padding:16px;"><span style="font-size:10px;color:${C.gold};text-transform:uppercase;letter-spacing:1px;font-weight:600;">${g.category || 'Guide'}</span><h3 style="margin:6px 0;font-size:1em;line-height:1.3;color:${C.text};">${g.title}</h3><div style="color:${C.muted};font-size:12px;margin-top:8px;">${g.readTime || '5 min read'}</div></div></article>`).join('');
    section.style.display = 'block';
  };

  window.renderFrequentlyBoughtTogether = function (currentProduct) {
    const complementary = window.state.all.filter(p => p.id !== currentProduct.id && p.category === currentProduct.category && p.brand !== currentProduct.brand && Math.abs(p.price - currentProduct.price) < currentProduct.price * 0.6).sort(() => Math.random() - 0.5).slice(0, 2);
    if (complementary.length < 1) return '';
    const bundleItems = [currentProduct, ...complementary];
    const bundleIds = bundleItems.map(p => p.id).join(',');
    const bundleTotal = bundleItems.reduce((s, p) => s + parseFloat(p.price || 0), 0);
    const bundleFinal = bundleTotal * 0.95;
    return `<div style="margin:40px 0;padding:24px;background:${C.cream};border-radius:16px;"><h2 style="margin:0 0 16px;font-size:1.3em;color:${C.text};">Frequently Bought Together</h2><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:16px;">${bundleItems.map((p, i) => `${i > 0 ? '<div style="font-size:1.5em;color:' + C.goldBright + ';" aria-hidden="true">+</div>' : ''}<div style="text-align:center;background:#fff;padding:10px;border-radius:10px;min-width:110px;"><img src="${p.image}" alt="${p.brand} ${p.name} Authentic Bottle" width="80" height="80" loading="lazy" decoding="async" style="width:80px;height:80px;object-fit:contain;" onerror="this.style.display='none'"><div style="font-size:11px;color:${C.muted};margin-top:4px;">${p.brand}</div><div style="font-size:12px;font-weight:600;color:${C.text};">${p.name}</div><div style="font-size:11px;color:${C.gold};font-weight:600;">${window.variantLabel ? window.variantLabel(p) : (p.size || '')}</div><div style="font-size:13px;color:${C.text};font-weight:700;margin-top:4px;">${window.fmt(p.price)}</div></div>`).join('')}</div><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;padding-top:14px;border-top:1px solid ${C.border};"><div><div style="font-size:14px;color:${C.muted};">Bundle Price (Save 5%):</div><div style="font-size:1.4em;font-weight:700;color:${C.text};"><span style="color:${C.muted};text-decoration:line-through;font-size:0.75em;font-weight:400;">${window.fmt(bundleTotal)}</span> ${window.fmt(bundleFinal)}</div></div><button type="button" id="addBundleBtn" data-bundle-ids="${bundleIds}" style="background:${C.goldBright};color:#fff;border:0;padding:12px 24px;border-radius:10px;font-weight:700;cursor:pointer;">Add All ${bundleItems.length} to Bag</button></div></div>`;
  };

  window.renderHome = function () {
    setDocumentTitle(PRIMARY_HOME_TITLE);

    try {
      const counts = { mens: 3800, womens: 4200, unisex: 1100, 'gift-sets': 900 };
      window.state.all.forEach(p => { if (counts[p.category] !== undefined) counts[p.category]++; });
      const catIcons = { mens: '👔', womens: '💐', unisex: '✨', 'gift-sets': '🎁' };
      const catGrid = document.getElementById('categoryGrid');
      if (catGrid) {
        catGrid.innerHTML = Object.keys(CATEGORY_LABELS).map(cat => `<div class="cat-card" data-cat="${cat}"><div class="emoji" aria-hidden="true">${catIcons[cat]}</div><h3>${CATEGORY_LABELS[cat]}</h3><div class="count">${counts[cat].toLocaleString()} products</div></div>`).join('');
        catGrid.querySelectorAll('.cat-card').forEach(c => c.addEventListener('click', () => window.go('/shop/' + CATEGORY_PATH[c.getAttribute('data-cat')])));
      }
    } catch (e) { console.warn('catGrid err:', e); }

    try {
      const featured = window.state.all.slice(0, 11);
      const featScroll = document.getElementById('featuredScroll');
      if (featScroll) {
        featScroll.innerHTML = featured.map((p, i) => window.productCard(p, i === 0)).join('');
        window.wireCardEvents(featScroll);
      }
    } catch (e) { console.warn('featuredScroll err:', e); }

    try {
      const more = window.state.all.slice(3, 11);
      const mGrid = document.getElementById('moreGrid');
      if (mGrid) {
        mGrid.innerHTML = more.map((p, i) => window.productCard(p, false)).join('');
        window.wireCardEvents(mGrid);
      }
    } catch (e) { console.warn('moreGrid err:', e); }

    try {
      const brandCounts = {};
      window.state.all.forEach(p => { brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 1; });
      const topBrands = Object.entries(brandCounts).sort((a, b) => b[1] - a[1]).slice(0, 16).map(x => x[0]);
      const bPills = document.getElementById('brandPills');
      if (bPills) {
        bPills.innerHTML = topBrands.map(b => `<div class="brand-pill" data-brand="${b}">${b}</div>`).join('');
        bPills.querySelectorAll('.brand-pill').forEach(el => el.addEventListener('click', () => {
          const brandName = el.getAttribute('data-brand').toLowerCase();
          const hubSlug = Object.keys(BRAND_HUBS).find(slug => BRAND_HUBS[slug].matchers && BRAND_HUBS[slug].matchers.some(m => brandName.includes(m.toLowerCase())));
          if (hubSlug) { window.go('/brand/' + hubSlug); return; }
          const cleanPillSlug = window.sanitizeSlug(brandName);
          window.go('/brand/' + cleanPillSlug);
        }));
      }
    } catch (e) { console.warn('brandPills err:', e); }

    try { window.renderHomeGuides(); } catch (e) { console.warn('renderHomeGuides err:', e); }
    try { window.observeFades(); } catch (e) { console.warn('observeFades err:', e); }
    enforceSingleH1(document.getElementById('main-h1') || document.querySelector('h1'));
  };

  window.updateCategorySEO = function (catKey) {
    const seo = CATEGORY_SEO[catKey] || CATEGORY_SEO['default'];
    setDocumentTitle(seo.title || "Designer Fragrances & Perfumes Outlet | PerfumeRegistry");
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
  };

  window.updateCategoryBreadcrumbSchema = function (catKey) {
    let script = document.getElementById('ldCategoryBreadcrumb');
    if (!script) { script = document.createElement('script'); script.id = 'ldCategoryBreadcrumb'; script.type = 'application/ld+json'; document.head.appendChild(script); }
    const items = [{ "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL }, { "@type": "ListItem", "position": 2, "name": "Shop", "item": `${SITE_URL}/shop` }];
    if (catKey && CATEGORY_PATH[catKey]) items.push({ "@type": "ListItem", "position": 3, "name": CATEGORY_LABELS[catKey] || catKey, "item": `${SITE_URL}/shop/${CATEGORY_PATH[catKey]}` });
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items });
  };

  window.shopFilteredList = function () {
    if (!window.catalogLoaded) window.loadCatalog();
    let list = window.state.all.filter(p => {
      if (window.state.shop.category && p.category !== window.state.shop.category) return false;
      if (window.state.shop.brands.size && !window.state.shop.brands.has(p.brand)) return false;
      if (p.price < window.state.shop.priceMin || p.price > window.state.shop.priceMax) return false;
      if (window.state.shop.notes.size) {
        const hasAnyNote = [...window.state.shop.notes].some(n => window.productHasNote(p, n));
        if (!hasAnyNote) return false;
      }
      if (window.state.shop.query) { const q = window.state.shop.query.toLowerCase(); if (!p.name.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q)) return false; }
      return true;
    });
    if (window.state.shop.sort === 'price-low') list.sort((a, b) => a.price - b.price);
    else if (window.state.shop.sort === 'price-high') list.sort((a, b) => b.price - a.price);
    else if (window.state.shop.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  };

  window.populateShopFilters = function () {
    const catList = document.getElementById('categoryFilterList');
    if (catList) {
      catList.innerHTML = Object.keys(CATEGORY_LABELS).map(cat => `<label><input type="checkbox" data-cat="${cat}" ${window.state.shop.category === cat ? 'checked' : ''}> ${CATEGORY_LABELS[cat]}</label>`).join('') + `<label><input type="checkbox" data-cat="" ${!window.state.shop.category ? 'checked' : ''} style="display:none;"></label>`;
      catList.querySelectorAll('input[data-cat]').forEach(cb => cb.addEventListener('change', () => {
        catList.querySelectorAll('input[data-cat]').forEach(o => { if (o !== cb) o.checked = false; });
        window.state.shop.category = cb.checked ? cb.getAttribute('data-cat') : '';
        window.state.shop.visibleCount = PAGE_SIZE;
        window.renderShop();
      }));
    }

    const notePills = document.getElementById('noteFilterPills');
    if (notePills) {
      notePills.innerHTML = Object.keys(SCENT_NOTES).map(k => `<div class="note-pill ${window.state.shop.notes.has(k) ? 'active' : ''}" data-note="${k}">${SCENT_NOTES[k].label}</div>`).join('');
      notePills.querySelectorAll('.note-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          const n = pill.getAttribute('data-note');
          if (window.state.shop.notes.has(n)) window.state.shop.notes.delete(n);
          else window.state.shop.notes.add(n);
          pill.classList.toggle('active');
          window.state.shop.visibleCount = PAGE_SIZE;
          window.renderShop();
        });
      });
    }

    const brandCounts = {};
    window.state.all.forEach(p => { brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 1; });
    const allBrands = Object.keys(brandCounts).sort();
    function renderBrandList(filterText) {
      const list = allBrands.filter(b => !filterText || b.toLowerCase().includes(filterText.toLowerCase()));
      const bFilterList = document.getElementById('brandFilterList');
      if (!bFilterList) return;
      bFilterList.innerHTML = list.slice(0, 150).map(b => `<label><input type="checkbox" data-brand="${b}" ${window.state.shop.brands.has(b) ? 'checked' : ''}> ${b} (${brandCounts[b]})</label>`).join('');
      bFilterList.querySelectorAll('input[data-brand]').forEach(cb => cb.addEventListener('change', () => {
        const b = cb.getAttribute('data-brand');
        if (cb.checked) window.state.shop.brands.add(b); else window.state.shop.brands.delete(b);
        window.state.shop.visibleCount = PAGE_SIZE;
        window.renderShop();
      }));
    }
    renderBrandList('');
    const bSearch = document.getElementById('brandSearchInput');
    if (bSearch) bSearch.oninput = (e) => renderBrandList(e.target.value);
    document.querySelectorAll('#pricePresets button').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('#pricePresets button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.state.shop.priceMin = parseFloat(btn.getAttribute('data-min'));
      window.state.shop.priceMax = parseFloat(btn.getAttribute('data-max'));
      window.state.shop.visibleCount = PAGE_SIZE;
      window.renderShop();
    }));
    const sortSel = document.getElementById('sortSelect');
    if (sortSel) { sortSel.value = window.state.shop.sort; sortSel.onchange = (e) => { window.state.shop.sort = e.target.value; window.renderShop(); }; }
  };

  window.renderShop = function () {
    window.updateCategorySEO(window.state.shop.category);
    window.updateCategoryBreadcrumbSchema(window.state.shop.category);
    const shopBread = document.getElementById('shopBreadcrumb');
    if (shopBread) shopBread.textContent = window.state.shop.category ? CATEGORY_LABELS[window.state.shop.category] : 'Shop';
    const list = window.shopFilteredList();
    const resCount = document.getElementById('resultCount');
    if (resCount) resCount.textContent = list.length.toLocaleString() + (list.length === 1 ? ' result' : ' results');
    const grid = document.getElementById('shopGrid');
    if (!grid) return;
    if (list.length === 0) {
      grid.innerHTML = '<div class="empty-state">No products match your filters. Try adjusting your selection.</div>';
      const lmWrap = document.getElementById('loadMoreWrap');
      if (lmWrap) lmWrap.style.display = 'none';
      if (typeof window.updateRobotsMeta === 'function') window.updateRobotsMeta(true);
      return;
    }
    if (typeof window.updateRobotsMeta === 'function') window.updateRobotsMeta(false);
    const visible = list.slice(0, window.state.shop.visibleCount);
    grid.innerHTML = visible.map((p, i) => window.productCard(p, i === 0)).join('');
    window.wireCardEvents(grid);
    const lmWrap = document.getElementById('loadMoreWrap');
    if (lmWrap) lmWrap.style.display = visible.length < list.length ? 'block' : 'none';
    enforceSingleH1(document.getElementById('shopTitle'));
  };

  const loadMoreBtn = document.getElementById('loadMoreBtn');
  if (loadMoreBtn) loadMoreBtn.addEventListener('click', () => { window.state.shop.visibleCount += PAGE_SIZE; window.renderShop(); });

  window.brandFilteredList = function (brandSlug) {
    if (!window.catalogLoaded) window.loadCatalog();
    const cleanSlug = window.sanitizeSlug(brandSlug);
    let list = window.state.all.filter(p => window.productBelongsToBrand(p, cleanSlug));
    if (window.state.brand.priceMin || window.state.brand.priceMax < 999999) {
      list = list.filter(p => p.price >= window.state.brand.priceMin && p.price <= window.state.brand.priceMax);
    }
    if (window.state.brand.notes.size) {
      list = list.filter(p => [...window.state.brand.notes].some(n => window.productHasNote(p, n)));
    }
    if (window.state.brand.sort === 'price-low') list.sort((a, b) => a.price - b.price);
    else if (window.state.brand.sort === 'price-high') list.sort((a, b) => b.price - a.price);
    else if (window.state.brand.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  };

  window.updateBrandSEO = function (brandSlug) {
    const cleanSlug = window.sanitizeSlug(brandSlug);
    let hub = BRAND_HUBS[cleanSlug];
    if (!hub) {
      const canonicalKey = Object.keys(BRAND_HUBS).find(k => {
        return window.productBelongsToBrand({ brand: k }, cleanSlug) || window.productBelongsToBrand({ brand: cleanSlug }, k);
      });
      if (canonicalKey) hub = BRAND_HUBS[canonicalKey];
    }
    if (!hub) return;

    const title = `${hub.name} Fragrance Outlet & Brand Editorial | PerfumeRegistry`;
    const desc = `Shop authentic ${hub.name} fragrances at discount outlet prices. ${hub.tagline || ''}. Free shipping over $50 at PerfumeRegistry.`;
    setDocumentTitle(title);
    const metaDesc = document.getElementById('metaDescription');
    if (metaDesc) metaDesc.setAttribute('content', desc);
    const ogTitle = document.getElementById('ogTitle');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.getElementById('ogDescription');
    if (ogDesc) ogDesc.setAttribute('content', desc);
    const ogUrl = document.getElementById('ogUrl');
    if (ogUrl) ogUrl.setAttribute('content', window.location.href);
    const canonical = document.getElementById('canonicalLink');
    if (canonical) canonical.setAttribute('href', `${SITE_URL}/brand/${cleanSlug}`);

    let script = document.getElementById('ldBrandBreadcrumb');
    if (!script) { script = document.createElement('script'); script.id = 'ldBrandBreadcrumb'; script.type = 'application/ld+json'; document.head.appendChild(script); }
    script.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
        { "@type": "ListItem", "position": 2, "name": "Brands", "item": `${SITE_URL}/shop` },
        { "@type": "ListItem", "position": 3, "name": hub.name, "item": `${SITE_URL}/brand/${cleanSlug}` }
      ]
    });
  };

  window.renderBrandHub = function (brandSlug) {
    const cleanSlug = window.sanitizeSlug(brandSlug);
    let hub = BRAND_HUBS[cleanSlug];

    if (!hub) {
      const canonicalKey = Object.keys(BRAND_HUBS).find(k => {
        return window.productBelongsToBrand({ brand: k }, cleanSlug) || window.productBelongsToBrand({ brand: cleanSlug }, k);
      });
      if (canonicalKey) {
        hub = BRAND_HUBS[canonicalKey];
      }
    }

    if (!hub) {
      const matchingProducts = window.state.all ? window.state.all.filter(p => window.productBelongsToBrand(p, cleanSlug)) : [];
      if (matchingProducts.length > 0) {
        const formattedName = cleanSlug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        hub = {
          name: formattedName,
          tagline: `Shop authentic ${formattedName} fragrances at direct outlet discount pricing.`,
          color: '#1d1d1f'
        };
      }
    }

    if (!hub) { window.show404(); return; }
    window.state.brand.slug = cleanSlug;
    window.updateBrandSEO(cleanSlug);

    const bc = document.getElementById('brandBreadcrumb');
    if (bc) bc.innerHTML = `<a href="/">Home</a> / <a href="/shop">Shop</a> / <span>${hub.name}</span>`;

    const heroWrap = document.getElementById('brandHeroWrap');
    const list = window.brandFilteredList(cleanSlug);

    const brandKey = cleanSlug.toLowerCase().replace(/[^a-z0-9]/g, '');
    let editorial = null;
    for (const key in BRAND_EDITORIALS) {
      if (brandKey.includes(key) || key.includes(brandKey)) {
        editorial = BRAND_EDITORIALS[key];
        break;
      }
    }

    if (heroWrap) {
      heroWrap.innerHTML = `
        <div style="background:linear-gradient(135deg,${hub.color || '#1d1d1f'} 0%,#1d1d1f 100%);color:#fff;padding:40px 24px;border-radius:16px;margin-bottom:24px;text-align:center;">
          <h1 id="brand-hub-h1" style="color:#fff;font-size:2.2em;margin:0 0 10px;letter-spacing:1px;">${hub.name.toUpperCase()}</h1>
          <p style="color:rgba(255,255,255,0.95);margin:0 0 16px;font-size:1.05em;max-width:750px;margin-left:auto;margin-right:auto;line-height:1.6;">${editorial ? editorial.text : hub.tagline}</p>
          <div style="color:#d4b483;font-weight:700;">${list.length.toLocaleString()} authentic ${hub.name} fragrances at outlet prices</div>
        </div>
      `;
    }

    const notePills = document.getElementById('brandNoteFilterPills');
    if (notePills) {
      notePills.innerHTML = Object.keys(SCENT_NOTES).map(k => `<div class="note-pill ${window.state.brand.notes.has(k) ? 'active' : ''}" data-note="${k}">${SCENT_NOTES[k].label}</div>`).join('');
      notePills.querySelectorAll('.note-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          const n = pill.getAttribute('data-note');
          if (window.state.brand.notes.has(n)) window.state.brand.notes.delete(n);
          else window.state.brand.notes.add(n);
          pill.classList.toggle('active');
          window.state.brand.visibleCount = PAGE_SIZE;
          window.renderBrandGrid();
        });
      });
    }

    document.querySelectorAll('#brandPricePresets button').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('#brandPricePresets button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.state.brand.priceMin = parseFloat(btn.getAttribute('data-min'));
      window.state.brand.priceMax = parseFloat(btn.getAttribute('data-max'));
      window.state.brand.visibleCount = PAGE_SIZE;
      window.renderBrandGrid();
    }));

    const sortSel = document.getElementById('brandSortSelect');
    if (sortSel) { sortSel.value = window.state.brand.sort; sortSel.onchange = (e) => { window.state.brand.sort = e.target.value; window.renderBrandGrid(); }; }

    window.renderBrandGrid();
    enforceSingleH1(document.getElementById('brand-hub-h1'));
  };

  window.renderBrandGrid = function () {
    const list = window.brandFilteredList(window.state.brand.slug);
    const rc = document.getElementById('brandResultCount');
    if (rc) rc.textContent = list.length.toLocaleString() + (list.length === 1 ? ' result' : ' results');
    const grid = document.getElementById('brandGrid');
    if (!grid) return;
    if (list.length === 0) {
      grid.innerHTML = '<div class="empty-state">No products match these filters.</div>';
      const lm = document.getElementById('brandLoadMoreWrap');
      if (lm) lm.style.display = 'none';
      if (typeof window.updateRobotsMeta === 'function') window.updateRobotsMeta(true);
      return;
    }
    if (typeof window.updateRobotsMeta === 'function') window.updateRobotsMeta(false);
    const visible = list.slice(0, window.state.brand.visibleCount);
    grid.innerHTML = visible.map((p, i) => window.productCard(p, i === 0)).join('');
    window.wireCardEvents(grid);
    const lm = document.getElementById('brandLoadMoreWrap');
    if (lm) lm.style.display = visible.length < list.length ? 'block' : 'none';
  };

  const brandLoadMoreBtn = document.getElementById('brandLoadMoreBtn');
  if (brandLoadMoreBtn) brandLoadMoreBtn.addEventListener('click', () => { window.state.brand.visibleCount += PAGE_SIZE; window.renderBrandGrid(); });

  window.renderWishlistPage = function () {
    setDocumentTitle("Saved Wishlist Fragrances | PerfumeRegistry");
    const grid = document.getElementById('wishlistGrid');
    if (!grid) return;
    const items = window.wishlist.map(id => window.state.byId[id]).filter(Boolean);
    if (items.length === 0) { grid.innerHTML = '<div class="wishlist-empty">Your wishlist is empty. <a href="/shop" style="text-decoration:underline;">Start browsing</a> to save your favorites.</div>'; return; }
    grid.innerHTML = items.map((p, i) => window.productCard(p, i === 0)).join('');
    window.wireCardEvents(grid);
  };
  const wishTog = document.getElementById('wishToggle');
  if (wishTog) wishTog.addEventListener('click', () => window.go('/wishlist'));

  window.renderGuidesIndex = function () {
    setDocumentTitle("Fragrance Buying Guides & Reviews | PerfumeRegistry");
    const indexDesc = "Expert fragrance buying guides, scent reviews, and perfume comparisons from the PerfumeRegistry team.";
    const metaDesc = document.getElementById('metaDescription');
    if (metaDesc) metaDesc.setAttribute('content', indexDesc);
    const ogTitle = document.getElementById('ogTitle');
    if (ogTitle) ogTitle.setAttribute('content', "Fragrance Buying Guides | PerfumeRegistry");
    const ogDesc = document.getElementById('ogDescription');
    if (ogDesc) ogDesc.setAttribute('content', indexDesc);
    const ogUrl = document.getElementById('ogUrl');
    if (ogUrl) ogUrl.setAttribute('content', `${SITE_URL}/guides`);
    const canonical = document.getElementById('canonicalLink');
    if (canonical) canonical.setAttribute('href', `${SITE_URL}/guides`);
    let container = document.getElementById('view-guides');
    if (!container) { container = document.createElement('section'); container.id = 'view-guides'; container.hidden = true; (document.querySelector('main') || document.body).appendChild(container); }
    const guideCards = Object.values(GUIDES_DATA).map(g => `<article class="guide-card" style="background:#fff;border:1px solid #eee;border-radius:12px;overflow:hidden;cursor:pointer;" onclick="window.__goGuide('${g.slug}')"><div style="height:180px;background:linear-gradient(135deg,${C.goldBright} 0%, ${C.gold} 100%);display:flex;align-items:center;justify-content:center;color:#fff;font-size:3em;" aria-hidden="true">📖</div><div style="padding:20px;"><span style="font-size:11px;color:${C.gold};text-transform:uppercase;letter-spacing:1px;font-weight:600;">${g.category || 'Guide'}</span><h2 style="margin:8px 0;font-size:1.15em;line-height:1.3;color:${C.text};">${g.title}</h2><p style="color:${C.muted};font-size:14px;line-height:1.5;margin:10px 0;">${g.excerpt || (g.metaDescription ? g.metaDescription.slice(0, 120) : '')}</p><div style="color:${C.muted};font-size:13px;margin-top:12px;">${g.readTime || '5 min read'} • By ${g.author || 'PerfumeRegistry'}</div></div></article>`).join('');
    container.innerHTML = `<div style="max-width:1200px;margin:0 auto;padding:40px 20px;"><nav aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:${C.muted};"><a href="/" style="color:${C.goldBright};">Home</a> / <span>Guides</span></nav><header style="text-align:center;margin-bottom:40px;"><h1 id="guides-h1" style="font-size:2.4em;margin-bottom:12px;color:${C.text};">Fragrance Buying Guides</h1><p style="color:${C.muted};font-size:1.1em;max-width:640px;margin:0 auto;">Expert reviews, scent comparisons, and buying guides to help you find your signature fragrance at outlet prices.</p></header><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:24px;">${guideCards}</div></div>`;
    window.injectGuidesIndexSchema();
    enforceSingleH1(document.getElementById('guides-h1'));
  };

  window.injectGuidesIndexSchema = function () {
    let script = document.getElementById('ldGuides');
    if (!script) { script = document.createElement('script'); script.id = 'ldGuides'; script.type = 'application/ld+json'; document.head.appendChild(script); }
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "CollectionPage", "name": "Fragrance Buying Guides", "url": `${SITE_URL}/guides`, "hasPart": Object.values(GUIDES_DATA).map(g => ({ "@type": "BlogPosting", "headline": g.title, "url": `${SITE_URL}/guides/${g.slug}`, "datePublished": g.publishDate, "author": { "@type": "Organization", "name": g.author || 'PerfumeRegistry' } })) });
  };

  window.renderGuideDetail = function (slug) {
    const cleanSlug = window.sanitizeSlug(slug);
    const guide = GUIDES_DATA[cleanSlug] || GUIDES_DATA[slug];
    if (!guide) { window.show404(); return; }
    setDocumentTitle(`${guide.title} | Expert Fragrance Guides | PerfumeRegistry`);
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
        const matching = window.state.all.filter(p => guide.featuredSkus.includes(String(p.id)));
        if (matching.length > 0) { prodContainer.innerHTML = matching.map((p, i) => window.productCard(p, i === 0)).join(''); window.wireCardEvents(prodContainer); }
      }
    }
    window.injectGuideSchema(guide);
    window.scrollTo(0, 0);
    enforceSingleH1(document.querySelector('#view-guide-detail h1'));
  };

  window.injectGuideSchema = function (guide) {
    let script = document.getElementById('ldGuideDetail');
    if (!script) { script = document.createElement('script'); script.id = 'ldGuideDetail'; script.type = 'application/ld+json'; document.head.appendChild(script); }
    script.textContent = JSON.stringify({
      "@context": "https://schema.org", "@graph": [
        { "@type": "BlogPosting", "@id": `${SITE_URL}/guides/${guide.slug}#article`, "headline": guide.title, "description": guide.metaDescription, "datePublished": guide.publishDate, "dateModified": guide.modifiedDate || guide.publishDate, "author": { "@type": "Organization", "name": guide.author || 'PerfumeRegistry', "url": SITE_URL }, "publisher": { "@type": "Organization", "name": "PerfumeRegistry", "url": SITE_URL } },
        { "@type": "BreadcrumbList", "itemListElement": [{ "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL }, { "@type": "ListItem", "position": 2, "name": "Guides", "item": `${SITE_URL}/guides` }, { "@type": "ListItem", "position": 3, "name": guide.title, "item": `${SITE_URL}/guides/${guide.slug}` }] }
      ]
    });
  };

  window.clearGuideSchema = function () {
    const detail = document.getElementById('ldGuideDetail'); if (detail) detail.remove();
    const index = document.getElementById('ldGuides'); if (index) index.remove();
  };

  window.clearBrandSchema = function () {
    const bc = document.getElementById('ldBrandBreadcrumb'); if (bc) bc.remove();
  };

  window.__goGuide = function (slug) { window.go('/guides/' + slug); };

  // PDP RENDERER WITH FUZZY SLUG RESOLVER
  let pdQty = 1;
  window.renderProductDetail = function (id) {
    if (!window.catalogLoaded) window.loadCatalog();
    const cleanId = window.sanitizeSlug(id);
    let p = window.state.bySlug[cleanId] || window.state.byId[cleanId] || window.state.bySlug[id] || window.state.byId[id];
    if (!p && typeof window.findProductBySlug === 'function') {
      p = window.findProductBySlug(cleanId, window.state.all) || window.findProductBySlug(id, window.state.all);
    }
    if (!p) { window.show404(); return; }

    if (p.slug && p.slug !== id && window.history && window.history.replaceState) {
      try {
        window.history.replaceState({}, '', `/products/${p.slug}`);
      } catch (e) {}
    }
    const canonical = document.getElementById('canonicalLink');
    if (canonical) canonical.setAttribute('href', `${SITE_URL}/products/${p.slug || p.id}`);

    pdQty = 1;
    const variantStr = typeof window.variantLabel === 'function' ? window.variantLabel(p) : [p.size, p.type].filter(Boolean).join(' · ');
    const pdpTitle = `${p.brand} ${p.name}${variantStr ? ' (' + variantStr + ')' : ''} - Authentic Outlet Price | PerfumeRegistry`.replace(/\s+/g, ' ').trim();
    setDocumentTitle(pdpTitle);

    try { window.trackEvent('view_item', { item_id: p.id, item_name: p.name, item_brand: p.brand, price: p.price, item_variant: variantStr }); } catch (e) { }
    if (document.getElementById('pdQtyVal')) document.getElementById('pdQtyVal').textContent = '1';
    if (document.getElementById('pdBreadcrumb')) document.getElementById('pdBreadcrumb').innerHTML = `<a href="/">Home</a> / <a href="/shop/${CATEGORY_PATH[p.category]}">${CATEGORY_LABELS[p.category] || 'Shop'}</a> / ${p.name}`;

    const pdImg = document.getElementById('pdImage');
    const pdImgWrap = document.getElementById('pdImageWrap');

    if (pdImg) {
      pdImg.style.display = 'block';
      pdImg.style.opacity = '1';
      pdImg.style.visibility = 'visible';
      pdImg.style.maxWidth = '100%';
      pdImg.style.maxHeight = '100%';
      pdImg.style.objectFit = 'contain';
      pdImg.setAttribute('loading', 'eager');
      pdImg.setAttribute('fetchpriority', 'high');
      pdImg.setAttribute('decoding', 'async');
      if (!pdImg.getAttribute('width')) pdImg.setAttribute('width', '400');
      if (!pdImg.getAttribute('height')) pdImg.setAttribute('height', '400');

      let imgSrc = p.image || '';
      if (imgSrc.startsWith('//')) imgSrc = 'https:' + imgSrc;
      pdImg.src = imgSrc;
      pdImg.alt = `${p.brand || ''} ${p.name || ''} ${variantStr ? variantStr + ' ' : ''}- 100% Authentic Designer Fragrance Outlet Bottle`;

      pdImg.onerror = function () {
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
            pdVideo.oncanplay = function () {
              pdVideo.style.display = 'block';
              if (pdImg) pdImg.style.display = 'none';
            };
          }
        }
      })
      .catch(() => {
        if (pdImg) pdImg.style.display = 'block';
      });

    if (document.getElementById('pdBrand')) document.getElementById('pdBrand').textContent = p.brand;

    const pdNameEl = document.getElementById('pdName');
    if (pdNameEl) {
      pdNameEl.textContent = `${p.brand} ${p.name}`.trim();
    }

    if (document.getElementById('pdSize')) {
      const pdSizeEl = document.getElementById('pdSize');
      pdSizeEl.textContent = variantStr || 'Standard Bottle';
      pdSizeEl.style.color = C.gold;
      pdSizeEl.style.fontWeight = '600';
    }

    if (document.getElementById('pdPrice')) document.getElementById('pdPrice').textContent = window.fmt(p.price);

    const notes = window.generateOlfactoryNotes(p);
    const pdDescEl = document.getElementById('pdDesc');
    if (pdDescEl) {
      pdDescEl.innerHTML = `
        <div class="pd-description-body" style="margin-bottom:16px; color:${C.body}; line-height:1.6;">
          ${p.desc || `Experience 100% authentic luxury with <strong>${p.brand} ${p.name}</strong> ${variantStr ? '(' + variantStr + ')' : ''}. Sourced directly from authorized factory distributors, this item is offered at an exclusive outlet price of <strong>$${parseFloat(p.price || 0).toFixed(2)}</strong> with guaranteed manufacturer batch code verification.`}
        </div>
        <div id="pdScentPyramid" style="margin:16px 0; padding:16px; background:${C.cream}; border:1px solid #e5dfd3; border-radius:10px;">
          <h2 style="font-size:14px; font-weight:700; color:${C.text}; margin:0 0 8px;">Olfactory Scent Profile &amp; Notes</h2>
          <p style="font-size:12px; color:${C.muted}; margin-bottom:10px;"><strong>Fragrance Family:</strong> ${notes.family}</p>
          <ul style="font-size:12px; color:${C.body}; line-height:1.7; padding-left:18px; margin:0 0 10px 0;">
            <li><strong>Top Notes:</strong> ${notes.top}</li>
            <li><strong>Heart Notes:</strong> ${notes.heart}</li>
            <li><strong>Base Notes:</strong> ${notes.base}</li>
          </ul>
          <div style="display:flex; gap:12px; font-size:11px; color:${C.muted}; flex-wrap:wrap; margin-top:8px;">
            <span>⏱️ <strong>Longevity:</strong> ${notes.longevity || '8-12 Hours'}</span>
            <span>💨 <strong>Projection:</strong> ${notes.sillage || 'Strong'}</span>
          </div>
          <div style="font-size:11px; color:#1b5e20; background:#e8f5e9; padding:6px 10px; border-radius:6px; display:inline-block; font-weight:600; margin-top:10px;">
            ✓ Batch Code Verified Genuine &amp; Factory Sealed
          </div>
        </div>
      `;
    }

    const addBtn = document.getElementById('pdAddBtn');
    if (addBtn) addBtn.onclick = () => { window.addToCart(p.id, pdQty); window.toast('Added to bag ✓'); };
    const buyBtn = document.getElementById('pdBuyNowBtn');
    if (buyBtn) buyBtn.onclick = () => { window.addToCart(p.id, pdQty); window.openDrawer(); };
    const minusBtn = document.getElementById('pdQtyMinus');
    if (minusBtn) minusBtn.onclick = () => { pdQty = Math.max(1, pdQty - 1); document.getElementById('pdQtyVal').textContent = pdQty; };
    const plusBtn = document.getElementById('pdQtyPlus');
    if (plusBtn) plusBtn.onclick = () => { pdQty += 1; document.getElementById('pdQtyVal').textContent = pdQty; };
    const wishBtn = document.getElementById('pdWishBtn');
    if (wishBtn) { wishBtn.classList.toggle('active', window.isWished(p.id)); wishBtn.onclick = () => { window.toggleWish(p.id); wishBtn.classList.toggle('active', window.isWished(p.id)); }; }
    if (document.getElementById('stickyCtaName')) document.getElementById('stickyCtaName').textContent = p.name;
    if (document.getElementById('stickyCtaPrice')) document.getElementById('stickyCtaPrice').textContent = window.fmt(p.price);
    if (document.getElementById('stickyCtaBtn')) document.getElementById('stickyCtaBtn').onclick = () => { window.addToCart(p.id, 1); window.toast('Added to bag ✓'); };

    if (buyBtn && buyBtn.parentElement) {
      let trustContainer = document.getElementById('pdTrustSignals');
      if (!trustContainer) {
        trustContainer = document.createElement('div');
        trustContainer.id = 'pdTrustSignals';
        buyBtn.parentElement.appendChild(trustContainer);
      }
      trustContainer.innerHTML = `
        <div class="product-trust-signals" style="margin-top:18px;padding:14px;background:${C.cream};border:1px solid #eae2d5;border-radius:10px;">
          <div style="display:flex;align-items:center;justify-content:center;gap:6px;font-size:12px;font-weight:700;color:#2c3e50;margin-bottom:8px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${C.goldBright}" stroke-width="2.5" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <span>Guaranteed Safe &amp; Secure Checkout</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
            <span style="background:#fff;border:1px solid #dcdcdc;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;">
              <svg width="28" height="10" viewBox="0 0 120 40" aria-label="Visa"><path fill="#1A1F71" d="M45 38L53 3h12l-8 35zM93 3c-3 0-6 1-7 4l-15 31h12l2-7h15l1 7h11L101 3zm-5 19l5-13 3 13zM32 3H19L1 30l13-2c3-1 6-4 7-7l8-18zM69 13c0-3 3-5 8-5 4 0 8 1 10 2l2-9C86 2 82 1 77 1c-12 0-20 6-20 15 0 13 18 8 18 16 0 3-4 5-9 5-6 0-11-2-13-4l-2 10c3 1 8 2 14 2 13 0 21-6 21-16 0-13-17-9-17-16z"/></svg>
            </span>
            <span style="background:#fff;border:1px solid #dcdcdc;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;">
              <svg width="24" height="15" viewBox="0 0 50 30" aria-label="Mastercard"><circle cx="18" cy="15" r="14" fill="#EB001B"/><circle cx="32" cy="15" r="14" fill="#F79E1B"/><path d="M25 4.6a13.9 13.9 0 0 0-7 10.4 13.9 13.9 0 0 0 7 10.4 13.9 13.9 0 0 0 7-10.4A13.9 13.9 0 0 0 25 4.6z" fill="#FF5F00"/></svg>
            </span>
            <span style="background:#016FD0;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;color:#fff;font-family:sans-serif;font-size:9px;font-weight:900;">AMEX</span>
            <span style="background:#fff;border:1px solid #dcdcdc;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;">
              <svg width="28" height="10" viewBox="0 0 100 20" aria-label="Discover"><path fill="#FF6000" d="M40 10a10 10 0 1 1 20 0 10 10 0 0 1-20 0z"/><text x="0" y="15" font-family="sans-serif" font-size="16" font-weight="bold" fill="#000">DISCOVER</text></svg>
            </span>
            <span style="background:#fff;border:1px solid #dcdcdc;border-radius:4px;padding:3px 6px;display:inline-flex;align-items:center;height:22px;">
              <svg width="28" height="12" viewBox="0 0 100 32" aria-label="PayPal"><path fill="#003087" d="M12 2h14c6 0 10 3 9 8-1 6-6 10-12 10h-5l-2 10H4L12 2z"/><path fill="#0079C1" d="M32 8h14c6 0 10 3 9 8-1 6-6 10-12 10h-5l-2 10H24L32 8z"/></svg>
            </span>
          </div>
          <div style="display:flex;justify-content:space-around;align-items:center;font-size:11px;color:${C.muted};border-top:1px solid #e3d9cc;padding-top:8px;margin-top:2px;">
            <span>💯 <strong>100% Authentic</strong></span>
            <span>🚚 <strong>Free US Ship $50+</strong></span>
            <span>🔄 <strong>30-Day Return</strong></span>
          </div>
        </div>
      `;
    }

    const faqBrand = p.brand || 'Designer';
    const faqProduct = p.name || 'this fragrance';
    const faqSize = variantStr || p.size || '';
    const faqType = p.type || p.concentration || '';

    let existingFaq = document.getElementById('pdFaqAccordion');
    if (existingFaq) existingFaq.remove();

    let existingFaqSchema = document.getElementById('json-ld-faq-schema');
    if (existingFaqSchema) existingFaqSchema.remove();

    setTimeout(() => {
      const faqContainer = document.createElement('div');
      faqContainer.id = 'pdFaqAccordion';

      const relatedSection = document.getElementById('relatedScroll');
      const fbtSection = document.getElementById('fbtContainer');
      const insertBeforeEl = fbtSection || relatedSection;

      if (insertBeforeEl && insertBeforeEl.parentElement) {
        insertBeforeEl.parentElement.insertBefore(faqContainer, insertBeforeEl);
      } else {
        const pdView = document.getElementById('view-product') || document.querySelector('main');
        if (pdView) pdView.appendChild(faqContainer);
      }

      faqContainer.innerHTML = `
        <div style="max-width:680px; margin:30px auto 20px; padding:0 16px;">
          <div style="border-top:1px solid ${C.border}; padding-top:20px;">
            <h2 style="font-size:15px; font-weight:800; margin-bottom:14px; color:${C.text};">Frequently Asked Questions</h2>
            <details style="margin-bottom:8px; border-bottom:1px solid #f0f0f0; padding-bottom:8px;">
              <summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:${C.text};">Is ${faqProduct} by ${faqBrand} 100% authentic at PerfumeRegistry?</summary>
              <p style="margin:8px 0 0; font-size:12.5px; color:${C.body}; line-height:1.6;">Yes. Every bottle sold at PerfumeRegistry is 100% genuine, sourced from authorized distributors, factory-sealed in original packaging, and features a verifiable manufacturer batch code on the bottom of the box and bottle.</p>
            </details>
            <details style="margin-bottom:8px; border-bottom:1px solid #f0f0f0; padding-bottom:8px;">
              <summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:${C.text};">How long does ${faqProduct} ${faqSize ? '(' + faqSize + ')' : ''} last on skin?</summary>
              <p style="margin:8px 0 0; font-size:12.5px; color:${C.body}; line-height:1.6;">Longevity depends on the concentration${faqType ? ' (' + faqType + ')' : ''} and your skin chemistry. For maximum performance, apply an unscented moisturizer to your pulse points (neck, wrists, inner elbows) before spraying.</p>
            </details>
            <details style="margin-bottom:8px; border-bottom:1px solid #f0f0f0; padding-bottom:8px;">
              <summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:${C.text};">How should I store my ${faqBrand} bottle to preserve it?</summary>
              <p style="margin:8px 0 0; font-size:12.5px; color:${C.body}; line-height:1.6;">Store your fragrance upright in a cool, dark place away from direct sunlight and bathroom humidity. Properly stored bottles maintain their scent integrity for 5 to 10+ years.</p>
            </details>
            <details style="margin-bottom:8px; border-bottom:1px solid #f0f0f0; padding-bottom:8px;">
              <summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:${C.text};">What is PerfumeRegistry's return policy?</summary>
              <p style="margin:8px 0 0; font-size:12.5px; color:${C.body}; line-height:1.6;">PerfumeRegistry offers a 30-day hassle-free money-back guarantee on all orders. Contact <a href="mailto:support@perfumeregistry.com" style="color:${C.gold};">support@perfumeregistry.com</a> for a full refund or exchange.</p>
            </details>
            <details style="margin-bottom:8px;">
              <summary style="font-weight:600; font-size:13px; cursor:pointer; outline:none; padding:6px 0; color:${C.text};">Do you offer free shipping on ${faqProduct}?</summary>
              <p style="margin:8px 0 0; font-size:12.5px; color:${C.body}; line-height:1.6;">Yes! All US orders over $50 qualify for free standard shipping via USPS. Orders under $50 ship for a flat rate of $7.95.</p>
            </details>
          </div>
        </div>
      `;

      const faqSchemaData = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          { "@type": "Question", "name": "Is " + faqProduct + " by " + faqBrand + " 100% authentic at PerfumeRegistry?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. Every bottle sold at PerfumeRegistry is 100% genuine, sourced from authorized distributors, factory-sealed in original packaging, and features a verifiable manufacturer batch code." } },
          { "@type": "Question", "name": "How long does " + faqProduct + " last on skin?", "acceptedAnswer": { "@type": "Answer", "text": "Longevity depends on the concentration and skin chemistry. Apply unscented moisturizer to pulse points before spraying for maximum performance." } },
          { "@type": "Question", "name": "How should I store my " + faqBrand + " bottle?", "acceptedAnswer": { "@type": "Answer", "text": "Store upright in a cool, dark place away from direct sunlight and bathroom humidity." } },
          { "@type": "Question", "name": "What is PerfumeRegistry's return policy?", "acceptedAnswer": { "@type": "Answer", "text": "PerfumeRegistry offers a 30-day hassle-free money-back guarantee. Contact support@perfumeregistry.com for a full refund or exchange." } },
          { "@type": "Question", "name": "Do you offer free shipping on " + faqProduct + "?", "acceptedAnswer": { "@type": "Answer", "text": "Yes. All US orders over $50 qualify for free USPS shipping. Orders under $50 ship for $7.95 flat rate." } }
        ]
      };

      const faqScriptEl = document.createElement('script');
      faqScriptEl.id = 'json-ld-faq-schema';
      faqScriptEl.type = 'application/ld+json';
      faqScriptEl.textContent = JSON.stringify(faqSchemaData);
      document.head.appendChild(faqScriptEl);
    }, 300);

    const related = window.state.all.filter(x => x.brand === p.brand && x.id !== p.id).slice(0, 10);
    const relScroll = document.getElementById('relatedScroll');
    if (relScroll) {
      relScroll.innerHTML = related.map((rp, i) => window.productCard(rp, i === 0)).join('');
      window.wireCardEvents(relScroll);
    }

    const fbtHtml = window.renderFrequentlyBoughtTogether(p);
    if (fbtHtml && relScroll && relScroll.parentElement) {
      let fbtContainer = document.getElementById('fbtContainer');
      if (!fbtContainer) { fbtContainer = document.createElement('div'); fbtContainer.id = 'fbtContainer'; relScroll.parentElement.insertBefore(fbtContainer, relScroll.previousElementSibling || relScroll); }
      fbtContainer.innerHTML = fbtHtml;

      const bundleBtn = document.getElementById('addBundleBtn');
      if (bundleBtn) {
        bundleBtn.addEventListener('click', () => {
          const bundleIds = (bundleBtn.getAttribute('data-bundle-ids') || '').split(',').filter(Boolean);
          bundleIds.forEach(bid => window.addToCart(bid, 1));
          if (!window.state.promo || (window.state.promo.type === 'percent' && window.state.promo.value < 5)) {
            window.applyPromoCode('BUNDLE5');
            const msg = document.getElementById('promoMsg');
            if (msg) { msg.style.color = C.ok; msg.textContent = '✓ 5% Bundle Savings applied!'; }
          }
          window.toast('Bundle added to bag with 5% discount ✓');
          window.openDrawer();
        });
      }
    }

    window.updateProductSchema(p);
    window.scrollTo(0, 0);
    enforceSingleH1(pdNameEl);
  };

  window.updateProductSchema = function (product) {
    let ldScript = document.getElementById('ldDynamic');
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'ldDynamic';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }

    if (!product) return;
    const img = product.image ? (product.image.startsWith('http') ? product.image : SITE_URL + product.image) : '';
    const rr = (typeof window.getRatingAndReviews === 'function') ? window.getRatingAndReviews(product) : { rating: "4.9", reviews: "1420" };
    const priceVal = Number(product.price || 0);
    const variantStr = typeof window.variantLabel === 'function' ? window.variantLabel(product) : (product.size || '');
    const canonicalProductUrl = `${SITE_URL}/products/${product.slug || product.id}`;

    const schema = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": `${product.brand} ${product.name}${variantStr ? ' ' + variantStr : ''}`.trim(),
      "image": img ? [img] : [],
      "description": product.desc || `Shop authentic ${product.brand} ${product.name}${variantStr ? ' ' + variantStr : ''} at PerfumeRegistry. Discount prices, fast US shipping, and guaranteed genuine quality.`,
      "sku": String(product.id || product.sku || 'RO-100'),
      "mpn": String(product.id || product.sku || 'MPN-100'),
      "brand": { "@type": "Brand", "name": product.brand || "PerfumeRegistry" },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": String(rr.rating),
        "reviewCount": String(rr.reviews),
        "bestRating": "5",
        "worstRating": "1"
      },
      "offers": {
        "@type": "Offer",
        "url": canonicalProductUrl,
        "priceCurrency": "USD",
        "price": priceVal.toFixed(2),
        "priceValidUntil": "2027-12-31",
        "validFrom": "2024-01-01",
        "itemCondition": "https://schema.org/NewCondition",
        "availability": "https://schema.org/InStock",
        "seller": { "@type": "Organization", "name": "PerfumeRegistry" },
        "hasMerchantReturnPolicy": {
          "@type": "MerchantReturnPolicy",
          "applicableCountry": "US",
          "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
          "merchantReturnDays": 30,
          "returnMethod": "https://schema.org/ReturnByMail",
          "returnFees": "https://schema.org/FreeReturn"
        },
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
            "handlingTime": { "@type": "QuantitativeValue", "minValue": 0, "maxValue": 1, "unitCode": "DAY" },
            "transitTime": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 5, "unitCode": "DAY" }
          }
        }
      }
    };

    ldScript.textContent = JSON.stringify(schema);
  };

  window.clearProductSchema = function () {
    const ldScript = document.getElementById('ldDynamic');
    if (ldScript) ldScript.textContent = '{}';
    const fbt = document.getElementById('fbtContainer');
    if (fbt) fbt.remove();
  };
})();
