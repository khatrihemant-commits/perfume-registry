// Collection schema is not needed to paint an SSR product or guide. Keep initial
// commerce/event scripts untouched; load this independent SEO enhancer at idle.
(function () {
 'use strict';
 function load() {
  if(document.querySelector('script[data-idle-collection-schema]'))return;
  var script=document.createElement('script');script.src='/assets/collection-schema.js';script.dataset.idleCollectionSchema='';document.head.appendChild(script);
 }
 function ready(){if(window.requestIdleCallback)window.requestIdleCallback(load,{timeout:3000});else window.setTimeout(load,1000);}
 if(document.readyState==='complete')ready();else window.addEventListener('load',ready,{once:true});
})();
