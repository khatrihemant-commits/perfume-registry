/* Presentation bootstrap: original core, cart adapter and gateway handlers are reused unchanged. */
(function(w){'use strict';const d=w.document;
// Suppress only the inherited drawer keyboard controller on this normal-flow
// page. Native Tab traversal remains available to support/policy links.
d.addEventListener('keydown',e=>{if(e.key==='Tab'||e.key==='Escape')e.stopImmediatePropagation();},true);
function consentUI(){const banner=d.getElementById('cookieBanner');if(banner)banner.hidden=!!w.GoogleConsent?.snapshot().choice;}
w.GoogleConsent?.subscribe(consentUI);d.addEventListener('DOMContentLoaded',consentUI,{once:true});
let checkoutReady=false,paypalRequested=false,paypalReady=false,paypalRendered=false;
function showPayPal(){if(!checkoutReady)return;if(paypalReady){if(!paypalRendered){w.renderPayPalButtons();paypalRendered=true;}return;}if(!paypalRequested){paypalRequested=true;w.loadPayPalSDK(()=>{paypalReady=true;if(d.querySelector('[name="checkout-method"]:checked')?.value==='paypal')showPayPal();});}}
function selectMethod(){const selected=d.querySelector('[name="checkout-method"]:checked')?.value||'card';for(const panel of d.querySelectorAll('[data-checkout-method]')){panel.hidden=panel.dataset.checkoutMethod!==selected;panel.setAttribute('aria-hidden',String(panel.hidden));}if(selected==='paypal')showPayPal();}
d.addEventListener('change',e=>{if(e.target.name==='checkout-method')selectMethod();});
async function boot(){selectMethod();const drawer=d.getElementById('drawer'),status=d.getElementById('checkout-status');
function facts(){for(const row of drawer.querySelectorAll('.line-item')){const id=row.querySelector('[data-id]')?.dataset.id,p=w.state?.byId?.[id];if(!p)continue;let note=row.querySelector('[data-checkout-facts]');if(!note){note=d.createElement('p');note.dataset.checkoutFacts='';row.appendChild(note);}const value=w.ProductUnitValue?.facts(p,Number(p.price));note.textContent=[p.size,p.concentration||p.type,w.PdpDepth?.packaging(p,false)||'Packaging unspecified',value?'USD '+value.perOunce.toFixed(2)+' / listed oz':null].filter(Boolean).join(' · ');const img=row.querySelector('img');if(img){img.width=80;img.height=100;}}}
w.addEventListener('perfumeregistry:cart-updated',facts);
try{await w.loadCatalog();const unresolved=Object.keys(w.cart||{}).filter(id=>!w.state?.byId?.[id]);if(!w.catalogLoaded||unresolved.length)throw Error('Catalog not ready');w.renderCart();facts();if(!(w.cartSubtotal()>0)){status.textContent='Your bag is empty. Return to the shop to add a fragrance.';drawer.hidden=true;return;}
// The unchanged gateway requires its original drawer visible/open. Here it is
// a normal-flow region, not a modal: do not invoke the modal focus/inert API.
drawer.hidden=false;drawer.removeAttribute('inert');drawer.removeAttribute('aria-hidden');drawer.style.removeProperty('display');drawer.classList.add('open');status.textContent='Guest checkout — no account required.';
checkoutReady=true;try{w.trackEvent?.('begin_checkout',{items:w.PerfumeRegistry?.getCartItemsList?.()});}catch(_){/* Measurement must never block payment. */}selectMethod();const script=d.createElement('script');script.src='/assets/checkout-gateways.js';script.onerror=()=>{status.textContent='Payment gateway unavailable. Refresh to retry; your bag is saved.';};d.head.appendChild(script);
}catch(_){drawer.hidden=true;status.textContent='Your bag is saved, but checkout could not load. Check your connection and refresh to retry.';}}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();})(window);
