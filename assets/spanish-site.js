/* Reversible, offline-generated UI text. Does not translate product data or values. */
(function(){
 'use strict';
 const select=document.getElementById('siteLanguage');if(!select)return;
 // Leave the existing French route behavior untouched.
 if(/^\/fr(?:\/|$)/.test(location.pathname)){if(select.parentElement)select.parentElement.hidden=true;return;}
 const key='perfumeregistry_language';const textOriginals=new WeakMap(),attrOriginals=new WeakMap();
 let dictionary=null,reverse=null,loading=null,queued=false;
 const exclude='script,style,svg,textarea,iframe,[data-no-translation],[itemprop="addressCountry"],.pd-description-body';
 // Keep rendered metadata aligned with the language-specific URL during SPA navigation.
 const priorSEO=window.updateRouteSEO,shards=new Map();let seoVersion=0,seoExpected=null;
 function seoShard(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0').slice(0,2)}
 function seoData(path){const id=seoShard(path);if(!shards.has(id))shards.set(id,fetch('/assets/spanish-seo/'+id+'.json').then(r=>{if(!r.ok)throw Error('SEO data unavailable');return r.json()}).catch(()=>{shards.delete(id);return null}));return shards.get(id)}
 function seoLink(rel,lang,href){const el=document.createElement('link');el.rel=rel;if(lang)el.hreflang=lang;el.href=href;document.head.appendChild(el)}
 function updateLocalizedSEO(input){
  seoExpected=null;const seq=++seoVersion,path=(String(input||location.pathname).split('?')[0].replace(/\/+$/,'')||'/'),es=/^\/es(?:\/|$)/.test(path),en=es&&window.spanishRouteToEnglish?window.spanishRouteToEnglish(path):es?(path.slice(3)||'/'):path;
  if(/^\/fr(?:\/|$)/.test(en)){if(typeof priorSEO==='function')return priorSEO.apply(this,arguments);return}
  if(!es&&typeof priorSEO==='function')priorSEO.apply(this,arguments);
  document.querySelectorAll('link[rel="alternate"][hreflang="en"],link[rel="alternate"][hreflang="es"],link[rel="alternate"][hreflang="x-default"]').forEach(el=>el.remove());
  document.querySelectorAll('script[data-spanish-schema]').forEach(el=>el.remove());
  if(es){let canonical=document.querySelector('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical)}canonical.href='https://www.perfumeregistry.com'+(window.englishRouteToSpanish?window.englishRouteToSpanish(en):'/es'+(en==='/'?'':en));}
  seoData(en).then(data=>{
   if(!window.document||!document.head||seq!==seoVersion||!data||!Object.prototype.hasOwnProperty.call(data,en))return;const r=data[en];
   if(r.index){const base='https://www.perfumeregistry.com';const english=r.englishPath||en,spanish=r.spanishPath||en;seoLink('alternate','en',base+(english==='/'?'/':english));seoLink('alternate','es',base+'/es'+(spanish==='/'?'':spanish));seoLink('alternate','x-default',base+(english==='/'?'/':english));}
   if(es){seoExpected={path:location.pathname,title:r.title,canonical:'https://www.perfumeregistry.com/es'+((r.spanishPath||en)==='/'?'':(r.spanishPath||en))};if(document.title!==r.title)document.title=r.title;let robots=document.querySelector('meta[name="robots"]');if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.appendChild(robots)}robots.content=(r.index&&!location.search?'index,follow':'noindex,follow')+(en.startsWith('/brand/')?',max-image-preview:large':'');for(const [prop,value] of [['og:title',r.title],['og:description',r.description],['og:url','https://www.perfumeregistry.com/es'+((r.spanishPath||en)==='/'?'':(r.spanishPath||en))]]){let el=document.querySelector('meta[property="'+prop+'"]');if(el)el.content=value}let meta=document.querySelector('meta[name="description"]');if(!meta){meta=document.createElement('meta');meta.name='description';document.head.appendChild(meta)}meta.content=r.description;if(r.schema){const schema=document.createElement('script');schema.type='application/ld+json';schema.setAttribute('data-spanish-schema','');const value=JSON.parse(JSON.stringify(r.schema));if(en.startsWith('/brand/')&&Array.isArray(value['@graph']))value['@graph']=value['@graph'].filter(node=>!(document.getElementById('ldBrandFaq')&&node['@type']==='FAQPage')&&!(document.getElementById('ldCollectionPage')&&['CollectionPage','ItemList','BreadcrumbList'].includes(node['@type'])));schema.textContent=JSON.stringify(value);document.head.appendChild(schema)}}
  });
 }
 // Product renderers also write English titles asynchronously; keep the
 // Spanish metadata stable without intercepting English or French pages.
 new MutationObserver(()=>{if(!seoExpected||location.pathname!==seoExpected.path)return;const c=document.querySelector('link[rel="canonical"]');if(document.title!==seoExpected.title)document.title=seoExpected.title;if(c&&c.href!==seoExpected.canonical)c.href=seoExpected.canonical;}).observe(document.head,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['href']});
 window.updateRouteSEO=updateLocalizedSEO;
 if(/^\/es(?:\/|$)/.test(location.pathname))window.updateRouteSEO(location.pathname);
 function translated(value,parent){
  if(!dictionary)return null;let result=dictionary[value.trim()];
  if(parent){const text=value.trim();let match;
   if(parent.closest('#categoryGrid .count,#categorySsrGrid .count')&&(match=text.match(/^([\d,]+) catalog listings$/)))result=match[1]+' fichas del catálogo';
   if(parent.closest('.note-pill')){const notes={vanilla:'Vainilla',amber:'Ámbar',rose:'Rosa',citrus:'Cítricos/fresco',woody:'Amaderado',floral:'Floral',leather:'Cuero',spicy:'Especiado',sweet:'Dulce/gourmand'};const pill=parent.closest('.note-pill'),id=pill.getAttribute('data-note');if(notes[id])result=(text.match(/^\S+\s+/)||[''])[0]+notes[id];}
   if((match=text.match(/^🎉 Thank you! Order #(.+) placed successfully\.$/)))result=`🎉 ¡Gracias! El pedido #${match[1]} se realizó correctamente.`;
   if((match=text.match(/^You're (.+) away from FREE Shipping 🚚$/)))result=`Te faltan ${match[1]} para el envío GRATIS 🚚`;
   if((match=text.match(/^✓ (.+) applied$/)))result=`✓ ${dictionary[match[1]]||match[1]} aplicado`;
   if((match=text.match(/^Notice: (.+)$/)))result=`Aviso: ${dictionary[match[1]]||'Usa PayPal a continuación.'}`;
   if(parent.id==='stripe-submit-btn'&&(match=text.match(/^Complete Order \((.+)\)$/)))result=`Completar pedido (${match[1]})`;
   if(parent.closest('#pdFaqAccordion')){
    if((match=text.match(/^Is (.+) by (.+) 100% authentic at PerfumeRegistry\?$/)))result=`¿Es ${match[1]} de ${match[2]} 100% auténtico en PerfumeRegistry?`;
    else if((match=text.match(/^Is (.+) 100% authentic at PerfumeRegistry\?$/)))result=`¿Es ${match[1]} auténtico en PerfumeRegistry?`;
    else if((match=text.match(/^How long does (.+) last on skin\?$/)))result=`¿Cuánto tiempo dura ${match[1]} en la piel?`;
    else if((match=text.match(/^How should I store my (.+) bottle to preserve it\?$/)))result=`¿Cómo debo guardar mi frasco de ${match[1]} para conservarlo?`;
    else if((match=text.match(/^Do you offer free shipping on (.+)\?$/)))result=`¿Ofrecen envío gratis para ${match[1]}?`;
    else if((match=text.match(/^Longevity depends on the concentration( \(.+\))? and your skin chemistry\. For maximum performance, apply an unscented moisturizer to your pulse points \(neck, wrists, inner elbows\) before spraying\.$/)))result=`La duración depende de la concentración${match[1]||''} y de la química de tu piel. Para un mejor rendimiento, aplica una crema hidratante sin perfume en los puntos de pulso (cuello, muñecas y parte interior de los codos) antes de rociar.`;
   }
   if((parent.id==='resultCount'||parent.id==='brandResultCount')&&(match=text.match(/^([\d,]+) results?$/)))result=`${match[1]} ${text.endsWith(' results')?'resultados':'resultado'}`;
  }
  if(!result||result===value.trim())return null;
  return (value.match(/^\s*/)||[''])[0]+result+(value.match(/\s*$/)||[''])[0];
 }
 function visitText(node){
  const parent=node.parentElement;if(!parent||parent.closest(exclude))return;
  if(parent.closest('.p-card')&&!parent.closest('button'))return;
  if(parent.closest('#drawerItems h4,#drawerItems .lb,#drawerItems .line-variant'))return;
  const current=node.nodeValue;let saved=textOriginals.get(node);
  if(!saved||(current!==saved.en&&current!==saved.es)){
   const es=translated(current,parent),en=(reverse&&reverse[current.trim()])||(parent.closest('#categoryGrid .count,#categorySsrGrid .count')&&/^([\d,]+) fichas del catálogo$/.test(current.trim())?current.trim().replace(' fichas del catálogo',' catalog listings'):null);if(!es&&!en){textOriginals.delete(node);return;}
   saved=es?{en:current,es}:{en,es:current};textOriginals.set(node,saved);
  }
  const next=select.value==='es'?saved.es:saved.en;if(current!==next)node.nodeValue=next;
 }
 function visitAttribute(el,attribute){
  if(el.closest(exclude)||el.closest('.p-card'))return;
  const current=el.getAttribute(attribute);if(current===null)return;
  let originals=attrOriginals.get(el);if(!originals){originals={};attrOriginals.set(el,originals);}
  let saved=originals[attribute];
  if(!saved||(current!==saved.en&&current!==saved.es)){
   const es=translated(current),en=reverse&&reverse[current.trim()];if(!es&&!en){delete originals[attribute];return;}
   saved=es?{en:current,es}:{en,es:current};originals[attribute]=saved;
  }
  const next=select.value==='es'?saved.es:saved.en;if(current!==next)el.setAttribute(attribute,next);
 }
 function scan(){queued=false;if(!document.body)return;
  // Keep actual links (including open-in-new-tab) aligned with the selected language.
  document.querySelectorAll('a[href^="/"]').forEach(a=>{const href=a.getAttribute('href');if(!href||href.startsWith('//'))return;const parts=href.match(/^([^?#]*)([?#].*)?$/);if(!parts)return;const p=parts[1],suffix=parts[2]||'';if(/^\/(?:es\/productos|products)\/(?:null|undefined)(?:\/|$)/i.test(p)){a.removeAttribute('href');return;}if(select.value==='es'&&window.englishRouteToSpanish)a.setAttribute('href',window.englishRouteToSpanish(p)+suffix);else if(select.value==='en'&&window.spanishRouteToEnglish&&/^\/es(?:\/|$)/.test(p))a.setAttribute('href',window.spanishRouteToEnglish(p)+suffix);});if((dictionary||select.value==='en')&&!(window.preserveInitialSSR&&window.preserveInitialSSR())){const ssr=document.getElementById('spanishSeoContent');if(ssr)ssr.remove();const main=document.querySelector('main[data-spanish-ssr]');if(main)main.removeAttribute('data-spanish-ssr')}const walker=document.createTreeWalker(document.body,4);let node;while((node=walker.nextNode()))visitText(node);document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el=>{visitAttribute(el,'placeholder');visitAttribute(el,'aria-label');visitAttribute(el,'title')});}
 function queue(){if(!queued){queued=true;setTimeout(scan,40)}}
 function load(){
  if(dictionary){queue();return;}
  if(!loading)loading=Promise.all(['/assets/spanish-ui-dictionary.json','/assets/spanish-ui-overrides.json'].map(url=>fetch(url,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Spanish text unavailable');return r.json()})))
   .then(parts=>{dictionary=Object.assign({},...parts);reverse={};for(const [en,es] of Object.entries(dictionary)){if(en!==es&&!Object.prototype.hasOwnProperty.call(dictionary,es))reverse[es]=en;}loading=null;queue();}).catch(()=>{loading=null});
 }
 function apply(){
  const es=select.value==='es';document.documentElement.lang=es?'es':'en';
  const notice=document.getElementById('spanishNotice');if(notice)notice.hidden=!/^\/es(?:\/|$)/.test(location.pathname);
  load();queue();
 }
 select.value='en';
 if(/^\/es(?:\/|$)/.test(location.pathname))select.value='es';
 select.addEventListener('change',()=>{
  const choice=select.value==='es'?'es':'en';try{localStorage.setItem(key,choice)}catch(_){}
  apply();
  if(typeof window.route==='function'){
   const isEs=/^\/es(?:\/|$)/.test(location.pathname);
   if((choice==='es')!==isEs){const en=window.spanishRouteToEnglish?window.spanishRouteToEnglish(location.pathname):location.pathname.replace(/^\/es(?=\/|$)/,'')||'/';const next=choice==='es'?(window.englishRouteToSpanish?window.englishRouteToSpanish(en):'/es'+(en==='/'?'':en)):en;history.pushState({},'',next+location.search+location.hash);window.route();}
  }
 });
 window.addEventListener('popstate',()=>{const choice=/^\/es(?:\/|$)/.test(location.pathname)?'es':'en';if(select.value!==choice){select.value=choice;select.dispatchEvent(new Event('change'))}});
 new MutationObserver(queue).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','title']});
 // Keep URL language and rendered language aligned during pushState navigation,
 // not only on reload/popstate or a language-selector change.
 const routeBeforeLanguage=window.route;
 if(typeof routeBeforeLanguage==='function'){
  window.route=function(){
   if(!/^\/fr(?:\/|$)/.test(location.pathname))select.value=/^\/es(?:\/|$)/.test(location.pathname)?'es':'en';
   const result=routeBeforeLanguage.apply(this,arguments);apply();return result;
  };
  window.handleRoute=window.route;
 }
 apply();
})();
