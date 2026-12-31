'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');const root=path.resolve(__dirname,'../..');
test('production asset packaging includes discovery files, excludes admin and fails missing required files',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'spanish-build-test-'));try{
  fs.copyFileSync(path.join(root,'build.sh'),path.join(dir,'build.sh'));
  for(const name of ['index.html','admin.html','products.json','sitemap.xml','feed.xml','llms.txt','llms-full.txt','ai.html','ai-catalog.json','robots.txt','sitemap-es.xml','_headers','_redirects'])fs.writeFileSync(path.join(dir,name),name);
  fs.mkdirSync(path.join(dir,'assets'));fs.writeFileSync(path.join(dir,'assets','test.txt'),'asset');
  fs.mkdirSync(path.join(dir,'scripts'));fs.mkdirSync(path.join(dir,'scripts/lib'));fs.copyFileSync(path.join(root,'scripts/lib/build-steps.sh'),path.join(dir,'scripts/lib/build-steps.sh'));fs.mkdirSync(path.join(dir,'scripts/node_modules/jsdom'),{recursive:true});fs.writeFileSync(path.join(dir,'scripts/node_modules/jsdom/index.js'),'');
  // Exercise the real exact-file publisher rather than stubbing this allowlist boundary.
  const {KEY}=require('../publish-indexnow-key.cjs');
  fs.copyFileSync(path.join(root,'scripts/publish-indexnow-key.cjs'),path.join(dir,'scripts/publish-indexnow-key.cjs'));
  fs.copyFileSync(path.join(root,KEY+'.txt'),path.join(dir,KEY+'.txt'));
  // Isolate packaging from content generation, which has its own regression tests.
  for(const script of ['finalize-answer-first-pilot.cjs','finalize-brand-template-rewrites.cjs','build-contextual-navigation.cjs','build-product-pages.cjs','generate-daily-guides.cjs','integrate-approved-guide-batches.cjs','generate-cycles-102-106.cjs','generate-cycles-97-101.cjs','generate-consolidated-93-95.cjs','generate-cycle80-strikezone.cjs','generate-cycle78-navigation.cjs','generate-cycle78-strike-links.cjs','inject-google-consent.cjs','generate-cycle76-navigation.cjs','generate-cycle75-navigation.cjs','generate-cycle74-navigation.cjs','generate-cycle71-navigation.cjs','generate-spanish-routes.js','canonicalize-internal-links.cjs','generate-sitemap-shards.cjs','generate-catalog-scale.cjs','minify-public-assets.cjs','generate-checkout-page.cjs','generate-curated-collections.cjs','generate-pdp-depth.cjs','generate-brand-page-artifacts.cjs','apply-cycle50-faqs.cjs','apply-priority-brands.cjs','generate-catalog-hubs.cjs','generate-featured-picks.cjs','normalize-page-headings.cjs','generate-link-assets.cjs','apply-cycle18-brands.cjs','audit-catalog-offers.cjs','generate-product-config.cjs','sync-ai-manifests.cjs','generate-seo-presentation.cjs','audit-cycle10b.cjs','audit-sitemap-purity.cjs','revise-legacy-guide-content.cjs','generate-product-url-aliases.cjs','reconcile-guide-products.cjs','audit-product-feeds.cjs','generate-brand-faq-worker.cjs','audit-merchant-schema.cjs','normalize-sitemap-dates.cjs','sync-feed-prices.cjs','generate-spanish-seo.js','write-deployment-marker.js','add-guides-to-sitemap.js','generate-llms-guides.js','generate-llms-full.js','generate-product-pages.js','fix-product-identifiers.js','inject-brand-directory.cjs','generate-citation-guides.cjs','audit-guide-library.cjs','sync-guide-translations.cjs','generate-spanish-guide-pages.cjs','audit-guide-routes.cjs','normalize-business-identity.cjs','audit-business-identity.cjs','audit-ai-resources.cjs'])fs.writeFileSync(path.join(dir,'scripts',script),'');
  fs.writeFileSync(path.join(dir,'scripts/generate-link-assets.cjs'),"for(const f of ['feed-es.xml','guides-feed.xml','guides-es-feed.xml','guides-es.xml'])require('fs').writeFileSync('public/'+f,'feed fixture');");
  fs.writeFileSync(path.join(dir,'scripts/generate-openai-feed.cjs'),"const fs=require('fs');for(const f of ['feed.csv','feed.csv.gz','feed-status.json','feed-es.csv','feed-es.csv.gz','feed-es-status.json'])fs.writeFileSync('public/'+f,'feed fixture');");
  // The final guide overlay is tested with real assets separately; this fixture isolates packaging.
  fs.mkdirSync(path.join(dir,'deliverables/guide-asset-integration'),{recursive:true});
  fs.writeFileSync(path.join(dir,'deliverables/guide-asset-integration/integrate.cjs'),'');
  let result=spawnSync('bash',['build.sh'],{cwd:dir,encoding:'utf8'});assert.equal(result.status,0,result.stderr);
  for(const name of ['robots.txt','sitemap-es.xml','llms-full.txt','_headers','_redirects'])assert.equal(fs.readFileSync(path.join(dir,'public',name),'utf8'),name);
  assert.equal(fs.readFileSync(path.join(dir,'public','_private/ai/index.html'),'utf8'),'ai.html');assert.ok(!fs.existsSync(path.join(dir,'public','ai.html')));
  assert.ok(!fs.existsSync(path.join(dir,'public','admin.html')));assert.equal(fs.readFileSync(path.join(dir,'public','_private','admin.html'),'utf8'),'admin.html');assert.ok(!fs.existsSync(path.join(dir,'public','scripts')));
  assert.equal(fs.readFileSync(path.join(dir,'public',KEY+'.txt'),'utf8').trim(),KEY);
  fs.unlinkSync(path.join(dir,KEY+'.txt'));result=spawnSync('bash',['build.sh'],{cwd:dir,encoding:'utf8'});assert.notEqual(result.status,0);assert.match(result.stderr,/ENOENT/);
  fs.copyFileSync(path.join(root,KEY+'.txt'),path.join(dir,KEY+'.txt'));
  fs.unlinkSync(path.join(dir,'sitemap-es.xml'));result=spawnSync('bash',['build.sh'],{cwd:dir,encoding:'utf8'});assert.notEqual(result.status,0);assert.match(result.stderr,/Missing required asset: sitemap-es.xml/);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
