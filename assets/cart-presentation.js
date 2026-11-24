/* Presentation only; totals and shipping eligibility remain owned by core.js. */
(function(){
 'use strict';
 const es=()=>document.documentElement.lang==='es',drawer=document.getElementById('drawer');if(!drawer)return;
 function update(){
  document.querySelectorAll('#drawerItems .line-item').forEach(row=>{
   const id=row.querySelector('[data-id]')?.getAttribute('data-id'),p=window.state?.byId?.[id];if(!p)return;
   const format=[p.name,p.type,p.size,p.condition,p.packaging].filter(Boolean).join(' '),tester=/\btester\b/i.test(format),unboxed=/\b(unboxed|without box|no box)\b/i.test(format),retail=/\b(retail|boxed)\b/i.test(format)&&!unboxed;
   let label=row.querySelector('.line-condition');if(!label){label=document.createElement('div');label.className='line-condition';label.setAttribute('data-no-translation','');row.querySelector('.qty-row')?.before(label);}
   const value=es()?(tester?'Probador':unboxed?'Sin caja':retail?'Presentación comercial':'Consulta el embalaje de este artículo'):(tester?'Tester':unboxed?'Unboxed':retail?'Retail packaging':'Check this listing’s packaging');
   if(label.textContent!==value)label.textContent=value;
   for(const action of ['minus','plus']){const btn=row.querySelector('[data-act="'+action+'"]');if(btn)btn.setAttribute('aria-label',(es()?(action==='plus'?'Aumentar cantidad de ':'Reducir cantidad de '):(action==='plus'?'Increase quantity of ':'Decrease quantity of '))+p.name);}
  });
  const progress=document.getElementById('shipProgressWrap');if(progress){const total=Number(window.cartSubtotal?.()||0),threshold=Number(window.FREE_SHIP_THRESHOLD||50);progress.setAttribute('role','progressbar');progress.setAttribute('aria-label',es()?'Progreso para envío estándar gratis':'Free standard shipping progress');progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax',String(threshold));progress.setAttribute('aria-valuenow',String(Math.min(threshold,Math.max(0,total))));}
  let trust=document.getElementById('cart-policy-links');if(!trust){trust=document.createElement('p');trust.id='cart-policy-links';trust.setAttribute('data-no-translation','');drawer.querySelector('.drawer-foot')?.appendChild(trust);}
  const html=es()?'<span>🔒 Pago con tarjeta o PayPal</span> · <a href="/es/envios-y-devoluciones">Devoluciones: sin abrir, 30 días</a>':'<span>🔒 Card or PayPal checkout</span> · <a href="/shipping-and-returns">Returns: unopened, 30 days</a>';if(trust.innerHTML!==html)trust.innerHTML=html;
 }
 window.addEventListener('perfumeregistry:cart-updated',update);window.addEventListener('perfumeregistry:drawer-opened',update);document.getElementById('siteLanguage')?.addEventListener('change',()=>setTimeout(update,0));new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});update();
})();
