'use strict';
// Use the existing queued manuscript renderer, without running its file writers.
let cached;
function records(){
 if(cached)return cached;
 const engine=require('../generate-daily-guides.cjs'),guides=engine.loadData();require('node:assert/strict').deepEqual(engine.validate(guides),[]);
 const daily=new Map(guides.map(g=>[g.slug,g])),library=require('../generate-citation-guides.cjs').load(),routes=require('../spanish-route-map.json');
 const ctx={byId:new Map(require('../../products.json').map(p=>[String(p.id),p])),availability:require('./product-feed.cjs').availability,relatedHref:(s,es)=>es?(daily.has(s)?'/es/guias/'+daily.get(s).esSlug:routes['/guides/'+s]):'/guides/'+s,relatedTitle:(s,es)=>es?(daily.get(s)?.titleEs||library[s]?.titleEs||library[s]?.title||s):(daily.get(s)?.titleEn||library[s]?.title||s)};
 const seo=require('./seo-presentation.cjs').createSeoPresentation(),out={};
 for(const g of guides)for(const lang of ['en','es']){const es=lang==='es',key=es?'/guias/'+g.esSlug:'/guides/'+g.slug,title=es?g.titleEs:g.titleEn,meta=seo.metadata(title,es?g.descriptionEs:g.descriptionEn),html=engine.render(g,lang,ctx);out[key]={title:meta.title,description:meta.description,html:html.match(/<article[\s\S]*<\/article>/)?.[0]||html,index:true,schema:{'@context':'https://schema.org','@graph':[{'@type':'Article',headline:title,description:meta.description,inLanguage:lang},{'@type':'FAQPage',mainEntity:(es?g.faqsEs:g.faqsEn).map(f=>({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))}]},englishPath:'/guides/'+g.slug,spanishPath:'/guias/'+g.esSlug};}
 return cached=out;
}
module.exports={records};
