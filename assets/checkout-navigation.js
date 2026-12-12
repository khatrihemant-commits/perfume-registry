/* Navigation/presentation boundary only; payment and cart handlers are unchanged. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else factory().install(root);})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 function install(w,navigate=href=>w.location.assign(href)){
  w.addEventListener('click',event=>{
   const link=event.target.closest?.('a[href]');if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
   const url=new URL(link.href,w.location.href);if(url.origin!==w.location.origin||!/^\/checkout\/?$/.test(url.pathname))return;
   // The storefront SPA has no checkout view. Use the existing standalone
   // server route rather than letting its generic router show a 404 behind a bag.
   event.preventDefault();event.stopImmediatePropagation();if(link.getAttribute('aria-disabled')==='true'){w.toast?.(w.document.documentElement.lang==='es'?'Tu bolsa está vacía.':'Your bag is empty.');return;}navigate('/checkout'+url.search+url.hash);
  },true);
 }
 return {install};
});
