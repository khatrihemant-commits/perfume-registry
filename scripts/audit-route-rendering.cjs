'use strict';
// Investigation only: local Worker + built assets, honoring checked-in 200 rewrites.
// DOM hydration uses jsdom, not Google rendering or a full browser/layout engine.
const fs = require('node:fs');
const path = require('node:path');
const {Miniflare} = require('miniflare');
const {JSDOM, ResourceLoader, VirtualConsole} = require('jsdom');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const origin = 'https://www.perfumeregistry.com';
const routes = ['/brand/chanel', '/shop/unisex-fragrances', '/', '/shipping-and-returns', '/about-us', '/faq', '/guides',
  '/products/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz',
  '/es/envios-y-devoluciones', '/es/productos/fragluxe-cuba-touch-eau-de-parfum-spray-3-3-oz',
  '/guides/hermes-perfume-terre-h24-barenia-buying-guide',
  '/es/guias/perfumes-hermes-terre-h24-barenia-como-elegir',
  '/render-audit-nonexistent-2026', '/es/render-audit-nonexistent-2026',
  '/products/render-audit-nonexistent-2026', '/guides/render-audit-nonexistent-2026'];
const mime = {'.txt':'text/plain', '.xml':'application/xml', '.html':'text/html', '.js':'application/javascript', '.mjs':'application/javascript', '.json':'application/json', '.css':'text/css', '.svg':'image/svg+xml'};
function assetPath(urlPath) {
  // Cloudflare 200 proxy rules precede static asset lookup.
  for (const line of read('_redirects').split('\n')) {
    const match = line.match(/^(\S+)\s+(\S+)\s+200\s*$/);
    if (!match) continue;
    const [pattern, target] = match.slice(1);
    if (pattern === urlPath || (pattern.endsWith('*') && urlPath.startsWith(pattern.slice(0,-1)))) return target;
  }
  return urlPath;
}
async function assets(request) {
  const pathname = assetPath(new URL(request.url).pathname);
  let file = path.resolve(root, 'public', '.' + pathname);
  if (!file.startsWith(path.join(root, 'public') + path.sep) && file !== path.join(root,'public')) return new Response('Forbidden', {status:403});
  for (const candidate of [file, file + '.html', path.join(file, 'index.html')]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return new Response(request.method === 'HEAD' ? null : fs.readFileSync(candidate), {headers:{'content-type':mime[path.extname(candidate)] || 'application/octet-stream'}});
    }
  }
  // wrangler.jsonc: not_found_handling = single-page-application.
  if (!path.extname(pathname)) return new Response(request.method === 'HEAD' ? null : read('public/index.html'), {headers:{'content-type':'text/html'}});
  return new Response('Not found', {status:404});
}
function summarize(document) {
  function visible(el) {
    for (let p=el; p; p=p.parentElement) {
      if (p.hidden || p.getAttribute('aria-hidden') === 'true') return false;
      const css = document.defaultView.getComputedStyle(p);
      if (css.display === 'none' || css.visibility === 'hidden') return false;
    }
    return true;
  }
  const headings = [...document.querySelectorAll('h1')];
  return {
    merchantProductCount: [...document.querySelectorAll('script[type="application/ld+json"]')].reduce((n,el)=>{try{return n+require('./audit-merchant-schema.cjs').products(JSON.parse(el.textContent)).length;}catch{return n;}},0),
    title: document.title, lang: document.documentElement.lang,
    canonicals: [...document.querySelectorAll('link[rel="canonical"]')].map(el=>el.href),
    alternates: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map(el=>({lang:el.hreflang,href:el.href})),
    allH1: headings.map(el=>el.textContent.trim()),
    visibleH1: headings.filter(visible).map(el=>el.textContent.trim()),
    visibleViews: [...document.querySelectorAll('main > section')].filter(visible).map(el=>el.id),
    robots: [...document.querySelectorAll('meta[name="robots"]')].map(el=>el.content)
  };
}
function createWorker(assetBinding=assets, options={}) {
  const script = require('./lib/catalog-worker-source.cjs').inlineCatalogData(read('_worker.js'),root)
    .replace("import { handleSpanishSEO } from './scripts/seo-ssr/spanish-seo-adapter.js';", () => read('scripts/seo-ssr/spanish-seo-adapter.js').replace(/export async function /g,'async function '))
    .replace("import { BRAND_FAQS } from './assets/brand-faqs-worker.mjs';", () => read('assets/brand-faqs-worker.mjs').replace('export const','const'));
  return new Miniflare({modules:true, script, compatibilityDate:'2026-09-25', serviceBindings:{ASSETS:assetBinding},...options});
}
async function audit() {
  if (!fs.existsSync(path.join(root,'public/index.html'))) throw Error('Run bash build.sh first');
  const mf=createWorker();
  const results = [];
  try {
    class LocalResources extends ResourceLoader {
      fetch(url) {
        if (new URL(url).origin !== origin) return null;
        return mf.dispatchFetch(url).then(async response=>Buffer.from(await response.arrayBuffer()));
      }
    }
    for (const route of routes) {
      const headers = {'accept':'text/html','user-agent':'Mozilla/5.0'};
      const response = await mf.dispatchFetch(origin+route, {headers, redirect:'manual'});
      const html = await response.text();
      const head = await mf.dispatchFetch(origin+route, {method:'HEAD',headers,redirect:'manual'});
      const bot = await mf.dispatchFetch(origin+route, {headers:{...headers,'user-agent':'Googlebot'},redirect:'manual'});
      const botHtml = await bot.text();
      const headText = await head.text();
      const result = {route,status:response.status,contentLanguage:response.headers.get('content-language'),xRobots:response.headers.get('x-robots-tag'),headStatus:head.status,headBodyBytes:headText.length,headError:head.status>=500?headText.slice(0,1200):null,botStatus:bot.status,botSameHTML:botHtml===html};
      if ((response.headers.get('content-type')||'').includes('text/html')) {
        const raw = new JSDOM(html,{url:origin+route});
        result.initial=summarize(raw.window.document); raw.window.close();
        const errors=[];
        const console = new VirtualConsole(); console.on('jsdomError',error=>errors.push(error.message));
        const dom = new JSDOM(html, {url:origin+route,runScripts:'dangerously',resources:new LocalResources(),pretendToBeVisual:true,virtualConsole:console,beforeParse(w){
          w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.scrollTo=()=>{};
          w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};
          w.__pendingFetches=0;w.__catalogRequests=[];
          w.fetch=async (input, options={})=>{
            const url=new URL(typeof input==='string'?input:input.url,w.location.href);
            if(url.origin!==origin)return new Response('',{status:403});
            if(url.pathname==='/products.json'||/\/(?:catalog|products)\.json$/.test(url.pathname))w.__catalogRequests.push(url.pathname);
            w.__pendingFetches++;
            try {
              const response=await mf.dispatchFetch(url.href,{...options,redirect:'manual'});
              const bytes=await response.arrayBuffer();
              return new Response(options.method==='HEAD'?null:bytes,{status:response.status,headers:response.headers});
            } finally {w.__pendingFetches--;}
          };
        }});
        try {
          await Promise.race([new Promise(resolve=>dom.window.addEventListener('load',resolve,{once:true})),new Promise(resolve=>setTimeout(resolve,5000))]);
          await new Promise(resolve=>setTimeout(resolve,1200));
          for(let wait=0;dom.window.__pendingFetches&&wait<100;wait++)await new Promise(resolve=>setTimeout(resolve,50));
          await new Promise(resolve=>setImmediate(resolve));
          result.hydrated=summarize(dom.window.document);
          result.initialClientCatalogRequests=[...dom.window.__catalogRequests];
          result.hydrationErrors=[...new Set(errors)];
        } finally {dom.window.close();}
      }
      results.push(result);
    }
  } finally {await mf.dispose();}
  return {fixture:'Local production Worker + built assets + checked-in 200 rewrites + SPA fallback; jsdom hydration; no external network, payments or analytics. Not live HTTP, Google URL Inspection or a real browser.',results};
}
module.exports={audit,assets,assetPath,summarize,createWorker,routes};
if(require.main===module)audit().then(result=>{
  const output=JSON.stringify(result,null,2)+'\n';
  if(process.argv[2])fs.writeFileSync(process.argv[2],output);else process.stdout.write(output);
}).catch(error=>{console.error(error);process.exitCode=1});
