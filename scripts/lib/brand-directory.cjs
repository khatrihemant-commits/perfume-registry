'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
let cachedBrands;
function brands() {
  if(cachedBrands) return cachedBrands;
  const context = {window:{},document:{getElementById:()=>null,addEventListener(){}}};
  vm.runInNewContext(fs.readFileSync(require('./catalog-build-config.cjs').configPath(root),'utf8'),context);
  // Canonical sitemap routes exclude redirect aliases and prevent dead brand links.
  const sitemap = fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
  const aliases={'mfk':'maison-francis-kurkdjian','dolce-and-gabbana':'dolce-gabbana','mont-blanc':'montblanc'};
  const slugs = [...sitemap.matchAll(/<loc>https:\/\/www\.perfumeregistry\.com\/brand\/([a-z0-9-]+)<\/loc>/g)].map(m=>aliases[m[1]]||m[1]);
  cachedBrands = [...new Set(slugs)].map(slug=>{
    const hub=context.window.BRAND_HUBS[slug];
    if (!hub) throw new Error('Missing brand configuration: '+slug);
    const canonicalSlug=({'dolce-gabbana':'dolce-and-gabbana','montblanc':'mont-blanc'}[slug]||slug);
    return {slug,name:hub.name,canonicalSlug};
  }).sort((a,b)=>a.name.localeCompare(b.name,'en'));
  return cachedBrands;
}
const escape = value => value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
function directory(spanish=false) {
  const routes=spanish?require('../spanish-route-map.json'):null;
  return `<!-- site-brand-directory:start -->
<nav id="siteBrandDirectory" aria-labelledby="siteBrandDirectoryTitle" style="max-width:1200px;margin:32px auto;padding:24px;box-sizing:border-box;">
<h2 id="siteBrandDirectoryTitle" style="font-size:22px;margin:0 0 16px;">${spanish?'Comprar por marca':'Shop by brand'}</h2>
<p><a href="${spanish?'/es/tienda':'/catalog/page/1'}">${spanish?'Explorar el catálogo':'Complete fragrance catalog directory'}</a></p>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:10px;">
${brands().map(({slug,name,canonicalSlug})=>`<a href="${spanish?(routes['/brand/'+slug]||'/es/marca/'+slug):'/brand/'+canonicalSlug}" style="display:block;padding:14px 16px;border:1px solid #dedbd5;border-radius:10px;background:#f7f6f2;color:#1d1d1f;text-decoration:none;font-size:14px;">${spanish?'Comprar fragancias originales de '+escape(name):'Shop Authentic '+escape(name)+' Fragrances'}</a>`).join('\n')}
</div>
</nav>
<!-- site-brand-directory:end -->`;
}
function inject(html) {
  const clean=html.replace(/<!-- site-brand-directory:start -->[\s\S]*?<!-- site-brand-directory:end -->\s*/g,'').replace(/<nav\b(?=[^>]*\bid=["']siteBrandDirectory["'])[^>]*>[\s\S]*?<\/nav>\s*/gi,'');
  if (!/<body\b/i.test(clean)) return clean;
  const markup=directory(/<html\b[^>]*\blang=["']es["']/i.test(clean))+'\n';
  if (/<\/main>/i.test(clean)) return clean.replace(/<\/main>/i,markup+'</main>');
  if (/<footer\b/i.test(clean)) return clean.replace(/<footer\b/i,markup+'<footer');
  return clean;
}
module.exports={brands,directory,inject};
