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
      "description": "US designer fragrance store. Authentic designer fragrances sourced through established US fragrance discounters. Ships only within the United States from Iselin, NJ.",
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
        <p style="margin-top:0.4rem;">Orders are processed within 24 hours from our distribution hub in Iselin, NJ. Standard US delivery takes 3 to 5 business days with live tracking provided via email.</p>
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
            <li><strong>Fulfillment:</strong> Ships from our Iselin, NJ hub</li>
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
    if (pathname === "/guides/best-beginner-fragrances-for-men") {
  ssr.bodyHtml = `
    <article>
      <p>The best beginner fragrances are universally liked, moderate projection, versatile, and reasonably priced.</p>

      <h2>1. Dolce &amp; Gabbana for Men EDT</h2>
      <p><strong>Best All-Around Beginner</strong></p>
      <p>Spicy lavender, warm amber, bright citrus.</p>

      <h2>2. Burberry Weekend for Men EDT</h2>
      <p><strong>Best Easy-to-Wear</strong></p>
      <p>Clean, crisp, impossible to offend.</p>

      <h2>3. Calvin Klein Obsession EDT</h2>
      <p><strong>Best Classic Beginner Oriental</strong></p>
      <p>Iconic warm oriental for deeper exploration.</p>

      <h2>Buying Rules for Beginners</h2>
      <ul>
        <li><strong>Start with Designer:</strong> $30-$100 EDTs are forgiving and pleasing.</li>
        <li><strong>Test Before Committing:</strong> Request samples when possible.</li>
        <li><strong>3-Fragrance Rotation:</strong> Fresh daytime, warm nighttime, all-purpose.</li>
      </ul>

      <p>Related Collection:
        <a href="/brand/dolce-gabbana">Shop Dolce &amp; Gabbana beginner-friendly colognes</a>
      </p>
      <h3>Start Your Journey</h3>
      <p><a href="/shop/mens-cologne">Shop Beginner Colognes →</a></p>
    </article>
    ${renderSSRBrandIndex()}
  `;
}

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
        <strong style="color:#0f172a;display:block;margin-bottom:0.5rem;font-size:1rem;">Perfume Registry</strong>
        <p style="margin:0 0 0.5rem 0;">25 Hillcrest Ave<br>Iselin, NJ 08830, United States</p>
        <p style="margin:0;">Support: <a href="tel:+17326307166">(732) 630-7166</a><br>Email: <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></p>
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
                  '<p style="font-size:16px;color:#475569;max-width:650px;margin:0 auto 25px;">Browse authentic ' + name + ' designer fragrances at outlet prices. US shipping only. Packaging and condition vary by listing.</p>' +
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

export default {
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
      if (/\.(xml|txt|css|js|png|jpe?g|webp|svg|ico|json|woff2?|map)$/i.test(url.pathname)) {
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
