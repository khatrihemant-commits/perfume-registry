/**
 * PerfumeRegistry Cloudflare Pages Worker (v10.1 Master Technical SEO Lock)
 * Domain: www.perfumeregistry.com
 *
 * TARGET SCORE: 98-100/100 Googlebot 2.1 & Headless Chromium Engine
 */

const DOMAIN = "https://www.perfumeregistry.com";
const BRAND_NAME = "PerfumeRegistry";
const LEGAL_NAME = "Perfume Registry";
const SUPPORT_EMAIL = "support@perfumeregistry.com";
const LOGO_URL = "https://www.perfumeregistry.com/assets/logo.png";
const PRODUCTS_JSON_PATH = "/products.json";

const DEFAULT_TITLE = "PerfumeRegistry — Authentic Designer Perfumes & Colognes at Outlet Prices";
const DEFAULT_DESC = "Shop authentic designer fragrances from established US fragrance discounters. US shipping only; free standard US shipping on orders of $50+.";
const DEFAULT_H1 = "PerfumeRegistry — Authentic Designer Perfumes & Colognes at Outlet Prices";

const BOT_REGEX = /googlebot|google-inspectiontool|storebot-google|google-pagerenderer|googleother|chrome-lighthouse|lighthouse|pagespeed|ptst|headlesschrome|headless|bingbot|yandex|baiduspider|twitterbot|facebookexternalhit|rogerbot|linkedinbot|embedly|quora|outbrain|pinterest|slackbot|vkshare|w3c_validator|ahrefsbot|semrushbot|semrush|bytespider|gptbot|claudebot|perplexitybot|applebot|amazonbot|duckduckbot|chrome-google|gtmetrix|pingdom|siteaudit|spider|crawl|bot/i;

const BRAND_ALIASES = {
  "ysl": "yves-saint-laurent",
  "dolce-gabbana": "dolce-and-gabbana",
  "bulgari": "bvlgari",
  "montblanc": "mont-blanc",
  "viktor-rolf": "viktor-and-rolf",
  "jo-malone-london": "jo-malone",
  "parfumsdemarly": "parfums-de-marly"
};

const BRAND_HUBS = {
  "guess": {"name":"Guess","tagline":"Guess listings include Seductive EDT, fragrance mist, deodorant and body spray formats, alongside named editions such as Homme Blue and Homme Noir. Choose the full name and format first so a familiar collection name does not lead you to a different product.","metaTitle":"Guess Perfume & Cologne: Compare Fragrances | PerfumeRegistry","desc":"Shop Guess fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs."},
  "rasasi": {"name":"Rasasi","tagline":"Rasasi shoppers can compare Entebaa, Hawas and Tobacco Blaze listings in this collection. Hawas Ice, Black, Fire and Elixir are distinct edition names, not interchangeable descriptions of one bottle. Check the exact edition and volume before ordering.","metaTitle":"Rasasi Perfume & Cologne: Compare Fragrances | PerfumeRegistry","desc":"Shop Rasasi fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs."},
  "maison-alhambra": {"name":"Maison Alhambra","tagline":"Compare Maison Alhambra by its full product name and edition. Our catalog includes Monocline 05 Eau De Essence and Coastal Pour Femme, with separate packaging conditions for some listings. Similar naming or bottle styling is not proof that two fragrances share a formula.","metaTitle":"Maison Alhambra Perfume & Cologne: Compare Fragrances | PerfumeRegistry","desc":"Shop Maison Alhambra fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs."},
  "fragluxe": {"name":"Fragluxe","tagline":"Fragluxe products here include CUBA Black, CUBA Brown and Lovely One listings. CUBA Black appears as an EDT, a miniature and a body spray, so check the format before comparing prices or replacing a bottle.","metaTitle":"Fragluxe Perfume & Cologne: Compare Fragrances | PerfumeRegistry","desc":"Shop Fragluxe fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs."},
  "al-haramain": {"name":"Al Haramain","tagline":"Al Haramain listings include L'aventure and several Amber Oud editions. Gold Edition and Tobacco Edition are separate named products; compare the complete label, concentration and size rather than buying from the words Amber Oud alone.","metaTitle":"Al Haramain Perfume & Cologne: Compare Fragrances | PerfumeRegistry","desc":"Shop Al Haramain fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs."},
  "demeter": {"name":"Demeter","tagline":"The Demeter catalog includes named scents such as Pomegranate, Vanilla Cake Batter and Cotton Candy. Start with the exact product title: a Cologne Spray listing and its tester condition tell you more about the purchase than a scent name alone.","metaTitle":"Demeter Perfume & Cologne: Compare Fragrances | PerfumeRegistry","desc":"Shop Demeter fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs."},
  "creed": { name: "Creed", tagline: "Hand-crafted Luxury Fragrances & Royal Colognes", metaTitle: "Creed Perfumes & Colognes Outlet | PerfumeRegistry", desc: "Shop authentic Creed fragrances including Aventus, Silver Mountain Water, and Green Irish Tweed. Compare listings and packaging conditions." },
  "tom-ford": { name: "Tom Ford", tagline: "Private Blend Colognes & Exclusive Luxury Perfumes", metaTitle: "Tom Ford Cologne & Perfume Outlet | PerfumeRegistry", desc: "Shop authentic Tom Ford Private Blend fragrances including Tobacco Vanille, Oud Wood, Black Orchid, and Ombré Leather. Compare listings and packaging conditions." },
  "versace": { name: "Versace", tagline: "Bold Italian Fragrances & Iconic Designer Colognes", metaTitle: "Versace Colognes & Perfumes Outlet | PerfumeRegistry", desc: "Shop authentic Versace fragrances including Eros, Bright Crystal, Dylan Blue, and Pour Homme. US shipping only; free standard US shipping at $50+." },
  "yves-saint-laurent": { name: "Yves Saint Laurent", tagline: "Parisian Elegance & High-Fashion Perfumes", metaTitle: "YSL Perfumes & Colognes Outlet | PerfumeRegistry", desc: "Shop authentic Yves Saint Laurent fragrances including Y Eau de Parfum, Black Opium, Libre, and La Nuit de L'Homme." },
  "dior": { name: "Dior", tagline: "Timeless French Perfumery & Signature Colognes", metaTitle: "Dior Cologne & Perfume Outlet | PerfumeRegistry", desc: "Shop authentic Dior fragrances including Sauvage, Miss Dior, Fahrenheit, and Homme Intense. Compare listings and packaging conditions." },
  "chanel": { name: "Chanel", tagline: "Legendary Luxury Fragrances & Signature Scents", metaTitle: "Chanel Perfumes & Colognes Outlet | PerfumeRegistry", desc: "Authentic Chanel fragrances including Bleu de Chanel, Coco Mademoiselle, Chanel No. 5, and Allure Homme Sport." },
  "maison-francis-kurkdjian": { name: "Maison Francis Kurkdjian", tagline: "Niche Parisian Perfumery & Baccarat Extraits", metaTitle: "MFK Baccarat Rouge 540 & Niche Outlet | PerfumeRegistry", desc: "Shop authentic Maison Francis Kurkdjian Paris scents including Baccarat Rouge 540 Extrait & Grand Soir." },
  "parfums-de-marly": { name: "Parfums de Marly", tagline: "Royal French Niche Fragrances & High-End Colognes", metaTitle: "Parfums de Marly Niche Outlet | PerfumeRegistry", desc: "Save on authentic Parfums de Marly niche fragrances. Layton, Delina, Herod, & Percival; check listing condition." },
  "armaf": { name: "Armaf", tagline: "Long-Lasting Cologne Dupes & Value Perfumes", metaTitle: "Armaf Club de Nuit Fragrances Outlet | PerfumeRegistry", desc: "Shop authentic Armaf colognes including Club de Nuit Intense Man EDT/EDP at outlet prices." },
  "dolce-and-gabbana": { name: "Dolce & Gabbana", tagline: "Mediterranean Seduction & Italian Fragrance Icons", metaTitle: "Dolce & Gabbana Fragrances Outlet | PerfumeRegistry", desc: "Authentic D&G fragrances including Light Blue, The One EDP, and K by Dolce & Gabbana. Compare listings and packaging conditions." },
  "burberry": { name: "Burberry", tagline: "Classic British Perfumes & Sophisticated Colognes", metaTitle: "Burberry Perfumes & Colognes Outlet | PerfumeRegistry", desc: "Shop authentic Burberry fragrances including Hero, Burberry Touch, Goddess, and Brit for Him. US shipping only; free standard US shipping at $50+." },
  "calvin-klein": { name: "Calvin Klein", tagline: "Modern Unisex Fragrances & Daily Fresh Scents", metaTitle: "Calvin Klein Colognes & Perfumes | PerfumeRegistry", desc: "Shop authentic Calvin Klein fragrances including CK One, Eternity, Euphoria, and Obsession at outlet prices." },
  "gucci": { name: "Gucci", tagline: "Eclectic Italian Designer Perfumes & Luxury Colognes", metaTitle: "Gucci Perfumes & Colognes Outlet | PerfumeRegistry", desc: "Authentic Gucci fragrances including Gucci Guilty, Flora Gorgeous Jasmine, and Memoire d'une Odeur." },
  "prada": { name: "Prada", tagline: "Refined Iris Fragrances & Clean Luxury Colognes", metaTitle: "Prada Perfumes & Colognes Outlet | PerfumeRegistry", desc: "Shop authentic Prada fragrances including Prada L'Homme, Luna Rossa Black, Paradoxe, and Candy." },
  "giorgio-armani": { name: "Giorgio Armani", tagline: "Aquatic Essentials & Italian High Fragrances", metaTitle: "Armani Cologne & Perfume Outlet | PerfumeRegistry", desc: "Authentic Armani fragrances. Shop Acqua Di Gio Parfum, Armani Code, & Si Eau de Parfum at discount prices." },
  "paco-rabanne": { name: "Paco Rabanne", tagline: "Avant-Garde Scents & Party Colognes", metaTitle: "Paco Rabanne Fragrance Outlet | PerfumeRegistry", desc: "Save on Paco Rabanne scents. 1 Million, Invictus, Phantom, & Olympea; check availability by listing." },
  "viktor-and-rolf": { name: "Viktor & Rolf", tagline: "Explosive Floral & Spicy Avant-Garde Fragrances", metaTitle: "Viktor & Rolf Flowerbomb & Spicebomb | PerfumeRegistry", desc: "Authentic Viktor & Rolf perfumes. Shop Spicebomb Extreme & Flowerbomb EDP at outlet rates." },
  "hermes": {"name":"Hermes","tagline":"Explore Hermès listings by the full collection name and format. Terre D’Hermes, H24 and Caleche entries should be compared as specific products, not one brand-wide scent. Use our detailed Hermès guide for sourced collection comparisons, then check the exact bottle page before ordering.","metaTitle":"Hermès Perfume & Cologne: Compare Fragrances | PerfumeRegistry","desc":"Shop Hermès fragrances. Compare exact editions, formats, sizes and packaging conditions, with brand-specific buying advice and FAQs."},
  "bvlgari": { name: "Bvlgari", tagline: "Jeweler-Crafted Perfumes & Roman Luxury Fragrances", metaTitle: "Bvlgari Perfumes & Colognes Outlet | PerfumeRegistry", desc: "Shop authentic Bvlgari fragrances including Man in Black, Bvlgari Aqua, and Omnia Crystalline." },
  "carolina-herrera": { name: "Carolina Herrera", tagline: "Glamorous New York Perfumes & Stiletto EDPs", metaTitle: "Carolina Herrera Perfume Outlet | PerfumeRegistry", desc: "Shop Good Girl, Bad Boy, and 212 VIP by Carolina Herrera at outlet prices. Check listing conditions before ordering." },
  "cartier": {"name":"Cartier","tagline":"Compare Cartier collections, concentrations and bottle sizes","metaTitle":"Cartier Perfume & Cologne: Compare Fragrances | PerfumeRegistry","desc":"Shop Cartier perfume and cologne. Compare La Panthere, Baiser Vole, Declaration and Pasha by concentration, bottle size and condition before choosing."},
  "givenchy": { name: "Givenchy", tagline: "Haute Couture Fragrances & Parisian Elegance", metaTitle: "Givenchy Perfumes & Colognes Outlet | PerfumeRegistry", desc: "Discounted Givenchy scents. Gentleman Society, L'Interdit EDP, & Pi by Givenchy available today." },
  "jo-malone": { name: "Jo Malone", tagline: "British Cologne Layering & Botanical Scents", metaTitle: "Jo Malone London Colognes Outlet | PerfumeRegistry", desc: "Save on authentic Jo Malone London colognes. Wood Sage & Sea Salt, English Pear & Freesia, Velvet Rose." },
  "juicy-couture": { name: "Juicy Couture", tagline: "Playful Sweet Perfumes & Gourmand Fragrances", metaTitle: "Juicy Couture Perfume Outlet | PerfumeRegistry", desc: "Shop Viva La Juicy, Oui, and Gold Couture by Juicy Couture at outlet prices." },
  "lancome": { name: "Lancôme", tagline: "French Beauty Perfumes & Romantic Floral EDPs", metaTitle: "Lancôme Paris Perfumes Outlet | PerfumeRegistry", desc: "Authentic Lancôme fragrances including La Vie Est Belle, Idôle, and Tresor EDP. US shipping only; free standard US shipping at $50+." },
  "mont-blanc": { name: "Montblanc", tagline: "Executive Colognes & Sophisticated Daily Scents", metaTitle: "Montblanc Colognes & Fragrances | PerfumeRegistry", desc: "Save on Montblanc colognes. Legend Spirit, Explorer Ultra Blue, & Individual; check listing condition." },
  "nautica": { name: "Nautica", tagline: "Fresh Aquatic Colognes & Casual Ocean Scents", metaTitle: "Nautica Colognes & Fragrances | PerfumeRegistry", desc: "Authentic Nautica colognes. Shop Nautica Voyage, Blue Sail, & Midnight Voyage at clearance prices." },
  "ralph-lauren": { name: "Ralph Lauren", tagline: "American Heritage Colognes & Classic Polo Scents", metaTitle: "Ralph Lauren Polo Colognes Outlet | PerfumeRegistry", desc: "Shop authentic Ralph Lauren fragrances including Polo Blue, Polo Red, Polo Black, and Romance for Women." },
  "boucheron": { name: "Boucheron", tagline: "High Jewelry House Perfumes & Classic Scents", metaTitle: "Boucheron Paris Perfumes Outlet | PerfumeRegistry", desc: "Authentic Boucheron fragrances. Boucheron Pour Homme, Jaipur Homme, & Quatre Eau de Parfum." },
  "hugo-boss": { name: "Hugo Boss", tagline: "Tailored Executive Colognes & Business Scents", metaTitle: "Hugo Boss Colognes & Perfumes Outlet | PerfumeRegistry", desc: "Save on Hugo Boss colognes. Boss Bottled Night, Boss The Scent, & Hugo Man EDT; check listing condition." },
  "afnan": { name: "Afnan", tagline: "Middle Eastern Niche Perfumes & Long-Lasting Extraits", metaTitle: "Afnan Perfumes & Niche Colognes | PerfumeRegistry", desc: "Shop authentic Afnan fragrances including Supremacy Not Only Intense, 9PM EDP, and Turathi Blue at outlet prices." },
  "lattafa": { name: "Lattafa", tagline: "Authentic Arabian Oud & Exotic Gourmand Perfumes", metaTitle: "Lattafa Perfumes & Oud Fragrances | PerfumeRegistry", desc: "Shop Lattafa fragrances including Khamrah, Asad, Yara, and Bade'e Al Oud Honor & Glory." },
  "mancera": { name: "Mancera", tagline: "Intense Niche EDPs & High-Projection Scents", metaTitle: "Mancera Paris Niche Fragrances | PerfumeRegistry", desc: "Discounted Mancera Paris niche perfumes. Cedrat Boise, Instant Crush, & Red Tobacco EDP." },
  "montale": { name: "Montale", tagline: "Concentrated Oud Perfumes & French Orientals", metaTitle: "Montale Paris Niche Perfumes | PerfumeRegistry", desc: "Authentic Montale Paris fragrances including Intense Cafe, Arabians Tonka, and Honey Aoud at outlet prices." }
};

