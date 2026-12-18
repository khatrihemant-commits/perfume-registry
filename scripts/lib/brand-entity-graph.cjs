'use strict';
const domain='https://www.perfumeregistry.com',aliases={montblanc:'mont-blanc','dolce-gabbana':'dolce-and-gabbana'};
function graph(slug,hub,f,items,es,toSpanish,faqs,title=p=>p.name||p.title){
 const en='/brand/'+(aliases[slug]||slug),local=p=>es?toSpanish(p):p,url=domain+local(en),lang=es?'es':'en';
 const list=(id,records,name)=>({'@type':'ItemList','@id':url+id,inLanguage:lang,name,numberOfItems:records.length,itemListElement:records.map((p,i)=>({'@type':'ListItem',position:i+1,name:String(title(p)||'').replace(/\bEau\s+de\s+(Parfum|Toilette|Colologne)\b/gi,(_,kind)=>'Eau de '+kind[0].toUpperCase()+kind.slice(1).toLowerCase()),url:domain+local('/products/'+p.slug)}))});
 const picks=[f.lowestInStock,f.bestUnitValue,f.freeShippingEligible,...f.topInStock].filter(Boolean),seen=new Set(),confirmed=picks.filter(p=>{if(p.stock!=='inStock'||seen.has(p.id))return false;seen.add(p.id);return true;}).slice(0,5);
 return {'@context':'https://schema.org','@graph':[
  {'@type':'CollectionPage','@id':url+'#collection',url,name:es?'Fragancias '+hub.name:hub.heading||hub.name,inLanguage:lang,publisher:{'@id':domain+'/#store'},breadcrumb:{'@id':url+'#breadcrumbs'},mainEntity:{'@id':url+(items.length?'#catalog-listings':'#in-stock')},...(items.length?{mentions:{'@id':url+'#in-stock'}}:{})},
  {'@type':'BreadcrumbList','@id':url+'#breadcrumbs',inLanguage:lang,itemListElement:[{'@type':'ListItem',position:1,name:es?'Inicio':'Home',item:domain+(es?'/es':'/')},{'@type':'ListItem',position:2,name:es?'Tienda':'Shop',item:domain+local('/shop')},{'@type':'ListItem',position:3,name:hub.name,item:url}]},
  list('#in-stock',confirmed,es?'Selección con existencias verificadas':'Verified in-stock selection'),
  list('#catalog-listings',items,es?'Fichas del catálogo; no confirma existencias':'Catalog listings; not stock confirmation'),
  {'@type':'FAQPage','@id':url+'#faq',inLanguage:lang,mainEntity:faqs.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}
 ]};
}
module.exports={graph};
