/* Gender presentation and checkout adapter metadata. No pricing or payment changes. */
(function(w){'use strict';const d=w.document,g=w.ProductGender;if(!g||w.__productGenderUI)return;w.__productGenderUI=true;
 const es=()=>d.documentElement.lang==='es'||/^\/es(?:\/|$)/.test(w.location.pathname);
 function row(container,product){if(!container)return;let node=container.querySelector('[data-product-gender]');if(!node){node=d.createElement('p');node.setAttribute('data-product-gender','');node.setAttribute('data-no-translation','');const quantity=container.querySelector('.qty-row');if(quantity)quantity.before(node);else container.appendChild(node);}if(node.getAttribute('data-gender-product-slug')!==(product.slug||''))node.setAttribute('data-gender-product-slug',product.slug||'');const text=g.text(product,es());if(node.textContent!==text)node.textContent=text;}
 function update(){
  if(!w.document||!w.location)return;
  const slug=w.location.pathname.match(/^\/(?:products|es\/productos)\/([^/]+)\/?$/)?.[1],product=slug&&(w.state?.bySlug?.[slug]||Object.values(w.state?.byId||{}).find(p=>p.slug===slug));
  if(!product){const old=d.querySelector('#pdVerifiedCues [data-product-gender]');if(old&&old.getAttribute('data-gender-product-slug')!==slug)old.remove();}
  if(product&&product.slug===slug){const specs=d.getElementById('pdVerifiedCues');if(specs)row(specs,product);}
  for(const line of d.querySelectorAll('#drawerItems .line-item')){const id=line.querySelector('[data-id]')?.getAttribute('data-id'),p=w.state?.byId?.[id];row(line,p||{});}
  const reliability=w.PaymentReliability;if(reliability&&typeof reliability.create==='function'&&!reliability.create.__gender){const create=reliability.create;const decorated=function(input){return create.call(this,{...input,items:(input.items||[]).map(item=>g.item(item,w.state?.byId?.[item.id],es()))});};decorated.__gender=true;reliability.create=decorated;}
  const api=w.PerfumeRegistry;if(api&&typeof api.getCartItemsList==='function'&&!api.getCartItemsList.__gender){const original=api.getCartItemsList;const wrapped=function(){return original.apply(this,arguments).map(item=>g.item(item,w.state?.byId?.[item.id],es()));};wrapped.__gender=true;api.getCartItemsList=wrapped;}
 }
 w.addEventListener('perfumeregistry:cart-updated',update);w.addEventListener('perfumeregistry:drawer-opened',update);w.addEventListener('popstate',update);
 new w.MutationObserver(update).observe(d.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['lang']});
 update();if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',update,{once:true});
})(window);
