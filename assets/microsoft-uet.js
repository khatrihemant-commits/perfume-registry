/* Microsoft UET is opt-in and intentionally prepared only on this branch. */
(function(){
 'use strict';
 var key='perfumeregistry_uet_consent',loaded=false;
 function consent(value){try{localStorage.setItem(key,value)}catch(_){} }
 function start(){
  if(loaded)return;loaded=true;
  window.uetq=window.uetq||[];
  window.uetq.push('consent','default',{'ad_storage':'granted'});
  var script=document.createElement('script');script.async=true;script.src='https://bat.bing.net/bat.js?ti=211078721';
  script.onload=function(){if(typeof window.UET!=='function')return;var options={ti:'211078721',enableAutoSpaTracking:true,q:window.uetq};window.uetq=new window.UET(options);window.uetq.push('pageLoad');};
  document.head.appendChild(script);
 }
 var accept=document.getElementById('cookieAccept'),decline=document.getElementById('cookieDecline');
 if(accept)accept.addEventListener('click',function(){consent('granted');if(loaded&&window.uetq&&typeof window.uetq.push==='function')window.uetq.push('consent','update',{'ad_storage':'granted'});else start()});
 if(decline)decline.addEventListener('click',function(){consent('denied');if(window.uetq&&typeof window.uetq.push==='function')window.uetq.push('consent','update',{'ad_storage':'denied'});});
 try{if(localStorage.getItem(key)==='granted')start()}catch(_){}
})();
