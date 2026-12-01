#!/usr/bin/env node
/* Builds a reviewable wrapper from an explicitly supplied current Worker source.
   This script never deploys, and refuses ambiguous or already wrapped sources. */
const fs=require('node:fs'),path=require('node:path');const [input,output]=process.argv.slice(2);
if(!input||!output||path.resolve(input)===path.resolve(output))throw Error('Usage: node scripts/seo-ssr/wrap-spanish-worker.cjs LIVE_WORKER_SOURCE OUTPUT_FILE (different paths)');
let source=fs.readFileSync(input,'utf8'),matches=[...source.matchAll(/\bexport\s+default\s*\{/g)];if(matches.length!==1||source.includes('handleSpanishSEO(')||!/function\s+getFetcher\s*\(/.test(source))throw Error('Unexpected Worker structure. Review manually; no output written.');
// Preserve the previously released beginner-guide pilot when starting from the
// repository baseline, which predates that separate manual Worker deployment.
if(!source.includes('best-beginner-fragrances-for-men')){
 const vm=require('node:vm'),ctx={window:{},document:{getElementById(){}}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../assets/config.js'),'utf8'),ctx);
 const g=ctx.window.GUIDES_DATA_RAW['best-beginner-fragrances-for-men'];if(!g)throw Error('Missing beginner guide source');
 const safe=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const complete=require('../generate-citation-guides.cjs').render(g,JSON.parse(fs.readFileSync(path.join(__dirname,'../../products.json'),'utf8')));
 const article=complete.match(/<article[^>]*>([\s\S]*?)<\/article>/)[1].replace(/<h1[^>]*>[\s\S]*?<\/h1>/,'');
 const anchor='  } else if (STATIC_ROUTES[cleanPath]) {';if(source.split(anchor).length!==2)throw Error('Cannot safely restore beginner guide: unexpected Worker structure');
 const pilot='    if (guideSlug === "best-beginner-fragrances-for-men") {\n      pageTitle = '+JSON.stringify(g.title+' | PerfumeRegistry')+';\n      pageDesc = '+JSON.stringify(g.metaDescription)+';\n      pageH1 = '+JSON.stringify(g.title)+';\n      bodyContent = '+JSON.stringify(article)+' + renderSSRBrandIndex();\n    }\n';
 source=source.replace(anchor,pilot+anchor);
}
const adapter=fs.readFileSync(path.join(__dirname,'spanish-seo-adapter.js'),'utf8').replace(/export async function /g,'async function ');
// Reuse the exact build normalizer at the separately deployed SEO response layer.
// A stale upstream shell must not reintroduce old retailer JSON-LD or microdata.
const identity=require('../lib/business-identity.cjs');
const runtime=require('../normalize-business-identity.cjs');
const footer=require('../lib/storefront-footer.cjs').footer;
const footerTemplates=[footer(false,'__PR_CONTACT__','__PR_TRUST__'),footer(true,'__PR_CONTACT__','__PR_TRUST__')];
const policies=JSON.stringify(require('../lib/store-policy-schema.cjs').policies());
const dataRuntime=runtime.normalizeData.toString().replace("require('./lib/store-policy-schema.cjs').policies()",'JSON.parse(JSON.stringify(retailerPolicies))');
const htmlRuntime=runtime.normalizeHtml.toString().replace("require('./lib/storefront-footer.cjs').footer",'renderRetailerFooter');
const identityRuntime=`const normalizeRetailerResponseHtml = (() => {
const identity=${JSON.stringify(identity)};
const retailerTypes=new Set(${JSON.stringify([...runtime.retailerTypes])});
${runtime.isRetailer.toString()}
const retailerPolicies=${policies};
${dataRuntime}
const retailerFooterTemplates=${JSON.stringify(footerTemplates)};
const renderRetailerFooter=(spanish,contact,trustpilot)=>retailerFooterTemplates[Number(spanish)].replace('__PR_CONTACT__',()=>contact).replace('__PR_TRUST__',()=>trustpilot);
${htmlRuntime}
return normalizeHtml;
})();`;
source=source.replace(/\bexport\s+default\s*\{/,'const originalSpanishWrappedWorker = {');
const wrapper=`\n\n${identityRuntime}\n\n${adapter}\n\nexport default {\n  async fetch(request, env, ctx) {\n    const hostname = new URL(request.url).hostname;\n    const staging = hostname !== 'www.perfumeregistry.com' && !!(env && env.SPANISH_STAGING_HOST && hostname === String(env.SPANISH_STAGING_HOST).toLowerCase());\n    if (hostname !== 'www.perfumeregistry.com' && !staging) return originalSpanishWrappedWorker.fetch(request, env, ctx);\n    const fetcher = getFetcher(env);\n    // The origin now renders these public routes for everyone. Do not replace\n    // correct metadata/schema with a second legacy bot-only renderer.\n    const pathname = new URL(request.url).pathname;\n    const originManaged = !staging && ['GET','HEAD'].includes(request.method) && (['/feed-es.csv','/feed-es.csv.gz','/feed-es-status.json','/feed.xml','/feed.csv','/feed.csv.gz','/feed-status.json','/','/shop','/about-us','/faq','/privacy','/terms','/shipping-and-returns','/guides','/ai','/ai/','/ai.html','/catalog','/catalog/'].includes(pathname) || /^\\/(?:products|brand|shop|guides|catalog|es)(?:\\/|$)/.test(pathname));\n    let response = originManaged ? await fetcher(request) : await handleSpanishSEO(request, fetcher);\n    if (!response) {\n      const original = await originalSpanishWrappedWorker.fetch(request, env, ctx);\n      response = await addEnglishSpanishAlternates(request, original, fetcher);\n    }\n    if (['GET','HEAD'].includes(request.method) && (response.headers.get('content-type') || '').includes('text/html')) {\n      const headers = new Headers(response.headers);\n      headers.set('X-PR-SEO-Identity', 'nj-08830-v1');\n      if(originManaged)headers.set('X-PR-SEO-Routing','origin-public-v1');\n      headers.set('Cache-Control', 'no-store');\n      headers.set('CDN-Cache-Control', 'no-store');\n      headers.delete('content-length');\n      headers.delete('etag');\n      const body = request.method === 'HEAD' ? null : normalizeRetailerResponseHtml(await response.text());\n      response = new Response(body, {status:response.status,statusText:response.statusText,headers});\n    }\n    if (staging) {\n      response = new Response(response.body, response);\n      response.headers.set('X-Robots-Tag', 'noindex, nofollow');\n      response.headers.set('Cache-Control', 'no-store');\n    }\n    return response;\n  }\n};\n`;
fs.writeFileSync(output,source+wrapper);console.log('Generated review-only Worker:',output);