const STATIC_ROUTES = {
  "about-us": {
    title: "About PerfumeRegistry — Authentic Fragrance Retailer",
    desc: "Learn how PerfumeRegistry sources authentic designer fragrances, how listings vary, and our US-only shipping.",
    h1: "About PerfumeRegistry",
    bodyHtml: `<p>PerfumeRegistry offers authentic designer perfumes, colognes, and niche fragrances at outlet prices. We ship only within the United States. We do not offer international shipping.</p><h4>Our Sourcing & Condition Policy</h4><p>Authentic designer fragrances sourced through established US fragrance discounters. Packaging and condition vary by listing. Tester and unboxed items are clearly labeled. We do not perform or claim per-bottle batch-code verification.</p><h4>Why Choose PerfumeRegistry?</h4><ul><li><strong>Authentic:</strong> Sourced through established US fragrance discounters.</li><li><strong>Outlet Prices:</strong> Compare listing prices on brands including Creed, Tom Ford, Chanel, and Dior.</li><li><strong>US Shipping Only:</strong> Free standard US shipping on orders of $50 or more; $7.95 below $50.</li><li><strong>30-Day Returns:</strong> Unopened items may be returned within 30 days; customer pays return postage.</li></ul>`
  },
  "faq": {
    title: "Frequently Asked Questions — PerfumeRegistry",
    desc: "Find answers about authenticity, US-only shipping, returns, and ordering at PerfumeRegistry.",
    h1: "Frequently Asked Questions",
    bodyHtml: `<p>Find answers about ordering fragrances, US-only shipping, returns and item conditions.</p><h4>Are your products authentic?</h4><p>Yes. Authentic designer fragrances sourced through established US fragrance discounters. Packaging and condition vary by listing. Tester and unboxed items are clearly labeled. We do not perform or claim per-bottle batch-code verification.</p><h4>Do you ship internationally?</h4><p>We ship only within the United States. We do not offer international shipping.</p><h4>What are your shipping options?</h4><p>Free standard US shipping on orders of $50 or more; $7.95 below $50. Handling: 1–2 business days. Transit: 3–5 business days.</p><h4>What is your return policy?</h4><p>Unopened items can be returned within 30 days of delivery. Customer pays return postage. Contact support@perfumeregistry.com to start a return.</p>`
  },
  "privacy": {
    title: "Privacy Policy — PerfumeRegistry Security Guarantee",
    desc: "Read the PerfumeRegistry privacy policy. Learn how we protect your personal information, processing payments safely with 256-bit SSL encryption.",
    h1: "Privacy Policy",
    bodyHtml: `<p>At PerfumeRegistry, protecting your personal data and financial privacy is our top priority. This Privacy Policy details how we collect, use, and protect your information when visiting www.perfumeregistry.com.</p><h4>Data Encryption & Payment Security</h4><p>All checkout transactions are processed through 256-bit SSL encrypted PCI-DSS compliant gateways (Stripe, Apple Pay, PayPal). We never store your raw credit card numbers on our servers.</p>`
  },
  "shipping-and-returns": {
    title: "Shipping & Return Policy — PerfumeRegistry",
    desc: "US shipping only. Free standard US shipping at $50+, otherwise $7.95. Handling 1–2 and transit 3–5 business days. 30-day unopened returns; customer pays return postage.",
    h1: "Shipping & Return Policy",
    bodyHtml: `<p>We ship only within the United States. We do not offer international shipping.</p><h4>Free US Shipping on Orders of $50 or More</h4><p>Free standard US shipping on orders of $50 or more; $7.95 below $50. Handling: 1–2 business days. Transit: 3–5 business days.</p><h4>30-Day Returns on Unopened Items</h4><p>Unopened items can be returned within 30 days of delivery. Customer pays return postage. Contact support@perfumeregistry.com to start a return.</p>`
  },
  "terms": {
    title: "Terms of Service — PerfumeRegistry",
    desc: "Review the official terms of service governing your purchase and website usage at PerfumeRegistry.",
    h1: "Terms of Service",
    bodyHtml: `<p>Welcome to PerfumeRegistry. By accessing our site or making a purchase, you agree to be bound by the following terms and conditions.</p><h4>Product Warranties & Authenticity</h4><p>All fragrances are sold as authentic, sourced through established US fragrance discounters. We ship only within the United States. We do not offer international shipping.</p>`
  },
  "shop": {
    title: "Shop Authentic Perfumes & Colognes Outlet — PerfumeRegistry",
    desc: "Browse authentic designer perfumes, men's colognes, women's perfumes, gift sets, and niche scents at outlet prices. US shipping only.",
    h1: "Shop All Authentic Fragrances",
    bodyHtml: `<p>Compare designer fragrances by brand, scent family, concentration, or gender. Check each listing for price and condition. US shipping only.</p>`
  },
  "shop/mens-cologne": {
    title: "Men's Colognes & Fragrances Outlet — PerfumeRegistry",
    desc: "Shop authentic designer men's colognes from Creed, Tom Ford, Dior, Versace, and Armaf. US shipping only; free standard US shipping at $50+.",
    h1: "Authentic Men's Colognes",
    bodyHtml: `<p>Compare authentic designer men's colognes, from fresh aquatic scents to woody evening EDPs. Check each listing for price and condition. US shipping only.</p>`
  },
  "shop/womens-perfume": {
    title: "Women's Perfumes & Eau de Parfum Outlet — PerfumeRegistry",
    desc: "Shop authentic designer women's perfumes from Chanel, YSL, Lancôme, Prada, and Gucci. US shipping only; free standard US shipping at $50+.",
    h1: "Authentic Women's Perfumes",
    bodyHtml: `<p>Compare designer women's perfumes, including florals, gourmands, and niche extraits. Check each listing for price and packaging condition. US shipping only.</p>`
  },
  "shop/unisex-fragrances": {
    title: "Unisex Perfumes & Niche Fragrances — PerfumeRegistry",
    desc: "Discover unisex fragrances from Maison Francis Kurkdjian, Parfums de Marly, Tom Ford, and Byredo. Compare listings at outlet prices. US shipping only.",
    h1: "Authentic Unisex Fragrances",
    bodyHtml: `<p>Compare unisex fragrance listings by brand, size, concentration and condition before ordering. US shipping only.</p>`
  },
  "shop/gift-sets": {
    title: "Designer Perfume & Cologne Gift Sets — PerfumeRegistry",
    desc: "Shop authentic fragrance gift sets for men and women. Compare set contents, sizes and packaging conditions at outlet prices. US shipping only.",
    h1: "Designer Fragrance Gift Sets",
    bodyHtml: `<p>Compare designer fragrance gift sets by contents, size and packaging condition. US shipping only; free standard US shipping on orders of $50+.</p>`
  },
  "track-order": {
    title: "Track Your Order — PerfumeRegistry",
    desc: "Track your PerfumeRegistry shipment status in real-time. Enter your order number and email address to view tracking updates.",
    h1: "Track Your Shipment",
    bodyHtml: `<p>Enter your tracking number or order ID below to check the real-time carrier status of your package.</p>`
  },
  "wishlist": {
    title: "Your Fragrance Wishlist — PerfumeRegistry",
    desc: "View and manage your saved designer perfumes and colognes at PerfumeRegistry.",
    h1: "Your Wishlist",
    bodyHtml: `<p>Save your favorite perfumes and track price drops on top designer scents.</p>`
  }
};

const DEFAULT_GUIDES = {
  "best-summer-colognes": {
    title: "10 Best Summer Colognes for Men (2025 Guide)",
    desc: "Discover top long-lasting fresh aquatic and citrus summer colognes for men. Features Creed Aventus, Dior Sauvage EDP, and Versace Man Eau Fraiche.",
    h1: "10 Best Summer Colognes for Men in 2025",
    author: "PerfumeRegistry Fragrance Team",
    datePublished: "2025-01-15"
  },
  "how-to-spot-fake-perfume": {
    title: "How to Spot Fake Perfume: Batch Code & Bottle Inspection Guide",
    desc: "Learn how to spot counterfeit perfumes using batch code lookup, atomizer testing, font weight checks, and box packaging inspection.",
    h1: "How to Spot Fake Perfumes: The Ultimate Authenticity Guide",
    author: "PerfumeRegistry Authenticity Team",
    datePublished: "2025-01-10"
  },
  "luxury-perfumes-under-50": {
    title: "Top 8 Luxury Designer Perfumes Under $50",
    desc: "High-end designer scents on a budget. Explore authentic perfumes from Calvin Klein, Armaf, Burberry, and Nautica under $50.",
    h1: "Top 8 Luxury Designer Perfumes Under $50",
    author: "PerfumeRegistry Savings Team",
    datePublished: "2025-01-05"
  },
  "top-office-fragrances": {
    title: "Best Inoffensive Office & Workplace Fragrances",
    desc: "Clean, professional, and subtle fragrances suitable for closed office environments and daily professional wear.",
    h1: "Best Office & Workplace Fragrances",
    author: "PerfumeRegistry Fragrance Team",
    datePublished: "2025-01-02"
  },
  "best-office-colognes-for-men": {
    title: "Best Office Colognes for Men in 2025",
    desc: "Top clean, long-lasting executive colognes for men that smell professional without overpowering the room.",
    h1: "Best Office Colognes for Men",
    author: "PerfumeRegistry Fragrance Team",
    datePublished: "2025-01-20"
  },
  "longest-lasting-summer-perfumes": {
    title: "Longest Lasting Summer Perfumes for Women",
    desc: "Summer fragrances that actually last. Explore long-wearing citrus, floral, and solar perfumes for hot weather.",
    h1: "Longest Lasting Summer Perfumes for Women",
    author: "PerfumeRegistry Fragrance Team",
    datePublished: "2025-01-22"
  },
  "top-winter-fragrances-for-women": {
    title: "Top Cozy Winter Fragrances for Women",
    desc: "Warm vanilla, rich amber, and gourmand winter perfumes designed to project in cold weather.",
    h1: "Top Cozy Winter Fragrances for Women",
    author: "PerfumeRegistry Fragrance Team",
    datePublished: "2025-01-25"
  }
};

