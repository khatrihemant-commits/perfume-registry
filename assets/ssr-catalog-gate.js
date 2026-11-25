/* Keep complete server HTML intact until catalog-dependent interaction. */
(function(){
 'use strict';
 const initialPath=location.pathname,marked=document.body.hasAttribute('data-ssr-route')||!!document.querySelector('main[data-spanish-ssr]');
 let released=!marked,resolve;
 const ready=new Promise(r=>{resolve=r});
 window.preserveInitialSSR=()=>!released&&location.pathname===initialPath;
 window.waitForCatalogInteraction=()=>ready;
 function liveControl(control){if(control.isConnected)return control;if(control.id)return document.getElementById(control.id);return [...document.querySelectorAll(control.tagName)].find(n=>['data-note','data-min','data-max','data-id'].some(a=>control.hasAttribute(a))&&['data-note','data-min','data-max','data-id'].every(a=>n.getAttribute(a)===control.getAttribute(a)));}
 async function release(){if(!released){released=true;resolve();}if(typeof window.loadCatalog==='function')await window.loadCatalog();}
 function target(e){return e.target&&e.target.closest?e.target:null;}
 document.addEventListener('focusin',e=>{const t=target(e);if(window.preserveInitialSSR()&&t?.matches('input[type="search"],#navSearchInput,#shopSearch,select'))release().then(()=>{const live=liveControl(t);if(live){if(live!==t&&'value' in t)live.value=t.value;live.focus();live.dispatchEvent(new Event('input',{bubbles:true}));}});},true);
 document.addEventListener('click',e=>{
  if(!window.preserveInitialSSR())return;const t=target(e);if(!t)return;
  const a=t.closest('a[href]');
  // Native navigation keeps complete SSR pages and avoids an eager SPA catalog.
  if(a&&a.getAttribute('href')?.startsWith('/')&&!a.getAttribute('href').startsWith('//')){e.stopPropagation();return;}
  const control=t.closest('button,select,input,.note-pill,[data-action]');
  if(!control||control.closest('#productVideoSlot'))return;
  if(!control.closest('#view-shop,#view-brand,#view-product,#searchPanel,#cartDrawer,#drawer')&&!control.matches('#searchToggle,#mnavSearch,#mnavCart,#cartToggle,.cart-btn,.cart-icon,.bag-icon,[data-action="open-cart"],button[onclick*="Drawer"],button[onclick*="cart"]'))return;
  e.preventDefault();e.stopImmediatePropagation();release().then(()=>{const live=liveControl(control);if(live)live.click();}).catch(console.error);
 },true);
 document.addEventListener('change',e=>{if(!window.preserveInitialSSR())return;const t=target(e);if(!t?.closest('#view-shop,#view-brand'))return;e.stopImmediatePropagation();const value=t.value;release().then(()=>{const live=liveControl(t);if(live){live.value=value;live.dispatchEvent(new Event('change',{bubbles:true}));}});},true);
})();
