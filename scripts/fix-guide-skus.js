// Remaps every guide's featuredSkus to real catalog products that match the
// guide's own item names. Run: node scripts/fix-guide-skus.js
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const products = require(path.join(ROOT, 'products.json'));

global.window = {};
global.document = { getElementById: () => null, addEventListener: () => {} };
require(path.join(ROOT, 'assets/config.js'));
const guides = window.GUIDES_DATA_RAW;

const ALIAS = { 'ysl': 'yves saint laurent', 'jpg': 'jean paul gaultier', 'mfk': 'maison francis kurkdjian', 'd&g': 'dolce gabbana', 'dg': 'dolce gabbana' };
function norm(s) {
  let n = String(s || '').toLowerCase().replace(/[^a-z0-9& ]/g, ' ').replace(/\s+/g, ' ').trim();
  const first = n.split(' ')[0];
  if (ALIAS[first]) n = n.replace(first, ALIAS[first]);
  return n;
}
const tokens = s => norm(s).split(' ').filter(w => w.length > 2);
const NONPRODUCT = /^(step|edt|edp|parfum|extrait|rule|tip|spray|apply|wear|layer|check|test|inspect|avoid|prefer|buy|shop|daily|evening|office|summer|winter|cold|heat|concentration)/i;
const isProductName = s => !!s && !NONPRODUCT.test(s) && /[a-z]{4}/.test(s);

function findProduct(itemName) {
  const t = tokens(itemName);
  if (!t.length) return null;
  let best = null, bestScore = 0;
  for (const p of products) {
    const hay = norm((p.brand || '') + ' ' + (p.name || ''));
    let score = 0;
    for (const w of t) if (hay.includes(w)) score++;
    const brandTok = norm(p.brand || '').split(' ')[0];
    if (brandTok && t.includes(brandTok)) score += 2;
    if (score > bestScore) { bestScore = score; best = p; }
  }
  return bestScore >= 3 ? String(best.id) : null;
}

const file = path.join(ROOT, 'assets/config.js');
let src = fs.readFileSync(file, 'utf8');
let changed = 0;
const unmatched = [];
for (const [slug, g] of Object.entries(guides)) {
  const items = (g.items || []).map(i => i.name).filter(isProductName);
  const ids = [];
  for (const name of items) {
    const id = findProduct(name);
    if (id && !ids.includes(id)) ids.push(id);
    else if (!id) unmatched.push(slug + ' :: ' + name);
  }
  if (!ids.length) continue; // keep existing SKUs for concept guides
  const esc = slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('("' + esc + '": \\{ slug:"' + esc + '"[\\s\\S]*?featuredSkus:)\\[[^\\]]*\\]');
  const next = src.replace(re, (m, p1) => p1 + JSON.stringify(ids));
  if (next !== src) changed++;
  src = next;
}
fs.writeFileSync(file, src);
console.log('guides remapped:', changed, '/', Object.keys(guides).length);
console.log('unmatched product names:', unmatched.length);
unmatched.slice(0, 15).forEach(u => console.log('  -', u));
