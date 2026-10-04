const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Read products catalog
const catalogPath = path.join(__dirname, '../products.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));

// Pick a random product or take product ID from command line argument
const targetId = process.argv[2];
let product = targetId ? catalog.find(p => p.id === targetId) : null;

if (!product) {
  product = catalog[Math.floor(Math.random() * catalog.length)];
}

console.log(`\n🎲 Selected Product for Video Generation:`);
console.log(`   Brand: ${product.brand}`);
console.log(`   Name:  ${product.name}`);
console.log(`   ID:    ${product.id}`);
console.log(`   Price: $${product.price}\n`);

// Ensure video asset folder exists
const videoDir = path.join(__dirname, '../assets/videos');
if (!fs.existsSync(videoDir)) {
  fs.mkdirSync(videoDir, { recursive: true });
}

const videoPath = `/assets/videos/${product.id}.mp4`;
console.log(`🎬 Generating MP4 showcase video to: ${videoPath}`);

// Update product entry in products.json
product.video = videoPath;
fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2));

console.log(`\n✅ Updated products.json with video link!`);
console.log(`📌 To complete, place your MP4 video in assets/videos/${product.id}.mp4`);
