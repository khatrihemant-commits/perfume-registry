/* Reversible, offline-generated UI text. Does not translate product data or values. */
(function(){
 'use strict';
 const select=document.getElementById('siteLanguage');if(!select)return;
 const key='perfumeregistry_language';const textOriginals=new WeakMap(),attrOriginals=new WeakMap();
 let dictionary=null,loading=null,queued=false;
 const exclude='script,style,svg,textarea,select,iframe,[data-no-translation],.pd-description-body';
 // Keep rendered metadata aligned with the language-specific URL during SPA navigation.
 const priorSEO=window.updateRouteSEO,shards=new Map();let seoVersion=0;
 function seoShard(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0').slice(0,2)}
 function seoData(path){const id=seoShard(path);if(!shards.has(id))shards.set(id,fetch('/assets/spanish-seo/'+id+'.json').then(r=>{if(!r.ok)throw Error('SEO data unavailable');return r.json()}).catch(()=>{shards.delete(id);return null}));return shards.get(id)}
 function seoLink(rel,lang,href){const el=document.createElement('link');el.rel=rel;if(lang)el.hreflang=lang;el.href=href;document.head.appendChild(el)}
 function updateLocalizedSEO(input){
  const seq=++seoVersion,path=(String(input||location.pathname).split('?')[0].replace(/\/+$/,'')||'/'),es=/^\/es(?:\/|$)/.test(path),en=es?(path.slice(3)||'/'):path;
  if(/^\/fr(?:\/|$)/.test(en)){if(typeof priorSEO==='function')return priorSEO.apply(this,arguments);return}
  if(!es&&typeof priorSEO==='function')priorSEO.apply(this,arguments);
  document.querySelectorAll('link[rel="alternate"][hreflang="en"],link[rel="alternate"][hreflang="es"]').forEach(el=>el.remove());
  document.querySelectorAll('script[data-spanish-schema]').forEach(el=>el.remove());
  if(es){let canonical=document.querySelector('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical)}canonical.href='https://www.perfumeregistry.com/es'+(en==='/'?'':en);}
  seoData(en).then(data=>{
   if(seq!==seoVersion||!data||!Object.prototype.hasOwnProperty.call(data,en))return;const r=data[en];
   if(r.index){const base='https://www.perfumeregistry.com';seoLink('alternate','en',base+(en==='/'?'/':en));seoLink('alternate','es',base+'/es'+(en==='/'?'':en));}
   if(es){document.title=r.title;let robots=document.querySelector('meta[name="robots"]');if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.appendChild(robots)}robots.content=r.index&&!location.search?'index,follow':'noindex,follow';for(const [prop,value] of [['og:title',r.title],['og:description',r.description],['og:url','https://www.perfumeregistry.com/es'+(en==='/'?'':en)]]){let el=document.querySelector('meta[property="'+prop+'"]');if(el)el.content=value}let meta=document.querySelector('meta[name="description"]');if(!meta){meta=document.createElement('meta');meta.name='description';document.head.appendChild(meta)}meta.content=r.description;if(r.schema){const schema=document.createElement('script');schema.type='application/ld+json';schema.setAttribute('data-spanish-schema','');schema.textContent=JSON.stringify(r.schema);document.head.appendChild(schema)}}
  });
 }
 window.updateRouteSEO=updateLocalizedSEO;
 if(/^\/es(?:\/|$)/.test(location.pathname))window.updateRouteSEO(location.pathname);
 function translated(value){
  if(!dictionary)return null;const result=dictionary[value.trim()];
  if(!result||result===value.trim())return null;
  return (value.match(/^\s*/)||[''])[0]+result+(value.match(/\s*$/)||[''])[0];
 }
 function visitText(node){
  const parent=node.parentElement;if(!parent||parent.closest(exclude))return;
  if(parent.closest('.p-card')&&!parent.closest('button'))return;
  const current=node.nodeValue;let saved=textOriginals.get(node);
  if(!saved||(current!==saved.en&&current!==saved.es)){
   const es=translated(current);if(!es){textOriginals.delete(node);return;}
   saved={en:current,es};textOriginals.set(node,saved);
  }
  const next=select.value==='es'?saved.es:saved.en;if(current!==next)node.nodeValue=next;
 }
 function visitAttribute(el,attribute){
  if(el.closest(exclude)||el.closest('.p-card'))return;
  const current=el.getAttribute(attribute);if(current===null)return;
  let originals=attrOriginals.get(el);if(!originals){originals={};attrOriginals.set(el,originals);}
  let saved=originals[attribute];
  if(!saved||(current!==saved.en&&current!==saved.es)){
   const es=translated(current);if(!es){delete originals[attribute];return;}
   saved={en:current,es};originals[attribute]=saved;
  }
  const next=select.value==='es'?saved.es:saved.en;if(current!==next)el.setAttribute(attribute,next);
 }
 function scan(){queued=false;if(!document.body)return;if(dictionary||select.value==='en'){const ssr=document.getElementById('spanishSeoContent');if(ssr)ssr.remove();const main=document.querySelector('main[data-spanish-ssr]');if(main)main.removeAttribute('data-spanish-ssr')}const walker=document.createTreeWalker(document.body,4);let node;while((node=walker.nextNode()))visitText(node);document.querySelectorAll('[placeholder],[aria-label]').forEach(el=>{visitAttribute(el,'placeholder');visitAttribute(el,'aria-label')});}
 function queue(){if(!queued){queued=true;setTimeout(scan,40)}}
 function load(){
  if(dictionary){queue();return;}
  if(!loading)loading=Promise.all(['/assets/spanish-ui-dictionary.json','/assets/spanish-ui-overrides.json'].map(url=>fetch(url,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Spanish text unavailable');return r.json()})))
   .then(parts=>{dictionary=Object.assign({},...parts);loading=null;queue();}).catch(()=>{loading=null});
 }
 function apply(){
  const es=select.value==='es';document.documentElement.lang=es?'es':'en';
  const notice=document.getElementById('spanishNotice');if(notice)notice.hidden=!es;
  if(es)load();else queue();
 }
 try{select.value=localStorage.getItem(key)==='es'?'es':'en'}catch(_){select.value='en'}
 if(/^\/es(?:\/|$)/.test(location.pathname))select.value='es';
 select.addEventListener('change',()=>{
  const choice=select.value==='es'?'es':'en';try{localStorage.setItem(key,choice)}catch(_){}
  apply();
  if(typeof window.route==='function'){
   const isEs=/^\/es(?:\/|$)/.test(location.pathname);
   if((choice==='es')!==isEs){const en=location.pathname.replace(/^\/es(?=\/|$)/,'')||'/';const next=choice==='es'?'/es'+(en==='/'?'':en):en;history.pushState({},'',next+location.search+location.hash);window.route();}
  }
 });
 window.addEventListener('popstate',()=>{const choice=/^\/es(?:\/|$)/.test(location.pathname)?'es':'en';if(select.value!==choice){select.value=choice;select.dispatchEvent(new Event('change'))}});
 new MutationObserver(queue).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder']});
 apply();
})();
