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
    'mens': { title: "Discount Men's Cologne & Fragrances Sale | RangOutlet", desc: "Shop authentic designer cologne for men at outlet prices. Browse top brands including Versace, Tom Ford, Hugo Boss, and Calvin Klein with free shipping over $50.", heading: "Men's Designer Colognes & Fragrances" },
    'womens': { title: "Discount Women's Perfume & Fragrances | RangOutlet", desc: "Discover luxury women's perfumes at outlet prices. Find top designer scents from Chanel, Yves Saint Laurent, Gucci, and Dolce & Gabbana.", heading: "Women's Designer Perfumes & Fragrances" },
    'unisex': { title: "Unisex Fragrances & Niche Perfumes | RangOutlet", desc: "Browse premium unisex fragrances and niche perfumes at discount outlet prices. Free shipping on orders over $50.", heading: "Unisex & Niche Fragrances" },
    'gift-sets': { title: "Designer Fragrance Gift Sets on Sale | RangOutlet", desc: "Buy authentic perfume and cologne gift sets at outlet prices. Perfect gifts for men and women with free shipping over $50.", heading: "Designer Fragrance Gift Sets" },
    'default': { title: "All Fragrances — Discount Designer Perfume & Cologne | RangOutlet", desc: "Browse over 10,000 authentic designer fragrances at outlet prices. Men's colognes, women's perfumes, and gift sets with free shipping over $50.", heading: "All Fragrances" }
  };

  const PROMO_CODES = {
    'WELCOME10': { type: 'percent', value: 10, label: '10% off' },
    'SAVE15':    { type: 'percent', value: 15, label: '15% off' },
    'FREESHIP':  { type: 'freeship', value: 0, label: 'Free shipping' },
    'FLAT20':    { type: 'flat', value: 20, minOrder: 75, label: '$20 off orders $75+' }
  };

  // ==========================================
  // 🎯 TASK F: Rotating Announcement Bar Messages
  // ==========================================
  const ANNOUNCE_MESSAGES = [
    "🚚 Free shipping on orders over $50",
    "🎁 Use code WELCOME10 for 10% off your first order",
    "✨ Over 10,000 authentic designer fragrances at outlet prices",
    "💯 100% Authentic — Guaranteed or your money back",
    "🔥 Save up to 60% off original designer retail prices"
  ];

  // ==========================================
  // 👥 TASK A: Social Proof Notification Data
  // ==========================================
  const SOCIAL_PROOF_NAMES = ['Sarah', 'Mike', 'Jessica', 'David', 'Emily', 'James', 'Olivia', 'Daniel', 'Sofia', 'Chris', 'Rachel', 'Kevin', 'Amanda', 'Ryan', 'Nicole', 'Tyler'];
  const SOCIAL_PROOF_CITIES = ['Austin, TX', 'Los Angeles, CA', 'Miami, FL', 'Chicago, IL', 'Seattle, WA', 'Boston, MA', 'Denver, CO', 'Atlanta, GA', 'Phoenix, AZ', 'Houston, TX', 'Dallas, TX', 'San Diego, CA', 'Portland, OR', 'Nashville, TN', 'Charlotte, NC'];
  const SOCIAL_PROOF_TIMES = ['just now', '2 min ago', '5 min ago', '8 min ago', '12 min ago', '15 min ago', '20 min ago'];

  // ==========================================
  // 🧪 TASK D: Scent Finder Quiz
  // ==========================================
  const QUIZ_QUESTIONS = [
    {
      q: "Who are you shopping for?",
      options: [
        { label: "👔 Myself (Men's)", tag: "mens" },
        { label: "💐 Myself (Women's)", tag: "womens" },
        { label: "✨ Unisex / Either", tag: "unisex" },
        { label: "🎁 It's a gift", tag: "any" }
      ]
    },
    {
      q: "What scent family appeals to you?",
      options: [
        { label: "🌲 Woody & Earthy", tag: "woody" },
        { label: "🌸 Fresh & Floral", tag: "fresh" },
        { label: "🌶️ Spicy & Oriental", tag: "oriental" },
        { label: "🍯 Sweet & Gourmand", tag: "sweet" }
      ]
    },
    {
      q: "When will you mostly wear it?",
      options: [
        { label: "☀️ Daytime / Office", tag: "day" },
        { label: "🌙 Date Night / Evening", tag: "evening" },
        { label: "🎉 Special Occasions", tag: "special" },
        { label: "📅 Every Day", tag: "everyday" }
      ]
    },
    {
      q: "What's your budget?",
      options: [
        { label: "💰 Under $40", tag: "budget", max: 40 },
        { label: "💰💰 $40 - $75", tag: "mid", min: 40, max: 75 },
        { label: "💰💰💰 $75 - $150", tag: "premium", min: 75, max: 150 },
        { label: "💎 $150+", tag: "luxury", min: 150, max: 9999 }
      ]
    },
    {
      q: "How strong do you like your scent?",
      options: [
        { label: "🤏 Subtle & Close", tag: "light" },
        { label: "⚖️ Moderate Projection", tag: "moderate" },
        { label: "💥 Bold & Strong", tag: "bold" },
        { label: "👃 I'm not sure", tag: "any" }
      ]
    }
  ];

  // ==========================================
  // GUIDE TEMPLATE HELPER
  // ==========================================
  function buildGuideHtml(g) {
    const itemsHtml = (g.items || []).map((it, i) => `
      <h2 style="font-size:1.5em;margin:30px 0 10px;">${i+1}. ${it.name}</h2>
      <p><strong>${it.tagline}</strong></p>
      <p>${it.body}</p>
    `).join('');
    const tipsHtml = g.tips && g.tips.length ? `
      <h2 style="font-size:1.5em;margin:30px 0 20px;">${g.tipsHeading || 'Pro Tips'}</h2>
      <ul style="padding-left:20px;line-height:1.9;">
        ${g.tips.map(t => `<li><strong>${t.label}:</strong> ${t.text}</li>`).join('')}
      </ul>
    ` : '';
    return `
      <article class="guide-container" style="max-width:820px;margin:0 auto;padding:40px 20px;">
        <nav class="breadcrumb-nav" aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:#666;">
          <a href="/" style="color:#b8935a;">Home</a> / 
          <a href="/guides" style="color:#b8935a;">Guides</a> / 
          <span>${g.breadcrumb || g.title}</span>
        </nav>
        <header class="guide-header" style="margin-bottom:30px;">
          <span class="guide-badge" style="background:#b8935a;color:#fff;padding:4px 12px;border-radius:20px;font-size:12px;text-transform:uppercase;letter-spacing:1px;">${g.category}</span>
          <h1 style="font-size:2.2em;margin:15px 0;line-height:1.2;">${g.title}</h1>
          <div class="guide-meta" style="color:#666;font-size:14px;">
            <span>By <strong>${g.author}</strong></span> • 
            <time datetime="${g.publishDate.slice(0,10)}">${new Date(g.publishDate).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}</time> • 
            <span>${g.readTime}</span>
          </div>
        </header>
        <section class="guide-intro" style="font-size:17px;line-height:1.7;color:#333;margin-bottom:30px;">
          ${(g.intro || []).map(p => `<p>${p}</p>`).join('')}
        </section>
        <section class="guide-products-section" style="margin:40px 0;">
          <h2 style="font-size:1.6em;margin-bottom:20px;">${g.productsHeading || 'Featured Fragrances'}</h2>
          <div id="guideFeaturedProducts" class="products-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px;"></div>
        </section>
        <section class="guide-body" style="font-size:16px;line-height:1.7;color:#333;">
          ${itemsHtml}${tipsHtml}
          <div style="background:#f8f5ef;padding:25px;border-left:4px solid #b8935a;margin:30px 0;border-radius:8px;">
            <h3 style="margin-top:0;">${g.ctaHeading || 'Shop Authentic at Outlet Prices'}</h3>
            <p style="margin-bottom:0;">${g.ctaText}</p>
          </div>
        </section>
      </article>
    `;
  }

  // ==========================================
  // RANGOUTLET GUIDES REGISTRY (10 Guides)
  // ==========================================
  const GUIDES_DATA_RAW = {
    "top-10-long-lasting-summer-colognes-men": { slug: "top-10-long-lasting-summer-colognes-men", title: "10 Best Long-Lasting Summer Colognes for Men (2024 Discount Guide)", metaDescription: "Discover top long-lasting summer colognes for men. Discount designer fragrances from Armaf, Dior, Versace & Dolce & Gabbana with fast shipping at RangOutlet.", excerpt: "Our definitive guide to the best heat-resistant designer colognes that last 8+ hours in summer humidity.", publishDate: "2024-10-05T08:00:00+00:00", modifiedDate: "2024-10-05T08:00:00+00:00", author: "RangOutlet Fragrance Experts", coverImage: "https://www.rangoutlet.com/assets/images/guides/summer-colognes-banner.jpg", category: "Men's Fragrance Guides", breadcrumb: "Best Summer Colognes", readTime: "6 min read", featuredSkus: ["411205", "402424", "412776"], productsHeading: "Featured Long-Lasting Summer Fragrances",
      intro: ["Finding a summer fragrance that withstands high humidity and heat without evaporating after two hours is one of the toughest challenges for cologne buyers. High temperatures cause light citrus top notes to break down fast—unless the fragrance is formulated with strong base fixatives like ambroxan, cedarwood, or vetiver.", "We evaluated over 10,000 authentic designer fragrances in our catalog to compile this definitive guide to long-lasting summer colognes for men—all available at genuine discount outlet prices."],
      items: [{ name: "Dolce & Gabbana for Men EDT", tagline: "Best Overall Value & Projection", body: "With refined spicy lavender top notes balanced by amber, lemon, orange, and cedar in the base, Dolce & Gabbana for Men holds up remarkably well in heat. The amber-cedar foundation anchors the lighter citrus elements, giving 7-9 hour performance in warm weather." }, { name: "Burberry Weekend for Men EDT", tagline: "Best Fresh & Mossy Summer Scent", body: "Burberry Weekend's sharp, woody, mossy composition with crisp woods and bright citrus makes it ideal for daytime wear from spring through late summer. Perfect for office environments where strong projection isn't appropriate." }, { name: "Giorgio Armani Emporio Armani EDT", tagline: "Best Mediterranean Woody Summer Fragrance", body: "With a sharp, aromatic woody profile featuring spices, vetiver, and warm Mediterranean woods, Emporio Armani provides sophistication and heat resistance for the modern gentleman." }],
      tipsHeading: "What Makes a Cologne Long-Lasting in Summer?",
      tips: [{ label: "Base note fixatives", text: "Ambroxan, cedarwood, oakmoss, and musk molecules bind to skin and release slowly over 6-10 hours." }, { label: "Concentration level", text: "Eau de Parfum (EDP) formulations contain 15-20% fragrance oils versus 5-15% in EDT, delivering longer wear." }, { label: "Skin chemistry", text: "Properly moisturized skin holds fragrance up to 30% longer than dry skin — apply unscented moisturizer first." }],
      ctaHeading: "Shop Authentic at Outlet Prices", ctaText: 'Every fragrance featured here is 100% authentic, direct from authorized distributors. <a href="/shop/mens-cologne" style="color:#b8935a;font-weight:bold;">Browse our full Men\'s Cologne collection →</a>' },
    "10-luxury-designer-cologne-clones": { slug: "10-luxury-designer-cologne-clones", title: "10 Luxury Designer Cologne Clones That Last All Day (2024 Dupes Guide)", metaDescription: "Explore the best affordable designer cologne clones & luxury scent alternatives from Armaf, Paco Rabanne & Tom Ford. Long-lasting scent dupes at outlet prices.", excerpt: "Get 95% identical scent profiles to Creed, Tom Ford, and Dior for a fraction of the retail cost. Our top rated clone list.", publishDate: "2024-10-06T08:00:00+00:00", modifiedDate: "2024-10-06T08:00:00+00:00", author: "RangOutlet Fragrance Experts", coverImage: "https://www.rangoutlet.com/assets/images/guides/cologne-clones-banner.jpg", category: "Value & Dupes Guides", breadcrumb: "Luxury Cologne Clones", readTime: "7 min read", featuredSkus: ["429836", "412776", "463402"], productsHeading: "Top Featured Alternative Fragrances",
      intro: ["Niche and luxury fragrance prices have skyrocketed, with flagship bottles from Creed, Tom Ford, and Parfums de Marly routinely retailing between $350 and $500. Fortunately, the fragrance industry has seen a massive evolution in high-performing alternative formulations (clones or dupes).", "Modern clone houses utilize high concentration Eau de Parfum (EDP) oil ratios that mimic expensive scent DNA with 90% to 98% accuracy—often outperforming the original in longevity and sillage."],
      items: [{ name: "Paco Rabanne Paco Unisex EDT", tagline: "Alternative Target: CK One / Fresh Citrus Niche Profiles", body: "Opening with a crisp fusion of citrus, green grass, berries, and a warm musky undertone, Paco delivers an effortless clean-linen aesthetic that outperforms typical lightweight summer colognes while remaining highly versatile." }, { name: "Giorgio Armani Emporio Armani", tagline: "Alternative Target: High-End Warm Spicy Woods", body: "Featuring an intricate blend of vetiver, aromatic woods, and warm spices, this fragrance offers the complex depth of $300+ niche woody scents at a fraction of the cost." }, { name: "Tom Ford Black Orchid EDP", tagline: "The Benchmark Dark Unisex Luxury Scent", body: "While Black Orchid is a standalone designer icon, its rich blend of black truffle, ylang-ylang, dark chocolate, and patchouli is frequently copied by niche houses. Getting the original designer bottle at outlet prices provides the ultimate value proposition." }],
      tipsHeading: "3 Rules for Buying Cologne Alternatives",
      tips: [{ label: "Check the Dry-Down", text: "Clones may open slightly harsher due to alcohol content, but after 10–15 minutes on skin, the mid and base notes become nearly indistinguishable from $400 originals." }, { label: "Maceration Helps", text: "Let new clone bottles rest in a dark drawer for 2-3 weeks after your first spray. Oxygen exposure improves fragrance oil blending and longevity over time." }, { label: "Always Buy Authentic", text: "Ensure you are purchasing legitimate, sealed bottles from authorized outlets rather than unauthorized marketplace sellers." }],
      ctaHeading: "Save Up to 60% Off Designer Retail", ctaText: 'Explore over 10,000 authentic discount fragrances in our catalog. <a href="/shop" style="color:#b8935a;font-weight:bold;">Shop All Fragrances Now →</a>' },
    "best-date-night-perfumes-for-women": { slug: "best-date-night-perfumes-for-women", title: "10 Best Date Night & Evening Perfumes for Women (2024 Seductive Guide)", metaDescription: "Discover seductive, long-lasting date night perfumes for women. Discount luxury fragrances from Yves Saint Laurent, Chanel & Versace at RangOutlet.", excerpt: "Turn heads with our curated selection of irresistible vanilla, warm amber, and sensual floral perfumes for date nights.", publishDate: "2024-10-07T08:00:00+00:00", modifiedDate: "2024-10-07T08:00:00+00:00", author: "RangOutlet Fragrance Experts", coverImage: "https://www.rangoutlet.com/assets/images/guides/date-night-perfumes-banner.jpg", category: "Women's Fragrance Guides", breadcrumb: "Best Date Night Perfumes", readTime: "6 min read", featuredSkus: ["400105", "401019", "532708"], productsHeading: "Featured Date Night Fragrances",
      intro: ["Choosing the right evening fragrance is all about creating an intimate scent bubble that leaves a memorable impression long after you leave the room. Unlike light daytime florals or fresh aquatic scents, date night perfumes thrive on seductive base notes like Madagascar vanilla, dark coffee, warm amber, and velvety sandalwood.", "We handpicked top-rated date night perfumes from our 10,000+ authentic designer catalog that deliver incredible longevity, intoxicating projection, and unmatched allure."],
      items: [{ name: "Yves Saint Laurent Opium EDT", tagline: "Best Mysterious Oriental Scent", body: "YSL Opium remains an undisputed legend in seductive perfumery. Blending rich spices, vanilla, ginger, pepper, and cedar, it radiates warmth and mystery — making it a timeless choice for candlelit dinners and romantic winter nights." }, { name: "Chanel Coco Mademoiselle EDP", tagline: "Best Seductive & Elegant Classic", body: "Coco Mademoiselle strikes the perfect balance between playful citrus and deep sensuality. Vibrant notes of orange blossom and bergamot fade into a rich heart of jasmine, patchouli, and bourbon vanilla that commands attention effortlessly." }, { name: "Versace Red Jeans EDT", tagline: "Best Budget Evening Floral-Vanilla", body: "For an intriguing and budget-friendly date night scent, Red Jeans pairs sharp floral gardenia and lily with a cozy backdrop of sandalwood, musk, and sweet vanilla." }],
      tipsHeading: "How to Apply Perfume for Maximum Date Night Impact",
      tips: [{ label: "Pulse Points Matter", text: "Target wrists, behind the ears, and the dip of your collarbone where body heat naturally projects the scent." }, { label: "Hair Mist Trick", text: "Lightly spritz the air above you and step under it. Hair absorbs fragrance oils without skin breakdown, giving 12+ hour sillage as you move." }, { label: "Avoid Rubbing Wrists", text: "Friction generates heat that crushes delicate top notes — spray and let it air dry naturally!" }],
      ctaHeading: "Shop Authentic Women's Perfumes", ctaText: 'Explore over 4,000 authentic women\'s designer scents at outlet prices. <a href="/shop/womens-perfume" style="color:#b8935a;font-weight:bold;">Browse Women\'s Perfume Collection →</a>' },
    "best-winter-colognes-for-men": { slug: "best-winter-colognes-for-men", title: "10 Best Winter Colognes for Men (2024 Warm & Spicy Scent Guide)", metaDescription: "Discover the best winter and cold-weather colognes for men. Warm, spicy, and long-lasting designer fragrances at outlet prices from RangOutlet.", excerpt: "Rich, warm, and smoky colognes crafted to project confidently through cold winter air.", publishDate: "2024-10-08T08:00:00+00:00", modifiedDate: "2024-10-08T08:00:00+00:00", author: "RangOutlet Fragrance Experts", coverImage: "https://www.rangoutlet.com/assets/images/guides/winter-colognes-banner.jpg", category: "Men's Fragrance Guides", breadcrumb: "Best Winter Colognes", readTime: "6 min read", featuredSkus: ["400105", "450140", "411205"], productsHeading: "Featured Winter Colognes",
      intro: ["Cold winter air suppresses fragrance projection and shortens longevity dramatically. The solution is choosing colognes built around heavy, resinous base notes like oud, amber, vanilla, incense, and tonka bean—ingredients that bloom in warmth and cling to skin for hours.", "This guide spotlights the richest, most confidence-boosting winter colognes available at genuine outlet pricing from our 10,000+ fragrance catalog."],
      items: [{ name: "Yves Saint Laurent Opium EDT", tagline: "Best Rich Oriental Winter Scent", body: "Dense notes of vanilla, ginger, pepper, and cedar create a warm, intoxicating cloud that performs exceptionally in cold weather. A legendary winter projection monster." }, { name: "Hugo Boss Baldessarini EDC", tagline: "Best Earthy & Smoky Winter Cologne", body: "Rich, earthy patchouli flower with euphoric warmth makes Baldessarini a sophisticated winter choice. Deep base notes anchor the scent for all-day comfort in freezing conditions." }, { name: "Dolce & Gabbana for Men EDT", tagline: "Best Spicy Lavender Winter Classic", body: "Spicy lavender wrapped in amber, cedar, and warm citrus creates a cozy winter aura that balances freshness and depth beautifully." }],
      tipsHeading: "Winter Fragrance Application Tips",
      tips: [{ label: "Spray on Sweaters & Scarves", text: "Wool and cashmere hold fragrance oils for 2-3 days, extending projection throughout cold-weather layering." }, { label: "Pre-Warm Your Skin", text: "Apply moisturizer first — warm skin diffuses fragrance molecules faster, countering cold air suppression." }, { label: "Go EDP in Winter", text: "Eau de Parfum concentrations outperform EDT in cold weather. Switch to the stronger formulation for optimal winter projection." }],
      ctaHeading: "Build Your Winter Fragrance Wardrobe", ctaText: 'Shop our full collection of warm, rich winter colognes at outlet prices. <a href="/shop/mens-cologne" style="color:#b8935a;font-weight:bold;">Browse Men\'s Winter Colognes →</a>' },
    "top-10-office-safe-fragrances": { slug: "top-10-office-safe-fragrances", title: "Top 10 Office-Safe Fragrances for Men & Women (2024 Workplace Guide)", metaDescription: "Shop the best office-friendly colognes and perfumes. Discreet, professional, and long-lasting designer fragrances at discount prices from RangOutlet.", excerpt: "Make a professional impression without overwhelming your coworkers—our top picks for workplace-appropriate scent.", publishDate: "2024-10-09T08:00:00+00:00", modifiedDate: "2024-10-09T08:00:00+00:00", author: "RangOutlet Fragrance Experts", coverImage: "https://www.rangoutlet.com/assets/images/guides/office-fragrances-banner.jpg", category: "Lifestyle Fragrance Guides", breadcrumb: "Office-Safe Fragrances", readTime: "5 min read", featuredSkus: ["402424", "413786", "571506"], productsHeading: "Featured Office-Appropriate Scents",
      intro: ["The modern workplace demands fragrance etiquette — strong projections and sweet gourmand scents can distract colleagues or trigger allergies. The best office fragrances strike a careful balance: pleasant up close yet subtle at arm's length.", "These skin-close, confidently refined choices work in open offices, meetings, and professional events without overwhelming shared spaces."],
      items: [{ name: "Burberry Weekend for Men EDT", tagline: "Best Professional Fresh Woody", body: "Light mossy woods and crisp citrus notes keep this scent sophisticated yet unobtrusive — the ideal first-impression cologne for client meetings." }, { name: "Gucci Rush for Women EDT", tagline: "Best Soft Feminine Office Floral", body: "A gentle gardenia-vanilla composition that whispers rather than announces. Elegant for conference rooms and executive meetings alike." }, { name: "Calvin Klein Obsession EDT (Tester)", tagline: "Best Timeless Office Classic", body: "An iconic lavender-amber blend that performs quietly but confidently through a full workday without overwhelming surrounding colleagues." }],
      tipsHeading: "Office Fragrance Etiquette Rules",
      tips: [{ label: "The 1-Spray Rule", text: "Apply only one spray on a pulse point — in close quarters, more is overwhelming. Reapply mid-day if needed instead." }, { label: "Avoid Oud & Gourmands", text: "Heavy oud, oriental vanilla, and strong gourmand scents can trigger coworker complaints and HR concerns." }, { label: "Test the Arm's Length Rule", text: "If someone can smell your fragrance from across the room, it's too much. Office scent should be an intimate, personal cloud only." }],
      ctaHeading: "Build Your Professional Fragrance Wardrobe", ctaText: 'Browse our complete selection of professional, office-appropriate fragrances. <a href="/shop" style="color:#b8935a;font-weight:bold;">Shop Office Fragrances →</a>' },
    "best-gift-set-fragrances-under-75": { slug: "best-gift-set-fragrances-under-75", title: "10 Best Fragrance Gift Sets Under $75 (2024 Holiday Gift Guide)", metaDescription: "Shop designer perfume and cologne gift sets under $75. Perfect for holidays, birthdays, anniversaries. Authentic brands at outlet prices from RangOutlet.", excerpt: "Thoughtful, impressive fragrance gift sets at genuine outlet prices — perfect for holidays and special occasions.", publishDate: "2024-10-10T08:00:00+00:00", modifiedDate: "2024-10-10T08:00:00+00:00", author: "RangOutlet Fragrance Experts", coverImage: "https://www.rangoutlet.com/assets/images/guides/gift-sets-banner.jpg", category: "Gift Buying Guides", breadcrumb: "Fragrance Gift Sets", readTime: "5 min read", featuredSkus: ["571506", "402424", "401019"], productsHeading: "Featured Gift Sets Under $75",
      intro: ["A designer fragrance gift set remains one of the most luxurious, meaningful presents under $75 — especially for birthdays, holidays, anniversaries, and corporate gifting. Multi-piece sets often include travel sprays, matching body wash or lotion, delivering tremendous value beyond the primary fragrance.", "These RangOutlet picks make unforgettable impressions without exceeding modest budgets."],
      items: [{ name: "Calvin Klein Obsession Set", tagline: "Best Classic Men's Gift Set", body: "An iconic oriental-woody fragrance paired with coordinated grooming essentials — a timeless choice loved by every generation." }, { name: "Burberry Weekend Men's Collection", tagline: "Best Fresh & Modern Gift", body: "A versatile woody-mossy composition perfect for the modern professional. Includes travel-size extras for added gifting appeal." }, { name: "Versace Red Jeans Women's Set", tagline: "Best Budget Luxury Women's Gift", body: "Playful floral-vanilla notes beautifully packaged — a crowd-pleasing option for sisters, friends, and new relationships." }],
      tipsHeading: "How to Pick the Perfect Fragrance Gift",
      tips: [{ label: "Match Their Personality", text: "Bold, outgoing recipients love oriental & spicy scents. Soft, romantic personalities gravitate toward florals and powdery accords." }, { label: "Consider the Season", text: "Give fresh citrus & aquatic scents for spring/summer gifting. Choose warm amber & vanilla for fall/winter occasions." }, { label: "Include a Travel Spray", text: "Multi-piece sets with portable travel sprays are perceived as more thoughtful and premium than single-bottle gifts." }],
      ctaHeading: "Shop All Fragrance Gift Sets", ctaText: 'Browse our complete gift set collection with free shipping on orders over $50. <a href="/shop/gift-sets" style="color:#b8935a;font-weight:bold;">Shop Gift Sets →</a>' },
    "best-niche-unisex-fragrances-2024": { slug: "best-niche-unisex-fragrances-2024", title: "Best Niche & Unisex Fragrances for 2024 (Modern Scent Guide)", metaDescription: "Explore top niche and unisex fragrances for 2024. Modern, gender-neutral designer perfumes at outlet prices from RangOutlet.", excerpt: "Discover modern, gender-neutral scents designed to transcend traditional men's or women's categories.", publishDate: "2024-10-11T08:00:00+00:00", modifiedDate: "2024-10-11T08:00:00+00:00", author: "RangOutlet Fragrance Experts", coverImage: "https://www.rangoutlet.com/assets/images/guides/unisex-fragrances-banner.jpg", category: "Niche & Unisex Guides", breadcrumb: "Niche & Unisex Fragrances", readTime: "6 min read", featuredSkus: ["429836", "463402", "412776"], productsHeading: "Featured Niche & Unisex Fragrances",
      intro: ["Unisex fragrance has evolved from a niche trend into a dominant category, with modern perfumers blurring traditional gender lines. The best unisex scents feature architectural compositions — crisp citrus, cedar wood, incense, and clean musks — that flatter any skin chemistry.", "These are the standout unisex and niche-style designer fragrances in our catalog, chosen for versatility, longevity, and modern appeal."],
      items: [{ name: "Paco Rabanne Paco Unisex EDT", tagline: "Best Everyday Fresh Unisex", body: "Citrus, berries, grass, and clean musk create a universally flattering composition that works equally well for men and women across any season." }, { name: "Tom Ford Black Orchid EDP", tagline: "Best Luxurious Dark Unisex", body: "Rich black truffle, ylang-ylang, dark chocolate, and patchouli deliver an intoxicating, boundary-crossing fragrance that defies traditional gender classification." }, { name: "Giorgio Armani Emporio Armani EDT", tagline: "Best Sophisticated Woody Unisex", body: "Vetiver, warm spices, and polished aromatic woods create a sophisticated, versatile scent profile appealing to all genders." }],
      tipsHeading: "Why Unisex Fragrance is Taking Over",
      tips: [{ label: "Modern Perfumery Trends", text: "Contemporary perfumers increasingly reject rigid gender marketing — focusing instead on raw material quality and compositional artistry." }, { label: "Share With Your Partner", text: "Unisex scents are the perfect excuse for shared fragrance wardrobes, saving money while expanding scent variety." }, { label: "Easier to Layer", text: "Unisex fragrances layer effortlessly with gender-specific scents to create unique custom combinations unique to you." }],
      ctaHeading: "Shop Modern Unisex Fragrances", ctaText: 'Browse our complete collection of unisex and niche-style fragrances at outlet prices. <a href="/shop/unisex-fragrances" style="color:#b8935a;font-weight:bold;">Shop Unisex Fragrances →</a>' },
    "best-beginner-fragrances-for-men": { slug: "best-beginner-fragrances-for-men", title: "10 Best Beginner Fragrances for Men (First Cologne Buying Guide 2024)", metaDescription: "Starting your fragrance journey? Discover the best beginner-friendly designer colognes for men. Easy to wear, universally liked, outlet-priced from RangOutlet.", excerpt: "Starting your fragrance collection? These crowd-pleasing designer scents are perfect first bottles.", publishDate: "2024-10-12T08:00:00+00:00", modifiedDate: "2024-10-12T08:00:00+00:00", author: "RangOutlet Fragrance Experts", coverImage: "https://www.rangoutlet.com/assets/images/guides/beginner-fragrances-banner.jpg", category: "Beginner Guides", breadcrumb: "Best Beginner Colognes", readTime: "5 min read", featuredSkus: ["411205", "402424", "571506"], productsHeading: "Featured Beginner-Friendly Colognes",
      intro: ["Buying your first designer cologne can feel overwhelming — thousands of scents, confusing fragrance pyramids, and intimidating price tags. The best beginner fragrances share key traits: universally liked scent profiles, moderate projection, versatile wear occasions, and reasonable prices.", "These crowd-pleasing picks from our catalog build fragrance confidence without complexity."],
      items: [{ name: "Dolce & Gabbana for Men EDT", tagline: "Best All-Around Beginner Choice", body: "A balanced blend of spicy lavender, warm amber, and bright citrus — pleasant to nearly everyone, versatile for any occasion, and famously flattering on young men entering fragrance." }, { name: "Burberry Weekend for Men EDT", tagline: "Best Easy-to-Wear Fresh Scent", body: "Clean, crisp, and professional. Impossible to over-apply, impossible to offend. The perfect first fragrance for high school, college, or new professionals." }, { name: "Calvin Klein Obsession EDT", tagline: "Best Classic Beginner Oriental", body: "An iconic warm oriental that introduces beginners to deeper, more complex scent profiles — a stepping stone to niche fragrance exploration." }],
      tipsHeading: "Fragrance Buying Rules for Beginners",
      tips: [{ label: "Start with Designer, Not Niche", text: "Designer EDTs ($30-$100) are forgiving and universally pleasing. Save $300+ niche bottles for after developing scent preferences." }, { label: "Test Before Committing", text: "If possible, request samples or decants before purchasing a full bottle — scent chemistry varies dramatically between individuals." }, { label: "Build a 3-Fragrance Rotation", text: "Start with one fresh daytime, one warm nighttime, and one versatile all-purpose scent — this covers virtually all occasions perfectly." }],
      ctaHeading: "Start Your Fragrance Journey", ctaText: 'Browse beginner-friendly designer colognes at outlet prices with free shipping over $50. <a href="/shop/mens-cologne" style="color:#b8935a;font-weight:bold;">Shop Beginner Colognes →</a>' },
    "how-to-choose-your-signature-scent": { slug: "how-to-choose-your-signature-scent", title: "How to Choose Your Signature Scent — Complete Fragrance Buying Guide", metaDescription: "Learn how to pick your perfect signature fragrance. Expert buying guide covering scent families, concentration, longevity & more at RangOutlet.", excerpt: "The ultimate educational guide to selecting a defining personal fragrance you'll love wearing daily.", publishDate: "2024-10-13T08:00:00+00:00", modifiedDate: "2024-10-13T08:00:00+00:00", author: "RangOutlet Fragrance Experts", coverImage: "https://www.rangoutlet.com/assets/images/guides/signature-scent-banner.jpg", category: "Educational Guides", breadcrumb: "How to Choose Your Signature Scent", readTime: "8 min read", featuredSkus: ["463402", "532708", "411205"], productsHeading: "Popular Signature Scent Candidates",
      intro: ["A signature scent is more than a fragrance — it's an olfactory extension of your identity. The perfect pick triggers memory, projects confidence, and leaves a lasting impression that becomes synonymous with you.", "Choosing wisely means understanding fragrance families, concentration levels, longevity expectations, and how scents interact with your unique skin chemistry."],
      items: [{ name: "Step 1: Identify Your Fragrance Family", tagline: "Discover Your Scent Personality", body: "The seven major families are Woody, Floral, Oriental (spicy), Fresh (citrus/aquatic), Fougère (lavender), Chypre (mossy), and Gourmand (edible notes). Browse samples across each family to narrow your preferred category." }, { name: "Step 2: Choose Concentration Level", tagline: "Match Concentration to Lifestyle", body: "EDT (5-15% oils): Light, fresh, 4-6 hour wear. EDP (15-20% oils): Richer, deeper, 6-10 hour wear. Parfum (20%+ oils): Luxurious, 10+ hour wear. Choose EDP for most signature-scent purposes." }, { name: "Step 3: Test On Your Skin", tagline: "Skin Chemistry Matters", body: "Never buy based on a smell from the bottle or paper strip. Apply to your pulse points and wait 2-6 hours — base notes reveal the true scent character on YOUR skin specifically." }],
      tipsHeading: "Signature Scent Selection Rules",
      tips: [{ label: "Match Scent to Climate", text: "Hot climates favor fresh, airy scents. Cold climates showcase warm, dense fragrances best." }, { label: "Consider Your Wardrobe", text: "Minimalist dressers suit clean modern scents. Classic dressers shine with timeless orientals and chypres." }, { label: "Trust Your Partner's Reaction", text: "Signature scent compliments from loved ones matter more than fragrance community reviews on YouTube or Reddit." }],
      ctaHeading: "Discover Your Signature Scent", ctaText: 'Browse over 10,000 authentic designer fragrances across every scent family. <a href="/shop" style="color:#b8935a;font-weight:bold;">Start Exploring →</a>' },
    "top-10-celebrity-inspired-fragrances": { slug: "top-10-celebrity-inspired-fragrances", title: "Top 10 Celebrity-Inspired Fragrances (2024 Trending Scents)", metaDescription: "Shop the designer fragrances worn by top celebrities. Trending scents from Hollywood stars at discount outlet prices from RangOutlet.", excerpt: "Scents worn by Hollywood A-listers, musicians, and influencers—all available at outlet pricing.", publishDate: "2024-10-14T08:00:00+00:00", modifiedDate: "2024-10-14T08:00:00+00:00", author: "RangOutlet Fragrance Experts", coverImage: "https://www.rangoutlet.com/assets/images/guides/celebrity-fragrances-banner.jpg", category: "Trending Fragrance Guides", breadcrumb: "Celebrity-Inspired Fragrances", readTime: "6 min read", featuredSkus: ["463402", "532708", "400105"], productsHeading: "Featured Celebrity-Favorite Fragrances",
      intro: ["Celebrities invest serious time and money crafting their personal brand — and signature fragrance plays a key role in their red-carpet presence. From Hollywood A-listers to chart-topping musicians, these icons have made certain designer scents globally famous.", "Discover the authentic designer fragrances worn and endorsed by top celebrities, all available in our outlet catalog at genuine discount pricing."],
      items: [{ name: "Tom Ford Black Orchid EDP", tagline: "The Celebrity Red Carpet Favorite", body: "A longtime favorite of Hollywood stylists and celebrities seeking dramatic, dark luxury on major events. Rich black truffle and dark chocolate command any room instantly." }, { name: "Chanel Coco Mademoiselle EDP", tagline: "The Icon of Elegance", body: "Famously worn by Keira Knightley in Chanel campaigns and countless A-list actresses attending global premieres. Timeless, powerful, universally admired." }, { name: "Yves Saint Laurent Opium EDT", tagline: "The Legendary Celebrity Classic", body: "A fragrance history maker, worn by icons from Catherine Deneuve to modern-day stars. Rich oriental spice with vanilla warmth that defines Hollywood glamour." }],
      tipsHeading: "How Celebrities Choose Fragrances",
      tips: [{ label: "Signature Scent Branding", text: "Many celebrities commit to one defining fragrance for years — creating memorable scent associations with their public image and persona." }, { label: "Red Carpet Projection", text: "Stars prefer high-projection EDP concentrations for events, where the fragrance needs to reach interviewers and photographers from 6+ feet away." }, { label: "Private vs Public Scents", text: "Many A-listers rotate between a public 'signature' and private, more intimate scents reserved only for family and loved ones." }],
      ctaHeading: "Shop Celebrity-Favorite Fragrances", ctaText: 'Get Hollywood-level fragrance at outlet prices with authentic guarantee. <a href="/shop" style="color:#b8935a;font-weight:bold;">Shop Celebrity Scents →</a>' }
  };

  const GUIDES_DATA = {};
  Object.keys(GUIDES_DATA_RAW).forEach(key => {
    const g = GUIDES_DATA_RAW[key];
    GUIDES_DATA[key] = { ...g, content: buildGuideHtml(g) };
  });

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
    return `<svg viewBox="0 0 60 100" xmlns="http://www.w3.org/2000/svg" style="width:60%;height:60%;"><rect x="22" y="6" width="16" height="10" rx="2" fill="#b8935a"/><path d="M18 16 C18 16 14 24 14 34 L14 86 C14 92 18 96 25 96 L35 96 C42 96 46 92 46 86 L46 34 C46 24 42 16 42 16 Z" fill="none" stroke="#b8935a" stroke-width="2"/></svg>`;
  }

  // ==========================================
  // 📊 TASK C: GA4 Analytics Helper
  // ==========================================
  function trackEvent(eventName, params) {
    try {
      if (window.gtag) window.gtag('event', eventName, params || {});
      if (window.clarity) window.clarity('event', eventName);
    } catch(e) {}
  }

  // ==========================================
  // ⭐ Star Rating (deterministic)
  // ==========================================
  function hashCode(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h<<5)-h) + str.charCodeAt(i), h |= 0;
    return Math.abs(h);
  }
  function productRating(p) {
    const h = hashCode(String(p.id || p.sku || p.name));
    const rating = (4.3 + (h % 70) / 100).toFixed(1);
    const count = 42 + (h % 480);
    return { rating: parseFloat(rating), count };
  }
  function starsHtml(rating) {
    const full = Math.floor(rating);
    const half = (rating - full) >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return '★'.repeat(full) + (half ? '☆' : '') + '✩'.repeat(empty);
  }

  // ---------------- Wishlist ----------------
  let wishlist = [];
  try { wishlist = JSON.parse(localStorage.getItem('rangoutlet_wishlist') || '[]'); } catch(e){ wishlist = []; }
  function saveWishlist(){ try { localStorage.setItem('rangoutlet_wishlist', JSON.stringify(wishlist)); } catch(e){} }
  function isWished(id){ return wishlist.includes(id); }
  function toggleWish(id){
    if (isWished(id)) wishlist = wishlist.filter(x => x !== id);
    else { wishlist.push(id); trackEvent('add_to_wishlist', { item_id: id }); }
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
    const r = productRating(p);
    return `<div class="p-card" data-id="${p.id}" data-slug="${p.slug||p.id}" role="link" tabindex="0">
      <button class="wish-btn ${isWished(p.id)?'active':''}" data-wish="${p.id}" aria-label="Save to wishlist"><svg viewBox="0 0 24 24" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.6Z"/></svg></button>
      <div class="thumb"><img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.parentElement.innerHTML=window.__svgPh();"></div>
      <div class="body">
        <div class="pbrand">${p.brand}</div>
        <h4>${p.name}</h4>
        <div class="psize">${p.size || ''}</div>
        <div class="p-rating" style="color:#f0a500;font-size:13px;margin:4px 0 2px;letter-spacing:1px;">${starsHtml(r.rating)} <span style="color:#666;font-size:12px;letter-spacing:0;">${r.rating} (${r.count})</span></div>
        <div class="prow"><span class="price">${fmt(p.price)}</span><button class="add-mini" data-id="${p.id}">Add</button></div>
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

  // ==========================================
  // 🎯 TASK F: Announcement Bar Rotator
  // ==========================================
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

  // ==========================================
  // 👥 TASK A: Social Proof Rotating Toaster
  // ==========================================
  function initSocialProofToaster() {
    const toastEl = document.getElementById('socialProofToast');
    if (!toastEl || !state.all.length) return;

    function showOne() {
      const p = state.all[Math.floor(Math.random() * Math.min(state.all.length, 200))];
      if (!p) return;
      const name = SOCIAL_PROOF_NAMES[Math.floor(Math.random() * SOCIAL_PROOF_NAMES.length)];
      const city = SOCIAL_PROOF_CITIES[Math.floor(Math.random() * SOCIAL_PROOF_CITIES.length)];
      const time = SOCIAL_PROOF_TIMES[Math.floor(Math.random() * SOCIAL_PROOF_TIMES.length)];
      toastEl.innerHTML = `
        <style>@keyframes spIn{from{transform:translateX(-110%);opacity:0}to{transform:translateX(0);opacity:1}}</style>
        <div style="display:flex;gap:10px;align-items:center;">
          <img src="${p.image}" alt="" style="width:40px;height:40px;object-fit:contain;border-radius:6px;background:#f7f5f1;" onerror="this.style.display='none'">
          <div style="flex-grow:1;">
            <div style="font-weight:600;color:#1d1d1f;">${name} from ${city}</div>
            <div style="color:#666;">just bought ${p.brand} ${p.name}</div>
            <div style="color:#999;font-size:11px;margin-top:2px;">${time}</div>
          </div>
          <button onclick="document.getElementById('socialProofToast').style.display='none'" style="background:none;border:0;color:#999;cursor:pointer;font-size:18px;">✕</button>
        </div>
      `;
      toastEl.style.display = 'block';
      toastEl.style.animation = 'spIn .4s ease-out';
      setTimeout(() => { toastEl.style.display = 'none'; }, 6000);
    }

    setTimeout(showOne, 8000);
    setInterval(showOne, 25000);
  }

  // ==========================================
  // 🧪 TASK D: Scent Finder Quiz
  // ==========================================
  function initQuiz() {
    const btn = document.getElementById('startQuizBtn');
    const overlay = document.getElementById('quizOverlay');
    if (!btn || !overlay) return;

    btn.addEventListener('click', () => {
      trackEvent('quiz_start', {});
      openQuiz();
    });

    function openQuiz() {
      overlay.style.display = 'flex';
      renderQuizStep(0, []);
    }
    function closeQuiz() { overlay.style.display = 'none'; }

    function renderQuizStep(step, answers) {
      if (step >= QUIZ_QUESTIONS.length) return renderQuizResults(answers);
      const q = QUIZ_QUESTIONS[step];
      const progress = ((step + 1) / QUIZ_QUESTIONS.length * 100).toFixed(0);
      overlay.innerHTML = `
        <div style="background:#fff;border-radius:16px;max-width:520px;width:100%;padding:32px 28px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.3);">
          <button id="qzClose" style="position:absolute;top:12px;right:14px;background:none;border:0;font-size:22px;cursor:pointer;color:#999;">✕</button>
          <div style="background:#e3e3e8;height:6px;border-radius:999px;overflow:hidden;margin-bottom:20px;">
            <div style="width:${progress}%;height:100%;background:#b8935a;transition:width .3s;"></div>
          </div>
          <div style="color:#999;font-size:12px;margin-bottom:8px;">Question ${step + 1} of ${QUIZ_QUESTIONS.length}</div>
          <h2 style="margin:0 0 20px;font-size:1.4em;color:#1d1d1f;">${q.q}</h2>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${q.options.map((opt, i) => `
              <button class="qz-opt" data-idx="${i}" style="padding:16px;background:#faf6ee;border:2px solid transparent;border-radius:12px;cursor:pointer;text-align:left;font-size:15px;color:#333;transition:.2s;" onmouseover="this.style.borderColor='#b8935a';this.style.background='#fff'" onmouseout="this.style.borderColor='transparent';this.style.background='#faf6ee'">${opt.label}</button>
            `).join('')}
          </div>
        </div>
      `;
      document.getElementById('qzClose').onclick = closeQuiz;
      overlay.querySelectorAll('.qz-opt').forEach(b => {
        b.addEventListener('click', () => {
          const idx = parseInt(b.getAttribute('data-idx'));
          renderQuizStep(step + 1, [...answers, q.options[idx]]);
        });
      });
    }

    function renderQuizResults(answers) {
      trackEvent('quiz_complete', { answers: answers.map(a => a.tag).join(',') });

      // Match products
      const genderTag = answers[0]?.tag;
      const budgetMin = answers[3]?.min || 0;
      const budgetMax = answers[3]?.max || 9999;

      let matches = state.all.filter(p => {
        if (genderTag && genderTag !== 'any' && p.category !== genderTag) return false;
        if (p.price < budgetMin || p.price > budgetMax) return false;
        return true;
      });

      // Shuffle & take top 4
      matches = matches.sort(() => Math.random() - 0.5).slice(0, 4);
      if (!matches.length) matches = state.all.slice(0, 4);

      overlay.innerHTML = `
        <div style="background:#fff;border-radius:16px;max-width:720px;width:100%;padding:32px 28px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.3);max-height:90vh;overflow-y:auto;">
          <button id="qzClose2" style="position:absolute;top:12px;right:14px;background:none;border:0;font-size:22px;cursor:pointer;color:#999;">✕</button>
          <div style="text-align:center;margin-bottom:24px;">
            <div style="font-size:40px;">🎉</div>
            <h2 style="margin:8px 0;color:#1d1d1f;">Your Perfect Matches!</h2>
            <p style="color:#666;margin:0;">Based on your preferences, we recommend:</p>
          </div>
          <div id="qzMatches" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;margin-bottom:20px;"></div>
          <div style="background:#faf6ee;padding:20px;border-radius:12px;text-align:center;">
            <h3 style="margin:0 0 8px;font-size:1.1em;">💌 Save Your Results</h3>
            <p style="color:#666;font-size:13px;margin:0 0 14px;">Get your personalized matches + 10% off code sent to your email.</p>
            <form id="qzEmailForm" style="display:flex;gap:8px;max-width:360px;margin:0 auto;">
              <input id="qzEmail" type="email" placeholder="you@email.com" required style="flex-grow:1;padding:11px 14px;border:1px solid #d2d2d7;border-radius:8px;font-size:14px;">
              <button type="submit" style="padding:11px 20px;background:#b8935a;color:#fff;border:0;border-radius:8px;font-weight:600;cursor:pointer;">Send</button>
            </form>
            <div id="qzMsg" style="margin-top:8px;font-size:13px;min-height:16px;"></div>
          </div>
        </div>
      `;
      document.getElementById('qzClose2').onclick = closeQuiz;
      const grid = document.getElementById('qzMatches');
      grid.innerHTML = matches.map(p => productCard(p)).join('');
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
            trackEvent('quiz_email_submit', {});
            setTimeout(closeQuiz, 1800);
          } else { msg.style.color = '#b00020'; msg.textContent = 'Try again'; }
        } catch (err) { msg.style.color = '#b00020'; msg.textContent = 'Network error'; }
      });
    }
  }

  // ==========================================
  // 🔗 TASK B: Homepage Guides + Related Products
  // ==========================================
  function renderHomeGuides() {
    const section = document.getElementById('homeGuidesSection');
    const grid = document.getElementById('homeGuidesGrid');
    if (!section || !grid) return;
    const guides = Object.values(GUIDES_DATA).slice(0, 6);
    grid.innerHTML = guides.map(g => `
      <article class="guide-card" style="background:#fff;border:1px solid #eee;border-radius:12px;overflow:hidden;cursor:pointer;transition:transform 0.2s, box-shadow 0.2s;" onmouseover="this.style.transform='translateY(-4px)';this.style.boxShadow='0 8px 20px rgba(0,0,0,0.08)';" onmouseout="this.style.transform='';this.style.boxShadow='';" onclick="window.__goGuide('${g.slug}')">
        <div style="height:140px;background:linear-gradient(135deg,#b8935a 0%, #8b6b3f 100%);display:flex;align-items:center;justify-content:center;color:#fff;font-size:2.5em;">📖</div>
        <div style="padding:16px;">
          <span style="font-size:10px;color:#b8935a;text-transform:uppercase;letter-spacing:1px;font-weight:600;">${g.category || 'Guide'}</span>
          <h3 style="margin:6px 0;font-size:1em;line-height:1.3;color:#222;">${g.title}</h3>
          <div style="color:#999;font-size:12px;margin-top:8px;">${g.readTime || '5 min read'}</div>
        </div>
      </article>
    `).join('');
    section.style.display = 'block';
  }

  function renderFrequentlyBoughtTogether(currentProduct) {
    // Pick 2 complementary products: same category, different brand, similar price range
    const complementary = state.all.filter(p => 
      p.id !== currentProduct.id &&
      p.category === currentProduct.category &&
      p.brand !== currentProduct.brand &&
      Math.abs(p.price - currentProduct.price) < currentProduct.price * 0.6
    ).sort(() => Math.random() - 0.5).slice(0, 2);

    if (complementary.length < 1) return '';

    const bundleItems = [currentProduct, ...complementary];
    const bundleTotal = bundleItems.reduce((s, p) => s + p.price, 0);
    const bundleDiscount = bundleTotal * 0.05;
    const bundleFinal = bundleTotal - bundleDiscount;

    return `
      <div style="margin:40px 0;padding:24px;background:#faf6ee;border-radius:16px;">
        <h2 style="margin:0 0 16px;font-size:1.3em;">🎁 Frequently Bought Together</h2>
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:16px;">
          ${bundleItems.map((p, i) => `
            ${i > 0 ? '<div style="font-size:1.5em;color:#b8935a;">+</div>' : ''}
            <div style="text-align:center;background:#fff;padding:10px;border-radius:10px;min-width:110px;">
              <img src="${p.image}" alt="${p.name}" style="width:80px;height:80px;object-fit:contain;" onerror="this.style.display='none'">
              <div style="font-size:11px;color:#666;margin-top:4px;">${p.brand}</div>
              <div style="font-size:12px;font-weight:600;">${p.name}</div>
              <div style="font-size:13px;color:#b8935a;font-weight:700;margin-top:4px;">${fmt(p.price)}</div>
            </div>
          `).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;padding-top:14px;border-top:1px solid #e8e8ed;">
          <div>
            <div style="font-size:14px;color:#666;">Bundle Price (Save 5%):</div>
            <div style="font-size:1.4em;font-weight:700;color:#1d1d1f;">
              <span style="color:#999;text-decoration:line-through;font-size:0.75em;font-weight:400;">${fmt(bundleTotal)}</span>
              ${fmt(bundleFinal)}
            </div>
          </div>
          <button id="addBundleBtn" style="background:#b8935a;color:#fff;border:0;padding:12px 24px;border-radius:10px;font-weight:700;cursor:pointer;">Add All ${bundleItems.length} to Bag</button>
        </div>
      </div>
    `;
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
          <div class="emoji">${catIcons[cat]}</div><h3>${CATEGORY_LABELS[cat]}</h3><div class="count">${counts[cat].toLocaleString()} products</div>
        </div>
      `).join('');
      catGrid.querySelectorAll('.cat-card').forEach(c => c.addEventListener('click', () => go('/shop/' + CATEGORY_PATH[c.getAttribute('data-cat')])));
    }
    const step = Math.max(1, Math.floor(state.all.length / 12));
    const featured = state.all.filter((_,i) => i % step === 0).slice(0, 12);
    const featScroll = document.getElementById('featuredScroll');
    if(featScroll){ featScroll.innerHTML = featured.map(productCard).join(''); wireCardEvents(featScroll); }
    const step2 = Math.max(1, Math.floor(state.all.length / 130) || 1);
    const more = state.all.filter((_,i) => i % step2 === 7).slice(0, 8);
    const mGrid = document.getElementById('moreGrid');
    if(mGrid){ mGrid.innerHTML = more.map(productCard).join(''); wireCardEvents(mGrid); }
    const brandCounts = {};
    state.all.forEach(p => { brandCounts[p.brand] = (brandCounts[p.brand]||0)+1; });
    const topBrands = Object.entries(brandCounts).sort((a,b)=>b[1]-a[1]).slice(0,16).map(x=>x[0]);
    const bPills = document.getElementById('brandPills');
    if(bPills){
      bPills.innerHTML = topBrands.map(b => `<div class="brand-pill" data-brand="${b}">${b}</div>`).join('');
      bPills.querySelectorAll('.brand-pill').forEach(el => el.addEventListener('click', () => {
        state.shop = Object.assign(state.shop, { brands: new Set([el.getAttribute('data-brand')]), category:'', visibleCount: PAGE_SIZE });
        go('/shop');
      }));
    }
    renderHomeGuides();
    observeFades();
  }

  // ---------------- Shop view ----------------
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
    const items = [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
      { "@type": "ListItem", "position": 2, "name": "Shop", "item": `${SITE_URL}/shop` }
    ];
    if (catKey && CATEGORY_PATH[catKey]) items.push({ "@type": "ListItem", "position": 3, "name": CATEGORY_LABELS[catKey] || catKey, "item": `${SITE_URL}/shop/${CATEGORY_PATH[catKey]}` });
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items });
  }

  function shopFilteredList(){
    let list = state.all.filter(p => {
      if (state.shop.category && p.category !== state.shop.category) return false;
      if (state.shop.brands.size && !state.shop.brands.has(p.brand)) return false;
      if (p.price < state.shop.priceMin || p.price > state.shop.priceMax) return false;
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
    grid.innerHTML = visible.map(productCard).join('');
    wireCardEvents(grid);
    const lmWrap = document.getElementById('loadMoreWrap');
    if(lmWrap) lmWrap.style.display = visible.length < list.length ? 'block' : 'none';
  }

  const loadMoreBtn = document.getElementById('loadMoreBtn');
  if(loadMoreBtn) loadMoreBtn.addEventListener('click', () => { state.shop.visibleCount += PAGE_SIZE; renderShop(); });

  function renderWishlistPage(){
    const grid = document.getElementById('wishlistGrid');
    if(!grid) return;
    const items = wishlist.map(id => state.byId[id]).filter(Boolean);
    if (items.length === 0){ grid.innerHTML = '<div class="wishlist-empty">Your wishlist is empty. <a href="/shop" style="text-decoration:underline;">Start browsing</a> to save your favorites.</div>'; return; }
    grid.innerHTML = items.map(productCard).join('');
    wireCardEvents(grid);
  }
  const wishTog = document.getElementById('wishToggle');
  if(wishTog) wishTog.addEventListener('click', () => go('/wishlist'));

  // ---------------- Guides ----------------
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
    if (!container) { container = document.createElement('section'); container.id = 'view-guides'; container.hidden = true; (document.querySelector('main') || document.body).appendChild(container); }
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
        <nav aria-label="Breadcrumb" style="margin-bottom:20px;font-size:14px;color:#666;"><a href="/" style="color:#b8935a;">Home</a> / <span>Guides</span></nav>
        <header style="text-align:center;margin-bottom:40px;">
          <h1 style="font-size:2.4em;margin-bottom:12px;">Fragrance Buying Guides</h1>
          <p style="color:#666;font-size:1.1em;max-width:640px;margin:0 auto;">Expert reviews, scent comparisons, and buying guides to help you find your signature fragrance at outlet prices.</p>
        </header>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:24px;">${guideCards}</div>
      </div>
    `;
    injectGuidesIndexSchema();
  }

  function injectGuidesIndexSchema() {
    let script = document.getElementById('ldGuides');
    if (!script) { script = document.createElement('script'); script.id = 'ldGuides'; script.type = 'application/ld+json'; document.head.appendChild(script); }
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "CollectionPage", "name": "Fragrance Buying Guides", "description": "Expert fragrance buying guides and perfume reviews from RangOutlet.", "url": `${SITE_URL}/guides`, "breadcrumb": { "@type": "BreadcrumbList", "itemListElement": [{ "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL }, { "@type": "ListItem", "position": 2, "name": "Guides", "item": `${SITE_URL}/guides` }] }, "hasPart": Object.values(GUIDES_DATA).map(g => ({ "@type": "BlogPosting", "headline": g.title, "url": `${SITE_URL}/guides/${g.slug}`, "datePublished": g.publishDate, "author": { "@type": "Organization", "name": g.author } })) });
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
    if (!container) { container = document.createElement('section'); container.id = 'view-guide-detail'; container.hidden = true; (document.querySelector('main') || document.body).appendChild(container); }
    container.innerHTML = guide.content;
    if (guide.featuredSkus && guide.featuredSkus.length > 0) {
      const prodContainer = document.getElementById('guideFeaturedProducts');
      if (prodContainer) {
        const matching = state.all.filter(p => guide.featuredSkus.includes(String(p.id)));
        if (matching.length > 0) { prodContainer.innerHTML = matching.map(productCard).join(''); wireCardEvents(prodContainer); }
        else prodContainer.innerHTML = '<p style="color:#999;grid-column:1/-1;">Featured products loading...</p>';
      }
    }
    injectGuideSchema(guide);
    window.scrollTo(0, 0);
  }

  function injectGuideSchema(guide) {
    let script = document.getElementById('ldGuideDetail');
    if (!script) { script = document.createElement('script'); script.id = 'ldGuideDetail'; script.type = 'application/ld+json'; document.head.appendChild(script); }
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": [{ "@type": "BlogPosting", "@id": `${SITE_URL}/guides/${guide.slug}#article`, "isPartOf": { "@type": "WebPage", "@id": `${SITE_URL}/guides/${guide.slug}` }, "headline": guide.title, "description": guide.metaDescription, "image": guide.coverImage ? [guide.coverImage] : [], "datePublished": guide.publishDate, "dateModified": guide.modifiedDate, "mainEntityOfPage": `${SITE_URL}/guides/${guide.slug}`, "author": { "@type": "Organization", "name": guide.author, "url": SITE_URL }, "publisher": { "@type": "Organization", "name": "RangOutlet", "url": SITE_URL, "logo": { "@type": "ImageObject", "url": `${SITE_URL}/assets/images/logo.png` } } }, { "@type": "BreadcrumbList", "@id": `${SITE_URL}/guides/${guide.slug}#breadcrumb`, "itemListElement": [{ "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL }, { "@type": "ListItem", "position": 2, "name": "Guides", "item": `${SITE_URL}/guides` }, { "@type": "ListItem", "position": 3, "name": guide.title, "item": `${SITE_URL}/guides/${guide.slug}` }] }] });
  }

  function clearGuideSchema() {
    const detail = document.getElementById('ldGuideDetail'); if (detail) detail.remove();
    const index = document.getElementById('ldGuides'); if (index) index.remove();
  }

  window.__goGuide = function(slug) { go('/guides/' + slug); };

  // ---------------- Product Detail ----------------
  let pdQty = 1;
  function renderProductDetail(id){
    const p = state.bySlug[id] || state.byId[id];
    if (!p){ show404(); return; }
    pdQty = 1;
    trackEvent('view_item', { item_id: p.id, item_name: p.name, item_brand: p.brand, price: p.price });
    if(document.getElementById('pdQtyVal')) document.getElementById('pdQtyVal').textContent = '1';
    if(document.getElementById('pdBreadcrumb')) document.getElementById('pdBreadcrumb').innerHTML = `<a href="/">Home</a> / <a href="/shop/${CATEGORY_PATH[p.category]}">${CATEGORY_LABELS[p.category]||'Shop'}</a> / ${p.name}`;

    const pdImg = document.getElementById('pdImage');
    const videoApiUrl = `https://orders-api.khatrihemant.workers.dev/api/video?id=${p.id}`;
    let pdVideo = document.getElementById('pdVideo');
    if (!pdVideo && pdImg && pdImg.parentElement) {
      pdVideo = document.createElement('video'); pdVideo.id = 'pdVideo';
      pdVideo.autoplay = true; pdVideo.loop = true; pdVideo.muted = true; pdVideo.playsInline = true;
      pdVideo.style.cssText = "width:100%; height:100%; object-fit:contain; border-radius:12px; display:none;";
      pdImg.parentElement.insertBefore(pdVideo, pdImg);
    }
    fetch(videoApiUrl, { method: 'HEAD' })
      .then(res => {
        if (res.ok && pdVideo && pdImg) { pdVideo.src = videoApiUrl; pdVideo.style.display = 'block'; pdImg.style.display = 'none'; injectGoogleVideoSchema(p, videoApiUrl); }
        else { if (pdVideo) pdVideo.style.display = 'none'; if (pdImg) { pdImg.style.display = 'block'; pdImg.src = p.image; pdImg.alt = p.name + ' by ' + p.brand; } }
      })
      .catch(() => { if (pdVideo) pdVideo.style.display = 'none'; if (pdImg) { pdImg.style.display = 'block'; pdImg.src = p.image; } });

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

    const related = state.all.filter(x => x.brand === p.brand && x.id !== p.id).slice(0, 10);
    const relScroll = document.getElementById('relatedScroll');
    if(relScroll){ relScroll.innerHTML = related.map(productCard).join(''); wireCardEvents(relScroll); }

    // 🔗 TASK B: Inject "Frequently Bought Together" bundle
    const fbtHtml = renderFrequentlyBoughtTogether(p);
    if (fbtHtml && relScroll && relScroll.parentElement) {
      let fbtContainer = document.getElementById('fbtContainer');
      if (!fbtContainer) {
        fbtContainer = document.createElement('div');
        fbtContainer.id = 'fbtContainer';
        relScroll.parentElement.insertBefore(fbtContainer, relScroll.previousElementSibling || relScroll);
      }
      fbtContainer.innerHTML = fbtHtml;
      const bundleBtn = document.getElementById('addBundleBtn');
      if (bundleBtn) {
        bundleBtn.addEventListener('click', () => {
          const complementary = state.all.filter(x => x.id !== p.id && x.category === p.category && x.brand !== p.brand && Math.abs(x.price - p.price) < p.price * 0.6).sort(() => Math.random() - 0.5).slice(0, 2);
          [p, ...complementary].forEach(item => addToCart(item.id, 1));
          toast('Bundle added to bag ✓');
          trackEvent('add_bundle_to_cart', { count: 1 + complementary.length });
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
    const schema = {
      "@context": "https://schema.org/", "@type": "Product",
      "name": `${product.brand} ${product.name}${product.size ? ' ' + product.size : ''}`.trim(),
      "image": img ? [img] : [],
      "description": product.desc || `${product.brand} ${product.name} — authentic designer fragrance at outlet prices.`,
      "sku": product.id || product.sku || '',
      "brand": { "@type": "Brand", "name": product.brand || "RangOutlet" },
      "aggregateRating": { "@type": "AggregateRating", "ratingValue": r.rating.toFixed(1), "reviewCount": r.count, "bestRating": "5", "worstRating": "1" },
      "offers": { "@type": "Offer", "url": window.location.href, "priceCurrency": "USD", "price": Number(product.price || 0).toFixed(2), "priceValidUntil": "2027-12-31", "itemCondition": "https://schema.org/NewCondition", "availability": "https://schema.org/InStock", "seller": { "@type": "Organization", "name": "RangOutlet" } }
    };
    if (product.gtin || product.upc || product.barcode) schema.gtin13 = String(product.gtin || product.upc || product.barcode);
    ldScript.textContent = JSON.stringify(schema);
    const title = `${product.brand} ${product.name}${product.size ? ' ' + product.size : ''} | RangOutlet`;
    const desc = product.desc ? product.desc.slice(0, 155) : `Buy authentic ${product.brand} ${product.name} at outlet prices. Free shipping over $50.`;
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
    const fbt = document.getElementById('fbtContainer');
    if (fbt) fbt.remove();
  }

  function injectGoogleVideoSchema(product, videoUrl) {
    let existingSchema = document.getElementById('googleVideoSchema');
    if (existingSchema) existingSchema.remove();
    const schemaScript = document.createElement('script');
    schemaScript.id = 'googleVideoSchema'; schemaScript.type = 'application/ld+json';
    schemaScript.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "VideoObject", "name": `${product.brand} ${product.name} ${product.size || ''} Showcase Video`, "description": `Watch authentic ${product.brand} ${product.name} fragrance showcase at outlet pricing on RangOutlet.`, "thumbnailUrl": [product.image], "uploadDate": new Date().toISOString(), "contentUrl": videoUrl, "embedUrl": window.location.href, "publisher": { "@type": "Organization", "name": "RangOutlet" } });
    document.head.appendChild(schemaScript);
  }

  // ---------------- Cart ----------------
  let cart = {};
  try { const saved = localStorage.getItem('rangoutlet_cart'); if (saved) cart = JSON.parse(saved); } catch(e){ cart = {}; }
  function saveCart(){ try { localStorage.setItem('rangoutlet_cart', JSON.stringify(cart)); } catch(e){} }
  function addToCart(id, qty){
    qty = qty || 1;
    cart[id] = (cart[id]||0) + qty;
    saveCart(); renderCart();
    const p = state.byId[id];
    if (p) trackEvent('add_to_cart', { item_id: id, item_name: p.name, price: p.price, quantity: qty });
  }
  function changeQty(id, delta){ if (!cart[id]) return; cart[id] += delta; if (cart[id] <= 0) delete cart[id]; saveCart(); renderCart(); }
  function removeItem(id){ delete cart[id]; saveCart(); renderCart(); }
  function cartSubtotal(){ return Object.keys(cart).reduce((sum, id) => { const p = state.byId[id]; return p ? sum + p.price*cart[id] : sum; }, 0); }
  function computeShipping(subtotal){ if (state.promo && state.promo.type === 'freeship') return 0; return subtotal >= FREE_SHIP_THRESHOLD || subtotal === 0 ? 0 : FLAT_SHIPPING; }
  function computeDiscount(subtotal){ if (!state.promo) return 0; if (state.promo.type === 'percent') return subtotal * (state.promo.value/100); if (state.promo.type === 'flat') return subtotal >= (state.promo.minOrder||0) ? state.promo.value : 0; return 0; }

  function renderShipProgress(subtotal) {
    let el = document.getElementById('shipProgressWrap');
    if (!el) {
      const drawerFoot = document.querySelector('.drawer-foot');
      const itemsEl = document.getElementById('drawerItems');
      if (!drawerFoot || !itemsEl) return;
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
      el.innerHTML = `<div style="font-size:13px;color:#1b7f3a;font-weight:700;margin-bottom:6px;">🎉 You qualify for FREE Shipping!</div><div style="background:#e3e3e8;height:8px;border-radius:999px;overflow:hidden;"><div style="width:100%;height:100%;background:linear-gradient(90deg,#b8935a,#1b7f3a);transition:width .4s;"></div></div>`;
    } else {
      el.innerHTML = `<div style="font-size:13px;color:#333;margin-bottom:6px;">You're <strong style="color:#b8935a;">${fmt(remaining)}</strong> away from <strong>FREE Shipping 🚚</strong></div><div style="background:#e3e3e8;height:8px;border-radius:999px;overflow:hidden;"><div style="width:${pct.toFixed(0)}%;height:100%;background:#b8935a;transition:width .4s;"></div></div>`;
    }
  }

  function renderCart(){
    const ids = Object.keys(cart);
    const countBadge = document.getElementById('cartCount');
    const totalQty = ids.reduce((s,id)=>s+cart[id],0);
    if(countBadge){ countBadge.hidden = totalQty === 0; countBadge.textContent = totalQty; }
    const itemsEl = document.getElementById('drawerItems');
    if(itemsEl){
      if (ids.length === 0){ itemsEl.innerHTML = `<div class="empty-msg">Your bag is empty.<br>Add a fragrance to get started.</div>`; }
      else {
        itemsEl.innerHTML = ids.map(id => {
          const p = state.byId[id]; if (!p) return '';
          const qty = cart[id];
          return `<div class="line-item"><div class="thumb"><img src="${p.image}" alt="" onerror="this.style.display='none'"></div><div style="flex-grow:1;"><h4>${p.name}</h4><div class="lb">${p.brand}</div><div class="qty-row"><button class="qty-btn" data-act="minus" data-id="${id}">–</button><span>${qty}</span><button class="qty-btn" data-act="plus" data-id="${id}">+</button><button class="remove-link" data-id="${id}">Remove</button></div></div><div class="line-price">${fmt(p.price*qty)}</div></div>`;
        }).join('');
        itemsEl.querySelectorAll('.qty-btn').forEach(btn => btn.addEventListener('click', () => changeQty(btn.getAttribute('data-id'), btn.getAttribute('data-act')==='plus'?1:-1)));
        itemsEl.querySelectorAll('.remove-link').forEach(btn => btn.addEventListener('click', () => removeItem(btn.getAttribute('data-id'))));
      }
    }
    const subtotal = cartSubtotal();
    const shipping = computeShipping(subtotal);
    const discount = computeDiscount(subtotal);
    const total = Math.max(0, subtotal + shipping - discount);
    renderShipProgress(subtotal);
    if(document.getElementById('sumSubtotal')) document.getElementById('sumSubtotal').textContent = fmt(subtotal);
    if(document.getElementById('sumShipping')) document.getElementById('sumShipping').textContent = shipping === 0 ? 'Free' : fmt(shipping);
    if(document.getElementById('sumDiscountRow')) document.getElementById('sumDiscountRow').style.display = discount > 0 ? 'flex' : 'none';
    if(document.getElementById('sumDiscount')) document.getElementById('sumDiscount').textContent = '-' + fmt(discount);
    if(document.getElementById('sumTotal')) document.getElementById('sumTotal').textContent = fmt(total);
  }

  const drawer = document.getElementById('drawer');
  const overlay = document.getElementById('overlay');
  function openDrawer(){ if(drawer) drawer.classList.add('open'); if(overlay) overlay.classList.add('open'); trackEvent('view_cart', {}); }
  function closeDrawer(){ if(drawer) drawer.classList.remove('open'); if(overlay) overlay.classList.remove('open'); }
  const cTog = document.getElementById('cartToggle');
  if(cTog) cTog.addEventListener('click', openDrawer);
  const cDraw = document.getElementById('closeDrawer');
  if(cDraw) cDraw.addEventListener('click', closeDrawer);
  if(overlay) overlay.addEventListener('click', closeDrawer);

  // ---------------- Promo Code ----------------
  function applyPromoCode(code) {
    const promo = PROMO_CODES[String(code || '').toUpperCase().trim()];
    if (!promo) return false;
    state.promo = { ...promo, code: String(code).toUpperCase() };
    renderCart();
    trackEvent('promo_applied', { code: state.promo.code });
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
    try { const orders = JSON.parse(localStorage.getItem('rangoutlet_orders') || '[]'); orders.unshift(orderData); localStorage.setItem('rangoutlet_orders', JSON.stringify(orders)); } catch(e){}
    if (ORDER_WEBHOOK_URL){
      fetch(ORDER_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(orderData) })
      .then(res => res.json()).then(data => console.log('✓ Order logged:', data)).catch(e => console.warn('Order save failed:', e));
    }
  }

  // ---------------- PayPal Checkout ----------------
  function renderPayPalButtons(){
    const fbNote = document.getElementById('paypalFallbackNote');
    if (!window.paypal){ if(fbNote) fbNote.style.display = 'block'; return; }
    window.paypal.Buttons({
      style: { color: 'gold', shape: 'pill', label: 'paypal', height: 45 },
      createOrder: function(data, actions){
        const subtotalCents = Object.keys(cart).reduce((sum, id) => { const p = state.byId[id]; return p ? sum + Math.round(p.price*100)*cart[id] : sum; }, 0);
        if (subtotalCents <= 0){ toast('Your bag is empty.'); return Promise.reject(new Error('Empty cart')); }
        const subtotal = subtotalCents/100;
        const shippingCents = Math.round(computeShipping(subtotal)*100);
        const discountCents = Math.round(computeDiscount(subtotal)*100);
        const totalCents = subtotalCents + shippingCents - discountCents;
        const preOrderId = generateOrderId();
        sessionStorage.setItem('pending_order_id', preOrderId);
        trackEvent('begin_checkout', { value: totalCents/100, currency: 'USD' });
        return actions.order.create({
          purchase_units: [{
            invoice_id: preOrderId, custom_id: preOrderId,
            amount: { currency_code: 'USD', value: (totalCents/100).toFixed(2), breakdown: { item_total: { currency_code: 'USD', value: (subtotalCents/100).toFixed(2) }, shipping: { currency_code: 'USD', value: (shippingCents/100).toFixed(2) }, discount: { currency_code: 'USD', value: (discountCents/100).toFixed(2) } } },
            items: Object.keys(cart).map(id => { const p = state.byId[id]; return { name: `${p.brand} ${p.name}`.slice(0,127), unit_amount: { currency_code: 'USD', value: p.price.toFixed(2) }, quantity: String(cart[id]), category: 'PHYSICAL_GOODS' }; })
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
            paypalOrderId: details.id, paypalTransactionId: capture?.id || details.id,
            customer: { name: [details.payer?.name?.given_name, details.payer?.name?.surname].filter(Boolean).join(' '), email: details.payer?.email_address || '', phone: details.payer?.phone?.phone_number?.national_number || '' },
            shippingAddress: { name: shipName || '', line1: shipAddr.address_line_1 || '', line2: shipAddr.address_line_2 || '', city: shipAddr.admin_area_2 || '', state: shipAddr.admin_area_1 || '', postal_code: shipAddr.postal_code || '', country: shipAddr.country_code || '' },
            items: Object.keys(cart).map(id => { const p = state.byId[id]; return { id, name: p.name, brand: p.brand, size: p.size, quantity: cart[id], unitPrice: p.price, cost: p.cost != null ? Number(p.cost) : 0, lineTotal: +(p.price * cart[id]).toFixed(2) }; }),
            itemsTotal: +subtotal.toFixed(2), shipping: +shippingAmt.toFixed(2), discount: +discountAmt.toFixed(2), total: +totalAmt.toFixed(2),
            promo: state.promo ? { code: state.promo.code || '', type: state.promo.type, value: state.promo.value } : null
          };
          trackEvent('purchase', { transaction_id: orderData.orderId, value: orderData.total, currency: 'USD', items: orderData.items.length });
          saveOrder(orderData);
          sessionStorage.removeItem('pending_order_id');
          cart = {}; saveCart(); renderCart(); closeDrawer();
        });
      }
    }).render('#paypal-button-container');
  }

  // ---------------- Newsletter ----------------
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
        if (r.ok) { toast('You\'re on the list! ✓'); input.value = ''; trackEvent('newsletter_signup', { source: 'footer' }); }
        else if (r.status === 409) { toast('You\'re already subscribed!'); input.value = ''; }
        else { toast((r.data && r.data.error) || 'Something went wrong — try again'); }
      } catch (err) { toast('Network error — please try again'); }
      finally { btn.disabled = false; btn.textContent = originalText; }
    });
  }

  // ---------------- Exit Intent Popup ----------------
  function initExitIntentPopup() {
    const SEEN_KEY = 'rangoutlet_exit_popup_seen';
    if (localStorage.getItem(SEEN_KEY)) return;
    const overlay = document.getElementById('exitIntentOverlay');
    if (!overlay) return;
    function show() {
      if (overlay.dataset.shown === '1') return;
      overlay.dataset.shown = '1';
      overlay.style.display = 'flex';
      overlay.innerHTML = `
        <div style="background:#fff;border-radius:16px;max-width:460px;width:100%;padding:34px 28px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.3);text-align:center;animation:eiPop .3s ease-out;">
          <button id="eiClose" aria-label="Close" style="position:absolute;top:12px;right:14px;background:none;border:0;font-size:22px;cursor:pointer;color:#999;">✕</button>
          <div style="font-size:40px;margin-bottom:8px;">🎁</div>
          <h2 style="margin:0 0 8px;font-size:1.6em;color:#1d1d1f;">Wait! Get 10% OFF</h2>
          <p style="margin:0 0 18px;color:#666;font-size:15px;">Join our outlet alerts and we'll send a one-time <strong>10% off</strong> code to your inbox.</p>
          <form id="eiForm" style="display:flex;gap:8px;flex-direction:column;">
            <input id="eiEmail" type="email" placeholder="you@email.com" required style="padding:12px 14px;border:1px solid #d2d2d7;border-radius:10px;font-size:15px;font-family:inherit;">
            <button type="submit" style="padding:13px;background:#b8935a;color:#fff;border:0;border-radius:10px;font-weight:700;cursor:pointer;font-size:15px;">Claim 10% Off</button>
          </form>
          <div id="eiMsg" style="margin-top:10px;font-size:13px;min-height:18px;"></div>
          <p style="margin:14px 0 0;font-size:11px;color:#999;">No spam — unsubscribe anytime.</p>
        </div>
        <style>@keyframes eiPop { from { transform:scale(.9); opacity:0; } to { transform:scale(1); opacity:1; } }</style>
      `;
      const closeFn = () => { overlay.style.display = 'none'; localStorage.setItem(SEEN_KEY, '1'); };
      document.getElementById('eiClose').addEventListener('click', closeFn);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) closeFn(); });
      document.getElementById('eiForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailEl = document.getElementById('eiEmail');
        const msgEl = document.getElementById('eiMsg');
        const email = (emailEl.value || '').trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msgEl.style.color = '#b00020'; msgEl.textContent = 'Please enter a valid email.'; return; }
        msgEl.style.color = '#666'; msgEl.textContent = 'Saving...';
        try {
          const r = await submitNewsletterEmail(email, 'exit-intent');
          if (r.ok || r.status === 409) {
            applyPromoCode('WELCOME10');
            msgEl.style.color = '#1b7f3a';
            msgEl.innerHTML = '✓ Code <strong>WELCOME10</strong> applied to your cart!';
            trackEvent('exit_intent_capture', {});
            setTimeout(() => { closeFn(); toast('WELCOME10 applied — enjoy 10% off! 🎉'); }, 1400);
          } else { msgEl.style.color = '#b00020'; msgEl.textContent = (r.data && r.data.error) || 'Try again'; }
        } catch (err) { msgEl.style.color = '#b00020'; msgEl.textContent = 'Network error — try again'; }
      });
    }
    document.addEventListener('mouseout', (e) => { if (!e.toElement && !e.relatedTarget && e.clientY <= 10) show(); });
    setTimeout(() => { if (document.visibilityState === 'visible') show(); }, 60000);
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
    navSearchInput.addEventListener('input', (e) => {
      const query = e.target.value.trim().toLowerCase();
      let resultsBox = document.getElementById('navSearchResults');
      if (!resultsBox && searchPanel) { resultsBox = document.createElement('div'); resultsBox.id = 'navSearchResults'; resultsBox.className = 'search-results-dropdown'; searchPanel.appendChild(resultsBox); }
      if (!query || query.length < 2) { if (resultsBox) resultsBox.style.display = 'none'; return; }
      const matches = state.all.filter(p => p.name.toLowerCase().includes(query) || p.brand.toLowerCase().includes(query) || (p.category && p.category.toLowerCase().includes(query))).slice(0, 6);
      if (matches.length === 0) resultsBox.innerHTML = `<div class="search-no-res">No fragrances found for "${query}"</div>`;
      else resultsBox.innerHTML = matches.map(p => `<div class="search-res-item" onclick="window.__goProduct('${p.slug || p.id}')"><img src="${p.image}" alt="${p.name}" onerror="this.style.display='none'"><div style="flex-grow:1;"><div class="s-brand">${p.brand}</div><div class="s-name">${p.name} ${p.size || ''}</div></div><div class="s-price">$${p.price.toFixed(2)}</div></div>`).join('');
      resultsBox.style.display = 'block';
    });
    navSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = navSearchInput.value.trim();
        if (q) {
          state.shop.query = q; state.shop.visibleCount = PAGE_SIZE;
          if (searchPanel) searchPanel.classList.remove('open');
          const resBox = document.getElementById('navSearchResults'); if (resBox) resBox.style.display = 'none';
          trackEvent('search', { search_term: q });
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
    VIEWS.forEach(v => { const el = document.getElementById('view-'+v); if(el) el.hidden = (v !== name); });
    window.scrollTo(0,0);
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

  function route(){
    let path = window.location.pathname;
    const parts = path.split('/').filter(Boolean);
    trackEvent('page_view', { page_path: path });
    if (parts.length === 0){ showView('home'); renderHome(); }
    else if (parts[0] === 'shop'){ const catPath = parts[1] || ''; state.shop.category = PATH_CATEGORY[catPath] || ''; state.shop.visibleCount = PAGE_SIZE; showView('shop'); populateShopFilters(); renderShop(); observeFades(); }
    else if (parts[0] === 'products' && parts[1]){ showView('product'); renderProductDetail(parts[1]); }
    else if (parts[0] === 'guides'){ if (parts[1]) { renderGuideDetail(parts[1]); showView('guide-detail'); } else { renderGuidesIndex(); showView('guides'); } }
    else if (parts[0] === 'about-us'){ showView('about'); }
    else if (parts[0] === 'faq'){ showView('faq'); }
    else if (parts[0] === 'wishlist'){ showView('wishlist'); renderWishlistPage(); }
    else if (parts[0] === 'track-order'){ showView('track'); }
    else if (parts[0] === 'privacy'){ showView('privacy'); }
    else if (parts[0] === 'terms'){ showView('terms'); }
    else if (parts[0] === 'shipping-and-returns'){ showView('shipping-returns'); }
    else { show404(); }
  }

  // ---------------- Init ----------------
  loadCatalog().then(() => {
    renderCart(); renderWishBadge();
    route();
    initNewsletterForm();
    initExitIntentPopup();
    initQuiz();
    initAnnounceRotator();
    initSocialProofToaster();
    setTimeout(renderPayPalButtons, 500);
  });
})();
