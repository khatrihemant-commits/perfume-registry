(function(){'use strict';
function productClarityFacts(p={}){
 const clean=v=>String(v??'').replace(/\b(?:unspecified|no especificado|unknown|n\/a)\b/gi,' ').replace(/\s+/g,' ').trim();
 const text=[clean(p.concentration),clean(p.type),clean(p.name||p.title)].join(' ');
 const concentration=text.match(/extrait(?: de parfum)?|eau de parfum|eau de toilette|eau de cologne|\b(?:EDP|EDT|EDC|parfum)\b/i)?.[0]||'';
 const pack=[clean(p.packaging),clean(p.condition),clean(p.type),clean(p.name||p.title)].join(' ');
 const packaging=/\bunboxed\b|\bsin caja\b/i.test(pack)?'unboxed':/\btester\b|\bprobador\b/i.test(pack)?'tester':/\bgift\s*set\b|\bcoffret\b/i.test(pack)?'gift':/\bretail[ -]box(?:ed)?\b|\bboxed\b/i.test(pack)?'boxed':'';
 return {concentration,packaging};
}
const node=document.getElementById('pdp-clarity-data');if(!node)return;let data;try{data=JSON.parse(node.textContent);}catch(_){return;}
function update(){const path=location.pathname.replace(/\/+$/,'');if(data.protectedPaths.includes(path)){document.getElementById('pdp-order-clarity')?.remove();return;}if(!/^\/(?:products|es\/productos)\//.test(path))return;
 const es=path.startsWith('/es/'),p=path===data.path?data.product:{name:document.getElementById('pdName')?.textContent||''},f=productClarityFacts(p),pack={tester:'Tester',unboxed:es?'Sin caja':'Unboxed',gift:es?'Set de regalo':'Gift Set',boxed:es?'Caja de venta':'Retail Box'};
 for(const row of document.querySelectorAll('[data-product-specifications] tr')){const label=row.querySelector('th')?.textContent||'',cell=row.querySelector('td');if(!cell||!/^\s*(?:unspecified|no especificado)?\s*$/i.test(cell.textContent))continue;let value;if(/concentration|concentración/i.test(label))value=f.concentration;else if(/packaging|embalaje/i.test(label))value=pack[f.packaging]||'';else continue;if(value)cell.textContent=value;else row.remove();}
 const button=document.getElementById('pdAddBtn');if(button&&!document.getElementById('pdp-order-clarity')){const box=document.createElement('p');box.id='pdp-order-clarity';box.setAttribute('data-no-translation','');box.style.cssText='font-size:14px;line-height:1.5;margin:10px 0';box.textContent=es?'Envío estándar en EE. UU.: gratis en pedidos de $50 o más; $7.95 por debajo de $50. Devoluciones elegibles sin abrir durante 30 días. Revisa el total con impuestos antes de pagar. ':'Standard US shipping: free on orders $50 or more; $7.95 below $50. Eligible unopened returns within 30 days. Check the total including tax before paying. ';const link=document.createElement('a');link.href=es?'/es/envios-y-devoluciones':'/shipping-and-returns';link.textContent=es?'Condiciones de envío y devolución':'Shipping and return terms';box.append(link);button.after(box);}}
update();const view=document.getElementById('view-product');if(view)new MutationObserver(update).observe(view,{childList:true,subtree:true});window.addEventListener('popstate',update);
})();
