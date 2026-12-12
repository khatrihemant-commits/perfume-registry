/* Source-hash-checked catalog translations; never alters prices or checkout. */
(function(){
 'use strict';
 const select=document.getElementById('siteLanguage'),description=document.getElementById('pdDesc');
 if(!select||!description||typeof window.renderProductDetail!=='function')return;
 const render=window.renderProductDetail;let product=null,version=0,catalogPromise=null,originalBody=null,originalHTML='',originalTitle='',originalSize='',breadcrumbNode=null,breadcrumbOriginal='';const cardOriginals=new WeakMap();let cardQueued=false;
 function find(key){const s=window.state||{};return (s.bySlug&&s.bySlug[key])||(s.byId&&s.byId[key])||(window.ALL_PRODUCTS||s.all||[]).find(p=>String(p.slug)===String(key)||String(p.id)===String(key))||null}
 function catalog(){if(!catalogPromise)catalogPromise=fetch('/assets/spanish-catalog-progress.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Spanish catalog unavailable');return r.json()}).catch(()=>{catalogPromise=null;return null});return catalogPromise}
 function updateCards(){
  cardQueued=false;
  document.querySelectorAll('.p-card[data-id],#drawerItems .line-item').forEach(card=>{
   const p=find(card.getAttribute('data-id')||card.querySelector('[data-id]')?.getAttribute('data-id'));if(!p||!p.type||!window.SpanishProductTitle)return;
   for(const [node,kind] of [[card.querySelector('.body h4,h4'),'title'],[card.querySelector('.psize,.line-variant'),'type']]){
    if(!node)return;let state=cardOriginals.get(node);if(!state||state.id!==String(p.id)){state={id:String(p.id),original:node.textContent};cardOriginals.set(node,state);}
    const value=select.value==='es'?(kind==='title'?window.SpanishProductTitle.title(state.original,p.type):window.SpanishProductTitle.type(state.original)):state.original;
    if(node.textContent!==value)node.textContent=value;
   }
  });
 }
 function queueCards(){if(!cardQueued){cardQueued=true;setTimeout(updateCards,80)}}
 function captureBreadcrumb(){
  const breadcrumb=document.getElementById('pdBreadcrumb');breadcrumbNode=null;breadcrumbOriginal='';
  if(!breadcrumb||!product||!product.name)return;
  for(const node of breadcrumb.childNodes){if(node.nodeType===3&&node.nodeValue.includes(product.name)){breadcrumbNode=node;breadcrumbOriginal=node.nodeValue;}}
 }
 function updateTitle(){
  if(breadcrumbNode&&breadcrumbNode.isConnected&&product&&product.name){
   const translated=select.value==='es'&&window.SpanishProductTitle?window.SpanishProductTitle.title(product.name,product.type):product.name;
   const value=breadcrumbOriginal.replace(product.name,translated);if(breadcrumbNode.nodeValue!==value)breadcrumbNode.nodeValue=value;
  }
  const title=document.getElementById('pdName'),size=document.getElementById('pdSize');
  if(title&&originalTitle)title.textContent=select.value==='es'&&product&&window.SpanishProductTitle?window.SpanishProductTitle.title(originalTitle,product.type):originalTitle;
  if(size&&originalSize)size.textContent=select.value==='es'&&product&&product.type&&window.SpanishProductTitle?window.SpanishProductTitle.type(originalSize):originalSize;
 }
 async function update(){
  updateTitle();const seq=++version,body=description.querySelector('.pd-description-body');if(!body)return;
  if(body!==originalBody){originalBody=body;originalHTML=body.innerHTML;}
  if(select.value!=='es'){body.innerHTML=originalHTML;body.removeAttribute('lang');return}
  const current=product,source=current&&String(current.desc||current.description||'').trim();
  if(!current||!source||!window.crypto||!window.crypto.subtle||typeof TextEncoder==='undefined')return;
  const data=await catalog(),entry=data&&data.products&&data.products[String(current.id)];if(!entry||typeof entry.description!=='string'||!entry.source_hash)return;
  const bytes=await window.crypto.subtle.digest('SHA-256',new TextEncoder().encode(source));const hash=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
  if(seq!==version||select.value!=='es'||product!==current||description.querySelector('.pd-description-body')!==body||entry.source_hash!==hash)return;
  body.textContent=entry.description;body.setAttribute('lang','es');
 }
 window.renderProductDetail=function(key){const result=render.apply(this,arguments);product=find(key);originalTitle=document.getElementById('pdName')?.textContent||'';originalSize=document.getElementById('pdSize')?.textContent||'';captureBreadcrumb();update();return result};
 select.addEventListener('change',()=>{update();queueCards()});new MutationObserver(queueCards).observe(document.body,{childList:true,subtree:true});queueCards();product=find(decodeURIComponent(location.pathname.split('/').filter(Boolean).pop()||''));originalTitle=document.getElementById('pdName')?.textContent||'';originalSize=document.getElementById('pdSize')?.textContent||'';captureBreadcrumb();update();
})();