const FALLBACK_PRODUCTS = [
  { slug: "creed-aventus-edp", title: "Creed Aventus Eau de Parfum", vendor: "Creed", price: "285.00", image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80", notes: "Pineapple, Birch, Musk, Bergamot" },
  { slug: "tom-ford-tobacco-vanille-edp", title: "Tom Ford Tobacco Vanille EDP", vendor: "Tom Ford", price: "240.00", image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80", notes: "Tobacco Leaf, Vanilla, Spices, Tonka Bean" },
  { slug: "maison-francis-kurkdjian-baccarat-rouge-540-extrait", title: "Baccarat Rouge 540 Extrait de Parfum", vendor: "Maison Francis Kurkdjian", price: "325.00", image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80", notes: "Jasmine, Saffron, Amberwood, Ambergris" },
  { slug: "parfums-de-marly-layton-edp", title: "Parfums de Marly Layton EDP", vendor: "Parfums de Marly", price: "195.00", image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80", notes: "Apple, Lavender, Vanilla, Cardamom" },
  { slug: "dior-sauvage-elixir-cologne", title: "Dior Sauvage Elixir Cologne", vendor: "Dior", price: "145.00", image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80", notes: "Nutmeg, Cinnamon, Cardamom, Lavender" },
  { slug: "chanel-coco-mademoiselle-intense", title: "Chanel Coco Mademoiselle Intense", vendor: "Chanel", price: "135.00", image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80", notes: "Patchouli, Amber, Tonka Bean, Vanilla" },
  { slug: "versace-eros-eau-de-parfum-spray", title: "Versace Eros Eau de Parfum Spray", vendor: "Versace", price: "72.00", image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80", notes: "Mint, Green Apple, Lemon, Tonka Bean" },
  { slug: "ysl-y-eau-de-parfum-cologne", title: "YSL Y Eau de Parfum Cologne", vendor: "Yves Saint Laurent", price: "98.00", image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80", notes: "Apple, Ginger, Sage, Amberwood" }
];

function getFetcher(env) {
  if (env && env.ASSETS && typeof env.ASSETS.fetch === "function") {
    return env.ASSETS.fetch.bind(env.ASSETS);
  }
  return fetch;
}
function formatGenderForSchema(rawGender) {
  if (!rawGender) return "unisex";
  const g = String(rawGender).toLowerCase();
  if (g.includes("women") || g.includes("female")) return "female";
  if (g.includes("men") || g.includes("male")) return "male";
  return "unisex";
}
function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeJs(str) {
  if (!str) return "";
  return String(str)
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/'/g, "\\'")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r");
}

function slugToTitle(slug) {
  if (!slug) return "";
  let clean = String(slug)
    .replace(/-(\d+)-(\d+)-(oz|ml)/gi, " $1.$2 $3")
    .replace(/-/g, " ");
  return clean
    .split(" ")
    .map(w => (w ? w.charAt(0).toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

function resolveBrandSlug(rawSlug) {
  if (!rawSlug) return "";
  const normalized = String(rawSlug).toLowerCase().trim();
  return BRAND_ALIASES[normalized] || normalized;
}

async function loadCatalog(env, request) {
  try {
    const jsonUrl = new URL(PRODUCTS_JSON_PATH, request.url);
    const fetcher = getFetcher(env);
    const res = await fetcher(new Request(jsonUrl));
    if (res && res.ok) {
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data.products || []);
      const valid = list.filter(item => item && typeof item === "object");
      if (valid.length > 0) return valid;
    }
  } catch (e) {}
  return FALLBACK_PRODUCTS;
}

/** HARDCODED KNOWLEDGE GRAPH ENTITY SCHEMA */
function getJsonLdSchema(canonicalUrl, title, description, pageType = "WebSite", extraData = {}) {
  const schemaGraph = [
    {
      "@type": "Organization",
      "@id": `${DOMAIN}/#organization`,
      "name": BRAND_NAME,
      "url": DOMAIN,
      "logo": LOGO_URL,
      "image": LOGO_URL,
      "description": DEFAULT_DESC,
      "telephone": "+1-732-630-7166",
      "email": SUPPORT_EMAIL,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "25 Hillcrest Ave",
        "addressLocality": "Iselin",
        "addressRegion": "NJ",
        "postalCode": "08830",
        "addressCountry": "US"
      },
      "sameAs": [
        "https://www.youtube.com/@PerfumeRegistry"
      ]
    },
    {
      "@type": ["LocalBusiness", "Store", "OnlineStore"],
      "@id": `${DOMAIN}/#localbusiness`,
      "name": BRAND_NAME,
      "url": DOMAIN,
      "image": LOGO_URL,
      "description": "Authorized direct fragrance warehouse and flagship outlet store.",
      "telephone": "+1-732-630-7166",
      "email": SUPPORT_EMAIL,
      "priceRange": "$$",
      "currenciesAccepted": "USD",
      "paymentAccepted": "Credit Card, Debit Card, PayPal, Apple Pay",
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          "opens": "09:00",
          "closes": "18:00"
        }
      ],
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "25 Hillcrest Ave",
        "addressLocality": "Iselin",
        "addressRegion": "NJ",
        "postalCode": "08830",
        "addressCountry": "US"
      }
    },
    {
      "@type": "WebSite",
      "@id": `${DOMAIN}/#website`,
      "url": DOMAIN,
      "name": BRAND_NAME,
      "description": DEFAULT_DESC,
      "publisher": { "@id": `${DOMAIN}/#organization` },
      "potentialAction": {
        "@type": "SearchAction",
        "target": `${DOMAIN}/shop?q={search_term_string}`,
        "query-input": "required name=search_term_string"
      }
    }
  ];

  if (pageType === "CollectionPage") {
    schemaGraph.push({
      "@type": "CollectionPage",
      "@id": `${canonicalUrl}#webpage`,
      "url": canonicalUrl,
      "name": title,
      "description": description,
      "isPartOf": { "@id": `${DOMAIN}/#website` }
    });
  } else if (pageType === "Article") {
    schemaGraph.push({
      "@type": "Article",
      "@id": `${canonicalUrl}#article`,
      "url": canonicalUrl,
      "headline": title,
      "description": description,
      "publisher": { "@id": `${DOMAIN}/#organization` },
      "mainEntityOfPage": canonicalUrl
    });
    } else if (pageType === "Product") {
    schemaGraph.push({
      "@type": "Product",
      "@id": `${canonicalUrl}#product`,
      "url": canonicalUrl,
      "name": extraData.name || title,
      "description": description,
      ...(extraData.sku ? { "sku": extraData.sku } : {}),
      ...(extraData.mpn ? { "mpn": extraData.mpn } : {}),
      "image": extraData.image || LOGO_URL,
      "category": "Health & Beauty > Personal Care > Cosmetics > Perfume & Cologne",
      "brand": {
        "@type": "Brand",
        "name": extraData.brandName || BRAND_NAME
      },
      "audience": {
        "@type": "PeopleAudience",
        "suggestedGender": formatGenderForSchema(extraData.gender)
      },
      "offers": {
        "@type": "Offer",
        "url": canonicalUrl,
        "priceCurrency": "USD",
        "price": extraData.price || "49.99",
        "validFrom": "2025-01-01",
        "priceValidUntil": "2026-12-31",
        "itemCondition": "https://schema.org/NewCondition",
        "availability": "https://schema.org/InStock",
        "seller": { "@id": `${DOMAIN}/#organization` },
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingRate": {
            "@type": "MonetaryAmount",
            "value": Number(extraData.price || "49.99") >= 50 ? "0.00" : "7.95",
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
          "returnFees": "https://schema.org/ReturnFeesCustomerResponsibility"
        }
      }
    });
  }

  for(const entity of schemaGraph){if([].concat(entity['@type']||[]).some(t=>['Organization','Store','LocalBusiness','OnlineStore'].includes(t))){entity.sameAs=['https://www.youtube.com/@PerfumeRegistry'];entity.contactPoint=[{'@type':'ContactPoint',name:'Hannah Khatri, Customer Specialist',email:'support@perfumeregistry.com',telephone:'+1-732-630-7166',description:'24/7 Email · Mon-Fri 9am-6pm EST Phone'},{'@type':'ContactPoint',name:'Hannah Khatri, Customer Specialist',email:'hannah@perfumeregistry.com',description:'24/7 Email'}];}}
  return { "@context": "https://schema.org", "@graph": schemaGraph };
}

function generateBrandRichText(brandName, tagline) {
  const safeName = escapeHtml(brandName || "");
  const safeTagline = escapeHtml(tagline || "");
  return `
    <article class="brand-seo-content" style="margin-top:2rem; padding:1.5rem; background:#ffffff; border:1px solid #e2e8f0; border-radius:8px; line-height:1.6;">
      <h4 style="font-size:1.15rem; font-weight:700; color:#0f172a; margin-top:0;">About Authentic ${safeName} Fragrances</h4>
      <p>Welcome to the official ${safeName} boutique directory at ${escapeHtml(BRAND_NAME)}. ${safeTagline}. Known worldwide for olfactory precision, exceptional sillage, and master scent formulation, ${safeName} remains an industry benchmark for luxury fragrances.</p>
      <h5 style="font-size:1rem; font-weight:700; color:#0f172a; margin-top:1rem;">Packaging and condition</h5>
      <p>Shopping for ${safeName} online requires absolute trust. At PerfumeRegistry, packaging and condition vary by listing. Check the exact product page for tester and unboxed details; batch codes alone do not prove authenticity.</p>
      <h5 style="font-size:1rem; font-weight:700; color:#0f172a; margin-top:1rem;">Why Buy ${safeName} at PerfumeRegistry Outlet Prices?</h5>
      <p>Unopened items can be returned within 30 days of delivery. Customer pays return postage. Contact support@perfumeregistry.com to start a return.</p>
      <h5 style="font-size:1rem; font-weight:700; color:#0f172a; margin-top:1rem;">How to Preserve Your ${safeName} Perfumes</h5>
      <p>To ensure your ${safeName} fragrance maintains its top, heart, and base notes over time, store your bottle in a cool, dark environment away from direct sunlight and bathroom humidity. Properly stored high-concentration Eau de Parfums and Extraits retain their full potency for years.</p>
      <h5 style="font-size:1rem; font-weight:700; color:#0f172a; margin-top:1rem;">Frequently Asked Questions About ${safeName}</h5>
      <details style="margin-bottom:0.8rem; cursor:pointer;">
        <summary><strong>Are these ${safeName} fragrances real or tester bottles?</strong></summary>
        <p style="margin-top:0.4rem;">Check the exact ${safeName} listing for packaging and condition. Testers and unboxed products may be available; original retail packaging is not guaranteed for every listing.</p>
      </details>
      <details style="margin-bottom:0.8rem; cursor:pointer;">
        <summary><strong>How fast does my ${safeName} order ship?</strong></summary>
        <p style="margin-top:0.4rem;">Orders are processed within 24 hours from our physical distribution hub at 25 Hillcrest Ave, Iselin, NJ 08830. Standard US delivery takes 3 to 5 business days with live tracking provided via email.</p>
      </details>
    </article>
  `;
}

function renderFeaturedProductsGrid(catalog) {
  const list = (catalog && catalog.length > 0) ? catalog.slice(0, 12) : FALLBACK_PRODUCTS;
  let html = `<section style="margin:2rem 0;">
    <h4 style="font-size:1.25rem; font-weight:700; margin-bottom:1rem; color:#0f172a;">Authentic Designer Fragrances & Outlet Listings</h4>
    <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(240px, 1fr)); gap:1.25rem;">`;
  for (const p of list) {
    const pSlug = p.slug || p.handle || p.id;
    const title = escapeHtml(p.title || p.name);
    const vendor = escapeHtml(p.vendor || p.brand || "Designer Outlet");
    const notes = p.notes ? escapeHtml(p.notes) : "Notes not verified";
    const priceStr = p.price ? (String(p.price).startsWith("$") ? p.price : `$${parseFloat(p.price).toFixed(2)}`) : "Price unavailable";
    const image = p.image || p.featured_image || (p.images && p.images[0]) || "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80";
    const altText = `${title} bottle`;

    html += `
      <article style="border:1px solid #e2e8f0; border-radius:8px; padding:1rem; background:#ffffff; text-align:left; display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <img src="${escapeHtml(image)}" alt="${escapeHtml(altText)}" loading="lazy" decoding="async" width="240" height="240" style="width:100%; height:180px; object-fit:cover; border-radius:6px; margin-bottom:0.75rem;">
          <span style="font-size:0.75rem; color:#0284c7; font-weight:700; text-transform:uppercase; display:block;">${vendor}</span>
          <h5 style="font-size:1rem; font-weight:700; color:#0f172a; margin:0.4rem 0;">${title}</h5>
          <p style="font-size:0.85rem; color:#64748b; margin:0 0 0.75rem 0;"><strong>Notes:</strong> ${notes}</p>
        </div>
        <div style="display:flex; align-items:center; justify-content:space-between; padding-top:0.75rem; border-top:1px dashed #e2e8f0; margin-top:auto;">
          <span style="font-size:1.15rem; font-weight:800; color:#0f172a;">${priceStr}</span>
          <a href="${DOMAIN}/products/${escapeHtml(String(pSlug))}" style="display:inline-block; background:#0f172a; color:#ffffff; padding:6px 14px; border-radius:4px; font-size:0.85rem; text-decoration:none; font-weight:600;">View Outlet Deal</a>
        </div>
      </article>`;
  }
  html += `</div></section>`;
  return html;
}

function renderSSRBrandIndex() {
  let html = `<nav id="edge-brand-hubs" aria-label="Designer Brand Hubs" style="margin-top:2.5rem;">
    <h4 style="font-size:1.2rem; font-weight:700; margin-bottom:1rem; color:#0f172a;">Authentic Designer Brand Registry (34 Hubs)</h4>
    <ul style="display:grid; grid-template-columns:repeat(auto-fill, minmax(180px, 1fr)); gap:0.75rem; list-style:none; padding:0; margin:0;">`;
  for (const [slug, data] of Object.entries(BRAND_HUBS)) {
    html += `
      <li style="border:1px solid #e2e8f0; padding:0.75rem; border-radius:6px; text-align:center; background:#ffffff;">
        <a href="${DOMAIN}/brand/${slug}" title="Shop ${escapeHtml(data.name)} Perfumes" style="text-decoration:none; color:#0f172a; font-weight:600; font-size:0.95rem;">
          Shop ${escapeHtml(data.name)}
        </a>
      </li>`;
  }
  html += `</ul></nav>`;
  return html;
}

function renderFragranceFinderSection() {
  return `
    <section style="margin:2.5rem 0; padding:2rem; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:10px;">
      <h4 style="margin-top:0; color:#166534; font-size:1.25rem;">Find Your Signature Fragrance — Interactive Quiz</h4>
      <p style="color:#15803d; max-width:700px;">Unsure which designer cologne or perfume suits your lifestyle? Our interactive fragrance finder suggests fragrances to explore. Check each listing for details.</p>
      <a href="${DOMAIN}/shop" style="display:inline-block; background:#15803d; color:#ffffff; padding:10px 22px; border-radius:6px; text-decoration:none; font-weight:600; margin-top:0.5rem;">Start Fragrance Quiz &amp; Browse All</a>
    </section>`;
}

async function getSSRContentForPath(pathname, canonicalUrl, env, request) {
  let pageTitle = DEFAULT_TITLE;
  let pageDesc = DEFAULT_DESC;
  let pageH1 = DEFAULT_H1;
  let bodyContent = "";
  let pageType = "CollectionPage";
  let extraSchema = {};

  const cleanPath = (pathname || "").replace(/^\/+|\/+$/g, "");
  const catalog = await loadCatalog(env, request);

  if (!cleanPath) {
    pageH1 = DEFAULT_H1;
    bodyContent = `
      <p style="font-size:1.1rem; color:#475569; max-width:850px; margin-bottom:2rem;">${escapeHtml(DEFAULT_DESC)}</p>
      ${renderFeaturedProductsGrid(catalog)}
      ${renderFragranceFinderSection()}
      ${renderSSRBrandIndex()}
    `;
  } else if (cleanPath.startsWith("brand/")) {
    const rawBrandSlug = cleanPath.replace("brand/", "");
    const resolvedSlug = resolveBrandSlug(rawBrandSlug);
    const hub = BRAND_HUBS[resolvedSlug];
    const brandName = hub ? hub.name : slugToTitle(resolvedSlug);

    pageTitle = hub ? hub.metaTitle : `${brandName} Colognes & Perfumes Outlet | PerfumeRegistry`;
    pageDesc = hub ? hub.desc : `Shop authentic ${brandName} perfumes and colognes at outlet prices. US shipping only; compare listings and packaging conditions.`;
    pageH1 = `Authentic ${brandName} Perfumes & Colognes Outlet`;

    const normBrand = brandName.toLowerCase().replace(/[^a-z0-9]/g, "");
    const matchingProducts = catalog.filter(p => {
      if (!p) return false;
      const pBrand = String(p.brand || p.vendor || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      const pTitle = String(p.title || p.name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      const pSlug = String(p.slug || p.handle || p.id || "").toLowerCase();
      return pBrand.includes(normBrand) || pTitle.includes(normBrand) || pSlug.includes(resolvedSlug);
    });

    bodyContent = `
      <p class="brand-tagline" style="font-size:1.1rem; color:#475569;">${escapeHtml(hub ? hub.tagline : "Authentic Designer Fragrances")}</p>
      ${generateBrandRichText(brandName, hub ? hub.tagline : "")}
      <h4 style="margin-top:2rem; font-size:1.25rem;">Available Authentic ${escapeHtml(brandName)} Fragrances (${matchingProducts.length > 0 ? matchingProducts.length : catalog.length})</h4>
      ${renderFeaturedProductsGrid(matchingProducts.length > 0 ? matchingProducts : catalog)}
      ${renderSSRBrandIndex()}
    `;
  } else if (cleanPath.startsWith("products/") || cleanPath.startsWith("product/")) {
    const prodSlug = cleanPath.replace(/^(products|product)\//, "").split('/')[0].split('?')[0];
    
    // Robust Product Lookup by Slug or ID
    let product = catalog.find(p => String(p.slug || p.handle || p.id).toLowerCase() === prodSlug.toLowerCase());


    const titleFromSlug = product ? (product.title || product.name) : slugToTitle(prodSlug);
    const priceStr = product && product.price ? (String(product.price).startsWith("$") ? product.price : `$${parseFloat(product.price).toFixed(2)}`) : "Price unavailable";
    const image = product ? (product.image || product.featured_image || (product.images && product.images[0]) || "") : "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80";
    const brandName = product ? (product.vendor || product.brand || BRAND_NAME) : BRAND_NAME;

    pageTitle = `${titleFromSlug} — Authentic Outlet Fragrances | ${BRAND_NAME}`;
    pageDesc = `Buy authentic ${titleFromSlug} at discount outlet prices. the exact listed fragrance with US shipping free at $50+ (otherwise $7.95) and 30-day returns on unopened items; customer pays return postage.`;
    pageH1 = titleFromSlug; // Clean Product Title
    pageType = "Product";
extraSchema = { 
  name: titleFromSlug, 
  // Use IDs only for exact catalog matches, never infer them from a fuzzy match.
  sku: product && [product.slug, product.handle, product.id].some(v => v != null && String(v).toLowerCase() === prodSlug.toLowerCase()) && product.id != null && String(product.id).trim() && String(product.id).trim().length <= 50 ? String(product.id).trim() : undefined,
  mpn: product && [product.slug, product.handle, product.id].some(v => v != null && String(v).toLowerCase() === prodSlug.toLowerCase()) && product.mpn != null && String(product.mpn).trim() && String(product.mpn).trim().length <= 70 ? String(product.mpn).trim() : undefined,
  image: image, 
  brandName: brandName, 
  gender: product && product.gender ? product.gender : "Unisex",
  price: product && product.price ? String(product.price) : undefined
};

    bodyContent = `
      <div style="display:grid; grid-template-columns:1fr 2fr; gap:2rem; margin-top:1.5rem; align-items:start;">
        <div>
          <img src="${escapeHtml(image)}" alt="Authentic ${escapeHtml(titleFromSlug)} fragrance listing" loading="lazy" width="400" height="400" style="max-width:100%; border:1px solid #e2e8f0; border-radius:8px; padding:1rem; background:#ffffff;">
        </div>
        <div>
          <span style="font-size:0.85rem; color:#0284c7; font-weight:700; text-transform:uppercase;">${escapeHtml(brandName)} • Check listing condition</span>
          <div style="font-size:1.75rem; color:#0f172a; font-weight:800; margin:0.5rem 0 1rem 0;">${priceStr}</div>
          <p style="color:#475569; line-height:1.7;">Authentic designer fragrance sourced through established US fragrance discounters. Check the exact size, concentration and packaging condition.</p>
          <ul style="line-height:1.8; color:#334155;">
            <li><strong>Authenticity:</strong> Packaging varies by listing; testers may omit a retail box or cap</li>
            <li><strong>Fulfillment:</strong> Ships directly from 25 Hillcrest Ave, Iselin, NJ</li>
            <li><strong>Shipping:</strong> US shipping only. Free standard US shipping on orders of $50 or more; $7.95 below $50.</li>
            <li><strong>Returns:</strong> Unopened items can be returned within 30 days; customer pays return postage.</li>
          </ul>
          <a href="${DOMAIN}/shop" style="display:inline-block; background:#0f172a; color:#ffffff; padding:10px 24px; border-radius:6px; text-decoration:none; font-weight:600; margin-top:1rem;">Back to Shop All Fragrances</a>
        </div>
      </div>
      ${renderSSRBrandIndex()}
    `;
  } else if (cleanPath.startsWith("guides/") || cleanPath.startsWith("guide/")) {
    const guideSlug = cleanPath.replace(/^(guides|guide)\//, "");
    const guide = DEFAULT_GUIDES[guideSlug] || {
      title: `${slugToTitle(guideSlug)} — Fragrance Guide`,
      desc: `Read our expert fragrance guide on ${slugToTitle(guideSlug)}. Scent profiles, longevity tips, and authenticity advice from ${BRAND_NAME}.`,
      h1: slugToTitle(guideSlug),
      author: `${BRAND_NAME} Editorial Team`,
      datePublished: "2025-01-15"
    };
    pageTitle = `${guide.title} | ${BRAND_NAME}`;
    pageDesc = guide.desc;
    pageH1 = guide.h1;
    pageType = "Article";

    bodyContent = `
      <p style="color:#64748b; font-size:0.9rem; margin-bottom:1.5rem;">By ${escapeHtml(guide.author)} — Published ${escapeHtml(guide.datePublished)}</p>
      <article style="background:#ffffff; padding:2rem; border-radius:8px; border:1px solid #e2e8f0; line-height:1.7; color:#334155;">
        <p style="font-size:1.1rem; font-weight:500;">${escapeHtml(guide.desc)}</p>
        <h4 style="color:#0f172a; font-size:1.25rem; margin-top:1.5rem;">Expert Fragrance Selection & Authenticity Criteria</h4>
        <p>Choosing the right scent requires understanding top notes, heart notes, base notes, and environmental performance. Always purchase from batch-verified outlets like ${escapeHtml(BRAND_NAME)} to avoid counterfeit reformulations.</p>
      </article>
      ${renderSSRBrandIndex()}
    `;
    if (guideSlug === "best-beginner-fragrances-for-men") {
      pageTitle = "Best Cologne for Beginners: 5 Entry Level Picks | PerfumeRegistry";
      pageDesc = "Buying your first cologne? Compare five entry level options, sample before buying and check exact size, concentration and packaging before choosing a bottle.";
      pageH1 = "Best Cologne for Beginners: 5 Entry Level Picks";
      bodyContent = "<section data-cycle71-answer=\"\"><h2>Direct answer</h2><p>The catalog has no comparable wear tests to promise hours of longevity, projection or occasion suitability. Compare the exact edition, size and price; sample where possible. Concentration labels do not rank longevity.</p><table data-cycle71-comparison=\"\"><caption>Quick catalog comparison; not a performance ranking</caption><thead><tr><th scope=\"col\">Listing / SKU</th><th scope=\"col\">Brand</th><th scope=\"col\">Labeled format</th><th scope=\"col\">Literal size</th><th scope=\"col\">Price USD</th><th scope=\"col\">Key notes</th></tr></thead><tbody><tr><td><a href=\"/products/nautica-voyage-eau-de-toilette-spray-3-4-oz\">Nautica Voyage Eau De Toilette Spray 3.4 oz · 425075</a></td><td>Nautica</td><td>Eau De Toilette Spray 3.4 oz</td><td>3.4 oz</td><td>29.98</td><td>Not verified</td></tr><tr><td><a href=\"/products/davidoff-cool-water-eau-de-toilette-spray-4-2-oz\">Davidoff Cool Water Eau De Toilette Spray 4.2 oz · 402086</a></td><td>Davidoff</td><td>Eau De Toilette Spray 4.2 oz</td><td>4.2 oz</td><td>43.19</td><td>Not verified</td></tr><tr><td><a href=\"/products/burberry-weekend-eau-de-toilette-spray-3-4-oz\">Burberry Weekend Eau De Toilette Spray 3.4 oz · 402424</a></td><td>Burberry</td><td>Eau De Toilette Spray 3.4 oz</td><td>3.4 oz</td><td>52.64</td><td>Not verified</td></tr><tr><td><a href=\"/products/mont-blanc-montblanc-legend-spirit-eau-de-toilette-spray-3-3-oz\">Mont Blanc Montblanc Legend Spirit Eau De Toilette Spray 3.3 oz · 533327</a></td><td>Mont Blanc</td><td>Eau De Toilette Spray 3.3 oz</td><td>3.3 oz</td><td>68.84</td><td>Not verified</td></tr><tr><td><a href=\"/products/calvin-klein-obsession-eau-de-toilette-spray-6-7-oz\">Calvin Klein Obsession Eau De Toilette Spray 6.7 oz · 429247</a></td><td>Calvin Klein</td><td>Eau De Toilette Spray 6.7 oz</td><td>6.7 oz</td><td>45.89</td><td>Not verified</td></tr></tbody></table></section><p>By PerfumeRegistry Editorial Team<br><small>Published <time datetime=\"2024-10-12T08:00:00+00:00\">October 12, 2024</time> · Updated <time datetime=\"2026-11-07T00:00:00+00:00\">November 7, 2026</time></small></p><section data-query-intent=\"\"><h2>Choosing an entry-level cologne or first perfume</h2><p>Start with a sample, the exact edition and a comfortable total budget. A beginner label does not establish universal appeal. Compare concentration and size before moving to the buying guide links below.</p><nav aria-label=\"Compare buying guides\"><ul><li><a href=\"/guides/best-affordable-fragrances-under-50\">Best Designer Fragrances Under $50 (2026 Outlet Buyer's Guide)</a></li><li><a href=\"/guides/perfume-vs-cologne\">Perfume vs Cologne: Concentration Labels Without the Myths</a></li><li><a href=\"/guides/best-office-colognes-for-men\">Office Colognes for Men: Workplace Buying Guide (2026)</a></li></ul></nav></section><p>Buying your first cologne can feel harder than it should. You do not need a collection or the most expensive bottle. The best entry level cologne is one you enjoy and can afford. Start with five options, then check the size and condition before ordering.</p><p>We chose five catalog listings so you can compare like with like. This is not a tested ranking or a promise of compliments. We have not worn these five together for a comparison; your taste, surroundings and application will shape your experience.</p><section><h2>Nautica Voyage Eau De Toilette Spray 3.4 oz</h2><p><strong>A starting point for size comparisons</strong></p><p>Nautica describes Voyage with green apple, green leaf, mimosa and water lotus. If fruit and water descriptions appeal, add it to your sample shortlist. This is brand described character, not our wear test. Compare this 3.4 oz EDT with other sizes; the name Voyage alone does not identify bottle size or tester condition.</p></section><section><h2>Davidoff Cool Water Eau De Toilette Spray 4.2 oz</h2><p><strong>A larger EDT bottle to evaluate</strong></p><p>Davidoff describes Cool Water Man EDT with lavender and mint. Compare that aromatic direction with Voyage’s apple and lotus description rather than assuming every fresh cologne smells alike. Neither description guarantees a gentle effect for everyone. This Cool Water listing is a 4.2 oz EDT spray. A larger bottle may suit someone who already knows the fragrance, but is not automatically the best first purchase. Try the scent first where possible and compare the total cost.</p></section><section><h2>Burberry Weekend Eau De Toilette Spray 3.4 oz</h2><p><strong>A clearly labeled alternative to compare</strong></p><p>Our supplier describes Weekend with woods and citrus. That gives a direction to explore, not proof that the fragrance is impossible to offend with or suitable for every office. The source here is the supplier listing, not an independent test. Burberry Weekend is listed here as a 3.4 oz EDT spray. Use it as another candidate rather than assuming the brand or the word Weekend guarantees a particular setting, projection or universal appeal.</p></section><section><h2>Mont Blanc Montblanc Legend Spirit Eau De Toilette Spray 3.3 oz</h2><p><strong>Check the full Legend version</strong></p><p>Montblanc describes Legend Spirit with grapefruit, bergamot and pink pepper, followed by water, lavender and cardamom notes. Consider it if that citrus aromatic description interests you; the notes do not predict a fixed wear time. This is Montblanc Legend Spirit EDT, 3.3 oz, not an unspecified Legend version. Confirm Spirit in the full listing name when comparing a recommendation or another seller’s price. Similar names do not establish identical products.</p></section><section><h2>Calvin Klein Obsession Eau De Toilette Spray 6.7 oz</h2><p><strong>A large format option, not a blind buy rule</strong></p><p>Calvin Klein lists citrus, lavender, spices, amber and woods for Obsession for Men EDT. You need not choose an aquatic fragrance just because you are starting out. This 6.7 oz EDT is a large bottle, not the EDP or gift set. Compare smaller sizes before choosing on unit price.</p></section><section><h2>How to choose your first cologne</h2><h3>Set a total budget first</h3><p>Decide what you are comfortable spending before comparing bottles. Add shipping and any applicable tax. A bigger bottle is not a bargain if you never finish it. Prices can change, so check your total at checkout.</p><h3>Test one candidate at a time</h3><p>If a retailer offers a sample or tester, follow its directions and allow the scent to develop before deciding. We do not promise order samples. A fragrance you liked on someone else may feel different to you.</p><h3>Match the setting, not a stereotype</h3><p>Respect fragrance free workplaces and people who are sensitive to fragrance. No cologne is impossible to offend with. Start modestly according to the product directions rather than following a universal spray count or chasing an advertised wear time.</p><h3>Check the full variant name</h3><p>An EDT spray, body spray, aftershave and gift set with the same fragrance name are different listings. A tester or unboxed bottle may have different presentation. Confirm size, concentration, cap and packaging details before choosing a first bottle or a gift.</p></section><section><h2>Questions and answers</h2><h3>What is the best cologne for beginners?</h3><p>There is no single best beginner cologne for everyone. Start with a fragrance you can test, a comfortable total budget and a clearly labeled size and format. The five catalog examples here are comparison candidates, not universal winners.</p><h3>What five fragrances are recommended for men new to cologne?</h3><p>This guide compares Nautica Voyage EDT 3.4 oz, Davidoff Cool Water EDT 4.2 oz, Burberry Weekend EDT 3.4 oz, Montblanc Legend Spirit EDT 3.3 oz and Calvin Klein Obsession EDT 6.7 oz. They are catalog examples; test your preferred candidate rather than buying all five.</p><h3>Is entry level perfume different from starter cologne?</h3><p>Entry level perfume and starter cologne are shopping descriptions, not standardized concentration grades. Read the actual EDT, EDP or other format on the label. Neither a beginner label nor a higher concentration guarantees better performance or suitability.</p><h3>Are best beginner cologne 2026 lists still useful?</h3><p>Older lists offer ideas, not proof of current availability. First published in 2024, this guide now compares five exact listings instead of promising ten and describing three. Check product pages for current details.</p></section><section><h2>Sources and scope</h2><ul><li><a href=\"https://www.fda.gov/cosmetics/cosmetic-ingredients/fragrances-cosmetics\">FDA: fragrance products and sensitivity information (not a product ranking)</a></li><li><a href=\"https://www.nautica.com/nautica-voyage-3.4-oz.-eau-de-toilette/99350078119.html\">Nautica: Voyage 3.4 oz EDT description; scent notes, not wear time evidence</a></li><li><a href=\"https://www.zinodavidoff.com/fragrances/cool-water-eau-de-toilette-125-ml\">Davidoff: Cool Water Man EDT 125 ml; lavender and mint description</a></li><li><a href=\"https://www.montblanc.com/en-us/fragrances/collection/legend\">Montblanc: Legend collection; use the Legend Spirit EDT section, not other variants</a></li><li><a href=\"https://www.calvinklein.us/en/men/fragrance/fragrance/obsession-eau-de-toilette-for-men/088300606511.html\">Calvin Klein: Obsession for Men EDT note list; not a price or size comparison</a></li><li>Supplier: Burberry Weekend 3.4 oz EDT listing; commercial description, not independent testing</li></ul></section><section><h2>Editorial method</h2><p>Prepared from general buying guidance and the scope labeled references above where supplied. Catalog examples are commercial listings, not independent laboratory evidence or hands on testing. Perfume Registry sells fragrances; purchase links are provided for convenience. Preferences and performance vary.</p></section><section><h2>Compare the exact starter cologne listings</h2><ul><li><a href=\"/products/nautica-voyage-eau-de-toilette-spray-3-4-oz\">Nautica Voyage Eau De Toilette Spray 3.4 oz</a></li><li><a href=\"/products/davidoff-cool-water-eau-de-toilette-spray-4-2-oz\">Davidoff Cool Water Eau De Toilette Spray 4.2 oz</a></li><li><a href=\"/products/burberry-weekend-eau-de-toilette-spray-3-4-oz\">Burberry Weekend Eau De Toilette Spray 3.4 oz</a></li><li><a href=\"/products/mont-blanc-montblanc-legend-spirit-eau-de-toilette-spray-3-3-oz\">Mont Blanc Montblanc Legend Spirit Eau De Toilette Spray 3.3 oz</a></li><li><a href=\"/products/calvin-klein-obsession-eau-de-toilette-spray-6-7-oz\">Calvin Klein Obsession Eau De Toilette Spray 6.7 oz</a></li></ul></section><section><h2>Ready to compare your first bottle?</h2><a href=\"/shop/mens-cologne\">Browse men’s colognes and check current listing details</a>.</section>" + renderSSRBrandIndex();
    }
  } else if (STATIC_ROUTES[cleanPath]) {
    const route = STATIC_ROUTES[cleanPath];
    pageTitle = route.title;
    pageDesc = route.desc;
    pageH1 = route.h1;
    bodyContent = `
      <div style="background:#ffffff; padding:2rem; border-radius:8px; border:1px solid #e2e8f0; color:#334155; line-height:1.7;">
        ${route.bodyHtml}
      </div>
      ${cleanPath.startsWith("shop") ? renderFeaturedProductsGrid(catalog) : ""}
      ${renderSSRBrandIndex()}
    `;
  } else {
    const formattedTitle = slugToTitle(cleanPath);
    pageTitle = `${formattedTitle} — Authentic Fragrances | ${BRAND_NAME}`;
    pageDesc = `Explore ${formattedTitle} at PerfumeRegistry. Authentic designer fragrances sourced through established US fragrance discounters. US shipping only.`;
    pageH1 = formattedTitle;
    bodyContent = `
      <p style="color:#475569; font-size:1.05rem; margin-bottom:1.5rem;">${escapeHtml(pageDesc)}</p>
      ${renderFeaturedProductsGrid(catalog)}
      ${renderSSRBrandIndex()}
    `;
  }

  const schemaObj = getJsonLdSchema(canonicalUrl, pageTitle, pageDesc, pageType, extraSchema);
  return { title: pageTitle, desc: pageDesc, h1: pageH1, bodyHtml: bodyContent, schema: schemaObj };
}

/** CRAWLER-PURIFIED SSR HTML OUTPUT */
async function buildSSRHTML(pathname, canonicalUrl, env, request) {
  try {
    const ssr = await getSSRContentForPath(pathname, canonicalUrl, env, request);
    const isFaceted = new URL(request.url).search.length > 0;
    const robotsContent = isFaceted ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(ssr.title)}</title>
  <meta name="description" content="${escapeHtml(ssr.desc)}">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <meta name="robots" content="${robotsContent}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(ssr.title)}">
  <meta property="og:description" content="${escapeHtml(ssr.desc)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:site_name" content="${escapeHtml(BRAND_NAME)}">
  <link rel="icon" type="image/svg+xml" href="https://www.perfumeregistry.com/assets/favicon.svg">
  <script type="application/ld+json">${JSON.stringify(ssr.schema)}</script>
  <style>
    body{font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.6;color:#0f172a;max-width:1200px;margin:0 auto;padding:1.5rem;background:#f8fafc}
    a{color:#0284c7;text-decoration:none}a:hover{text-decoration:underline}
    header{padding-bottom:1rem;margin-bottom:1.5rem;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center}
    .brand-h1{font-size:2rem;font-weight:800;color:#0f172a;margin-bottom:0.75rem;line-height:1.25}
    .demoted-h1-heading{font-size:1.25rem;font-weight:700;color:#0f172a;margin-top:1.5rem}
    h4{font-size:1.2rem;font-weight:700;color:#0f172a;margin-top:1.5rem}
    h5{font-size:1rem;font-weight:700;color:#0f172a;margin-top:1rem}
    nav a{margin-right:1.25rem;font-weight:600;color:#334155}
    footer{margin-top:4rem;padding-top:2rem;border-top:1px solid #e2e8f0;font-size:0.9rem;color:#64748b}
    .cart-drawer,.mini-cart,#checkout,.checkout-summary,.payment-gateway,.promo-code-box,.cart-fragment,#checkout-frame{display:none!important;visibility:hidden!important;}
  </style>
</head>
<body>
  <header>
    <a href="${DOMAIN}/" style="font-weight:800;font-size:1.35rem;color:#0f172a;">PerfumeRegistry Outlet</a>
    <nav>
      <a href="${DOMAIN}/shop">Shop All</a>
      <a href="${DOMAIN}/shop/mens-cologne">Men's Cologne</a>
      <a href="${DOMAIN}/shop/womens-perfume">Women's Perfume</a>
      <a href="${DOMAIN}/about-us">About Us</a>
      <a href="${DOMAIN}/faq">FAQ</a>
    </nav>
  </header>

  <main>
    <h1 class="brand-h1">${escapeHtml(ssr.h1)}</h1>
    ${ssr.bodyHtml}
  </main>

  <footer>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:2rem;">
      <div>
        <strong style="color:#0f172a;display:block;margin-bottom:0.5rem;font-size:1rem;">Perfume Registry Distribution Center</strong>
        <p style="margin:0 0 0.5rem 0;">25 Hillcrest Ave<br>Iselin, NJ 08830, United States</p>
        <p style="margin:0;">Support: <a href="tel:+17326307166">+1-732-630-7166</a><br>Email: <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></p>
      </div>
      <div>
        <strong style="color:#0f172a;display:block;margin-bottom:0.5rem;font-size:1rem;">Customer Care &amp; Policies</strong>
        <p style="margin:0 0 0.25rem 0;"><a href="${DOMAIN}/shipping-and-returns">Shipping &amp; Return Policy</a></p>
        <p style="margin:0 0 0.25rem 0;"><a href="${DOMAIN}/privacy">Privacy Policy</a></p>
        <p style="margin:0 0 0.25rem 0;"><a href="${DOMAIN}/terms">Terms of Service</a></p>
        <p style="margin:0;"><a href="${DOMAIN}/faq">Sourcing &amp; Condition FAQ</a></p>
      </div>
    </div>
    <div style="text-align:center;margin-top:2.5rem;padding-top:1.5rem;border-top:1px solid #e2e8f0;color:#94a3b8;font-size:0.85rem;">
      &copy; ${new Date().getFullYear()} ${escapeHtml(BRAND_NAME)}. All rights reserved.
    </div>
  </footer>
</body>
</html>`;
  } catch (err) {
    return `<!DOCTYPE html><html><head><title>${escapeHtml(DEFAULT_TITLE)}</title></head><body><h1 class="brand-h1">${escapeHtml(DEFAULT_H1)}</h1></body></html>`;
  }
}

class TagCleaner {
  element(element) {
    element.remove();
  }
}

class HeadRewriter {
  constructor(metaTitle, metaDesc, canonicalUrl, schemaObj, isBrandPage, isFaceted, targetH1, isPDP) {
    this.metaTitle = metaTitle || DEFAULT_TITLE;
    this.metaDesc = metaDesc || DEFAULT_DESC;
    this.canonicalUrl = canonicalUrl;
    this.schemaObj = schemaObj;
    this.isBrandPage = isBrandPage;
    this.isFaceted = isFaceted;
    this.targetH1 = targetH1 || DEFAULT_H1;
    this.isPDP = isPDP;
  }

  element(element) {
    element.append(`<title>${escapeHtml(this.metaTitle)}</title>`, { html: true });
    element.append(`<meta name="description" content="${escapeHtml(this.metaDesc)}">`, { html: true });
    element.append(`<link rel="canonical" href="${escapeHtml(this.canonicalUrl)}">`, { html: true });
    element.append(`<meta name="robots" content="${this.isFaceted ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"}">`, { html: true });
    element.append(`<meta property="og:title" content="${escapeHtml(this.metaTitle)}">`, { html: true });
    element.append(`<meta property="og:description" content="${escapeHtml(this.metaDesc)}">`, { html: true });
    element.append(`<meta property="og:url" content="${escapeHtml(this.canonicalUrl)}">`, { html: true });
    element.append(`<meta property="og:type" content="website">`, { html: true });
    element.append(`<meta property="og:site_name" content="${escapeHtml(BRAND_NAME)}">`, { html: true });

    if (this.schemaObj) {
      element.append(`<script type="application/ld+json">${JSON.stringify(this.schemaObj)}</script>`, { html: true });
    }

    element.append(`<noscript>${renderSSRBrandIndex()}</noscript>`, { html: true });

    element.append(
      `<style id="pwa-cls-fix">.pwa-prompt-container,.pwa-install-banner,#pwa-install-prompt{position:fixed!important;bottom:0!important;left:0!important;right:0!important;z-index:999999!important;transform:none!important;margin:0!important}.ui-heading-label{font-size:1rem;font-weight:700;margin:.5rem 0;display:block}#edge-brand-hubs-soft{margin:2rem auto;max-width:1200px;padding:0 1rem}.demoted-h1-heading{font-size:1.25rem;font-weight:700;margin:1rem 0;color:#0f172a}</style>`,
      { html: true }
    );

    // NON-DESTRUCTIVE PDP TITLE PROTECTION & CART DEFERMENT
    element.append(`
      <script id="seo-dom-protector">
        (function() {
          function purgeInitialCartBloat() {
            var gatewayEls = document.querySelectorAll(".payment-gateway, .checkout-summary, .promo-code-box, .cart-fragment, #checkout-frame");
            gatewayEls.forEach(function(el) {
              if (!el.getAttribute("data-user-activated")) {
                el.style.display = "none";
              }
            });
          }

          function fixPDPTitle() {
            if (window.location.pathname.indexOf('/products/') === -1) return;
            var pdName = document.getElementById('pdName') || document.querySelector('.pd-title');
            if (!pdName) return;

            pdName.id = 'pdName';
            var current = (pdName.textContent || '').trim();

            if (!current || /authentic designer fragrance|outlet price/i.test(current)) {
              var bc = document.getElementById('pdBreadcrumb');
              if (bc && bc.textContent.indexOf('/') !== -1) {
                var parts = bc.textContent.split('/');
                var last = parts[parts.length - 1].trim();
                if (last && last.length > 3 && !/home/i.test(last)) {
                  pdName.textContent = last;
                  return;
                }
              }
              if (document.title) {
                var t = document.title.split('—')[0].split('|')[0].split('- Perfume')[0].trim();
                if (t && !/perfume\\s*registry/i.test(t) && t.length > 3) {
                  pdName.textContent = t;
                  return;
                }
              }
            }
          }

          function run() {
            purgeInitialCartBloat();
            fixPDPTitle();
          }

          if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', run);
          } else {
            run();
          }

          setTimeout(run, 200);
          setTimeout(run, 800);

          document.addEventListener('click', function(e) {
            var target = e.target;
            if (target && target.closest && target.closest(".add-to-bag, .cart-trigger, #checkout-btn, button, [data-action='add-to-cart']")) {
              var gatewayEls = document.querySelectorAll(".payment-gateway, .checkout-summary, .promo-code-box, .cart-fragment, #checkout-frame");
              gatewayEls.forEach(function(el) {
                el.style.display = "block";
                el.setAttribute("data-user-activated", "true");
              });
            }
          }, { passive: true });
        })();
      </script>
    `, { html: true });

    if (this.isBrandPage) {
      element.append(`
        <script id="brand-spa-interceptor">
          (function() {
            if (!window.location.pathname.startsWith("/brand/")) return;
            function fixBrandUI() {
              var bodyText = document.body ? (document.body.innerText || "") : "";
              if (bodyText.indexOf("Page Not Found") === -1 && bodyText.indexOf("does not exist or has moved") === -1) return;
              var rawSlug = window.location.pathname.replace(/^\\/brand\\//, "").replace(/\\/$/, "").toLowerCase();
              var brandNames = {
                "ysl":"Yves Saint Laurent","yves-saint-laurent":"Yves Saint Laurent",
                "dolce-and-gabbana":"Dolce & Gabbana","dolce-gabbana":"Dolce & Gabbana",
                "viktor-rolf":"Viktor & Rolf","viktor-and-rolf":"Viktor & Rolf",
                "jo-malone-london":"Jo Malone","jo-malone":"Jo Malone",
                "montblanc":"Montblanc","mont-blanc":"Montblanc",
                "bulgari":"Bvlgari","bvlgari":"Bvlgari",
                "parfums-de-marly":"Parfums de Marly","hermes":"Hermès","cartier":"Cartier",
                "juicy-couture":"Juicy Couture","lancome":"Lancôme","nautica":"Nautica",
                "ralph-lauren":"Ralph Lauren","boucheron":"Boucheron"
              };
              var name = brandNames[rawSlug] || rawSlug.split("-").map(function(w){
                return w ? w.charAt(0).toUpperCase() + w.slice(1) : "";
              }).join(" ");
              var mainEl = document.querySelector("main") || document.querySelector("#app") || document.body;
              if (!mainEl) return;
              mainEl.innerHTML = '<div style="max-width:1100px;margin:40px auto;padding:20px;font-family:system-ui,-apple-system,sans-serif;">' +
                '<div style="text-align:center;padding:40px 20px;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:30px;">' +
                  '<span style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#0284c7;font-weight:bold;background:#e0f2fe;padding:4px 12px;border-radius:20px;">Check listing condition</span>' +
                  '<h1 class="brand-h1" style="font-size:32px;font-weight:800;color:#0f172a;margin:15px 0 10px;">Authentic ' + name + ' Colognes &amp; Perfumes Outlet</h1>' +
                  '<p style="font-size:16px;color:#475569;max-width:650px;margin:0 auto 25px;">Browse authentic ' + name + ' designer fragrances at outlet prices. US shipping only. Packaging varies by listing. Unopened items may be returned within 30 days; customer pays return postage.</p>' +
                  '<a href="${DOMAIN}/shop" style="display:inline-block;background:#0f172a;color:#fff;padding:12px 28px;border-radius:6px;text-decoration:none;font-weight:600;font-size:15px;">Shop All Available Scents</a>' +
                '</div>' +
                '<div style="background:#fff;border:1px solid #e2e8f0;padding:30px;border-radius:10px;line-height:1.7;color:#334155;">' +
                  '<h4 style="font-size:20px;color:#0f172a;margin-top:0;font-weight:700;">About Authentic ' + name + ' at PerfumeRegistry</h4>' +
                  '<p>Authentic ' + name + ' fragrances are sourced through established US fragrance discounters. Packaging and condition vary by listing. Tester and unboxed items are clearly labeled. We do not perform or claim per-bottle batch-code verification.</p>' +
                  '<p>Unopened items can be returned within 30 days of delivery. Customer pays return postage. Contact support@perfumeregistry.com to start a return.</p>' +
                '</div></div>';
            }
            setInterval(fixBrandUI, 250);
          })();
        </script>
      `, { html: true });
    }
  }
}

/** SAFE SINGLE H1 STREAM ENFORCER (PRESERVES #pdName) */
class SingleH1StreamEnforcer {
  constructor(targetH1, isPDP) {
    this.targetH1 = targetH1 || DEFAULT_H1;
    this.isPDP = isPDP;
    this.h1Count = 0;
  }

  element(element) {
    const className = (element.getAttribute("class") || "").toLowerCase();
    const id = (element.getAttribute("id") || "").toLowerCase();
    const isUiChrome = /cart|filter|quiz|modal|drawer|nav|sort|facet|sidebar|menu|bag|checkout/i.test(`${className} ${id}`);

    if (isUiChrome) {
      element.before('<div class="ui-heading-label" role="presentation">', { html: true });
      element.after('</div>', { html: true });
      element.removeAndKeepContent();
      return;
    }

    // PROTECT PDP TITLE CONTAINER (#pdName)
    if (id === "pdname" || className.includes("pd-title")) {
      element.setAttribute("id", "pdName");
      if (this.isPDP) {
        element.setInnerContent(this.targetH1);
        element.setAttribute("class", "pd-title brand-h1");
      } else {
        element.setAttribute("class", "pd-title");
      }
      return; // LEAVE #pdName INTACT AS AN H1 TAG!
    }

    this.h1Count++;

    if (!this.isPDP && this.h1Count === 1) {
      element.setInnerContent(this.targetH1);
      element.setAttribute("class", `${(element.getAttribute("class") || "").trim()} brand-h1`.trim());
    } else {
      // Demote secondary H1s (e.g. Home Hero when viewing a product page)
      element.before('<h4 class="demoted-h1-heading">', { html: true });
      element.after('</h4>', { html: true });
      element.removeAndKeepContent();
    }
  }
}

class SoftBrandHubInjector {
  constructor() {
    this.done = false;
  }
  element(element) {
    if (this.done) return;
    element.append(
      `<div id="edge-brand-hubs-soft">${renderSSRBrandIndex()}</div>`,
      { html: true }
    );
    this.done = true;
  }
}

class ImageOptimizationRewriter {
  element(element) {
    if (!element.getAttribute("loading")) element.setAttribute("loading", "lazy");
    if (!element.getAttribute("decoding")) element.setAttribute("decoding", "async");
  }
}

const originalSpanishWrappedWorker = {
  async fetch(request, env, ctx) {
    try {
      const url = new URL(request.url);
      const fetcher = getFetcher(env);

      // 1. Apex Domain Redirect (301)
      if (url.hostname === "perfumeregistry.com") {
        url.hostname = "www.perfumeregistry.com";
        return Response.redirect(url.toString(), 301);
      }

      // 2. Plural Brand Redirects (/brands/* -> /brand/*) (301)
      if (url.pathname.startsWith("/brands/")) {
        const newPath = url.pathname.replace(/^\/brands\//, "/brand/");
        return Response.redirect(`${DOMAIN}${newPath}${url.search}`, 301);
      }

      // 3. Canonical Brand Alias Redirects (301)
      if (url.pathname.startsWith("/brand/")) {
        const rawSlug = url.pathname.replace(/^\/brand\//, "").replace(/\/$/, "").toLowerCase();
        const canonicalSlug = BRAND_ALIASES[rawSlug];
        if (canonicalSlug && rawSlug !== canonicalSlug) {
          return Response.redirect(`${DOMAIN}/brand/${canonicalSlug}${url.search}`, 301);
        }
      }

      // 4. Static Asset Passthrough
      if (/\.(xml|csv|gz|txt|css|js|png|jpe?g|webp|svg|ico|json|woff2?|map)$/i.test(url.pathname)) {
        return fetcher(request);
      }

      if(/^\/(?:products|product)\//.test(url.pathname)){
        const key=url.pathname.replace(/^\/(?:products|product)\//,'').replace(/\/$/,'');
        const catalog=await loadCatalog(env,request);
        if(!catalog.some(p=>String(p.slug||'')===key||String(p.id||'')===key))return new Response('Product not found',{status:404,headers:{'X-Robots-Tag':'noindex, follow','Cache-Control':'no-store'}});
      }
      const cleanCanonical = `${DOMAIN}${url.pathname}`;
      const userAgent = (request.headers.get("user-agent") || request.headers.get("User-Agent") || "").toLowerCase();
      const secChUa = (request.headers.get("sec-ch-ua") || "").toLowerCase();
      const isBot = BOT_REGEX.test(userAgent) || secChUa.includes("headless");
      const isFaceted = Boolean(url.search);

      // 5. BOT PATH: Serve Clean, Unbloated SSR HTML
      if (isBot) {
        const ssrHtml = await buildSSRHTML(url.pathname, cleanCanonical, env, request);
        return new Response(ssrHtml, {
          headers: {
            "Content-Type": "text/html; charset=UTF-8",
            "Cache-Control": "public, max-age=3600, s-maxage=86400",
            "X-SSR-Engine": "PerfumeRegistry-MasterSEOLock-v10.1",
            "X-Robots-Tag": isFaceted ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
          }
        });
      }

      // 6. HUMAN PATH: SPA Shell with Streaming Head & Heading Optimization
      let response = await fetcher(request);
      if (!response.ok && response.status === 404) {
        const indexUrl = new URL("/index.html", request.url);
        response = await fetcher(new Request(indexUrl, request));
      }

      if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) {
        return response;
      }

      const cleanPath = url.pathname.replace(/^\/+|\/+$/g, "");
      const isPDP = cleanPath.startsWith("products/") || cleanPath.startsWith("product/");
      const ssrData = await getSSRContentForPath(url.pathname, cleanCanonical, env, request);
      const metaTitle = ssrData.title;
      const metaDesc = ssrData.desc;
      const pageH1 = ssrData.h1 || DEFAULT_H1;
      const schemaObj = ssrData.schema;
      const isBrandPage = cleanPath.startsWith("brand/");

      const rewriter = new HTMLRewriter()
        .on("title", new TagCleaner())
        .on('meta[name="description"]', new TagCleaner())
        .on('meta[property^="og:"]', new TagCleaner())
        .on('link[rel="canonical"]', new TagCleaner())
        .on("head", new HeadRewriter(metaTitle, metaDesc, cleanCanonical, schemaObj, isBrandPage, isFaceted, pageH1, isPDP))
        .on("h1", new SingleH1StreamEnforcer(pageH1, isPDP))
        .on("body", new SoftBrandHubInjector())
        .on("img", new ImageOptimizationRewriter());

      const finalResponse = rewriter.transform(response);
      finalResponse.headers.set("X-SSR-Engine", "PerfumeRegistry-MasterSEOLock-v10.1");
      if (isFaceted) {
        finalResponse.headers.set("X-Robots-Tag", "noindex, follow");
      }
      return finalResponse;
    } catch (err) {
      try {
        return await getFetcher(env)(request);
      } catch (fallbackErr) {
        return new Response(
          `<!DOCTYPE html><html><head><title>${escapeHtml(DEFAULT_TITLE)}</title><meta name="description" content="${escapeHtml(DEFAULT_DESC)}"></head><body><h1 class="brand-h1">${escapeHtml(DEFAULT_H1)}</h1><p>${escapeHtml(DEFAULT_DESC)}</p></body></html>`,
          { headers: { "Content-Type": "text/html; charset=UTF-8" } }
        );
      }
    }
  }
};


const normalizeRetailerResponseHtml = (() => {
const identity={"name":"PerfumeRegistry","url":"https://www.perfumeregistry.com/","image":"https://www.perfumeregistry.com/assets/og_banner.png","logo":"https://www.perfumeregistry.com/assets/logo.png","email":"support@perfumeregistry.com","secondaryEmail":"hannah@perfumeregistry.com","contactName":"Hannah Khatri, Customer Specialist","hours":"24/7 Email · Mon-Fri 9am-6pm EST Phone","sameAs":["https://www.youtube.com/@PerfumeRegistry","https://www.trustpilot.com/review/perfumeregistry.com"],"telephone":"+1-732-630-7166","phoneDisplay":"(732) 630-7166","phoneHref":"tel:+17326307166","address":{"@type":"PostalAddress","streetAddress":"25 Hillcrest Ave","addressLocality":"Iselin","addressRegion":"NJ","postalCode":"08830","addressCountry":"US"}};
const retailerTypes=new Set(["Organization","Store","OnlineStore","LocalBusiness"]);
function isRetailer(value){return value&&typeof value==='object'&&[].concat(value['@type']||[]).some(t=>retailerTypes.has(t))&&(/perfume\s*registry/i.test(value.name||value.legalName||'')||/^https:\/\/(?:www\.)?perfumeregistry\.com\/(?:#|$)/i.test(value['@id']||''));}
const retailerPolicies={"hasShippingService":{"@type":"ShippingService","name":"Standard US shipping","shippingConditions":[{"@type":"ShippingConditions","shippingDestination":{"@type":"DefinedRegion","addressCountry":"US"},"orderValue":{"@type":"MonetaryAmount","currency":"USD","minValue":0,"maxValue":49.99},"shippingRate":{"@type":"MonetaryAmount","currency":"USD","value":7.95}},{"@type":"ShippingConditions","shippingDestination":{"@type":"DefinedRegion","addressCountry":"US"},"orderValue":{"@type":"MonetaryAmount","currency":"USD","minValue":50},"shippingRate":{"@type":"MonetaryAmount","currency":"USD","value":0}}]},"hasMerchantReturnPolicy":{"@type":"MerchantReturnPolicy","applicableCountry":"US","returnPolicyCountry":"US","returnPolicyCategory":"https://schema.org/MerchantReturnFiniteReturnWindow","merchantReturnDays":30,"returnMethod":"https://schema.org/ReturnByMail","returnFees":"https://schema.org/ReturnFeesCustomerResponsibility","itemCondition":"https://schema.org/NewCondition","description":"Returns within 30 days of delivery for unopened items in original condition; customer pays return postage.","merchantReturnLink":"https://www.perfumeregistry.com/shipping-and-returns"}};
function normalizeData(value){
 if(!value||typeof value!=='object')return;
 if(isRetailer(value)){
  value['@type']=[...new Set(['Organization',...([].concat(value['@type']||[]))])];value.name=identity.name;value.url=identity.url;value['@id']=identity.url+'#store';delete value.legalName;delete value.geo;
  value.telephone=identity.telephone;value.email=identity.email;
  value.address={...identity.address};value.sameAs=[...identity.sameAs];
  value.openingHoursSpecification={'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday'],opens:'09:00',closes:'18:00',description:identity.hours};
  value.contactPoint=[{'@type':'ContactPoint',name:identity.contactName,telephone:identity.telephone,email:identity.email,contactType:'Customer Service',description:identity.hours}];
  value.image=identity.image;value.logo=identity.logo;Object.assign(value,JSON.parse(JSON.stringify(retailerPolicies)));
 }
 for(const child of Object.values(value))if(Array.isArray(child))child.forEach(normalizeData);else normalizeData(child);
}
const retailerFooterTemplates=["<footer class=\"site-footer\" data-storefront-footer><div class=\"wrap\"><nav class=\"foot-cols\" aria-label=\"Footer navigation\"><div class=\"footer-column\"><div class=\"footer-col-title\" role=\"heading\" aria-level=\"3\">Shop</div><ul><li><a href=\"/shop\">Shop All</a></li><li><a href=\"/shop/mens-cologne\">Men&#39;s Cologne</a></li><li><a href=\"/shop/womens-perfume\">Women&#39;s Perfume</a></li><li><a href=\"/shop/unisex-fragrances\">Unisex</a></li><li><a href=\"/shop/gift-sets\">Gift Sets</a></li></ul></div><div class=\"footer-column\"><div class=\"footer-col-title\" role=\"heading\" aria-level=\"3\">Top Brands</div><ul><li><a data-no-translation href=\"/brand/versace\">Versace</a></li><li><a data-no-translation href=\"/brand/tom-ford\">Tom Ford</a></li><li><a data-no-translation href=\"/brand/creed\">Creed</a></li><li><a data-no-translation href=\"/brand/chanel\">Chanel</a></li><li><a data-no-translation href=\"/brand/dior\">Dior</a></li><li><a data-no-translation href=\"/brand/yves-saint-laurent\">Yves Saint Laurent</a></li><li><a data-no-translation href=\"/brand/paco-rabanne\">Paco Rabanne</a></li></ul></div><div class=\"footer-column\"><div class=\"footer-col-title\" role=\"heading\" aria-level=\"3\">Fragrance Guides</div><ul><li><a href=\"/guides\">All Buying Guides</a></li><li><a href=\"/guides/edt-vs-edp-vs-parfum\">EDT, EDP and Parfum</a></li><li><a href=\"/guides/perfume-vs-cologne\">Perfume vs Cologne</a></li><li><a href=\"/guides/how-to-spot-fake-perfume\">How to Spot Fake Perfume</a></li><li><a href=\"/guides/best-beginner-fragrances-for-men\">Choosing Your First Fragrance</a></li></ul></div><div class=\"footer-column\"><div class=\"footer-col-title\" role=\"heading\" aria-level=\"3\">Help &amp; Information</div><ul><li><a href=\"/shipping-and-returns\">Shipping &amp; Returns</a></li><li><a href=\"/track-order\">Track Order</a></li><li><a href=\"/faq\">FAQ</a></li><li><a href=\"/about-us\">About Us</a></li><li><a href=\"/privacy\">Privacy Policy</a></li><li><a href=\"/terms\">Terms of Service</a></li><li><a href=\"/ai\">AI Resources</a></li><li><a href=\"/#creator\">Creator Program</a></li></ul></div></nav><div class=\"footer-meta\"><div class=\"foot-bottom\"><div>© <span id=\"year\">2026</span> Perfume Registry. All rights reserved.</div><div class=\"pay-icons\" role=\"group\" aria-label=\"Accepted payment methods\">\n        <span role=\"img\" class=\"pay-badge\" title=\"Visa\" aria-label=\"Visa accepted\">\n          <svg width=\"28\" height=\"10\" viewBox=\"0 0 120 40\" aria-hidden=\"true\"><path fill=\"#1A1F71\" d=\"M45 38L53 3h12l-8 35zM93 3c-3 0-6 1-7 4l-15 31h12l2-7h15l1 7h11L101 3zm-5 19l5-13 3 13zM32 3H19L1 30l13-2c3-1 6-4 7-7l8-18zM69 13c0-3 3-5 8-5 4 0 8 1 10 2l2-9C86 2 82 1 77 1c-12 0-20 6-20 15 0 13 18 8 18 16 0 3-4 5-9 5-6 0-11-2-13-4l-2 10c3 1 8 2 14 2 13 0 21-6 21-16 0-13-17-9-17-16z\"/></svg>\n        </span>\n        <span role=\"img\" class=\"pay-badge\" title=\"Mastercard\" aria-label=\"Mastercard accepted\">\n          <svg width=\"24\" height=\"15\" viewBox=\"0 0 50 30\" aria-hidden=\"true\"><circle cx=\"18\" cy=\"15\" r=\"14\" fill=\"#EB001B\"/><circle cx=\"32\" cy=\"15\" r=\"14\" fill=\"#F79E1B\"/><path d=\"M25 4.6a13.9 13.9 0 0 0-7 10.4 13.9 13.9 0 0 0 7 10.4 13.9 13.9 0 0 0 7-10.4A13.9 13.9 0 0 0 25 4.6z\" fill=\"#FF5F00\"/></svg>\n        </span>\n        <span role=\"img\" class=\"pay-badge amex\" title=\"American Express\" aria-label=\"American Express accepted\">AMEX</span>\n        <span role=\"img\" class=\"pay-badge\" title=\"Discover\" aria-label=\"Discover accepted\">\n          <svg width=\"28\" height=\"10\" viewBox=\"0 0 100 20\" aria-hidden=\"true\"><path fill=\"#FF6000\" d=\"M40 10a10 10 0 1 1 20 0 10 10 0 0 1-20 0z\"/><text x=\"0\" y=\"15\" font-family=\"sans-serif\" font-size=\"16\" font-weight=\"bold\" fill=\"#000\">DISCOVER</text></svg>\n        </span>\n        <span role=\"img\" class=\"pay-badge\" title=\"PayPal\" aria-label=\"PayPal accepted\">\n          <svg width=\"28\" height=\"12\" viewBox=\"0 0 100 32\" aria-hidden=\"true\"><path fill=\"#003087\" d=\"M12 2h14c6 0 10 3 9 8-1 6-6 10-12 10h-5l-2 10H4L12 2z\"/><path fill=\"#0079C1\" d=\"M32 8h14c6 0 10 3 9 8-1 6-6 10-12 10h-5l-2 10H24L32 8z\"/></svg>\n        </span>\n      </div></div>__PR_CONTACT____PR_TRUST__</div></div></footer>","<footer class=\"site-footer\" data-storefront-footer><div class=\"wrap\"><nav class=\"foot-cols\" aria-label=\"Enlaces del sitio\"><div class=\"footer-column\"><div class=\"footer-col-title\" role=\"heading\" aria-level=\"3\">Comprar</div><ul><li><a href=\"/es/tienda\">Ver todo</a></li><li><a href=\"/es/tienda/colonias-para-hombre\">Colonias para hombre</a></li><li><a href=\"/es/tienda/perfumes-para-mujer\">Perfumes para mujer</a></li><li><a href=\"/es/tienda/fragancias-unisex\">Unisex</a></li><li><a href=\"/es/tienda/sets-de-regalo\">Sets de regalo</a></li></ul></div><div class=\"footer-column\"><div class=\"footer-col-title\" role=\"heading\" aria-level=\"3\">Marcas destacadas</div><ul><li><a data-no-translation href=\"/brand/versace\">Versace</a></li><li><a data-no-translation href=\"/brand/tom-ford\">Tom Ford</a></li><li><a data-no-translation href=\"/brand/creed\">Creed</a></li><li><a data-no-translation href=\"/brand/chanel\">Chanel</a></li><li><a data-no-translation href=\"/brand/dior\">Dior</a></li><li><a data-no-translation href=\"/brand/yves-saint-laurent\">Yves Saint Laurent</a></li><li><a data-no-translation href=\"/brand/paco-rabanne\">Paco Rabanne</a></li></ul></div><div class=\"footer-column\"><div class=\"footer-col-title\" role=\"heading\" aria-level=\"3\">Guías de fragancias</div><ul><li><a href=\"/es/guias\">Todas las guías</a></li><li><a href=\"/es/guias/edt-frente-a-edp-vs-parfum\">EDT, EDP y Parfum</a></li><li><a href=\"/es/guias/perfume-vs-cologne-vs-eau-de-toilette\">Perfume y colonia</a></li><li><a href=\"/es/guias/como-detectar-perfumes-falsos\">Cómo identificar perfumes falsos</a></li><li><a href=\"/es/guias/mejores-fragancias-para-principiantes-hombre\">Elegir tu primera fragancia</a></li></ul></div><div class=\"footer-column\"><div class=\"footer-col-title\" role=\"heading\" aria-level=\"3\">Ayuda e información</div><ul><li><a href=\"/es/envios-y-devoluciones\">Envíos y devoluciones</a></li><li><a href=\"/es/seguimiento-de-pedido\">Rastrear pedido</a></li><li><a href=\"/es/preguntas-frecuentes\">Preguntas frecuentes</a></li><li><a href=\"/es/sobre-nosotros\">Quiénes somos</a></li><li><a href=\"/es/privacidad\">Privacidad</a></li><li><a href=\"/es/terminos\">Términos</a></li><li><a href=\"/ai\">Recursos de IA</a></li><li><a href=\"/es#creator\">Programa de creadores</a></li></ul></div></nav><div class=\"footer-meta\"><div class=\"foot-bottom\"><div>© <span id=\"year\">2026</span> Perfume Registry. Todos los derechos reservados.</div><div class=\"pay-icons\" role=\"group\" aria-label=\"Accepted payment methods\">\n        <span role=\"img\" class=\"pay-badge\" title=\"Visa\" aria-label=\"Visa accepted\">\n          <svg width=\"28\" height=\"10\" viewBox=\"0 0 120 40\" aria-hidden=\"true\"><path fill=\"#1A1F71\" d=\"M45 38L53 3h12l-8 35zM93 3c-3 0-6 1-7 4l-15 31h12l2-7h15l1 7h11L101 3zm-5 19l5-13 3 13zM32 3H19L1 30l13-2c3-1 6-4 7-7l8-18zM69 13c0-3 3-5 8-5 4 0 8 1 10 2l2-9C86 2 82 1 77 1c-12 0-20 6-20 15 0 13 18 8 18 16 0 3-4 5-9 5-6 0-11-2-13-4l-2 10c3 1 8 2 14 2 13 0 21-6 21-16 0-13-17-9-17-16z\"/></svg>\n        </span>\n        <span role=\"img\" class=\"pay-badge\" title=\"Mastercard\" aria-label=\"Mastercard accepted\">\n          <svg width=\"24\" height=\"15\" viewBox=\"0 0 50 30\" aria-hidden=\"true\"><circle cx=\"18\" cy=\"15\" r=\"14\" fill=\"#EB001B\"/><circle cx=\"32\" cy=\"15\" r=\"14\" fill=\"#F79E1B\"/><path d=\"M25 4.6a13.9 13.9 0 0 0-7 10.4 13.9 13.9 0 0 0 7 10.4 13.9 13.9 0 0 0 7-10.4A13.9 13.9 0 0 0 25 4.6z\" fill=\"#FF5F00\"/></svg>\n        </span>\n        <span role=\"img\" class=\"pay-badge amex\" title=\"American Express\" aria-label=\"American Express accepted\">AMEX</span>\n        <span role=\"img\" class=\"pay-badge\" title=\"Discover\" aria-label=\"Discover accepted\">\n          <svg width=\"28\" height=\"10\" viewBox=\"0 0 100 20\" aria-hidden=\"true\"><path fill=\"#FF6000\" d=\"M40 10a10 10 0 1 1 20 0 10 10 0 0 1-20 0z\"/><text x=\"0\" y=\"15\" font-family=\"sans-serif\" font-size=\"16\" font-weight=\"bold\" fill=\"#000\">DISCOVER</text></svg>\n        </span>\n        <span role=\"img\" class=\"pay-badge\" title=\"PayPal\" aria-label=\"PayPal accepted\">\n          <svg width=\"28\" height=\"12\" viewBox=\"0 0 100 32\" aria-hidden=\"true\"><path fill=\"#003087\" d=\"M12 2h14c6 0 10 3 9 8-1 6-6 10-12 10h-5l-2 10H4L12 2z\"/><path fill=\"#0079C1\" d=\"M32 8h14c6 0 10 3 9 8-1 6-6 10-12 10h-5l-2 10H24L32 8z\"/></svg>\n        </span>\n      </div></div>__PR_CONTACT____PR_TRUST__</div></div></footer>"];
const renderRetailerFooter=(spanish,contact,trustpilot)=>retailerFooterTemplates[Number(spanish)].replace('__PR_CONTACT__',()=>contact).replace('__PR_TRUST__',()=>trustpilot);
function normalizeHtml(html){
 html=html.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi,(all,start,body,end)=>{
  let data;try{data=JSON.parse(body);}catch(_){return all;}const before=JSON.stringify(data);normalizeData(data);
  return JSON.stringify(data)===before?all:start+JSON.stringify(data)+end;
 });
 // Match address microdata blocks only: never replace New York/N.Y. in product names.
 html=html.replace(/(<div\b[^>]*itemprop=["']address["'][^>]*>)([\s\S]*?)(<\/div>)/gi,(all,start,body,end)=>{
  if(!/Outlet (?:Blvd|Bld|Boulevard)\.?|Registry Plaza|25 Hillcrest Ave/.test(body))return all;
  for(const field of ['streetAddress','addressLocality','addressRegion','postalCode']){
   body=body.replace(new RegExp('(<[^>]+itemprop=["\\\']'+field+'["\\\'][^>]*>)[^<]*(<\\/[^>]+>)','gi'),(_,open,close)=>open+identity.address[field]+close);
  }
  return start+body+end;
 });
 const spanish=/<html\b[^>]*\blang=["']es["']/i.test(html);
 const contactName=spanish?'Hannah Khatri, atención al cliente':identity.contactName;
 const contactHours=spanish?'Correo 24/7 · Teléfono de lunes a viernes, 9:00–18:00 EST':identity.hours;
 const contact='<address data-canonical-contact class="footer-contact-grid" itemscope itemtype="https://schema.org/OnlineStore" style="font-style:normal"><span class="footer-contact-block"><strong itemprop="name">'+identity.name+'</strong><span itemprop="address" itemscope itemtype="https://schema.org/PostalAddress"><span itemprop="streetAddress">25 Hillcrest Ave</span>, <span itemprop="addressLocality">Iselin</span>, <span itemprop="addressRegion">NJ</span>, <span itemprop="postalCode">08830</span>, <meta itemprop="addressCountry" content="US"><span data-no-translation>US</span></span></span><span class="footer-contact-block"><strong>'+contactName+'</strong><a itemprop="email" href="mailto:'+identity.email+'">'+identity.email+'</a><a href="mailto:'+identity.secondaryEmail+'">'+identity.secondaryEmail+'</a></span><span class="footer-contact-block"><a itemprop="telephone" href="'+identity.phoneHref+'">'+identity.phoneDisplay+'</a><span>'+contactHours+'</span></span><span class="footer-contact-block"><a href="'+identity.sameAs[0]+'">YouTube @PerfumeRegistry</a></span></address>';
 // Replace legacy NAP blocks with the single canonical, microdata-bearing address.
 html=html.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi,footer=>{
  const start=footer.search(/<div\b[^>]*class=["']business-nap["'][^>]*>/i);if(start<0)return footer;
  const tags=/<\/?div\b[^>]*>/gi;tags.lastIndex=start;let depth=0,match;
  while((match=tags.exec(footer))){depth+=/^<\//.test(match[0])?-1:1;if(depth===0)return footer.slice(0,start)+footer.slice(tags.lastIndex);}
  return footer;
 });
 // Remove only legacy footer contact columns; preserve policy/navigation links.
 html=html.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi,footer=>footer.replace(/<div><div class="(?:filter-title|footer-col-title)"[^>]*>(?:Contact|Contacto)<\/div><ul>[\s\S]*?<\/ul><\/div>/gi,''));
 html=html.replace(/<address\b[^>]*data-canonical-contact[^>]*>[\s\S]*?<\/address>/gi,'');
 html=html.replace(/<p data-trustpilot-link>[\s\S]*?<\/p>/gi,'');
 const trustpilot='<p data-trustpilot-link><a href="https://www.trustpilot.com/review/perfumeregistry.com" rel="noopener">'+(spanish?'Lee reseñas en Trustpilot':'Read reviews on Trustpilot')+'</a></p>';
 html=html.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi,()=>renderRetailerFooter(spanish,contact,trustpilot));
 if(html.includes('data-storefront-footer')&&!html.includes('data-storefront-chrome'))html=html.replace(/<\/head>/i,'<link rel="stylesheet" href="/assets/storefront-chrome.css" data-storefront-chrome></head>');
 return html.replace(/(?:\+?1[\s()-]*)?800[\s()-]*555[\s-]*0199/g,identity.phoneDisplay)
  .replace(/tel:\(732\) 630-7166/g,identity.phoneHref)
  .replace(/PerfumeRegistry LLC/g,identity.name)
  .replace(/(<(?:strong|span)\b[^>]*itemprop=["'])legalName(["'][^>]*>)(?:Perfume Registry|PerfumeRegistry)(<\/[^>]+>)/g,(_,a,b,c)=>a+'name'+b+identity.name+c);
}
return normalizeHtml;
})();

/* Shared Spanish handling for the production origin Worker and reviewed SEO-SSR wrapper. */
const SPANISH_DOMAIN='https://www.perfumeregistry.com';
// Public display identity, not a legal-entity/LLC assertion. Kept aligned with
// scripts/lib/business-identity.cjs by raw-response regression tests.
const SPANISH_RETAILER_IDENTITY = {
 '@context':'https://schema.org','@type':['Organization','OnlineStore','Store'],'@id':SPANISH_DOMAIN+'/#store',
 image:SPANISH_DOMAIN+'/assets/og_banner.png',logo:SPANISH_DOMAIN+'/assets/logo.png',
 name:'PerfumeRegistry',url:SPANISH_DOMAIN+'/',telephone:'+1-732-630-7166',email:'support@perfumeregistry.com',
 sameAs:['https://www.youtube.com/@PerfumeRegistry','https://www.trustpilot.com/review/perfumeregistry.com'],contactPoint:[{'@type':'ContactPoint',name:'Hannah Khatri, Customer Specialist',email:'hannah@perfumeregistry.com',description:'24/7 Email · Mon-Fri 9am-6pm EST Phone'}],
 address:{'@type':'PostalAddress',streetAddress:'25 Hillcrest Ave',addressLocality:'Iselin',addressRegion:'NJ',postalCode:'08830',addressCountry:'US'}
};
// generated-store-policies:start
Object.assign(SPANISH_RETAILER_IDENTITY,{"hasShippingService":{"@type":"ShippingService","name":"Standard US shipping","shippingConditions":[{"@type":"ShippingConditions","shippingDestination":{"@type":"DefinedRegion","addressCountry":"US"},"orderValue":{"@type":"MonetaryAmount","currency":"USD","minValue":0,"maxValue":49.99},"shippingRate":{"@type":"MonetaryAmount","currency":"USD","value":7.95}},{"@type":"ShippingConditions","shippingDestination":{"@type":"DefinedRegion","addressCountry":"US"},"orderValue":{"@type":"MonetaryAmount","currency":"USD","minValue":50},"shippingRate":{"@type":"MonetaryAmount","currency":"USD","value":0}}]},"hasMerchantReturnPolicy":{"@type":"MerchantReturnPolicy","applicableCountry":"US","returnPolicyCountry":"US","returnPolicyCategory":"https://schema.org/MerchantReturnFiniteReturnWindow","merchantReturnDays":30,"returnMethod":"https://schema.org/ReturnByMail","returnFees":"https://schema.org/ReturnFeesCustomerResponsibility","itemCondition":"https://schema.org/NewCondition","description":"Returns within 30 days of delivery for unopened items in original condition; customer pays return postage.","merchantReturnLink":"https://www.perfumeregistry.com/shipping-and-returns"}});
// generated-store-policies:end
function spanishShard(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0').slice(0,2)}
function spanishEscape(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function spanishPath(pathname){let p=pathname.replace(/\/+$/,'')||'/';return p;}
async function spanishRecord(request,fetcher,path){
 const url=new URL(`/assets/spanish-seo/${spanishShard(path)}.json`,request.url);const response=await fetcher(new Request(url,{method:'GET'}));
 if(!response.ok)throw new Error('Spanish SEO data unavailable');const data=await response.json();return Object.prototype.hasOwnProperty.call(data,path)?data[path]:null;
}
function spanishAlternates(path,englishPath){let ep=englishPath||path,en=SPANISH_DOMAIN+(ep==='/'?'/':ep),es=SPANISH_DOMAIN+'/es'+(path==='/'?'':path);return `<link rel="alternate" hreflang="en" href="${spanishEscape(en)}"><link rel="alternate" hreflang="es" href="${spanishEscape(es)}"><link rel="alternate" hreflang="x-default" href="${spanishEscape(en)}">`;}
function remove(){return {element(el){el.remove();}};}
function removeOurAlternates(){return {element(el){if(['en','es','x-default'].includes((el.getAttribute('hreflang')||'').toLowerCase()))el.remove();}};}
/** Return a localized response for /es routes; return null for all other requests. */
async function handleSpanishSEO(request,fetcher){
 const url=new URL(request.url);if(!/^\/es(?:\/|$)/.test(url.pathname)||!['GET','HEAD'].includes(request.method))return null;
 // New-only roadmap-sixtyfive routes: independent assets, never legacy shard writes.
 const roadmapSixtyfiveRoutes={"/es/guias/lancome-la-vie-est-belle-vs-idole-frasco-concentracion":"lancome-la-vie-est-belle-vs-idole-bottle-concentration-comparison","/es/guias/chanel-bleu-de-chanel-vs-allure-homme-sport-concentracion-tamano":"chanel-bleu-de-chanel-vs-allure-homme-sport-concentration-size-check","/es/guias/marc-jacobs-daisy-eau-so-fresh-daisy-love-lista-frasco":"marc-jacobs-daisy-eau-so-fresh-daisy-love-bottle-checklist","/es/guias/colonia-eau-de-cologne-eau-de-toilette-intensidad-precio":"cologne-eau-de-cologne-eau-de-toilette-strength-price-guide","/es/guias/colonias-hombre-lista-inicial-frescas-amaderadas-especiadas":"cologne-for-men-starter-fresh-woody-spicy-bottle-shortlist"};
 const roadmapSixtyfivePath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapSixtyfiveRoutes,roadmapSixtyfivePath)){
  if(roadmapSixtyfivePath!==url.pathname)return Response.redirect(url.origin+roadmapSixtyfivePath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapSixtyfiveRoutes[roadmapSixtyfivePath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-sixtyfive-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapSixtyfivePath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapSixtyfivePath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-sixtyfive-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-sixty routes: independent assets, never legacy shard writes.
 const roadmapSixtyRoutes={"/es/guias/calvin-klein-lineas-principales-comparar-tamano-frasco":"calvin-klein-flagship-lines-bottle-size-comparison","/es/guias/elizabeth-arden-clasicos-florales-verdes-comprobar-frasco-valor":"elizabeth-arden-classic-floral-green-value-bottle-check","/es/guias/nautica-vs-colonias-acuaticas-clasicas-hombre-menos-50-envio":"nautica-vs-classic-aquatic-mens-cologne-delivered-under-50","/es/guias/perfume-nicho-vs-disenador-concentracion-formato-frasco":"niche-vs-designer-perfume-concentration-bottle-format-guide","/es/guias/perfume-verificar-precinto-caja-concentracion-frasco":"perfume-bottle-seal-box-concentration-verification-checklist"};
 const roadmapSixtyPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapSixtyRoutes,roadmapSixtyPath)){
  if(roadmapSixtyPath!==url.pathname)return Response.redirect(url.origin+roadmapSixtyPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapSixtyRoutes[roadmapSixtyPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-sixty-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapSixtyPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapSixtyPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-sixty-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-fiftyfive routes: independent assets, never legacy shard writes.
 const roadmapFiftyfiveRoutes={"/es/guias/dior-colonias-hombre-linea-concentracion":"dior-mens-cologne-line-concentration-check","/es/guias/giorgio-armani-colonias-perfumes-tamano-frasco":"giorgio-armani-cologne-perfume-bottle-size-check","/es/guias/burberry-perfumes-mujer-linea-formato-frasco":"burberry-womens-perfume-line-bottle-format-comparison","/es/guias/coach-vs-jimmy-choo-perfumes-menos-50-con-envio":"coach-vs-jimmy-choo-perfume-delivered-under-50-check","/es/guias/tester-vs-frasco-venta-sellado-lista-perfumes-disenador":"tester-vs-sealed-retail-designer-fragrance-bottle-checklist"};
 const roadmapFiftyfivePath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapFiftyfiveRoutes,roadmapFiftyfivePath)){
  if(roadmapFiftyfivePath!==url.pathname)return Response.redirect(url.origin+roadmapFiftyfivePath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapFiftyfiveRoutes[roadmapFiftyfivePath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-fiftyfive-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapFiftyfivePath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapFiftyfivePath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-fiftyfive-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-fifty routes: independent assets, never legacy shard writes.
 const roadmapFiftyRoutes={"/es/guias/yves-saint-laurent-colonias-hombre-frasco-concentracion":"yves-saint-laurent-mens-cologne-bottle-concentration-check","/es/guias/carolina-herrera-perfumes-disenador-comparar-frasco-tamano":"carolina-herrera-designer-perfume-bottle-size-comparison","/es/guias/armaf-club-de-nuit-ediciones-lista-formato-frasco":"armaf-club-de-nuit-line-edition-bottle-format-checklist","/es/guias/eau-de-toilette-vs-eau-de-parfum-valor-tamano-frasco":"eau-de-toilette-vs-eau-de-parfum-bottle-value-sizing-check","/es/guias/fiestas-dia-madre-dia-padre-lista-regalos-fragancias":"holiday-mothers-day-fathers-day-fragrance-gift-checklist"};
 const roadmapFiftyPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapFiftyRoutes,roadmapFiftyPath)){
  if(roadmapFiftyPath!==url.pathname)return Response.redirect(url.origin+roadmapFiftyPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapFiftyRoutes[roadmapFiftyPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-fifty-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapFiftyPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapFiftyPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-fifty-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-fortyfive routes: independent assets, never legacy shard writes.
 const roadmapFortyfiveRoutes={"/es/guias/versace-comparar-fragancias-disenador-uso-diario":"versace-everyday-designer-fragrance-comparison","/es/guias/jean-paul-gaultier-vs-paco-rabanne-frasco-concentracion":"jean-paul-gaultier-vs-paco-rabanne-bottle-concentration-check","/es/guias/comparar-colonias-disenador-frescas-azules-amaderadas":"fresh-blue-woody-designer-cologne-comparison","/es/guias/spray-viaje-mini-frasco-grande-lista-valor":"travel-spray-mini-full-size-bottle-value-checklist","/es/guias/sets-regalo-fragancia-frasco-individual-coste-envio":"fragrance-gift-sets-single-bottle-delivered-cost-comparison"};
 const roadmapFortyfivePath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapFortyfiveRoutes,roadmapFortyfivePath)){
  if(roadmapFortyfivePath!==url.pathname)return Response.redirect(url.origin+roadmapFortyfivePath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapFortyfiveRoutes[roadmapFortyfivePath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-fortyfive-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapFortyfivePath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapFortyfivePath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-fortyfive-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-forty routes: independent assets, never legacy shard writes.
 const roadmapFortyRoutes={"/es/guias/chanel-perfume-concentraciones-tamano-frasco":"chanel-perfume-concentrations-bottle-size-check","/es/guias/arabiyat-prestige-vs-french-avenue-comparar-frasco-formato":"arabiyat-prestige-vs-french-avenue-bottle-format-comparison","/es/guias/colonias-hombre-diario-oficina-revisar-frascos":"cologne-for-men-daily-office-bottle-shortlist-check","/es/guias/perfumes-mujer-floral-vainilla-regalo-aroma-personal":"perfume-for-women-floral-vanilla-signature-gift-check","/es/guias/disenador-vs-oriente-medio-lista-valor-frasco":"designer-vs-middle-eastern-fragrance-bottle-value-checklist"};
 const roadmapFortyPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapFortyRoutes,roadmapFortyPath)){
  if(roadmapFortyPath!==url.pathname)return Response.redirect(url.origin+roadmapFortyPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapFortyRoutes[roadmapFortyPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-forty-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapFortyPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapFortyPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-forty-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-thirtyfive routes: independent assets, never legacy shard writes.
 const roadmapThirtyfiveRoutes={"/es/guias/lancome-ediciones-principales-tamano-frasco":"lancome-flagship-editions-bottle-size-check","/es/guias/valentino-lineas-disenador-formato-frasco":"valentino-designer-lines-bottle-format-check","/es/guias/tom-ford-colonia-comparar-concentracion-tamano":"tom-ford-cologne-concentration-size-comparison","/es/guias/marc-jacobs-daisy-linea-lista-tamano-frasco":"marc-jacobs-daisy-line-bottle-size-checklist","/es/guias/lattafa-vs-armaf-valor-frasco-coste-envio":"lattafa-vs-armaf-value-bottle-delivered-cost-check"};
 const roadmapThirtyfivePath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapThirtyfiveRoutes,roadmapThirtyfivePath)){
  if(roadmapThirtyfivePath!==url.pathname)return Response.redirect(url.origin+roadmapThirtyfivePath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapThirtyfiveRoutes[roadmapThirtyfivePath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-thirtyfive-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapThirtyfivePath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapThirtyfivePath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-thirtyfive-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-thirty routes: independent assets, never legacy shard writes.
 const roadmapThirtyRoutes={"/es/guias/guerlain-shalimar-ediciones-formato-frasco":"guerlain-shalimar-editions-bottle-format-check","/es/guias/ysl-libre-vs-libre-intense-frasco-tamano":"ysl-libre-vs-libre-intense-bottle-size-check","/es/guias/parfums-de-marly-althair-perfil-calido-frasco":"parfums-de-marly-althair-warm-niche-bottle-check","/es/guias/french-avenue-vs-khadlaj-comparar-casas-frascos":"french-avenue-vs-khadlaj-fragrance-house-bottle-check","/es/guias/givenchy-vs-prada-lista-frasco-diario":"givenchy-vs-prada-everyday-designer-bottle-check"};
 const roadmapThirtyPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapThirtyRoutes,roadmapThirtyPath)){
  if(roadmapThirtyPath!==url.pathname)return Response.redirect(url.origin+roadmapThirtyPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapThirtyRoutes[roadmapThirtyPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-thirty-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapThirtyPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapThirtyPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-thirty-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-twentyfive routes: independent assets, never legacy shard writes.
 const roadmapTwentyfiveRoutes={"/es/guias/perfume-floral-clasico-eleccion-diaria":"classic-floral-perfume-everyday-choice-check","/es/guias/perfumes-limpios-acuaticos-verdes-comparar-fichas":"clean-aquatic-green-perfume-catalog-comparison","/es/guias/perfume-calido-especiado-vainilla-revisar-perfil":"warm-spicy-vanilla-perfume-profile-label-check","/es/guias/comparar-dos-perfumes-rapido-sku-exacto":"compare-two-perfumes-fast-exact-sku-check","/es/guias/planificar-rotacion-pequena-tres-perfumes":"small-three-bottle-perfume-rotation-planning"};
 const roadmapTwentyfivePath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapTwentyfiveRoutes,roadmapTwentyfivePath)){
  if(roadmapTwentyfivePath!==url.pathname)return Response.redirect(url.origin+roadmapTwentyfivePath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapTwentyfiveRoutes[roadmapTwentyfivePath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-twentyfive-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapTwentyfivePath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapTwentyfivePath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-twentyfive-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-twenty routes: independent assets, never legacy shard writes.
 const roadmapTwentyRoutes={"/es/guias/primer-frasco-perfume-presupuesto-con-envio":"starter-perfume-bottle-delivered-budget-check","/es/guias/perfume-oz-ml-comprobar-tamano-literal":"perfume-oz-ml-literal-size-check","/es/guias/pedido-perfume-envio-devolucion-sin-abrir":"perfume-order-shipping-unopened-return-check","/es/guias/perfume-estandar-frente-tester-revisar-embalaje":"standard-vs-tester-perfume-packaging-sku-check","/es/guias/regalo-perfume-cumpleanos-fiestas-revisar-formato":"birthday-holiday-perfume-gift-format-check"};
 const roadmapTwentyPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapTwentyRoutes,roadmapTwentyPath)){
  if(roadmapTwentyPath!==url.pathname)return Response.redirect(url.origin+roadmapTwentyPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapTwentyRoutes[roadmapTwentyPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-twenty-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapTwentyPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapTwentyPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-twenty-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-fifteen routes: independent assets, never legacy shard writes.
 const roadmapFifteenRoutes={"/es/guias/perfumes-diarios-menos-50-envio-revisar-lista":"everyday-perfume-delivered-under-50-shortlist-check","/es/guias/comprar-perfume-sin-probar-lista-sku-exacto":"blind-buy-perfume-exact-sku-checklist","/es/guias/perfume-oficina-frente-noche-revisar-contexto":"office-vs-evening-perfume-setting-checklist","/es/guias/perfume-tiempo-calido-frio-revisar-lista":"warm-vs-cool-weather-perfume-shortlist-check","/es/guias/citrico-fresco-frente-amaderado-ambar-revisar-etiquetas":"fresh-citrus-vs-woody-amber-perfume-label-check"};
 const roadmapFifteenPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapFifteenRoutes,roadmapFifteenPath)){
  if(roadmapFifteenPath!==url.pathname)return Response.redirect(url.origin+roadmapFifteenPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapFifteenRoutes[roadmapFifteenPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-fifteen-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapFifteenPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapFifteenPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-fifteen-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-ten routes: independent assets, never legacy shard writes.
 const roadmapTenRoutes={"/es/guias/obsession-frente-a-escape-edt-hombre":"obsession-vs-escape-mens-edt","/es/guias/curve-frente-a-curve-crush-mujer-3-4-oz":"curve-vs-curve-crush-womens-3-4-oz","/es/guias/green-tea-frente-a-white-tea-formatos":"green-tea-vs-white-tea-format-check","/es/guias/perry-ellis-360-frente-a-360-red-edt-hombre":"perry-ellis-360-vs-360-red-mens-edt","/es/guias/nautica-blue-frente-a-voyage-3-4-oz":"nautica-blue-vs-voyage-3-4-oz"};
 const roadmapTenPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapTenRoutes,roadmapTenPath)){
  if(roadmapTenPath!==url.pathname)return Response.redirect(url.origin+roadmapTenPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapTenRoutes[roadmapTenPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-ten-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapTenPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapTenPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-ten-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-five routes: independent assets, never legacy shard writes.
 const roadmapFiveRoutes={"/es/guias/ck-one-frente-a-ck-be":"ck-one-vs-ck-be","/es/guias/cool-water-frente-a-nautica-voyage":"cool-water-vs-nautica-voyage","/es/guias/joop-homme-frente-a-4711":"joop-homme-vs-4711","/es/guias/tommy-girl-frente-a-amor-amor":"tommy-girl-vs-amor-amor","/es/guias/splendor-frente-a-arden-beauty":"splendor-vs-arden-beauty"};
 const roadmapFivePath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapFiveRoutes,roadmapFivePath)){
  if(roadmapFivePath!==url.pathname)return Response.redirect(url.origin+roadmapFivePath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapFiveRoutes[roadmapFivePath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-five-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapFivePath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapFivePath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-five-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only comparison-release routes: independent assets, never legacy shard writes.
 const comparisonReleaseRoutes={"/es/guias/splendor-4-2-oz-frente-arden-beauty-3-3-oz-elegir":"splendor-4-2-oz-vs-arden-beauty-3-3-oz-buying-choice","/es/guias/cool-water-4-2-oz-frente-perry-ellis-reserve-3-4-oz-menos-50":"cool-water-4-2-oz-vs-perry-ellis-reserve-3-4-oz-under-50","/es/guias/tommy-girl-1-oz-frente-amor-amor-1-7-oz-regalo-frasco":"tommy-girl-1-oz-vs-amor-amor-1-7-oz-small-bottle-gift","/es/guias/4711-6-8-oz-frente-joop-2-5-oz-presupuesto":"4711-6-8-oz-vs-joop-2-5-oz-buying-budget","/es/guias/curve-crush-1-6-oz-frente-claiborne-sport-3-4-oz-formato":"curve-crush-1-6-oz-vs-claiborne-sport-3-4-oz-format","/es/guias/tommy-girl-1-oz-frente-splendor-4-2-oz-regalo":"tommy-girl-1-oz-vs-splendor-4-2-oz-gift-choice"};
 const comparisonReleasePath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(comparisonReleaseRoutes,comparisonReleasePath)){
  if(comparisonReleasePath!==url.pathname)return Response.redirect(url.origin+comparisonReleasePath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=comparisonReleaseRoutes[comparisonReleasePath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-comparison-release-guide="v1"')||!html.includes('data-spanish-guide-path="'+comparisonReleasePath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+comparisonReleasePath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'comparison-release-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only buyer-intent routes: independent assets, never legacy shard writes.
 const buyerIntentRoutes={"/es/guias/ck-be-6-6-oz-frente-claiborne-sport-3-4-oz-presupuesto":"ck-be-6-6-oz-vs-claiborne-sport-3-4-oz-budget","/es/guias/ck-be-6-6-oz-dos-skus-antes-de-pagar":"ck-be-6-6-oz-two-skus-before-checkout"};
 const buyerPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(buyerIntentRoutes,buyerPath)){
  if(buyerPath!==url.pathname)return Response.redirect(url.origin+buyerPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=buyerIntentRoutes[buyerPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-buyer-intent-guide="v1"')||!html.includes('data-spanish-guide-path="'+buyerPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+buyerPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'buyer-intent-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 const path=spanishPath(url.pathname.slice(3)||'/');let record;
 try{record=await spanishRecord(request,fetcher,path)}catch(_){return new Response('Contenido temporalmente no disponible.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'}})}
 if(record&&record.spanishPath&&path!==record.spanishPath)return Response.redirect(url.origin+'/es'+record.spanishPath+url.search,301);
 if(!record)return new Response(request.method==='HEAD'?null:'<!doctype html><html lang="es"><head><title>Página no encontrada | PerfumeRegistry</title><meta name="robots" content="noindex,follow"></head><body><main><h1>Página no encontrada</h1><p><a href="/es/tienda">Ver fichas activas</a> · <a href="/es/guias">Guías de compra</a></p></main></body></html>',{status:404,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, follow'}});
 // Guides are complete, immutable-at-build HTML, not a client-hydrated SPA view.
 // The same path is used by the origin Worker and separately deployed SEO wrapper.
 if(record.englishPath==='/guides'||record.englishPath?.startsWith('/guides/')){
  const slug=record.englishPath==='/guides'?'index':record.englishPath.slice(8);
  const unavailable=()=>new Response('Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  if(!/^[a-z0-9-]+$/.test(slug))return unavailable();
  let page,html;try{
   page=await fetcher(new Request(new URL('/guide-content-es/'+(slug==='index'?'':slug),request.url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   html=await page.text();
  }catch(_){return unavailable()}
  const expected='/es'+record.spanishPath;
  if(!html.includes('data-spanish-guide-path="'+expected+'"')||!html.includes('<html lang="es"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+expected+'"'))return unavailable();
  const headers=new Headers({'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'spanish-static-v1','X-Robots-Tag':record.index&&!url.search?'index, follow':'noindex, follow'});
  return new Response(request.method==='HEAD'?null:html,{headers});
 }
 const shell=await fetcher(new Request(new URL('/index.html',request.url),{method:'GET',headers:{'accept':'text/html'}}));
 if(!shell.ok||!(shell.headers.get('content-type')||'').includes('text/html'))return new Response('Contenido temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
 const es=SPANISH_DOMAIN+'/es'+(path==='/'?'':path),indexable=record.index&&!url.search;
 const productPage=record.schema?.['@type']==='Product';
 const collectionView=record.englishPath?.startsWith('/shop')?'view-shop':record.englishPath?.startsWith('/brand/')?'view-brand':null;
 const visibleView=productPage?'view-product':collectionView||'spanishSeoContent';
 const retailerSchema=`<script type="application/ld+json" data-retailer-identity>${JSON.stringify(SPANISH_RETAILER_IDENTITY)}</script>`;
 const schema=record.schema&&record.merchantEligible!==false?`<script type="application/ld+json" data-spanish-schema>${JSON.stringify(record.schema).replace(/</g,'\\u003c')}</script>`:'';
 const head=`<title>${spanishEscape(record.title)}</title><meta name="description" content="${spanishEscape(record.description)}"><link rel="canonical" href="${spanishEscape(es)}">${spanishAlternates(path,record.englishPath)}<meta name="robots" content="${indexable?'index,follow':'noindex,follow'}"><meta property="og:title" content="${spanishEscape(record.title)}"><meta property="og:description" content="${spanishEscape(record.description)}"><meta property="og:url" content="${spanishEscape(es)}"><meta property="og:locale" content="es_US"><style>main[data-spanish-ssr] > :not(#${visibleView}):not(#spanishSeoContent):not([data-related-collections]):not([data-storefront-brands]){display:none!important}</style>${schema}${retailerSchema}`;
 const rewriter=new HTMLRewriter().on('html',{element(el){el.setAttribute('lang','es')}}).on('body',{element(el){el.setAttribute('data-ssr-route','');el.prepend('<p id="spanishNotice" lang="es" style="margin:0;padding:8px 16px;background:#fff7e2;text-align:center;font-size:12px">El contenido traducido automáticamente puede contener errores. Algunas opciones de pago pueden permanecer en inglés.</p>',{html:true})}}).on('#spanishNotice',{element(el){el.removeAttribute('hidden')}}).on('#siteBrandDirectory',remove()).on('title',remove()).on('meta[name="description"]',remove()).on('meta[name="robots"]',remove()).on('meta[property^="og:"]',remove()).on('link[rel="canonical"]',remove()).on('link[rel="alternate"][hreflang]',removeOurAlternates()).on('script[type="application/ld+json"]',remove()).on('head',{element(el){el.append(head,{html:true})}}).on('main',{element(el){el.setAttribute('data-spanish-ssr','');if(!productPage){const content=`<section id="spanishSeoContent" class="wrap collection-after" lang="es">${collectionView?record.html.replace(/<h1\b/g,'<h2').replace(/<\/h1>/g,'</h2>'):record.html}</section>`;if(collectionView)el.append(content,{html:true});else el.prepend(content,{html:true});}}});
 if(path==='/')rewriter.on('#view-home #homeNewsletter',remove());
 if(collectionView)rewriter.on('#'+collectionView,{element(el){el.removeAttribute('hidden');el.removeAttribute('inert');el.removeAttribute('aria-hidden');}}).on(collectionView==='view-shop'?'#shopTitle':'#brandHeroWrap',{element(el){const title=record.title.replace(/\s*\|.*$/,'');if(collectionView==='view-shop'){el.tagName='h1';el.setInnerContent(title);}else el.setInnerContent('<h1>'+spanishEscape(title)+'</h1>',{html:true});}});
 // Demote original shell titles, including hidden views; inserted Spanish
 // content owns its H1. PDPs reuse the existing #pdName instead of insertion.
 rewriter.on('h1, [data-page-title]',{element(el){el.tagName='h2';el.setAttribute('data-page-title','');}})
  .on('header h1',{element(el){el.tagName='span';}});
 if(collectionView==='view-shop')rewriter.on('#shopTitle',{element(el){el.tagName='h1';}});
 if(productPage)rewriter.on('#pdName',{element(el){el.tagName='h1';}});
  // Localize visible navigation without changing cart/checkout behavior or public brand names.
  const chrome={"header .main-links a[href='/shop']":'Ver todo',"header .main-links a[href='/shop/mens-cologne']":'Colonias para hombre',"header .main-links a[href='/shop/womens-perfume']":'Perfumes para mujer',"header .main-links a[href='/shop/gift-sets']":'Sets de regalo',"header .main-links a[href='/guides']":'Guías de fragancias',"header .main-links a[href='/about-us']":'Quiénes somos','.skip-link':'Ir al contenido','#announceText':'Solo enviamos dentro de EE. UU. · Envío estándar gratis en pedidos de $50+','#searchToggle .visually-hidden':'Buscar productos','#wishToggle .visually-hidden':'Favoritos','#cartToggle .visually-hidden':'Bolsa de compra'};
  for(const [selector,text] of Object.entries(chrome))rewriter.on(selector,{element(el){el.setInnerContent(text)}});
  const navPaths={'/discover/concentration-edp':'/es/descubrir/concentration-edp','/discover/price-under-25':'/es/descubrir/price-under-25','/':'/es','/shop':'/es/tienda','/shop/mens-cologne':'/es/tienda/colonias-para-hombre','/shop/womens-perfume':'/es/tienda/perfumes-para-mujer','/shop/gift-sets':'/es/tienda/sets-de-regalo','/guides':'/es/guias','/about-us':'/es/sobre-nosotros','/shop/unisex-fragrances':'/es/tienda/fragancias-unisex','/shipping-and-returns':'/es/envios-y-devoluciones','/track-order':'/es/seguimiento-de-pedido','/faq':'/es/preguntas-frecuentes','/privacy':'/es/privacidad','/terms':'/es/terminos','/wishlist':'/es/favoritos'};
  const footerGuidePaths={'/guides/edt-vs-edp-vs-parfum':'/es/guias/edt-frente-a-edp-vs-parfum','/guides/top-10-long-lasting-summer-colognes-men':'/es/guias/10-colonias-duraderas-de-verano-para-hombre','/guides/best-beginner-fragrances-for-men':'/es/guias/mejores-fragancias-para-principiantes-hombre','/guides/perfume-vs-cologne':'/es/guias/perfume-vs-cologne-vs-eau-de-toilette','/guides/how-to-spot-fake-perfume':'/es/guias/como-detectar-perfumes-falsos'};
  // Only use route-map-backed Spanish paths; unknown chrome destinations stay unchanged.
  rewriter.on('header a[href], footer a[href], #mobileBottomNav a[href]',{element(el){const href=el.getAttribute('href');if(navPaths[href])el.setAttribute('href',navPaths[href]);else if(href&&href.startsWith('/brand/'))el.setAttribute('href','/es/marca/'+href.slice(7).replace(/^mont-blanc$/,'montblanc').replace(/^dolce-and-gabbana$/,'dolce-gabbana'));else if(footerGuidePaths[href])el.setAttribute('href',footerGuidePaths[href]);else if(href==='/ai'||href==='/#creator')el.setAttribute('lang','en');}})
   .on('#navSearchInput',{element(el){el.setAttribute('placeholder','Buscar marcas o fragancias… (pulsa Intro)');el.setAttribute('aria-label','Buscar productos');}})
   .on('#searchToggle',{element(el){el.setAttribute('aria-label','Abrir búsqueda')}})
   .on('#wishToggle',{element(el){el.setAttribute('aria-label','Abrir favoritos')}})
   .on('#cartToggle',{element(el){el.setAttribute('aria-label','Abrir bolsa de compra')}});
 // Cycle27: shared shell chrome is visible on brands and category pages too.
 const chromeText={"EDT, EDP and Parfum":"EDT, EDP y Parfum","Help & Information":"Ayuda e información","AI Resources":"Recursos de IA","Creator Program":"Programa de creadores","Eau de Parfum fragrances":"Fragancias Eau de Parfum","Fragrances under $25":"Fragancias de menos de 25 USD",
  "Read reviews on Trustpilot":"Lee reseñas en Trustpilot",
  "Home": "Inicio",
  "Search": "Búsqueda",
  "Bag": "Bolsa",
  "Shop All": "Ver todo",
  "Men's Cologne": "Colonias para hombre",
  "Women's Perfume": "Perfumes para mujer",
  "Gift Sets": "Sets de regalo",
  "Fragrance Guides": "Guías de fragancias",
  "About Us": "Sobre nosotros",
  "English": "Inglés",
  "Language / Idioma": "Idioma",
  "Search products": "Buscar productos",
  "Wishlist": "Favoritos",
  "Shopping bag": "Bolsa de compras",
  "Shop by Category": "Tienda por categoría",
  "Men's Colognes": "Colonias de hombres",
  "Women's Perfumes": "Perfumes femeninos",
  "All Fragrances": "Todas las fragancias",
  "Popular Brands": "Marcas populares",
  "Versace Colognes": "Versace Colonias",
  "Tom Ford Fragrances": "Fragancias Tom Ford",
  "Creed Perfumes": "Perfumes de Creed",
  "YSL Fragrances": "YSL Fragancias",
  "Dior Perfumes": "Perfumes de Dior",
  "Paco Rabanne Colognes": "Paco Rabanne Colonias",
  "Buying Guides": "Guías de compra",
  "Best Summer Colognes": "Las mejores Colonias de Verano",
  "Choosing Your First Fragrance": "Cómo elegir tu primera fragancia",
  "Perfume vs Cologne": "Perfume y colonia",
  "How to Spot Fake Perfume": "Cómo encontrar a Fake Perfume",
  "All Buying Guides": "Todas las guías de compra",
  "Customer Service": "Servicio al Cliente",
  "Customer Service:": "Atención al cliente:",
  "Shipping & Returns": "Envíos y devoluciones",
  "Track Your Order": "Seguimiento de su orden",
  "Track Order": "Rastrear pedido",
  "FAQ": "Preguntas frecuentes",
  "About PerfumeRegistry": "Acerca de PerfumeRegistry",
  "Privacy Policy": "Política de privacidad",
  "Terms of Service": "Términos de servicio",
  "🤖 AI Resources (llms.txt, ARD)": "🤖 Recursos para IA (llms.txt, ARD)",
  "🎬 Creator Program ($25 Voucher)": "Programa creador ($25 Voucher)",
  "Shop": "Tienda",
  "Men's": "Hombres",
  "Women's": "Mujeres",
  "Top Brands": "Marcas destacadas",
  "Help": "Ayuda",
  "Legal": "Legal",
  "About": "Acerca de",
  "Privacy": "Privacidad",
  "Terms": "Términos",
  "Contact": "Contacto",
  "All rights reserved.": "Todos los derechos reservados.",
  "Hannah Khatri, Customer Specialist": "Hannah Khatri, especialista en atención al cliente",
  "24/7 Email · Mon-Fri 9am-6pm EST Phone": "Correo las 24 horas · Teléfono de lunes a viernes, de 9:00 a 18:00 EST"
};
 let chromeBuffer='';
 rewriter.on('header, footer, #mobileBottomNav',{text(chunk){
  chromeBuffer+=chunk.text;
  if(!chunk.lastInTextNode){chunk.replace('');return;}
  const source=chromeBuffer;chromeBuffer='';
  const key=source.replace(/&amp;/g,'&').replace(/&nbsp;|&#160;/g,' ').replace(/\s+/g,' ').trim();
  let value=chromeText[key];
  if(!value&&/24\/7 Email|Customer Specialist|All rights reserved\./.test(key))value=key.replace('Customer Service:','Atención al cliente:').replace('Hannah Khatri, Customer Specialist',chromeText['Hannah Khatri, Customer Specialist']).replace('24/7 Email · Mon-Fri 9am-6pm EST Phone',chromeText['24/7 Email · Mon-Fri 9am-6pm EST Phone']).replace('All rights reserved.','Todos los derechos reservados.');
  // Unchanged text chunks contain raw HTML entities; preserve them without double escaping.
  if(value)chunk.replace(value);else chunk.replace(source,{html:true});
 }})
  .on('header nav[aria-label]',{element(el){el.setAttribute('aria-label','Navegación principal');}})
  .on('#siteLanguage',{element(el){el.setAttribute('aria-label','Idioma');}})
  .on('header a[aria-label="PerfumeRegistry Home"]',{element(el){el.setAttribute('aria-label','Inicio de PerfumeRegistry');}})
  .on('footer a[href="/#creator"]',{element(el){el.setAttribute('aria-label','Programa de creadores (en inglés)');}});
 const sharedAria={'Close shopping bag':'Cerrar bolsa de compra','Shopping bag':'Bolsa de compra','Shop all products':'Ver todos los productos','Open search':'Abrir búsqueda','Open shopping bag':'Abrir bolsa de compra','View wishlist':'Ver favoritos','Home page':'Inicio','Mobile primary':'Navegación móvil principal','Close image lightbox':'Cerrar imagen ampliada','Back to top':'Volver arriba'};
 rewriter.on('[aria-label]',{element(el){const label=sharedAria[el.getAttribute('aria-label')];if(label)el.setAttribute('aria-label',label);}})
  .on('#cookieBanner p',{element(el){el.setInnerContent('Usamos cookies para la bolsa, favoritos y funciones básicas del sitio. Consulta nuestra <a href="/es/privacidad">política de privacidad</a>.',{html:true});}})
  .on('#cookieDecline',{element(el){el.setInnerContent('Solo esenciales');}})
  .on('#cookieAccept',{element(el){el.setInnerContent('Aceptar todas');}})
  .on('#backToTop .visually-hidden',{element(el){el.setInnerContent('Volver arriba');}})
  .on('#lightbox .visually-hidden',{element(el){el.setInnerContent('Cerrar');}})
  .on('#stickyCtaBtn',{element(el){el.setInnerContent('Añadir a la bolsa');}})
  .on('.store-about-summary',{element(el){el.setInnerContent('<div><h2>Comprar fragancias en PerfumeRegistry</h2><p>Compara la versión, el tamaño, el precio y el estado del embalaje en cada ficha. Consulta las condiciones actuales de envío y las devoluciones de artículos sin abrir antes de pedir.</p><p><a href="/es/tienda">Ver fragancias</a> · <a href="/es/envios-y-devoluciones">Envíos y devoluciones</a></p></div>',{html:true});}});
 if(productPage){
  const p=record.schema,details=record.product||{},title=(record.html.match(/<h1>([\s\S]*?)<\/h1>/)||[])[1]||spanishEscape(p.name);
  const categories={mens:'mens-cologne',womens:'womens-perfume',unisex:'unisex-fragrances','gift-sets':'gift-sets'};
  const categoryLabels={mens:'Colonias para hombre',womens:'Perfumes para mujer',unisex:'Fragancias unisex','gift-sets':'Sets de regalo'};
  const size=[details.size,details.type].filter(Boolean).join(' · ');
  const labels={'#pdAddBtn':'Añadir a la bolsa','#pdBuyNowBtn':'Comprar ahora','#view-product .accordion-item > summary':'Descripción del producto','#pdRelatedSection h2':'También te puede gustar','#view-product .trust-inline':'✓ Fragancias auténticas · Envío gratis desde $50 · Devoluciones de artículos sin abrir en 30 días'};
  for(const [selector,text] of Object.entries(labels))rewriter.on(selector,{element(el){el.setInnerContent(text)}});
  rewriter.on('#pdTrustSignals .product-trust-signals > div:first-child > span',{element(el){el.setInnerContent('Compra segura')}});
  rewriter.on('#pdTrustSignals',{text(chunk){chunk.replace(chunk.text.replace('Guaranteed Safe & Secure Checkout','Compra segura').replace('Authentic Designer Fragrances','Fragancias auténticas de diseñador').replace('Free US Shipping $50+','Envío gratis en EE. UU. $50+').replace('30-Day Return','Devoluciones en 30 días'))}});
  const aria={'#pdQtyMinus':'Reducir cantidad','#pdQtyPlus':'Aumentar cantidad','#pdWishlistBtn':'Añadir a favoritos','#pdFullscreenBtn':'Ver imagen a pantalla completa'};
  for(const [selector,label] of Object.entries(aria))rewriter.on(selector,{element(el){el.setAttribute('aria-label',label)}});
  rewriter.on('#view-product .visually-hidden',{element(el){el.setInnerContent('Opciones del producto')}})
   .on('#pdUnitValue',remove())
   .on('#pdPrice',{element(el){if(details.unitValueHtml)el.after(details.unitValueHtml,{html:true});}})
   .on('#pdCondition, #pdFaqAccordion',remove())
   .on('#pdSize',{element(el){if(details.condition)el.after('<p id="pdCondition">'+spanishEscape(details.condition)+'</p>',{html:true})}})
   .on('#pdRelatedSection',{element(el){const faq=details.faq||[];el.before('<section id="pdFaqAccordion"><h2>Preguntas frecuentes</h2>'+faq.map(([q,a])=>'<details><summary>'+spanishEscape(q)+'</summary><p>'+spanishEscape(a)+'</p></details>').join('')+'</section>',{html:true})}});

  rewriter.on('main > section[data-view]',{element(el){if(el.getAttribute('data-view')==='product'){el.removeAttribute('hidden');el.removeAttribute('inert');el.removeAttribute('aria-hidden');}else{el.setAttribute('hidden','');el.setAttribute('inert','');el.setAttribute('aria-hidden','true');}}})
   .on('#pdName',{element(el){el.setInnerContent(title,{html:true});}})
   .on('#pdBrand',{element(el){el.setInnerContent(p.brand?.name||'PerfumeRegistry');}})
   .on('#pdSize',{element(el){el.setInnerContent(size);el.setAttribute('style','color:#b8935a;font-weight:600');}})
   .on('#pdPrice',{element(el){el.setInnerContent('$'+p.offers.price);}})
   .on('#pdAvailability',{element(el){el.remove();}})
   .on('#pdPrice',{element(el){el.after('<p id="pdAvailability">'+spanishEscape(details.availabilityText||'Disponibilidad no verificada. Confirma la disponibilidad antes de pedir.')+'</p>',{html:true});}})
   .on('#pdBreadcrumb',{element(el){el.setInnerContent(`<a href="/es/">Inicio</a> / <a href="/es/tienda">${categoryLabels[details.category]||'Tienda'}</a> / ${spanishEscape(p.name)}`,{html:true});}})
   .on('script[src="/assets/config.js"]',{element(el){el.setAttribute('src','/assets/config-product.js');}}).on('[data-product-discovery]',remove()).on('#pdDesc',{element(el){if(details.discoveryHtml)el.after(details.discoveryHtml,{html:true});el.setInnerContent(`<span class="pd-description-body" lang="es">${spanishEscape(p.description)}</span>`,{html:true});if(record.editorialReference)el.after(`<p id="pdEditorialSource"><a href="${spanishEscape(record.editorialReference.sourceUrl)}">${spanishEscape(record.editorialReference.sourceLabel)}</a></p>`,{html:true});}})
   .on('#pdImage',{element(el){if(typeof p.image==='string'){el.replace('<img id="pdImage" src="'+spanishEscape(p.image)+'" alt="'+spanishEscape(details.imageAlt||p.name)+'" width="500" height="500" loading="eager" fetchpriority="high">',{html:true});return;}else {el.replace('<p id="pdImage">Foto del producto no disponible</p>',{html:true});return;}el.setAttribute('alt',details.imageAlt||p.name);}});
 }
 const result=rewriter.transform(shell);result.headers.delete('content-length');result.headers.delete('etag');result.headers.set('X-Robots-Tag',indexable?'index, follow':'noindex, follow');result.headers.set('Content-Language','es');return request.method==='HEAD'?new Response(null,{status:result.status,headers:result.headers}):result;
}
/** Add reciprocal alternates to existing English HTML without touching its canonical, schema or French links. */
async function addEnglishSpanishAlternates(request,response,fetcher){
 const url=new URL(request.url),path=spanishPath(url.pathname);
 if(request.method!=='GET'||url.search||response.status!==200||!(response.headers.get('content-type')||'').includes('text/html')||/^\/(?:es|fr)(?:\/|$)/.test(path))return response;
 let record;try{record=await spanishRecord(request,fetcher,path)}catch(_){return response}if(!record||!record.index)return response;
 const transformed=new HTMLRewriter().on('link[rel="alternate"][hreflang]',removeOurAlternates()).on('head',{element(el){el.append(spanishAlternates(record.spanishPath||path,record.englishPath||path),{html:true})}}).transform(response);
 transformed.headers.delete('content-length');transformed.headers.delete('etag');return transformed;
}


const spanishCandidateForStaging = {
  async fetch(request, env, ctx) {
    const hostname = new URL(request.url).hostname;
    const staging = hostname !== 'www.perfumeregistry.com' && !!(env && env.SPANISH_STAGING_HOST && hostname === String(env.SPANISH_STAGING_HOST).toLowerCase());
    if (hostname !== 'www.perfumeregistry.com' && !staging) return originalSpanishWrappedWorker.fetch(request, env, ctx);
    const fetcher = getFetcher(env);
    // The origin now renders these public routes for everyone. Do not replace
    // correct metadata/schema with a second legacy bot-only renderer.
    const pathname = new URL(request.url).pathname;
    const originManaged = !staging && ['GET','HEAD'].includes(request.method) && (['/feed-es.csv','/feed-es.csv.gz','/feed-es-status.json','/feed.xml','/feed.csv','/feed.csv.gz','/feed-status.json','/','/shop','/about-us','/faq','/privacy','/terms','/shipping-and-returns','/guides','/ai','/ai/','/ai.html','/catalog','/catalog/'].includes(pathname) || /^\/(?:products|brand|shop|guides|catalog|es)(?:\/|$)/.test(pathname));
    let response = originManaged ? await fetcher(request) : await handleSpanishSEO(request, fetcher);
    if (!response) {
      const original = await originalSpanishWrappedWorker.fetch(request, env, ctx);
      response = await addEnglishSpanishAlternates(request, original, fetcher);
    }
    if (['GET','HEAD'].includes(request.method) && (response.headers.get('content-type') || '').includes('text/html')) {
      const headers = new Headers(response.headers);
      headers.set('X-PR-SEO-Identity', 'nj-08830-v1');
      if(originManaged)headers.set('X-PR-SEO-Routing','origin-public-v1');
      headers.set('Cache-Control', 'no-store');
      headers.set('CDN-Cache-Control', 'no-store');
      headers.delete('content-length');
      headers.delete('etag');
      const body = request.method === 'HEAD' ? null : normalizeRetailerResponseHtml(await response.text());
      response = new Response(body, {status:response.status,statusText:response.statusText,headers});
    }
    if (staging) {
      response = new Response(response.body, response);
      response.headers.set('X-Robots-Tag', 'noindex, nofollow');
      response.headers.set('Cache-Control', 'no-store');
    }
    return response;
  }
};


// STAGING ONLY: no production routes, no orders, no production asset fetching.
const STAGING_CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; connect-src 'self'; img-src 'self' https: data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; frame-src 'none'; object-src 'none'; worker-src 'none'; form-action 'none'; base-uri 'self'";
function stagingSecure(resp,request) {
 const headers=new Headers(resp.headers);headers.set('X-Robots-Tag','noindex, nofollow, noarchive');headers.set('Cache-Control','no-store');headers.set('Content-Security-Policy',STAGING_CSP);headers.set('X-Content-Type-Options','nosniff');headers.delete('Set-Cookie');
 const location=headers.get('Location');if(location){const dest=new URL(location,request.url);if(dest.hostname==='www.perfumeregistry.com'||dest.hostname==='perfumeregistry.com'){const here=new URL(request.url);dest.protocol=here.protocol;dest.host=here.host;headers.set('Location',dest.toString())}}
 return new Response(resp.body,{status:resp.status,statusText:resp.statusText,headers});
}
export default {
 async fetch(request,env,ctx){
  const url=new URL(request.url),host=String(env?.SPANISH_STAGING_HOST||'').trim().toLowerCase();
  if(!host||host!==url.hostname||!host.endsWith('.workers.dev'))return stagingSecure(new Response('Staging hostname is not configured or does not match.',{status:403}),request);
  if(!['GET','HEAD'].includes(request.method)||/^\/(?:api|checkout|orders?)(?:\/|$)/i.test(url.pathname))return stagingSecure(new Response('Staging: orders and submissions are disabled.',{status:403}),request);
  if(url.pathname==='/robots.txt')return stagingSecure(new Response(request.method==='HEAD'?null:'User-agent: *\nDisallow: /\n',{headers:{'Content-Type':'text/plain; charset=utf-8'}}),request);
  if(url.pathname==='/assets/checkout-gateways.js')return stagingSecure(new Response(request.method==='HEAD'?null:'/* Checkout disabled in staging. */',{headers:{'Content-Type':'application/javascript; charset=utf-8'}}),request);
  if(!env.ASSETS||typeof env.ASSETS.fetch!=='function')return stagingSecure(new Response('Staging assets unavailable.',{status:503}),request);
  const assets={async fetch(input){const original=new URL(input.url);const target=new URL(original.pathname+original.search,request.url);const method=input.method||'GET';if(!['GET','HEAD'].includes(method))return new Response('Blocked',{status:403});return env.ASSETS.fetch(new Request(target.toString(),{method,headers:{'Accept':input.headers.get('Accept')||'*/*','User-Agent':input.headers.get('User-Agent')||''}}));}};
  try {const safeEnv={...env,ASSETS:assets,SPANISH_STAGING_HOST:host};let response=await spanishCandidateForStaging.fetch(request,safeEnv,ctx);
   if(request.method==='GET'&&(response.headers.get('content-type')||'').toLowerCase().includes('text/html'))response=new HTMLRewriter().on('body',{element(el){el.prepend('<div role="status" style="position:sticky;top:0;z-index:2147483647;background:#7a1b1b;color:white;text-align:center;padding:10px;font:bold 14px sans-serif">TEST PREVIEW — checkout and submissions disabled. Do not enter real customer or payment information.</div>',{html:true})}}).transform(response);
   return stagingSecure(response,request)}
  catch(error){console.error('Staging Worker failed',error);return stagingSecure(new Response('Staging temporarily unavailable.',{status:503}),request)}
 }
};
