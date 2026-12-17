'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),vm=require('node:vm'),{createRequire}=require('node:module'),{spawnSync}=require('node:child_process'),{isDeepStrictEqual}=require('node:util');
const root=path.resolve(__dirname,'../..');
function baseline(directory=root){
 if(process.env.CATALOG_BASELINE_FILE)return JSON.parse(fs.readFileSync(path.resolve(directory,process.env.CATALOG_BASELINE_FILE),'utf8'));
 const ref=process.env.CATALOG_BASELINE_REF||'HEAD',r=spawnSync('git',['show',ref+':products.json'],{cwd:directory,encoding:'utf8',maxBuffer:64*1024*1024});
 if(r.status!==0)throw Error('Cannot read catalog baseline '+ref+': '+(r.stderr||r.error));return JSON.parse(r.stdout);
}
function plan(previous,current,directory=root){
 const old=new Map(previous.map(p=>[String(p.id),p])),currentIds=new Set(),seen=new Set(),changed=[],missing=[],newSlugs=new Set();
 for(const p of current){const id=String(p.id),slug=p.slug;assert.ok(id&&slug&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug),'Unsafe product identity: '+id);assert.ok(!currentIds.has(id),'Duplicate catalog ID: '+id);currentIds.add(id);assert.ok(!seen.has(slug),'Duplicate catalog slug: '+slug);seen.add(slug);if(old.has(id)){assert.equal(old.get(id).slug,slug,'Published product slug changed: '+id);if(!isDeepStrictEqual(old.get(id),p))changed.push(p);}else {changed.push(p);newSlugs.add(slug);}if(!fs.existsSync(path.join(directory,'products',slug+'.html')))missing.push(p);}
 for(const [id] of old)assert.ok(currentIds.has(id),'Published product removed: '+id);
 const ids=new Set(changed.map(p=>String(p.id))),impacted=[];
 if(ids.size){const comparison=require('../../assets/pdp-comparison.js'),hasChanged=p=>[previous,current].some(catalog=>{const selection=comparison.select(p,catalog);return [...selection.siblings,...selection.related].some(x=>ids.has(String(x.id)));});for(const p of current)if(!ids.has(String(p.id))&&hasChanged(p))impacted.push(p);}
 return {changed,missing,impacted,selected:[...new Map([...changed,...missing,...impacted].map(p=>[String(p.id),p])).values()],newSlugs};
}
// Run the exact static generator's pure template without its unbounded CLI loop.
// The source is hash-pinned by Cycle79; do not fork or edit its presentation.
function template(){
 const file=path.join(root,'scripts/generate-product-pages.js'),source=fs.readFileSync(file,'utf8'),ast=require('acorn').parse(source,{ecmaVersion:'latest',allowHashBang:true}),fn=ast.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name==='generateProductHtml');assert.ok(fn,'Missing static product template');const context={require:createRequire(file),__dirname:path.dirname(file),process,URL,module:{exports:{}}};vm.runInNewContext(source.slice(0,source.indexOf('// ============ VALIDATION'))+'\n'+source.slice(fn.start,fn.end)+'\nmodule.exports=generateProductHtml;',context);return context.module.exports;
}
function validateHTML(html,p){
 const base='https://www.perfumeregistry.com',policy=require('../../assets/catalog-policy.js'),offers=require('../audit-catalog-offers.cjs'),merchant=require('../audit-merchant-schema.cjs');
 assert.ok(html.includes('rel="canonical" href="'+base+'/products/'+p.slug+'"'),'Static canonical mismatch: '+p.id);
 const schemas=[];for(const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi))schemas.push(JSON.parse(m[1]));
 const products=schemas.flatMap(merchant.products);if(!policy.productImage(p)){assert.equal(products.length,0,'Unverified photo must not emit Product schema: '+p.id);assert.ok(html.includes('Product merchant markup withheld'));return;}
 assert.equal(products.length,1,'Expected exactly one static Product: '+p.id);assert.deepEqual(offers.inspect(products[0],p),[],'Static offer mismatch: '+p.id);assert.deepEqual(merchant.inspect(products[0]).errors,[],'Static schema mismatch: '+p.id);
}
// Apply the same public-only HTML transforms as build.sh, in the same order.
// Root product HTML is an authored/tracked input; public HTML must retain the
// brand directory and consent bootstrap as well as any heading/link fixes.
function publicHtml(html,slug){
 html=require('./brand-directory.cjs').inject(html);
 html=require('../canonicalize-internal-links.cjs').html(html);
 if((html.match(/<h1\b/gi)||[]).length!==1||/<header\b[^>]*>[\s\S]*?<h1\b/i.test(html.split('</header>')[0]))html=require('../normalize-page-headings.cjs').normalize(html,slug);
 html=require('../normalize-business-identity.cjs').normalizeHtml(html);
 return require('../inject-google-consent.cjs').inject(html);
}
function samples(products){
 const chosen=[products[0],products.find(p=>p.availability==='out_of_stock'||p.in_stock===false),products.at(-1)].filter(Boolean);
 return [...new Map(chosen.map(p=>[String(p.id),p])).values()];
}
function refresh(previous,current,directory=root){
 const selection=plan(previous,current,directory);if(!selection.selected.length)return {...selection,generated:0};
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'perfume-catalog-products-'));let generated=0;
 try{
  const generate=template(),{fixHtml}=require('../fix-product-identifiers.js'),{normalizeHtml}=require('../normalize-business-identity.cjs'),writes=[];
  for(const p of selection.selected){const html=normalizeHtml(fixHtml(generate(p,current),p));validateHTML(html,p);const target=path.join(directory,'products',p.slug+'.html');if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==html){const file=path.join(temp,p.slug+'.html');fs.writeFileSync(file,html);writes.push({file,target});}}
  // Validate every changed/affected page before touching any published HTML.
  for(const {file,target} of writes){fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(file,target);generated++;}
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
 return {...selection,generated};
}
module.exports={baseline,plan,refresh,template,validateHTML,publicHtml,samples};
