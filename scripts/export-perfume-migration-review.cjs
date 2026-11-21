'use strict';
// Offline review data only. This never produces a deployable redirect map.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
function classify(sourcePath,reservations){
 const normalized=sourcePath.replace(/\/+$/,'')||'/';
 return reservations.exactPaths.includes(normalized)||reservations.reservedPrefixes.some(p=>sourcePath.startsWith(p));
}
function buildRows(history,products,routes,reservations){
 const current=new Map(products.map(p=>[String(p.id),p]));
 const owners=new Map(Object.entries(history.owners).map(([slug,ids])=>[slug,new Set(ids)]));
 for(const p of products){if(!owners.has(p.slug))owners.set(p.slug,new Set());owners.get(p.slug).add(String(p.id));}
 const rows=[];
 function add(kind,identity,locale,sourcePath,destination,evidence,destinationReadiness,details={}){
  for(const sourceHost of ['rangoutlet.com','www.rangoutlet.com'])rows.push({kind,identity,locale,sourceHost,sourcePath,sourceSchemes:['http','https'],sourceQuery:null,queryPolicy:'unreviewed_do_not_deploy',trailingSlashPolicy:'unreviewed_do_not_expand',destination,evidenceClass:evidence,historicalRangOutletVerified:false,approval:'not_approved',clothingConflict:classify(sourcePath,reservations),destinationReadiness,liveStatus:'not_checked',...details});
 }
 for(const [slug,ids]of [...owners].sort(([a],[b])=>a.localeCompare(b))){
  if(!/^[a-z0-9-]+$/.test(slug))throw Error('Unsafe historical slug');
  const identities=[...ids].sort(),id=identities.length===1?identities[0]:null,p=current.get(id);
  // Only the approved archive has a durable missing-SKU slug destination.
  const finalSlug=p?.slug||(id==='562425'?history.canonicalSlugs[id]:null);
  const readiness=p?'listed_in_source_catalog_not_http_verified':finalSlug?'explicit_archive_in_worker_not_http_verified':'unresolved_missing_or_ambiguous_identity';
  for(const [locale,prefix]of [['en','/products/'],['es','/es/productos/']])add('product',id,locale,prefix+slug,finalSlug?'https://www.perfumeregistry.com'+prefix+finalSlug:null,id?'repository_product_path_candidate_not_domain_proof':'ambiguous_product_ownership',readiness,{ownerIds:identities,variant:p?{name:p.name||p.title,brand:p.brand,size:p.size,type:p.type}:null,evidenceFiles:['scripts/data/product-url-history.json','products.json'],sourceDomainEvidence:null});
 }
 for(const [en,es]of Object.entries(routes).sort(([a],[b])=>a.localeCompare(b))){
  if(!en.startsWith('/guides/'))continue;
  for(const [locale,sourcePath]of [['en',en],['es',es]])add('guide',en,locale,sourcePath,'https://www.perfumeregistry.com'+sourcePath,'current_perfume_guide_historical_domain_unknown','route_map_only_not_http_verified',{evidenceFiles:['scripts/spanish-route-map.json'],sourceDomainEvidence:null});
 }
 return rows;
}
function generate(output){
 const files=['products.json','scripts/data/product-url-history.json','scripts/spanish-route-map.json','scripts/data/migration/clothing-route-reservations.json','_worker.js','scripts/export-perfume-migration-review.cjs'];
 const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
 const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
 const rows=buildRows(read(files[1]),read(files[0]),read(files[2]),read(files[3]));
 fs.mkdirSync(output,{recursive:true});
 const groups={candidates:rows.filter(r=>r.destination&&!r.clothingConflict),unresolved:rows.filter(r=>!r.destination&&!r.clothingConflict),conflicts:rows.filter(r=>r.clothingConflict)};
 const outputs={};
 for(const [name,data]of Object.entries(groups)){const text=data.map(r=>JSON.stringify(r)).join('\n')+(data.length?'\n':'');const filename=name+'.jsonl';fs.writeFileSync(path.join(output,filename),text);outputs[filename]={rows:data.length,sha256:sha(text)};}
 const counts={};for(const r of rows){const key=r.kind+':'+r.locale;counts[key]=(counts[key]||0)+1;}
 const manifest={schemaVersion:1,reviewOnly:true,deployable:false,generatedAt:new Date().toISOString(),sourceRepository:'khatrihemant-commits/perfume-registry',sourceCommit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),sourceWorkingTreeStatus:execFileSync('git',['status','--porcelain'],{cwd:root,encoding:'utf8'}).trim(),inputChecksums:Object.fromEntries(files.map(f=>[f,sha(fs.readFileSync(path.join(root,f)))])),outputs,counts,totalRows:rows.length,approvedRows:0,liveRequestsMade:0,limitations:['No row proves historical RangOutlet publication. Host and locale combinations are review candidates, not observed URLs.','No live HTTP, Google indexing, backlink or ranking validation performed.','Current catalog is not the full historical variant catalog; missing product metadata remains unresolved.','Guide inventory covers current bilingual route-map entries only; historical guide aliases, numeric product URLs, collection-nested URLs and identity-bearing queries are not exhaustively exported.','Clothing reservations were transcribed from the supplied inventory; historical clothing Shopify paths are not included.','Do not load these files into a Worker or Bulk Redirect list. Require source-domain evidence, query/slash policy, destination verification and explicit approval first.']};
 fs.writeFileSync(path.join(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');return manifest;
}
module.exports={classify,buildRows,generate};
if(require.main===module)console.log(JSON.stringify(generate(path.resolve(process.argv[2]||path.join(root,'scripts/reports/perfume-migration-review'))),null,2));
