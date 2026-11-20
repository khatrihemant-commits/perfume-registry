'use strict';
// Offline, deterministic import of authored bilingual articles. Never fetch or copy Reddit posts at build time.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const entries = require('./data/reddit-customer-guides.json');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const write = (name, text) => fs.writeFileSync(path.join(root, name), text);
function sync(options = {}) {
  const articles = options.entries || entries;
  const marker = options.marker || 'authored Reddit question guides';
  const category = options.category || ['Customer buying questions', 'Preguntas de compra'];
  const guides = {}, translations = JSON.parse(read('assets/spanish-ui-overrides.json'));
  const routes = JSON.parse(read('scripts/spanish-route-map.json'));
  const pair = values => { translations[values[0]] = values[1]; return values[0]; };
  for (const entry of articles) {
    for (const language of [0, 1]) {
      const prose = entry.sections.map(s => s.heading[language] + ' ' + s.text[language]).join(' ');
      const words = prose.trim().split(/\s+/u).length;
      if (words < 1000 || words > 1200 || /[-\u2010-\u2015]/u.test(prose)) throw Error('Invalid article length or dash punctuation: ' + entry.slug);
    }
    guides[entry.slug] = {
      slug: entry.slug, title: pair(entry.title), metaDescription: pair(entry.description), excerpt: entry.description[0],
      publishDate: '2026-11-07T00:00:00Z', modifiedDate: '2026-11-07T00:00:00Z',
      author: 'PerfumeRegistry Editorial Team', category: pair(category),
      breadcrumb: entry.title[0], readTime: '6 min read', coverImage: '', featuredSkus: [],
      proseNoDashes: true, intro: [],
      items: entry.sections.map(s => ({name: pair(s.heading), tagline: '', body: pair(s.text)})),
      tipsHeading: pair(['Your next step', 'Tu próximo paso']), tips: [],
      sources: entry.sources.map(s => ({url: s.url, label: pair(s.label)})),
      productsHeading: pair(['Check exact listings before buying', 'Comprueba las fichas exactas antes de comprar']),
      ctaHeading: pair(['Continue exploring', 'Sigue explorando']),
      ctaText: '<a href="/guides">' + pair(['Browse fragrance guides', 'Ver guías de fragancias']) + '</a>'
    };
    const en = '/guides/' + entry.slug, es = '/es/guias/' + entry.spanishSlug;
    if (routes[en] && routes[en] !== es) throw Error('Refusing to change an existing URL: ' + en);
    if (Object.entries(routes).some(([key, value]) => key !== en && value === es)) throw Error('Duplicate Spanish URL: ' + es);
    routes[en] = es;
  }
  const start = '// BEGIN ' + marker;
  const end = '// END ' + marker;
  const block = start + '\nObject.assign(window.GUIDES_DATA_RAW, ' + JSON.stringify(guides, null, 2) + ');\n' + end + '\n';
  let config = read('assets/config.js');
  if (config.includes(start)) {
    const from = config.indexOf(start), to = config.indexOf(end, from);
    if (to < from) throw Error('Invalid generated guide block');
    config = config.slice(0, from) + block + config.slice(to + end.length + 1);
  } else {
    const anchor = 'window.GUIDES_DATA = {};';
    if (!config.includes(anchor)) throw Error('Missing lazy guide initialization boundary');
    config = config.replace(anchor, block + '\n' + anchor);
  }
  write('assets/config.js', config);
  write('assets/spanish-ui-overrides.json', JSON.stringify(translations, null, 2) + '\n');
  write('scripts/spanish-route-map.json', JSON.stringify(routes, null, 2) + '\n');
  console.log(`Imported ${articles.length} bilingual guides without changing existing routes.`);
}
module.exports = {sync};
if (require.main === module) sync();
