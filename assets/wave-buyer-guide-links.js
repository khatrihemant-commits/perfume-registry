(function(){
 'use strict';
 let dataPromise;
 function data(){return dataPromise||(dataPromise=fetch('/assets/wave-buyer-guide-hubs.json').then(r=>{if(!r.ok)throw Error('Hub asset unavailable');return r.json();}).catch(()=>null));}
 async function refresh(){
  const path=location.pathname;
  document.querySelectorAll('[data-wave-buyer-guides]').forEach(el=>{if(el.getAttribute('data-hub-path')!==path||location.search)el.remove();});
  if(location.search||!/^\/(?:brand\/|shop\/|discover\/curated-|es\/(?:marca\/|brand\/|tienda\/|descubrir\/curated-))/.test(path))return;
  const payload=await data();if(location.pathname!==path||location.search||payload?.version!==1||!Object.hasOwn(payload.hubs,path))return;
  const existing=document.querySelectorAll('[data-wave-buyer-guides]');if(existing.length){existing.forEach((el,i)=>{if(i)el.remove();});return;}
  const main=document.querySelector('main');if(main)main.insertAdjacentHTML('beforeend',payload.hubs[path]);
 }
 if(!window.__waveBuyerGuideLinks){window.__waveBuyerGuideLinks=true;for(const name of ['pushState','replaceState']){const original=history[name];history[name]=function(){const result=original.apply(this,arguments);queueMicrotask(refresh);return result;};}addEventListener('popstate',refresh);let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;refresh();});}).observe(document.documentElement,{childList:true,subtree:true});}
 refresh();
})();
