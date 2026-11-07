/* Integration helper for the separately deployed SEO-SSR Worker. Not deployed by this repository. */
const SPANISH_DOMAIN='https://www.perfumeregistry.com';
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
 if(!record)return new Response('Página no encontrada.',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8','X-Robots-Tag':'noindex'}});
 const shell=await fetcher(new Request(new URL('/index.html',request.url),{method:request.method,headers:{'accept':'text/html'}}));
 if(!shell.ok||!(shell.headers.get('content-type')||'').includes('text/html'))return new Response('Contenido temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
 const es=SPANISH_DOMAIN+'/es'+(path==='/'?'':path),indexable=record.index&&!url.search;
 const productPage=record.schema?.['@type']==='Product';
 const visibleView=productPage?'view-product':'spanishSeoContent';
 const schema=record.schema?`<script type="application/ld+json" data-spanish-schema>${JSON.stringify(record.schema).replace(/</g,'\\u003c')}</script>`:'';
 const head=`<title>${spanishEscape(record.title)}</title><meta name="description" content="${spanishEscape(record.description)}"><link rel="canonical" href="${spanishEscape(es)}">${spanishAlternates(path,record.englishPath)}<meta name="robots" content="${indexable?'index,follow':'noindex,follow'}"><meta property="og:title" content="${spanishEscape(record.title)}"><meta property="og:description" content="${spanishEscape(record.description)}"><meta property="og:url" content="${spanishEscape(es)}"><meta property="og:locale" content="es_US"><style>main[data-spanish-ssr] > :not(#${visibleView}){display:none!important}</style>${schema}`;
 const rewriter=new HTMLRewriter().on('html',{element(el){el.setAttribute('lang','es')}}).on('title',remove()).on('meta[name="description"]',remove()).on('meta[name="robots"]',remove()).on('meta[property^="og:"]',remove()).on('link[rel="canonical"]',remove()).on('link[rel="alternate"][hreflang]',removeOurAlternates()).on('script[type="application/ld+json"]',remove()).on('head',{element(el){el.append(head,{html:true})}}).on('main',{element(el){el.setAttribute('data-spanish-ssr','');if(!productPage)el.prepend(`<section id="spanishSeoContent" lang="es">${record.html}</section>`,{html:true})}});
 if(productPage){
  const p=record.schema,details=record.product||{},title=(record.html.match(/<h1>([\s\S]*?)<\/h1>/)||[])[1]||spanishEscape(p.name);
  const categories={mens:'mens-cologne',womens:'womens-perfume',unisex:'unisex-fragrances','gift-sets':'gift-sets'};
  const categoryLabels={mens:"Men's Cologne",womens:"Women's Perfume",unisex:'Unisex Fragrances','gift-sets':'Gift Sets'};
  const size=[details.size,details.type].filter(Boolean).join(' · ');
  rewriter.on('#view-product',{element(el){el.removeAttribute('hidden');el.removeAttribute('aria-hidden');}})
   .on('#pdName',{element(el){el.setInnerContent(title,{html:true});}})
   .on('#pdBrand',{element(el){el.setInnerContent(p.brand?.name||'PerfumeRegistry');}})
   .on('#pdSize',{element(el){el.setInnerContent(size);el.setAttribute('style','color:#b8935a;font-weight:600');}})
   .on('#pdPrice',{element(el){el.setInnerContent('$'+p.offers.price);}})
   .on('#pdBreadcrumb',{element(el){el.setInnerContent(`<a href="/">Home</a> / <a href="/shop/${categories[details.category]||''}">${categoryLabels[details.category]||'Shop'}</a> / ${spanishEscape(p.name)}`,{html:true});}})
   .on('#pdDesc',{element(el){el.setInnerContent(`<span class="pd-description-body" lang="es">${spanishEscape(p.description)}</span>`,{html:true});}})
   .on('#pdImage',{element(el){if(typeof p.image==='string')el.setAttribute('src',p.image);el.setAttribute('alt',p.name);}});
 }
 const result=rewriter.transform(shell);result.headers.delete('content-length');result.headers.delete('etag');result.headers.set('X-Robots-Tag',indexable?'index, follow':'noindex, follow');result.headers.set('Content-Language','es');return result;
}
/** Add reciprocal alternates to existing English HTML without touching its canonical, schema or French links. */
export async function addEnglishSpanishAlternates(request,response,fetcher){
 const url=new URL(request.url),path=spanishPath(url.pathname);
 if(request.method!=='GET'||url.search||response.status!==200||!(response.headers.get('content-type')||'').includes('text/html')||/^\/(?:es|fr)(?:\/|$)/.test(path))return response;
 let record;try{record=await spanishRecord(request,fetcher,path)}catch(_){return response}if(!record||!record.index)return response;
 const transformed=new HTMLRewriter().on('link[rel="alternate"][hreflang]',removeOurAlternates()).on('head',{element(el){el.append(spanishAlternates(record.spanishPath||path,record.englishPath||path),{html:true})}}).transform(response);
 transformed.headers.delete('content-length');transformed.headers.delete('etag');return transformed;
}
