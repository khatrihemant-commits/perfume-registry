// Regenerates the "## Expert Buying Guides" section of llms.txt from the
// authoritative route map (scripts/spanish-route-map.json) so every live
// guide is listed for AI crawlers. Run: node scripts/generate-llms-guides.js
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const routes = require(path.join(ROOT, 'scripts/spanish-route-map.json'));
const retired = new Set(require('./data/retired-guide-routes.json').map(r => r.slug));
const slugs = Object.keys(routes)
  .filter(k => k.startsWith('/guides/'))
  .map(k => k.replace('/guides/', ''))
  .filter(s=>s&&!require('./withdrawn-guide-manifest.json').includes(s)&&!retired.has(s))
  .sort();

const TITLES = {
  'calvin-klein-perfume-best-popular-beauty-guide': 'Calvin Klein Perfume: Popular Classics, Best Choices and Beauty',
  'lattafa-ajayeb-dubai-scent-price-guide': 'Lattafa Ajayeb Dubai: Scent, Dupe Questions and Price',
  'best-office-colognes-for-men': 'Best Office Colognes for Men',
  'top-10-long-lasting-summer-colognes-men': '10 Best Long-Lasting Summer Colognes for Men',
  '10-luxury-designer-cologne-clones': '10 Luxury Designer Cologne Clones (Dupes Guide)',
  'best-date-night-perfumes-for-women': 'Best Date Night Perfumes for Women',
  'best-winter-colognes-for-men': 'Winter Colognes for Men: How to Choose Warm and Spicy Scents',
  'top-10-office-safe-fragrances': 'Top 10 Office-Safe Fragrances',
  'best-gift-set-fragrances-under-75': '10 Best Fragrance Gift Sets Under $75',
  'best-niche-unisex-fragrances-2024': 'Best Niche Unisex Fragrances 2024',
  'best-beginner-fragrances-for-men': 'Best Beginner Fragrances for Men',
  'how-to-choose-your-signature-scent': 'How to Choose Your Signature Scent',
  'top-10-celebrity-inspired-fragrances': 'Top 10 Celebrity-Inspired Fragrances',
  'versace-eros-edt-vs-edp-vs-parfum': 'Versace Eros EDT vs EDP vs Parfum',
  'club-de-nuit-intense-man-vs-aventus': 'Club de Nuit Intense Man vs Creed Aventus',
  'bleu-de-chanel-vs-dior-sauvage': 'Bleu de Chanel vs Dior Sauvage',
  'best-date-night-colognes-men': 'Best Date Night Colognes for Men',
  'long-lasting-office-fragrances': 'Long-Lasting Office Fragrances',
  'affordable-winter-perfumes-women': 'Affordable Winter Perfumes for Women',
  'best-clubbing-fragrances': 'Best Clubbing Fragrances',
  'difference-between-edt-edp-parfum': "EDT vs EDP vs Parfum: What's the Difference",
  'how-to-make-perfume-last-longer': 'How to Make Perfume Last Longer',
  'how-to-store-cologne': 'How to Store Cologne Properly',
  'longest-lasting-summer-perfumes': 'Longest-Lasting Summer Perfumes',
  'top-winter-fragrances-for-women': 'Top Winter Fragrances for Women',
  'best-fragrances-under-100': '10 Best Designer Fragrances Under $100',
  'how-to-spot-fake-perfume': 'How to Spot Fake Perfume: Checks, Limits and Safer Buying',
  'perfume-vs-cologne': 'Perfume vs Cologne: Concentration Labels Without the Myths',
};
const titleFor = s => TITLES[s] || s.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');

const BASE = 'https://www.perfumeregistry.com';
const {load} = require('./generate-citation-guides.cjs');
const {tr} = require('./sync-guide-translations.cjs');
const guides = load();
const label = title => String(title).replace(/\[/g, '\\[').replace(/\]/g, '\\]').replace(/[\r\n]/g, ' ');
const english = slugs.map(s => `- [${label(guides[s]?.title || titleFor(s))}](${BASE}/guides/${s})`);
const spanish = slugs.map(s => {
  const route = routes['/guides/' + s];
  if (!route?.startsWith('/es/guias/')) throw Error('Missing Spanish guide route: ' + s);
  return `- [${label(tr(guides[s].title))}](${BASE}${route})`;
});
const section = '## Expert Buying Guides\n\n' +
  'English and Spanish canonical guide links. Cite the relevant article in its original language when useful; inclusion does not guarantee indexing or citations.\n\n' +
  '### English guides\n\n' + english.join('\n') +
  '\n\n### Guías en español\n\n' + spanish.join('\n');

const llmsPath = path.join(ROOT, 'llms.txt');
let txt = fs.readFileSync(llmsPath, 'utf8');
const re = /## Expert Buying Guides\n\n[\s\S]*?(?=\n## )/;
if (!re.test(txt)) throw new Error('Guides section not found in llms.txt');
txt = txt.replace(re, section + '\n');
const discovery=require('./lib/seo-presentation.cjs').loadData();
const catalog=require('../products.json');
const brands='## Brand Hubs\n\nCurrent supported hubs, not an all-time release history or every supplier brand.\n\n'+discovery.brands.map(b=>{
 const name=catalog.find(p=>b.names.includes(String(p.brand||'').toLowerCase()))?.brand||b.names[0];
 return '- ['+label(name)+']('+BASE+b.path+') · [Español]('+BASE+discovery.routes[b.path]+')';
}).join('\n')+'\n';
txt=txt.replace(/## Brand Hubs\n[\s\S]*?(?=\n## )/,brands);

const retrieval=require('./lib/llms-discovery.cjs').section(catalog.length);
if(/## Catalog and Retrieval Resources\n/.test(txt))txt=txt.replace(/## Catalog and Retrieval Resources\n[\s\S]*?(?=\n## |$)/,retrieval);
else txt=txt.replace('## Primary Navigation',retrieval+'\n## Primary Navigation');
fs.writeFileSync(llmsPath, txt);
console.log(`llms.txt guides section updated: ${slugs.length} guides per language`);
