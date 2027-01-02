/* Shared Spanish handling for the production origin Worker and reviewed SEO-SSR wrapper. */
const SPANISH_DOMAIN='https://www.perfumeregistry.com';
// Public display identity, not a legal-entity/LLC assertion. Kept aligned with
// scripts/lib/business-identity.cjs by raw-response regression tests.
const SPANISH_RETAILER_IDENTITY = {
 '@context':'https://schema.org','@type':['Organization','OnlineStore','Store'],'@id':SPANISH_DOMAIN+'/#store',
 image:SPANISH_DOMAIN+'/assets/og_banner.png',logo:SPANISH_DOMAIN+'/assets/logo.png',
 name:'PerfumeRegistry',url:SPANISH_DOMAIN+'/',telephone:'+1-732-630-7166',email:'support@perfumeregistry.com',
 sameAs:['https://www.youtube.com/@PerfumeRegistry','https://www.trustpilot.com/review/perfumeregistry.com'],contactPoint:[{'@type':'ContactPoint',name:'Hannah Khatri, Customer Specialist',email:'hannah@perfumeregistry.com',description:'24/7 Email · Mon-Fri 9am-6pm EST Phone'}],
 address:{'@type':'PostalAddress',streetAddress:'25 Hillcrest Ave',addressLocality:'Iselin',addressRegion:'NJ',postalCode:'08830',addressCountry:'US'}
};
// generated-store-policies:start
Object.assign(SPANISH_RETAILER_IDENTITY,{"hasShippingService":{"@type":"ShippingService","name":"Standard US shipping","shippingConditions":[{"@type":"ShippingConditions","shippingDestination":{"@type":"DefinedRegion","addressCountry":"US"},"orderValue":{"@type":"MonetaryAmount","currency":"USD","minValue":0,"maxValue":49.99},"shippingRate":{"@type":"MonetaryAmount","currency":"USD","value":7.95}},{"@type":"ShippingConditions","shippingDestination":{"@type":"DefinedRegion","addressCountry":"US"},"orderValue":{"@type":"MonetaryAmount","currency":"USD","minValue":50},"shippingRate":{"@type":"MonetaryAmount","currency":"USD","value":0}}]},"hasMerchantReturnPolicy":{"@type":"MerchantReturnPolicy","applicableCountry":"US","returnPolicyCountry":"US","returnPolicyCategory":"https://schema.org/MerchantReturnFiniteReturnWindow","merchantReturnDays":30,"returnMethod":"https://schema.org/ReturnByMail","returnFees":"https://schema.org/ReturnFeesCustomerResponsibility","itemCondition":"https://schema.org/NewCondition","description":"Returns within 30 days of delivery for unopened items in original condition; customer pays return postage.","merchantReturnLink":"https://www.perfumeregistry.com/shipping-and-returns"}});
// generated-store-policies:end
function spanishShard(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0').slice(0,2)}
function spanishEscape(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function spanishPath(pathname){let p=pathname.replace(/\/+$/,'')||'/';return p;}
async function spanishRecord(request,fetcher,path){
 const url=new URL(`/assets/spanish-seo/${spanishShard(path)}.json`,request.url);const response=await fetcher(new Request(url,{method:'GET'}));
 if(!response.ok)throw new Error('Spanish SEO data unavailable');const data=await response.json();return Object.prototype.hasOwnProperty.call(data,path)?data[path]:null;
}
function spanishAlternates(path,englishPath){let ep=englishPath||path,en=SPANISH_DOMAIN+(ep==='/'?'/':ep),es=SPANISH_DOMAIN+'/es'+(path==='/'?'':path);return `<link rel="alternate" hreflang="en" href="${spanishEscape(en)}"><link rel="alternate" hreflang="es" href="${spanishEscape(es)}"><link rel="alternate" hreflang="x-default" href="${spanishEscape(en)}">`;}
function remove(){return {element(el){el.remove();}};}
function removeOurAlternates(){return {element(el){if(['en','es','x-default'].includes((el.getAttribute('hreflang')||'').toLowerCase()))el.remove();}};}
/** Return a localized response for /es routes; return null for all other requests. */
export async function handleSpanishSEO(request,fetcher){
 const url=new URL(request.url);if(!/^\/es(?:\/|$)/.test(url.pathname)||!['GET','HEAD'].includes(request.method))return null;
 // New-only roadmap-sixtyfive routes: independent assets, never legacy shard writes.
 const roadmapSixtyfiveRoutes={"/es/guias/lancome-la-vie-est-belle-vs-idole-frasco-concentracion":"lancome-la-vie-est-belle-vs-idole-bottle-concentration-comparison","/es/guias/chanel-bleu-de-chanel-vs-allure-homme-sport-concentracion-tamano":"chanel-bleu-de-chanel-vs-allure-homme-sport-concentration-size-check","/es/guias/marc-jacobs-daisy-eau-so-fresh-daisy-love-lista-frasco":"marc-jacobs-daisy-eau-so-fresh-daisy-love-bottle-checklist","/es/guias/colonia-eau-de-cologne-eau-de-toilette-intensidad-precio":"cologne-eau-de-cologne-eau-de-toilette-strength-price-guide","/es/guias/colonias-hombre-lista-inicial-frescas-amaderadas-especiadas":"cologne-for-men-starter-fresh-woody-spicy-bottle-shortlist"};
 const roadmapSixtyfivePath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapSixtyfiveRoutes,roadmapSixtyfivePath)){
  if(roadmapSixtyfivePath!==url.pathname)return Response.redirect(url.origin+roadmapSixtyfivePath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapSixtyfiveRoutes[roadmapSixtyfivePath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-sixtyfive-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapSixtyfivePath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapSixtyfivePath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-sixtyfive-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-sixty routes: independent assets, never legacy shard writes.
 const roadmapSixtyRoutes={"/es/guias/calvin-klein-lineas-principales-comparar-tamano-frasco":"calvin-klein-flagship-lines-bottle-size-comparison","/es/guias/elizabeth-arden-clasicos-florales-verdes-comprobar-frasco-valor":"elizabeth-arden-classic-floral-green-value-bottle-check","/es/guias/nautica-vs-colonias-acuaticas-clasicas-hombre-menos-50-envio":"nautica-vs-classic-aquatic-mens-cologne-delivered-under-50","/es/guias/perfume-nicho-vs-disenador-concentracion-formato-frasco":"niche-vs-designer-perfume-concentration-bottle-format-guide","/es/guias/perfume-verificar-precinto-caja-concentracion-frasco":"perfume-bottle-seal-box-concentration-verification-checklist"};
 const roadmapSixtyPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapSixtyRoutes,roadmapSixtyPath)){
  if(roadmapSixtyPath!==url.pathname)return Response.redirect(url.origin+roadmapSixtyPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapSixtyRoutes[roadmapSixtyPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-sixty-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapSixtyPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapSixtyPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-sixty-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-fiftyfive routes: independent assets, never legacy shard writes.
 const roadmapFiftyfiveRoutes={"/es/guias/dior-colonias-hombre-linea-concentracion":"dior-mens-cologne-line-concentration-check","/es/guias/giorgio-armani-colonias-perfumes-tamano-frasco":"giorgio-armani-cologne-perfume-bottle-size-check","/es/guias/burberry-perfumes-mujer-linea-formato-frasco":"burberry-womens-perfume-line-bottle-format-comparison","/es/guias/coach-vs-jimmy-choo-perfumes-menos-50-con-envio":"coach-vs-jimmy-choo-perfume-delivered-under-50-check","/es/guias/tester-vs-frasco-venta-sellado-lista-perfumes-disenador":"tester-vs-sealed-retail-designer-fragrance-bottle-checklist"};
 const roadmapFiftyfivePath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapFiftyfiveRoutes,roadmapFiftyfivePath)){
  if(roadmapFiftyfivePath!==url.pathname)return Response.redirect(url.origin+roadmapFiftyfivePath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapFiftyfiveRoutes[roadmapFiftyfivePath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-fiftyfive-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapFiftyfivePath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapFiftyfivePath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-fiftyfive-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-fifty routes: independent assets, never legacy shard writes.
 const roadmapFiftyRoutes={"/es/guias/yves-saint-laurent-colonias-hombre-frasco-concentracion":"yves-saint-laurent-mens-cologne-bottle-concentration-check","/es/guias/carolina-herrera-perfumes-disenador-comparar-frasco-tamano":"carolina-herrera-designer-perfume-bottle-size-comparison","/es/guias/armaf-club-de-nuit-ediciones-lista-formato-frasco":"armaf-club-de-nuit-line-edition-bottle-format-checklist","/es/guias/eau-de-toilette-vs-eau-de-parfum-valor-tamano-frasco":"eau-de-toilette-vs-eau-de-parfum-bottle-value-sizing-check","/es/guias/fiestas-dia-madre-dia-padre-lista-regalos-fragancias":"holiday-mothers-day-fathers-day-fragrance-gift-checklist"};
 const roadmapFiftyPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapFiftyRoutes,roadmapFiftyPath)){
  if(roadmapFiftyPath!==url.pathname)return Response.redirect(url.origin+roadmapFiftyPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapFiftyRoutes[roadmapFiftyPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-fifty-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapFiftyPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapFiftyPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-fifty-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-fortyfive routes: independent assets, never legacy shard writes.
 const roadmapFortyfiveRoutes={"/es/guias/versace-comparar-fragancias-disenador-uso-diario":"versace-everyday-designer-fragrance-comparison","/es/guias/jean-paul-gaultier-vs-paco-rabanne-frasco-concentracion":"jean-paul-gaultier-vs-paco-rabanne-bottle-concentration-check","/es/guias/comparar-colonias-disenador-frescas-azules-amaderadas":"fresh-blue-woody-designer-cologne-comparison","/es/guias/spray-viaje-mini-frasco-grande-lista-valor":"travel-spray-mini-full-size-bottle-value-checklist","/es/guias/sets-regalo-fragancia-frasco-individual-coste-envio":"fragrance-gift-sets-single-bottle-delivered-cost-comparison"};
 const roadmapFortyfivePath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapFortyfiveRoutes,roadmapFortyfivePath)){
  if(roadmapFortyfivePath!==url.pathname)return Response.redirect(url.origin+roadmapFortyfivePath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapFortyfiveRoutes[roadmapFortyfivePath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-fortyfive-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapFortyfivePath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapFortyfivePath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-fortyfive-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-forty routes: independent assets, never legacy shard writes.
 const roadmapFortyRoutes={"/es/guias/chanel-perfume-concentraciones-tamano-frasco":"chanel-perfume-concentrations-bottle-size-check","/es/guias/arabiyat-prestige-vs-french-avenue-comparar-frasco-formato":"arabiyat-prestige-vs-french-avenue-bottle-format-comparison","/es/guias/colonias-hombre-diario-oficina-revisar-frascos":"cologne-for-men-daily-office-bottle-shortlist-check","/es/guias/perfumes-mujer-floral-vainilla-regalo-aroma-personal":"perfume-for-women-floral-vanilla-signature-gift-check","/es/guias/disenador-vs-oriente-medio-lista-valor-frasco":"designer-vs-middle-eastern-fragrance-bottle-value-checklist"};
 const roadmapFortyPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapFortyRoutes,roadmapFortyPath)){
  if(roadmapFortyPath!==url.pathname)return Response.redirect(url.origin+roadmapFortyPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapFortyRoutes[roadmapFortyPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-forty-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapFortyPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapFortyPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-forty-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-thirtyfive routes: independent assets, never legacy shard writes.
 const roadmapThirtyfiveRoutes={"/es/guias/lancome-ediciones-principales-tamano-frasco":"lancome-flagship-editions-bottle-size-check","/es/guias/valentino-lineas-disenador-formato-frasco":"valentino-designer-lines-bottle-format-check","/es/guias/tom-ford-colonia-comparar-concentracion-tamano":"tom-ford-cologne-concentration-size-comparison","/es/guias/marc-jacobs-daisy-linea-lista-tamano-frasco":"marc-jacobs-daisy-line-bottle-size-checklist","/es/guias/lattafa-vs-armaf-valor-frasco-coste-envio":"lattafa-vs-armaf-value-bottle-delivered-cost-check"};
 const roadmapThirtyfivePath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapThirtyfiveRoutes,roadmapThirtyfivePath)){
  if(roadmapThirtyfivePath!==url.pathname)return Response.redirect(url.origin+roadmapThirtyfivePath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapThirtyfiveRoutes[roadmapThirtyfivePath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-thirtyfive-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapThirtyfivePath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapThirtyfivePath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-thirtyfive-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-thirty routes: independent assets, never legacy shard writes.
 const roadmapThirtyRoutes={"/es/guias/guerlain-shalimar-ediciones-formato-frasco":"guerlain-shalimar-editions-bottle-format-check","/es/guias/ysl-libre-vs-libre-intense-frasco-tamano":"ysl-libre-vs-libre-intense-bottle-size-check","/es/guias/parfums-de-marly-althair-perfil-calido-frasco":"parfums-de-marly-althair-warm-niche-bottle-check","/es/guias/french-avenue-vs-khadlaj-comparar-casas-frascos":"french-avenue-vs-khadlaj-fragrance-house-bottle-check","/es/guias/givenchy-vs-prada-lista-frasco-diario":"givenchy-vs-prada-everyday-designer-bottle-check"};
 const roadmapThirtyPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapThirtyRoutes,roadmapThirtyPath)){
  if(roadmapThirtyPath!==url.pathname)return Response.redirect(url.origin+roadmapThirtyPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapThirtyRoutes[roadmapThirtyPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-thirty-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapThirtyPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapThirtyPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-thirty-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-twentyfive routes: independent assets, never legacy shard writes.
 const roadmapTwentyfiveRoutes={"/es/guias/perfume-floral-clasico-eleccion-diaria":"classic-floral-perfume-everyday-choice-check","/es/guias/perfumes-limpios-acuaticos-verdes-comparar-fichas":"clean-aquatic-green-perfume-catalog-comparison","/es/guias/perfume-calido-especiado-vainilla-revisar-perfil":"warm-spicy-vanilla-perfume-profile-label-check","/es/guias/comparar-dos-perfumes-rapido-sku-exacto":"compare-two-perfumes-fast-exact-sku-check","/es/guias/planificar-rotacion-pequena-tres-perfumes":"small-three-bottle-perfume-rotation-planning"};
 const roadmapTwentyfivePath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapTwentyfiveRoutes,roadmapTwentyfivePath)){
  if(roadmapTwentyfivePath!==url.pathname)return Response.redirect(url.origin+roadmapTwentyfivePath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapTwentyfiveRoutes[roadmapTwentyfivePath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-twentyfive-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapTwentyfivePath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapTwentyfivePath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-twentyfive-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-twenty routes: independent assets, never legacy shard writes.
 const roadmapTwentyRoutes={"/es/guias/primer-frasco-perfume-presupuesto-con-envio":"starter-perfume-bottle-delivered-budget-check","/es/guias/perfume-oz-ml-comprobar-tamano-literal":"perfume-oz-ml-literal-size-check","/es/guias/pedido-perfume-envio-devolucion-sin-abrir":"perfume-order-shipping-unopened-return-check","/es/guias/perfume-estandar-frente-tester-revisar-embalaje":"standard-vs-tester-perfume-packaging-sku-check","/es/guias/regalo-perfume-cumpleanos-fiestas-revisar-formato":"birthday-holiday-perfume-gift-format-check"};
 const roadmapTwentyPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapTwentyRoutes,roadmapTwentyPath)){
  if(roadmapTwentyPath!==url.pathname)return Response.redirect(url.origin+roadmapTwentyPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapTwentyRoutes[roadmapTwentyPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-twenty-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapTwentyPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapTwentyPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-twenty-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-fifteen routes: independent assets, never legacy shard writes.
 const roadmapFifteenRoutes={"/es/guias/perfumes-diarios-menos-50-envio-revisar-lista":"everyday-perfume-delivered-under-50-shortlist-check","/es/guias/comprar-perfume-sin-probar-lista-sku-exacto":"blind-buy-perfume-exact-sku-checklist","/es/guias/perfume-oficina-frente-noche-revisar-contexto":"office-vs-evening-perfume-setting-checklist","/es/guias/perfume-tiempo-calido-frio-revisar-lista":"warm-vs-cool-weather-perfume-shortlist-check","/es/guias/citrico-fresco-frente-amaderado-ambar-revisar-etiquetas":"fresh-citrus-vs-woody-amber-perfume-label-check"};
 const roadmapFifteenPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapFifteenRoutes,roadmapFifteenPath)){
  if(roadmapFifteenPath!==url.pathname)return Response.redirect(url.origin+roadmapFifteenPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapFifteenRoutes[roadmapFifteenPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-fifteen-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapFifteenPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapFifteenPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-fifteen-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-ten routes: independent assets, never legacy shard writes.
 const roadmapTenRoutes={"/es/guias/obsession-frente-a-escape-edt-hombre":"obsession-vs-escape-mens-edt","/es/guias/curve-frente-a-curve-crush-mujer-3-4-oz":"curve-vs-curve-crush-womens-3-4-oz","/es/guias/green-tea-frente-a-white-tea-formatos":"green-tea-vs-white-tea-format-check","/es/guias/perry-ellis-360-frente-a-360-red-edt-hombre":"perry-ellis-360-vs-360-red-mens-edt","/es/guias/nautica-blue-frente-a-voyage-3-4-oz":"nautica-blue-vs-voyage-3-4-oz"};
 const roadmapTenPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapTenRoutes,roadmapTenPath)){
  if(roadmapTenPath!==url.pathname)return Response.redirect(url.origin+roadmapTenPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapTenRoutes[roadmapTenPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-ten-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapTenPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapTenPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-ten-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only roadmap-five routes: independent assets, never legacy shard writes.
 const roadmapFiveRoutes={"/es/guias/ck-one-frente-a-ck-be":"ck-one-vs-ck-be","/es/guias/cool-water-frente-a-nautica-voyage":"cool-water-vs-nautica-voyage","/es/guias/joop-homme-frente-a-4711":"joop-homme-vs-4711","/es/guias/tommy-girl-frente-a-amor-amor":"tommy-girl-vs-amor-amor","/es/guias/splendor-frente-a-arden-beauty":"splendor-vs-arden-beauty"};
 const roadmapFivePath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(roadmapFiveRoutes,roadmapFivePath)){
  if(roadmapFivePath!==url.pathname)return Response.redirect(url.origin+roadmapFivePath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=roadmapFiveRoutes[roadmapFivePath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-roadmap-five-guide="v1"')||!html.includes('data-spanish-guide-path="'+roadmapFivePath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+roadmapFivePath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'roadmap-five-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only comparison-release routes: independent assets, never legacy shard writes.
 const comparisonReleaseRoutes={"/es/guias/splendor-4-2-oz-frente-arden-beauty-3-3-oz-elegir":"splendor-4-2-oz-vs-arden-beauty-3-3-oz-buying-choice","/es/guias/cool-water-4-2-oz-frente-perry-ellis-reserve-3-4-oz-menos-50":"cool-water-4-2-oz-vs-perry-ellis-reserve-3-4-oz-under-50","/es/guias/tommy-girl-1-oz-frente-amor-amor-1-7-oz-regalo-frasco":"tommy-girl-1-oz-vs-amor-amor-1-7-oz-small-bottle-gift","/es/guias/4711-6-8-oz-frente-joop-2-5-oz-presupuesto":"4711-6-8-oz-vs-joop-2-5-oz-buying-budget","/es/guias/curve-crush-1-6-oz-frente-claiborne-sport-3-4-oz-formato":"curve-crush-1-6-oz-vs-claiborne-sport-3-4-oz-format","/es/guias/tommy-girl-1-oz-frente-splendor-4-2-oz-regalo":"tommy-girl-1-oz-vs-splendor-4-2-oz-gift-choice"};
 const comparisonReleasePath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(comparisonReleaseRoutes,comparisonReleasePath)){
  if(comparisonReleasePath!==url.pathname)return Response.redirect(url.origin+comparisonReleasePath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=comparisonReleaseRoutes[comparisonReleasePath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-comparison-release-guide="v1"')||!html.includes('data-spanish-guide-path="'+comparisonReleasePath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+comparisonReleasePath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'comparison-release-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 // New-only buyer-intent routes: independent assets, never legacy shard writes.
 const buyerIntentRoutes={"/es/guias/ck-be-6-6-oz-frente-claiborne-sport-3-4-oz-presupuesto":"ck-be-6-6-oz-vs-claiborne-sport-3-4-oz-budget","/es/guias/ck-be-6-6-oz-dos-skus-antes-de-pagar":"ck-be-6-6-oz-two-skus-before-checkout"};
 const buyerPath=url.pathname.replace(/\/+$/,'');
 if(Object.prototype.hasOwnProperty.call(buyerIntentRoutes,buyerPath)){
  if(buyerPath!==url.pathname)return Response.redirect(url.origin+buyerPath+url.search,301);
  const unavailable=()=>new Response(request.method==='HEAD'?null:'Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  try{
   const slug=buyerIntentRoutes[buyerPath],page=await fetcher(new Request(new URL('/guide-content-es/'+slug+'.html',url),{method:'GET'}));
   if(page.status!==200||!(page.headers.get('content-type')||'').includes('text/html'))return unavailable();
   let html=await page.text();
   if(html.length>1000000||!html.includes('data-buyer-intent-guide="v1"')||!html.includes('data-spanish-guide-path="'+buyerPath+'"')||!html.includes('rel="canonical" href="'+SPANISH_DOMAIN+buyerPath+'"'))return unavailable();
   if(url.search)html=html.replace('content="index,follow"','content="noindex,follow"');
   return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Language':'es','Cache-Control':'no-store','X-Guide-Content':'buyer-intent-v1','X-Robots-Tag':url.search?'noindex, follow':'index, follow'}});
  }catch(_){return unavailable();}
 }
 const path=spanishPath(url.pathname.slice(3)||'/');let record;
 try{record=await spanishRecord(request,fetcher,path)}catch(_){return new Response('Contenido temporalmente no disponible.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'}})}
 if(record&&record.spanishPath&&path!==record.spanishPath)return Response.redirect(url.origin+'/es'+record.spanishPath+url.search,301);
 if(!record)return new Response(request.method==='HEAD'?null:'<!doctype html><html lang="es"><head><title>Página no encontrada | PerfumeRegistry</title><meta name="robots" content="noindex,follow"></head><body><main><h1>Página no encontrada</h1><p><a href="/es/tienda">Ver fichas activas</a> · <a href="/es/guias">Guías de compra</a></p></main></body></html>',{status:404,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, follow'}});
 // Guides are complete, immutable-at-build HTML, not a client-hydrated SPA view.
 // The same path is used by the origin Worker and separately deployed SEO wrapper.
 if(record.englishPath==='/guides'||record.englishPath?.startsWith('/guides/')){
  const slug=record.englishPath==='/guides'?'index':record.englishPath.slice(8);
  const unavailable=()=>new Response('Guía temporalmente no disponible.',{status:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  if(!/^[a-z0-9-]+$/.test(slug))return unavailable();
  let page,html;try{
   page=await fetcher(new Request(new URL('/guide-content-es/'+(slug==='index'?'':slug),request.url),{method:'GET'}));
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
 const collectionView=record.englishPath?.startsWith('/shop')?'view-shop':record.englishPath?.startsWith('/brand/')?'view-brand':null;
 const visibleView=productPage?'view-product':collectionView||'spanishSeoContent';
 const retailerSchema=`<script type="application/ld+json" data-retailer-identity>${JSON.stringify(SPANISH_RETAILER_IDENTITY)}</script>`;
 const schema=record.schema&&record.merchantEligible!==false?`<script type="application/ld+json" data-spanish-schema>${JSON.stringify(record.schema).replace(/</g,'\\u003c')}</script>`:'';
 const head=`<title>${spanishEscape(record.title)}</title><meta name="description" content="${spanishEscape(record.description)}"><link rel="canonical" href="${spanishEscape(es)}">${spanishAlternates(path,record.englishPath)}<meta name="robots" content="${indexable?'index,follow':'noindex,follow'}"><meta property="og:title" content="${spanishEscape(record.title)}"><meta property="og:description" content="${spanishEscape(record.description)}"><meta property="og:url" content="${spanishEscape(es)}"><meta property="og:locale" content="es_US"><style>main[data-spanish-ssr] > :not(#${visibleView}):not(#spanishSeoContent):not([data-related-collections]):not([data-storefront-brands]){display:none!important}</style>${schema}${retailerSchema}`;
 const rewriter=new HTMLRewriter().on('html',{element(el){el.setAttribute('lang','es')}}).on('body',{element(el){el.setAttribute('data-ssr-route','');el.prepend('<p id="spanishNotice" lang="es" style="margin:0;padding:8px 16px;background:#fff7e2;text-align:center;font-size:12px">El contenido traducido automáticamente puede contener errores. Algunas opciones de pago pueden permanecer en inglés.</p>',{html:true})}}).on('#spanishNotice',{element(el){el.removeAttribute('hidden')}}).on('#siteBrandDirectory',remove()).on('title',remove()).on('meta[name="description"]',remove()).on('meta[name="robots"]',remove()).on('meta[property^="og:"]',remove()).on('link[rel="canonical"]',remove()).on('link[rel="alternate"][hreflang]',removeOurAlternates()).on('script[type="application/ld+json"]',remove()).on('head',{element(el){el.append(head,{html:true})}}).on('main',{element(el){el.setAttribute('data-spanish-ssr','');if(!productPage){const content=`<section id="spanishSeoContent" class="wrap collection-after" lang="es">${collectionView?record.html.replace(/<h1\b/g,'<h2').replace(/<\/h1>/g,'</h2>'):record.html}</section>`;if(collectionView)el.append(content,{html:true});else el.prepend(content,{html:true});}}});
 if(path==='/')rewriter.on('#view-home #homeNewsletter',remove());
 if(collectionView)rewriter.on('#'+collectionView,{element(el){el.removeAttribute('hidden');el.removeAttribute('inert');el.removeAttribute('aria-hidden');}}).on(collectionView==='view-shop'?'#shopTitle':'#brandHeroWrap',{element(el){const title=record.title.replace(/\s*\|.*$/,'');if(collectionView==='view-shop'){el.tagName='h1';el.setInnerContent(title);}else el.setInnerContent('<h1>'+spanishEscape(title)+'</h1>',{html:true});}});
 // Demote original shell titles, including hidden views; inserted Spanish
 // content owns its H1. PDPs reuse the existing #pdName instead of insertion.
 rewriter.on('h1, [data-page-title]',{element(el){el.tagName='h2';el.setAttribute('data-page-title','');}})
  .on('header h1',{element(el){el.tagName='span';}});
 if(collectionView==='view-shop')rewriter.on('#shopTitle',{element(el){el.tagName='h1';}});
 if(productPage)rewriter.on('#pdName',{element(el){el.tagName='h1';}});
  // Localize visible navigation without changing cart/checkout behavior or public brand names.
  const chrome={"header .main-links a[href='/shop']":'Ver todo',"header .main-links a[href='/shop/mens-cologne']":'Colonias para hombre',"header .main-links a[href='/shop/womens-perfume']":'Perfumes para mujer',"header .main-links a[href='/shop/gift-sets']":'Sets de regalo',"header .main-links a[href='/guides']":'Guías de fragancias',"header .main-links a[href='/about-us']":'Quiénes somos','.skip-link':'Ir al contenido','#announceText':'Solo enviamos dentro de EE. UU. · Envío estándar gratis en pedidos de $50+','#searchToggle .visually-hidden':'Buscar productos','#wishToggle .visually-hidden':'Favoritos','#cartToggle .visually-hidden':'Bolsa de compra'};
  for(const [selector,text] of Object.entries(chrome))rewriter.on(selector,{element(el){el.setInnerContent(text)}});
  const navPaths={'/discover/concentration-edp':'/es/descubrir/concentration-edp','/discover/price-under-25':'/es/descubrir/price-under-25','/':'/es','/shop':'/es/tienda','/shop/mens-cologne':'/es/tienda/colonias-para-hombre','/shop/womens-perfume':'/es/tienda/perfumes-para-mujer','/shop/gift-sets':'/es/tienda/sets-de-regalo','/guides':'/es/guias','/about-us':'/es/sobre-nosotros','/shop/unisex-fragrances':'/es/tienda/fragancias-unisex','/shipping-and-returns':'/es/envios-y-devoluciones','/track-order':'/es/seguimiento-de-pedido','/faq':'/es/preguntas-frecuentes','/privacy':'/es/privacidad','/terms':'/es/terminos','/wishlist':'/es/favoritos'};
  const footerGuidePaths={'/guides/edt-vs-edp-vs-parfum':'/es/guias/edt-frente-a-edp-vs-parfum','/guides/top-10-long-lasting-summer-colognes-men':'/es/guias/10-colonias-duraderas-de-verano-para-hombre','/guides/best-beginner-fragrances-for-men':'/es/guias/mejores-fragancias-para-principiantes-hombre','/guides/perfume-vs-cologne':'/es/guias/perfume-vs-cologne-vs-eau-de-toilette','/guides/how-to-spot-fake-perfume':'/es/guias/como-detectar-perfumes-falsos'};
  // Only use route-map-backed Spanish paths; unknown chrome destinations stay unchanged.
  rewriter.on('header a[href], footer a[href], #mobileBottomNav a[href]',{element(el){const href=el.getAttribute('href');if(navPaths[href])el.setAttribute('href',navPaths[href]);else if(href&&href.startsWith('/brand/'))el.setAttribute('href','/es/marca/'+href.slice(7).replace(/^mont-blanc$/,'montblanc').replace(/^dolce-and-gabbana$/,'dolce-gabbana'));else if(footerGuidePaths[href])el.setAttribute('href',footerGuidePaths[href]);else if(href==='/ai'||href==='/#creator')el.setAttribute('lang','en');}})
   .on('#navSearchInput',{element(el){el.setAttribute('placeholder','Buscar marcas o fragancias… (pulsa Intro)');el.setAttribute('aria-label','Buscar productos');}})
   .on('#searchToggle',{element(el){el.setAttribute('aria-label','Abrir búsqueda')}})
   .on('#wishToggle',{element(el){el.setAttribute('aria-label','Abrir favoritos')}})
   .on('#cartToggle',{element(el){el.setAttribute('aria-label','Abrir bolsa de compra')}});
 // Cycle27: shared shell chrome is visible on brands and category pages too.
 const chromeText={"EDT, EDP and Parfum":"EDT, EDP y Parfum","Help & Information":"Ayuda e información","AI Resources":"Recursos de IA","Creator Program":"Programa de creadores","Eau de Parfum fragrances":"Fragancias Eau de Parfum","Fragrances under $25":"Fragancias de menos de 25 USD",
  "Read reviews on Trustpilot":"Lee reseñas en Trustpilot",
  "Home": "Inicio",
  "Search": "Búsqueda",
  "Bag": "Bolsa",
  "Shop All": "Ver todo",
  "Men's Cologne": "Colonias para hombre",
  "Women's Perfume": "Perfumes para mujer",
  "Gift Sets": "Sets de regalo",
  "Fragrance Guides": "Guías de fragancias",
  "About Us": "Sobre nosotros",
  "English": "Inglés",
  "Language / Idioma": "Idioma",
  "Search products": "Buscar productos",
  "Wishlist": "Favoritos",
  "Shopping bag": "Bolsa de compras",
  "Shop by Category": "Tienda por categoría",
  "Men's Colognes": "Colonias de hombres",
  "Women's Perfumes": "Perfumes femeninos",
  "All Fragrances": "Todas las fragancias",
  "Popular Brands": "Marcas populares",
  "Versace Colognes": "Versace Colonias",
  "Tom Ford Fragrances": "Fragancias Tom Ford",
  "Creed Perfumes": "Perfumes de Creed",
  "YSL Fragrances": "YSL Fragancias",
  "Dior Perfumes": "Perfumes de Dior",
  "Paco Rabanne Colognes": "Paco Rabanne Colonias",
  "Buying Guides": "Guías de compra",
  "Best Summer Colognes": "Las mejores Colonias de Verano",
  "Choosing Your First Fragrance": "Cómo elegir tu primera fragancia",
  "Perfume vs Cologne": "Perfume y colonia",
  "How to Spot Fake Perfume": "Cómo encontrar a Fake Perfume",
  "All Buying Guides": "Todas las guías de compra",
  "Customer Service": "Servicio al Cliente",
  "Customer Service:": "Atención al cliente:",
  "Shipping & Returns": "Envíos y devoluciones",
  "Track Your Order": "Seguimiento de su orden",
  "Track Order": "Rastrear pedido",
  "FAQ": "Preguntas frecuentes",
  "About PerfumeRegistry": "Acerca de PerfumeRegistry",
  "Privacy Policy": "Política de privacidad",
  "Terms of Service": "Términos de servicio",
  "🤖 AI Resources (llms.txt, ARD)": "🤖 Recursos para IA (llms.txt, ARD)",
  "🎬 Creator Program ($25 Voucher)": "Programa creador ($25 Voucher)",
  "Shop": "Tienda",
  "Men's": "Hombres",
  "Women's": "Mujeres",
  "Top Brands": "Marcas destacadas",
  "Help": "Ayuda",
  "Legal": "Legal",
  "About": "Acerca de",
  "Privacy": "Privacidad",
  "Terms": "Términos",
  "Contact": "Contacto",
  "All rights reserved.": "Todos los derechos reservados.",
  "Hannah Khatri, Customer Specialist": "Hannah Khatri, especialista en atención al cliente",
  "24/7 Email · Mon-Fri 9am-6pm EST Phone": "Correo las 24 horas · Teléfono de lunes a viernes, de 9:00 a 18:00 EST"
};
 let chromeBuffer='';
 rewriter.on('header, footer, #mobileBottomNav',{text(chunk){
  chromeBuffer+=chunk.text;
  if(!chunk.lastInTextNode){chunk.replace('');return;}
  const source=chromeBuffer;chromeBuffer='';
  const key=source.replace(/&amp;/g,'&').replace(/&nbsp;|&#160;/g,' ').replace(/\s+/g,' ').trim();
  let value=chromeText[key];
  if(!value&&/24\/7 Email|Customer Specialist|All rights reserved\./.test(key))value=key.replace('Customer Service:','Atención al cliente:').replace('Hannah Khatri, Customer Specialist',chromeText['Hannah Khatri, Customer Specialist']).replace('24/7 Email · Mon-Fri 9am-6pm EST Phone',chromeText['24/7 Email · Mon-Fri 9am-6pm EST Phone']).replace('All rights reserved.','Todos los derechos reservados.');
  // Unchanged text chunks contain raw HTML entities; preserve them without double escaping.
  if(value)chunk.replace(value);else chunk.replace(source,{html:true});
 }})
  .on('header nav[aria-label]',{element(el){el.setAttribute('aria-label','Navegación principal');}})
  .on('#siteLanguage',{element(el){el.setAttribute('aria-label','Idioma');}})
  .on('header a[aria-label="PerfumeRegistry Home"]',{element(el){el.setAttribute('aria-label','Inicio de PerfumeRegistry');}})
  .on('footer a[href="/#creator"]',{element(el){el.setAttribute('aria-label','Programa de creadores (en inglés)');}});
 const sharedAria={'Close shopping bag':'Cerrar bolsa de compra','Shopping bag':'Bolsa de compra','Shop all products':'Ver todos los productos','Open search':'Abrir búsqueda','Open shopping bag':'Abrir bolsa de compra','View wishlist':'Ver favoritos','Home page':'Inicio','Mobile primary':'Navegación móvil principal','Close image lightbox':'Cerrar imagen ampliada','Back to top':'Volver arriba'};
 rewriter.on('[aria-label]',{element(el){const label=sharedAria[el.getAttribute('aria-label')];if(label)el.setAttribute('aria-label',label);}})
  .on('#cookieBanner p',{element(el){el.setInnerContent('Usamos cookies para la bolsa, favoritos y funciones básicas del sitio. Consulta nuestra <a href="/es/privacidad">política de privacidad</a>.',{html:true});}})
  .on('#cookieDecline',{element(el){el.setInnerContent('Solo esenciales');}})
  .on('#cookieAccept',{element(el){el.setInnerContent('Aceptar todas');}})
  .on('#backToTop .visually-hidden',{element(el){el.setInnerContent('Volver arriba');}})
  .on('#lightbox .visually-hidden',{element(el){el.setInnerContent('Cerrar');}})
  .on('#stickyCtaBtn',{element(el){el.setInnerContent('Añadir a la bolsa');}})
  .on('.store-about-summary',{element(el){el.setInnerContent('<div><h2>Comprar fragancias en PerfumeRegistry</h2><p>Compara la versión, el tamaño, el precio y el estado del embalaje en cada ficha. Consulta las condiciones actuales de envío y las devoluciones de artículos sin abrir antes de pedir.</p><p><a href="/es/tienda">Ver fragancias</a> · <a href="/es/envios-y-devoluciones">Envíos y devoluciones</a></p></div>',{html:true});}});
 if(productPage){
  const p=record.schema,details=record.product||{},title=(record.html.match(/<h1>([\s\S]*?)<\/h1>/)||[])[1]||spanishEscape(p.name);
  const categories={mens:'mens-cologne',womens:'womens-perfume',unisex:'unisex-fragrances','gift-sets':'gift-sets'};
  const categoryLabels={mens:'Colonias para hombre',womens:'Perfumes para mujer',unisex:'Fragancias unisex','gift-sets':'Sets de regalo'};
  const size=[details.size,details.type].filter(Boolean).join(' · ');
  const labels={'#pdAddBtn':'Añadir a la bolsa','#pdBuyNowBtn':'Comprar ahora','#view-product .accordion-item > summary':'Descripción del producto','#pdRelatedSection h2':'También te puede gustar','#view-product .trust-inline':'✓ Fragancias auténticas · Envío gratis desde $50 · Devoluciones de artículos sin abrir en 30 días'};
  for(const [selector,text] of Object.entries(labels))rewriter.on(selector,{element(el){el.setInnerContent(text)}});
  rewriter.on('#pdTrustSignals .product-trust-signals > div:first-child > span',{element(el){el.setInnerContent('Compra segura')}});
  rewriter.on('#pdTrustSignals',{text(chunk){chunk.replace(chunk.text.replace('Guaranteed Safe & Secure Checkout','Compra segura').replace('Authentic Designer Fragrances','Fragancias auténticas de diseñador').replace('Free US Shipping $50+','Envío gratis en EE. UU. $50+').replace('30-Day Return','Devoluciones en 30 días'))}});
  const aria={'#pdQtyMinus':'Reducir cantidad','#pdQtyPlus':'Aumentar cantidad','#pdWishlistBtn':'Añadir a favoritos','#pdFullscreenBtn':'Ver imagen a pantalla completa'};
  for(const [selector,label] of Object.entries(aria))rewriter.on(selector,{element(el){el.setAttribute('aria-label',label)}});
  rewriter.on('#view-product .visually-hidden',{element(el){el.setInnerContent('Opciones del producto')}})
   .on('#pdUnitValue',remove())
   .on('#pdPrice',{element(el){if(details.unitValueHtml)el.after(details.unitValueHtml,{html:true});}})
   .on('#pdCondition, #pdFaqAccordion',remove())
   .on('#pdSize',{element(el){if(details.condition)el.after('<p id="pdCondition">'+spanishEscape(details.condition)+'</p>',{html:true})}})
   .on('#pdRelatedSection',{element(el){const faq=details.faq||[];el.before('<section id="pdFaqAccordion"><h2>Preguntas frecuentes</h2>'+faq.map(([q,a])=>'<details><summary>'+spanishEscape(q)+'</summary><p>'+spanishEscape(a)+'</p></details>').join('')+'</section>',{html:true})}});

  rewriter.on('main > section[data-view]',{element(el){if(el.getAttribute('data-view')==='product'){el.removeAttribute('hidden');el.removeAttribute('inert');el.removeAttribute('aria-hidden');}else{el.setAttribute('hidden','');el.setAttribute('inert','');el.setAttribute('aria-hidden','true');}}})
   .on('#pdName',{element(el){el.setInnerContent(title,{html:true});}})
   .on('#pdBrand',{element(el){el.setInnerContent(p.brand?.name||'PerfumeRegistry');}})
   .on('#pdSize',{element(el){el.setInnerContent(size);el.setAttribute('style','color:#b8935a;font-weight:600');}})
   .on('#pdPrice',{element(el){el.setInnerContent('$'+p.offers.price);}})
   .on('#pdAvailability',{element(el){el.remove();}})
   .on('#pdPrice',{element(el){el.after('<p id="pdAvailability">'+spanishEscape(details.availabilityText||'Disponibilidad no verificada. Confirma la disponibilidad antes de pedir.')+'</p>',{html:true});}})
   .on('#pdBreadcrumb',{element(el){el.setInnerContent(`<a href="/es/">Inicio</a> / <a href="/es/tienda">${categoryLabels[details.category]||'Tienda'}</a> / ${spanishEscape(p.name)}`,{html:true});}})
   .on('script[src="/assets/config.js"]',{element(el){el.setAttribute('src','/assets/config-product.js');}}).on('[data-product-discovery]',remove()).on('#pdDesc',{element(el){if(details.discoveryHtml)el.after(details.discoveryHtml,{html:true});el.setInnerContent(`<span class="pd-description-body" lang="es">${spanishEscape(p.description)}</span>`,{html:true});if(record.editorialReference)el.after(`<p id="pdEditorialSource"><a href="${spanishEscape(record.editorialReference.sourceUrl)}">${spanishEscape(record.editorialReference.sourceLabel)}</a></p>`,{html:true});}})
   .on('#pdImage',{element(el){if(typeof p.image==='string'){el.replace('<img id="pdImage" src="'+spanishEscape(p.image)+'" alt="'+spanishEscape(details.imageAlt||p.name)+'" width="500" height="500" loading="eager" fetchpriority="high">',{html:true});return;}else {el.replace('<p id="pdImage">Foto del producto no disponible</p>',{html:true});return;}el.setAttribute('alt',details.imageAlt||p.name);}});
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
