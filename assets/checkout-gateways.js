// scripts/generate-weekly-videos.js
// Run: node scripts/generate-weekly-videos.js

const API_URL = 'https://orders-api.khatrihemant.workers.dev/api/videos/bulk';
const PRODUCTS_URL = 'https://www.rangoutlet.com/products.json';
const SLOTS = ['morning', 'afternoon', 'evening'];
const DAYS = 7;
const TOTAL = DAYS * SLOTS.length; // 21

async function generateWeeklyQueue() {
  console.log('🎬 Starting Weekly Video Generation...');

  // Fetch product catalog
  const res = await fetch(PRODUCTS_URL);
  const data = await res.json();
  const products = Array.isArray(data) ? data : (data.products || []);
  console.log(`✅ Loaded ${products.length} products from catalog`);

  // Shuffle & pick 21 random best-sellers (or top brands)
  const premium = products.filter(p =>
    p.brand && ['Creed', 'Tom Ford', 'Chanel', 'Dior', 'Versace', 'YSL', 'Paco Rabanne', 'Calvin Klein', 'Burberry', 'Gucci']
      .some(b => (p.brand || '').toLowerCase().includes(b.toLowerCase()))
  );
  const pool = premium.length >= TOTAL ? premium : products;
  const shuffled = pool.sort(() => Math.random() - 0.5).slice(0, TOTAL);

  // Build 21-video weekly schedule
  const videos = [];
  for (let day = 1; day <= DAYS; day++) {
    for (let s = 0; s < SLOTS.length; s++) {
      const idx = (day - 1) * SLOTS.length + s;
      const product = shuffled[idx];
      if (!product) continue;
      videos.push({
        id: String(product.id || product.productId),
        title: `${product.brand || ''} ${product.name || product.title || 'Fragrance'}`.trim(),
        url: product.videoUrl || `https://img.fragrancex.com/images/products/parent/medium/${product.id}.jpg`,
        day,
        slot: SLOTS[s],
      });
    }
  }

  console.log(`📦 Prepared ${videos.length} videos for 7-day rolling queue`);

  // Push bulk upload to Worker
  const uploadRes = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ videos }),
  });
  const result = await uploadRes.json();

  if (result.success) {
    console.log(`✅ SUCCESS: Uploaded ${result.saved} videos (cleared ${result.cleared} old)`);
    console.log(`📊 Queue utilization: ${result.saved}/${TOTAL}`);
  } else {
    console.error('❌ Upload failed:', result.error);
    process.exit(1);
  }
}

generateWeeklyQueue().catch(err => {
  console.error('💥 Fatal error:', err);
  process.exit(1);
});
