'use strict';
// Extract text actually rendered by the storefront without making network or payment calls.
const fs = require('node:fs');
const path = require('node:path');
const {webcrypto} = require('node:crypto');
const {JSDOM,ResourceLoader,VirtualConsole} = require('jsdom');
const ROOT = path.resolve(__dirname,'..');
class Local extends ResourceLoader {
  fetch(url) {const u=new URL(url);if(u.hostname!=='preview.invalid')return null;const p=path.resolve(ROOT,'.'+decodeURIComponent(u.pathname));return p.startsWith(ROOT+path.sep)&&fs.existsSync(p)&&fs.statSync(p).isFile()?Promise.resolve(fs.readFileSync(p)):null;}
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function collect(doc, texts){
 const walker=doc.createTreeWalker(doc.body,4);let n;
 while((n=walker.nextNode())){let p=n.parentElement;if(!p||p.closest('script,style,svg,textarea,select,.p-card,#drawerItems,.pd-description-body,iframe,[data-no-translation]'))continue;let text=n.nodeValue.trim();if(text.length>1&&/[a-zA-Z]/.test(text)&&text.length<2000)texts.add(text);}
 for(const el of doc.querySelectorAll('[placeholder],[aria-label]')){
  if(el.closest('.p-card,iframe,[data-no-translation]'))continue;
  for(const a of ['placeholder','aria-label']){const v=el.getAttribute(a);if(v&&v.length>1&&/[a-zA-Z]/.test(v))texts.add(v.trim());}
 }
}
(async()=>{
 const dom=new JSDOM(fs.readFileSync(path.join(ROOT,'index.html'),'utf8'),{url:'http://preview.invalid/',runScripts:'dangerously',resources:new Local(),pretendToBeVisual:true,virtualConsole:new VirtualConsole(),beforeParse(w){
  Object.defineProperty(w,'crypto',{value:webcrypto});w.TextEncoder=TextEncoder;w.scrollTo=()=>{};w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};
  w.fetch=async input=>{const u=new URL(typeof input==='string'?input:input.url,w.location.href);if(u.hostname!=='preview.invalid'||u.pathname!=='/products.json')return new Response('',{status:404});return new Response(fs.readFileSync(path.join(ROOT,'products.json')),{headers:{'content-type':'application/json'}})};
 }});
 try{
  await new Promise(resolve=>dom.window.addEventListener('load',resolve,{once:true}));await wait(500);
  const w=dom.window,texts=new Set();
  const paths=['/','/shop','/shop/mens-cologne','/shop/womens-perfume','/shop/unisex-fragrances','/shop/gift-sets','/guides','/about-us','/faq','/privacy','/terms','/shipping-and-returns','/track-order','/wishlist','/scent-quiz'];
  paths.push(...Object.keys(w.GUIDES_DATA||{}).map(x=>'/guides/'+x));
  paths.push(...Object.keys(w.BRAND_HUBS||{}).map(x=>'/brand/'+x));
  paths.push('/products/versace-red-jeans-eau-de-toilette-spray-2-5-oz');
  for(const route of paths){w.go(route);await wait(100);collect(w.document,texts);}
  const protectedNames=new Set(['PerfumeRegistry','PayPal','Stripe','Apple Pay']);
  for(const p of JSON.parse(fs.readFileSync(path.join(ROOT,'products.json'),'utf8'))){if(p.brand)protectedNames.add(p.brand);}
  for(const g of Object.values(w.GUIDES_DATA_RAW||{}))for(const item of g.items||[])if(item.name)protectedNames.add(item.name);
  const outfile=process.argv[2];if(!outfile)throw Error('Specify output JSON path');
  fs.writeFileSync(outfile,JSON.stringify({texts:[...texts].sort(),protectedNames:[...protectedNames].sort()},null,2)+'\n');
  console.log(`Extracted ${texts.size} distinct strings across ${paths.length} routes.`);
 }finally{dom.window.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
