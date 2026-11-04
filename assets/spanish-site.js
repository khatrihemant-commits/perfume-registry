/* Reversible, offline-generated UI text. Does not translate product data or values. */
(function(){
 'use strict';
 const select=document.getElementById('siteLanguage');if(!select)return;
 const key='perfumeregistry_language';const textOriginals=new WeakMap(),attrOriginals=new WeakMap();
 let dictionary=null,loading=null,queued=false;
 const exclude='script,style,svg,textarea,select,iframe,[data-no-translation],.pd-description-body';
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
