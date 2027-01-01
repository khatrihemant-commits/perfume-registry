'use strict';
// Explicit tiers reduce repeat runner work; full coverage stays available locally/manually.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),testDir=path.join(__dirname,'test');
const profiles={
 ci:[
  'spanish-ranking-protection','spanish-ranking-retained-peers','spanish-ranking-retained-peer-output','spanish-ranking-retained-guide-output','spanish-ranking-retained-discovery','spanish-shard-retention','spanish-shard-published-retention','spanish-shard-input-mutation','catalog-integration-retention','historical-source-retention','buyer-qa','delivered-budget','buyer-intent','comparison-release','roadmap-five','roadmap-ten','roadmap-fifteen','roadmap-twenty','roadmap-twentyfive','roadmap-thirty','roadmap-thirtyfive','roadmap-forty','roadmap-fortyfive','roadmap-fifty','roadmap-fiftyfive','roadmap-sixty','roadmap-sixtyfive','wave9-authority','wave8-hub-links','wave7-hub-links','wave6-hub-links','build-engine','pdp-buyer-guides','wave-buyer-guide-links','build-performance','retired-language-product','hub-growth','pdp-order-clarity',
  'approved-guide-integration','cycle138-additive','daily-guides','merged-spanish-adapter-boundary','related-guides','brand-template-rewrites',
  'cycles-132-136','cycles-127-131','cycles-122-126','cycles-117-121','cycles-112-116','cycles-107-111','cycles-102-106','cycles-97-101','cycle96-allowlist','consolidated-93-95','cycle92-parity','cycle91-expansion','cycle90-readiness','cycle89-strike-zone','cycle88-parity','cycle87-parity','cycle86-parity','cycle85-citation','cycle84-hub-depth','cycle83-answers','cycle82-gap-expansion','cycle81-quickwins','cycle80',
  'cycle79',
  'cycle78','cycle78-rendered',
  'cycle77','cycle77-rendered',
  'cycle76','cycle76-rendered','cycle76-conversion','cycle75','cycle75-rendered','cycle74','cycle74-rendered',  'cycle73','cycle73-rendered',  'cycle72',  'cycle71','cycle71-schema','cycle71-cohorts','cycle71-rendered','cycle70','cycle70-rendered','cycle69','cycle69-rendered','cycle68','automation-fixes','youtube-shorts','admin-access','admin-dashboard','apex-canonical','availability-presentation',
  'catalog-consistency','catalog-index','catalog-refresh-safety','catalog-refresh-fast','business-identity',
  'catalog-continuity-guard','cycle65-66','cycle66-followup','cycle67-diagnostics','spanish-translation-regression','long-tail-expansion','cycle61-62','catalog-scale','cycle58','cycle57','cycle56','cycle55','cycle54','cycle53','cycle52','cycle51','cycle50','cycle50-ssr-en','cycle50-ssr-es','brand-wave5','brand-wave4','brand-expansion18','brand-expansion49','priority-brand-pages','pdp-photo-state','cycle49-cleanup','cycle49','empty-note-filter','pdp-delivery','cart-reopen','checkout-flow','checkout-analytics','openai-ads','payment-reliability','complete-storefront','verified-note-filters','luxury-storefront','sidebar-polish','storefront-ui','cycle48b','cycle48','cycle47','cycle45-46','catalog-segmentation','review-system-polish','orders-api-integration','stripe-webhook-verification','cycle45','cycle44','cycle43','cycle42','cycle41','cycle40','cycle38','cycle37','cycle36','cycles33-35','collection-schema','cycles17-20','cycles22-25','cycles26-28','ci-budget',
  'numeric-product-url','retired-product-url','unavailable-product-archive',
  'product-identifiers','product-title','product-startup','product-render-work',
  'performance-guards','shipping-return-policy','merchant-schema','openai-feed',
  'sitemap-purity','sitemap-namespace','spanish-build','spanish-route-map','spanish-storefront',
  'indexnow-delta','submission-workflow','growth-monitor','post-merge-audit'
 ],
 catalog:[
  'spanish-ranking-protection','spanish-ranking-retained-peers','spanish-ranking-retained-peer-output','spanish-ranking-retained-guide-output','spanish-ranking-retained-discovery','spanish-shard-retention','spanish-shard-published-retention','spanish-shard-input-mutation','catalog-integration-retention','historical-source-retention','buyer-qa','delivered-budget','buyer-intent','comparison-release','roadmap-five','roadmap-ten','roadmap-fifteen','roadmap-twenty','roadmap-twentyfive','roadmap-thirty','roadmap-thirtyfive','roadmap-forty','roadmap-fortyfive','roadmap-fifty','roadmap-fiftyfive','roadmap-sixty','roadmap-sixtyfive','wave9-authority','wave8-hub-links','wave7-hub-links','wave6-hub-links','build-engine','pdp-buyer-guides','wave-buyer-guide-links','build-performance','retired-language-product','hub-growth','pdp-order-clarity',
  'approved-guide-integration','cycle138-additive','daily-guides','merged-spanish-adapter-boundary','related-guides','brand-template-rewrites',
  'generated-catalog-separation',
  'availability-presentation','catalog-consistency','catalog-refresh-safety','catalog-refresh-fast',
  'product-identifiers','product-url-history','numeric-product-url','retired-product-url',
  'unavailable-product-archive','reconcile-guide-products','merchant-schema',
  'openai-feed','google-product-category','sitemap-purity','sitemap-namespace','spanish-seo','ci-budget'
 ],
 'catalog-fast':[
  'catalog-refresh-fast','catalog-refresh-safety','catalog-continuity-guard','availability-presentation','merchant-schema','product-identifiers','product-url-history','numeric-product-url','retired-product-url','retired-language-product','openai-feed','post-merge-audit','sitemap-namespace','ci-budget'
 ],
 // Route tests require built public assets and remain in CI/catalog; submissions
 // run only protocol/workflow contracts so they do not need a storefront build.
 indexing:['automation-fixes','indexing','indexnow-delta','submission-workflow','ci-budget']
};
// The bounded pilot build hook must retain the historical build guards.
for(const tier of ['ci','catalog'])profiles[tier].push('answer-first-pilot-build-boundary','answer-first-pilot-retention');
function filesFor(profile){
 const names=profile==='full'?fs.readdirSync(testDir).filter(f=>f.endsWith('.test.js')):profiles[profile]?.map(n=>n+'.test.js');
 if(!names?.length)throw Error('Unknown/empty test profile: '+profile);
 if(new Set(names).size!==names.length)throw Error('Duplicate test file in '+profile);
 for(const n of names)if(!fs.existsSync(path.join(testDir,n)))throw Error('Missing test file: '+n);
 return names.sort().map(n=>path.join(testDir,n));
}
function main(args){
 const [profile='full',option]=args;
 const files=filesFor(profile);
 if(option==='--list'){console.log(files.map(f=>path.relative(root,f)).join('\n'));return 0;}
 if(option)throw Error('Usage: run-tests.cjs [ci|catalog|catalog-fast|indexing|full] [--list]');
 if(profile!=='indexing'&&!fs.existsSync(path.join(root,'public/index.html')))throw Error('Fresh fixtures required: run bash build.sh first');
 if(['ci','catalog','full'].includes(profile)){
  const cache=path.join(root,'.generated/spanish-retention-cache.json');
  const audit=spawnSync(process.execPath,['--max-old-space-size=1536',path.join(__dirname,'audit-spanish-retention-records.cjs'),cache],{cwd:root,stdio:'inherit'});
  if(audit.error)throw audit.error;if(audit.status!==0)return audit.status??1;
  process.env.SPANISH_RETENTION_CACHE_FILE=cache;
  process.env.SPANISH_RETENTION_CACHE_SHA256=require('node:crypto').createHash('sha256').update(fs.readFileSync(cache)).digest('hex');
 }
 const options=['--test','--test-concurrency=1','--test-timeout=60000'];
 if(process.env.TEST_REPORT_DIR){fs.mkdirSync(process.env.TEST_REPORT_DIR,{recursive:true});options.push('--test-reporter=tap','--test-reporter-destination=stdout','--test-reporter=junit','--test-reporter-destination='+path.join(process.env.TEST_REPORT_DIR,'tests.xml'));}
 if(process.env.GITHUB_ACTIONS==='true'){
  if(!process.env.TEST_REPORT_DIR)options.push('--test-reporter=tap','--test-reporter-destination=stdout');
  options.push('--test-reporter='+path.join(__dirname,'github-test-reporter.cjs'),'--test-reporter-destination=stdout');
 }
 console.log(`Test tier: ${profile}; ${files.length} files (full suite available explicitly)`);
 const result=spawnSync(process.execPath,[...options,...files],{cwd:root,stdio:'inherit'});
 if(result.error)throw result.error;return result.status??1;
}
module.exports={profiles,filesFor};if(require.main===module)try{process.exitCode=main(process.argv.slice(2));}catch(e){console.error(e.message);process.exitCode=2;}
