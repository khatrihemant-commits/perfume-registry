/* Shared Spanish handling for the production origin Worker and reviewed SEO-SSR wrapper. */
const SPANISH_DOMAIN='https://www.perfumeregistry.com';
// Public display identity, not a legal-entity/LLC assertion. Kept aligned with
// scripts/lib/business-identity.cjs by raw-response regression tests.
const SPANISH_RETAILER_IDENTITY = {
 '@context':'https://schema.org','@type':'OnlineStore','@id':SPANISH_DOMAIN+'/#store',
 image:SPANISH_DOMAIN+'/assets/og_banner.png',logo:SPANISH_DOMAIN+'/assets/logo.png',
 name:'PerfumeRegistry',url:SPANISH_DOMAIN+'/',telephone:'+1-732-630-7166',email:'support@perfumeregistry.com',
 address:{'@type':'PostalAddress',streetAddress:'25 Hillcrest Ave',addressLocality:'Iselin',addressRegion:'NJ',postalCode:'08830',addressCountry:'US'}
};
function spanishShard(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0').slice(0,2)}
function spanishEscape(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function spanishPath(pathname){let p=pathname.replace(/\/+$/,'')||'/';return p;}
async function spanishRecord(request,fetcher,path){
 const url=new URL(`/assets/spanish-seo/${spanishShard(path)}.json`,request.url);const response=await fetcher(new Request(url,{method:'GET'}));
 if(!response.ok)throw new Error('Spanish SEO data unavailable');const data=await response.json();return Object.prototype.hasOwnProperty.call(data,path)?data[path]:null;
}
function spanishAlternates(path,englishPath){let ep=englishPath||path,en=SPANISH_DOMAIN+(ep==='/'?'/':ep),es=SPANISH_DOMAIN+'/es'+(path==='/'?'':path);return `<link rel="alternate" hreflang="en" href="${spanishEscape(en)}"><link rel="alternate" hreflang="es" href="${spanishEscape(es)}">`;}
function remove(){return {element(el){el.remove();}};}
function removeOurAlternates(){return {element(el){if(['en','es'].includes((el.getAttribute('hreflang')||'').toLowerCase()))el.remove();}};}
/** Return a localized response for /es routes; return null for all other requests. */
export async function handleSpanishSEO(request,fetcher){
 const url=new URL(request.url);if(!/^\/es(?:\/|$)/.test(url.pathname)||!['GET','HEAD'].includes(request.method))return null;
 const path=spanishPath(url.pathname.slice(3)||'/');let record;
 try{record=await spanishRecord(request,fetcher,path)}catch(_){return new Response('Contenido temporalmente no disponible.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'}})}
 if(record&&record.spanishPath&&path!==record.spanishPath)return Response.redirect(url.origin+'/es'+record.spanishPath+url.search,301);
 if(!record)return new Response('Página no encontrada.',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
 // Guides are complete, immutable-at-build HTML, not a client-hydrated SPA view.
 // The same path is used by the origin Worker and separately deployed SEO wrapper.
 if(record.englishPath==='/guides'||record.englishPath?.startsWith('/guides/')){
  const slug=record.englishPath==='/guides'?'index':record.englishPath.slice(8);
  const unavailable=()=>new Response('Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  if(!/^[a-z0-9-]+$/.test(slug))return unavailable();
  let page,html;try{
   page=await fetcher(new Request(new URL('/guide-content-es/'+slug,request.url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   html=await page.text();
  }catch(_){return unavailable()}
  const expected='/es'+record.spanishPath;
  if(!html.includes('data-spanish-guide-path="'+expected+'"')||!html.includes('<html lang="es"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+expected+'"'))return unavailable();
  const headers=new Headers({'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'spanish-static-v1','X-Robots-Tag':record.index&&!url.search?'index, follow':'noindex, follow'});
  return new Response(request.method==='HEAD'?null:html,{headers});
 }
 const shell=await fetcher(new Request(new URL('/index.html',request.url),{method:'GET',headers:{'accept':'text/html'}}));
 if(!shell.ok||!(shell.headers.get('content-type')||'').includes('text/html'))return new Response('Contenido temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
 const es=SPANISH_DOMAIN+'/es'+(path==='/'?'':path),indexable=record.index&&!url.search;
 const productPage=record.schema?.['@type']==='Product';
 const visibleView=productPage?'view-product':'spanishSeoContent';
 const retailerSchema=`<script type="application/ld+json" data-retailer-identity>${JSON.stringify(SPANISH_RETAILER_IDENTITY)}</script>`;
 const schema=record.schema&&record.merchantEligible!==false?`<script type="application/ld+json" data-spanish-schema>${JSON.stringify(record.schema).replace(/</g,'\\u003c')}</script>`:'';
 const head=`<title>${spanishEscape(record.title)}</title><meta name="description" content="${spanishEscape(record.description)}"><link rel="canonical" href="${spanishEscape(es)}">${spanishAlternates(path,record.englishPath)}<meta name="robots" content="${indexable?'index,follow':'noindex,follow'}"><meta property="og:title" content="${spanishEscape(record.title)}"><meta property="og:description" content="${spanishEscape(record.description)}"><meta property="og:url" content="${spanishEscape(es)}"><meta property="og:locale" content="es_US"><style>main[data-spanish-ssr] > :not(#${visibleView}){display:none!important}</style>${schema}${retailerSchema}`;
 const rewriter=new HTMLRewriter().on('html',{element(el){el.setAttribute('lang','es')}}).on('title',remove()).on('meta[name="description"]',remove()).on('meta[name="robots"]',remove()).on('meta[property^="og:"]',remove()).on('link[rel="canonical"]',remove()).on('link[rel="alternate"][hreflang]',removeOurAlternates()).on('script[type="application/ld+json"]',remove()).on('head',{element(el){el.append(head,{html:true})}}).on('main',{element(el){el.setAttribute('data-spanish-ssr','');if(!productPage)el.prepend(`<section id="spanishSeoContent" lang="es">${record.html}</section>`,{html:true})}});
 if(productPage){
  const p=record.schema,details=record.product||{},title=(record.html.match(/<h1>([\s\S]*?)<\/h1>/)||[])[1]||spanishEscape(p.name);
  const categories={mens:'mens-cologne',womens:'womens-perfume',unisex:'unisex-fragrances','gift-sets':'gift-sets'};
  const categoryLabels={mens:"Men's Cologne",womens:"Women's Perfume",unisex:'Unisex Fragrances','gift-sets':'Gift Sets'};
  const size=[details.size,details.type].filter(Boolean).join(' · ');
  rewriter.on('main > section[data-view]',{element(el){if(el.getAttribute('data-view')==='product'){el.removeAttribute('hidden');el.removeAttribute('inert');el.removeAttribute('aria-hidden');}else{el.setAttribute('hidden','');el.setAttribute('inert','');el.setAttribute('aria-hidden','true');}}})
   .on('#pdName',{element(el){el.setInnerContent(title,{html:true});}})
   .on('#pdBrand',{element(el){el.setInnerContent(p.brand?.name||'PerfumeRegistry');}})
   .on('#pdSize',{element(el){el.setInnerContent(size);el.setAttribute('style','color:#b8935a;font-weight:600');}})
   .on('#pdPrice',{element(el){el.setInnerContent('$'+p.offers.price);}})
   .on('#pdBreadcrumb',{element(el){el.setInnerContent(`<a href="/">Home</a> / <a href="/shop/${categories[details.category]||''}">${categoryLabels[details.category]||'Shop'}</a> / ${spanishEscape(p.name)}`,{html:true});}})
   .on('#pdDesc',{element(el){el.setInnerContent(`<span class="pd-description-body" lang="es">${spanishEscape(p.description)}</span>`,{html:true});if(record.editorialReference)el.after(`<p id="pdEditorialSource"><a href="${spanishEscape(record.editorialReference.sourceUrl)}">${spanishEscape(record.editorialReference.sourceLabel)}</a></p>`,{html:true});}})
   .on('#pdImage',{element(el){if(typeof p.image==='string')el.setAttribute('src',p.image);else {el.replace('<p id="pdImage">Foto del producto no disponible</p>',{html:true});return;}el.setAttribute('alt',p.name);}});
 }
 const result=rewriter.transform(shell);result.headers.delete('content-length');result.headers.delete('etag');result.headers.set('X-Robots-Tag',indexable?'index, follow':'noindex, follow');result.headers.set('Content-Language','es');return request.method==='HEAD'?new Response(null,{status:result.status,headers:result.headers}):result;
}
/** Add reciprocal alternates to existing English HTML without touching its canonical, schema or French links. */
export async function addEnglishSpanishAlternates(request,response,fetcher){
 const url=new URL(request.url),path=spanishPath(url.pathname);
 if(request.method!=='GET'||url.search||response.status!==200||!(response.headers.get('content-type')||'').includes('text/html')||/^\/(?:es|fr)(?:\/|$)/.test(path))return response;
 let record;try{record=await spanishRecord(request,fetcher,path)}catch(_){return response}if(!record||!record.index)return response;
 const transformed=new HTMLRewriter().on('link[rel="alternate"][hreflang]',removeOurAlternates()).on('head',{element(el){el.append(spanishAlternates(record.spanishPath||path,record.englishPath||path),{html:true})}}).transform(response);
 transformed.headers.delete('content-length');transformed.headers.delete('etag');return transformed;
}
