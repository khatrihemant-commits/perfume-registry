'use strict';
// Explicit locale/route ownership; no changes to the other language counterpart.
const {JSDOM}=require('jsdom');
const data=require('../data/answer-first-pilot.json'),routes=require('../spanish-route-map.json');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function entry(slug,language){const route=language==='es'?routes['/guides/'+slug]:'/guides/'+slug;return data.pages[route]?{route,...data.pages[route]}:null;}
function apply(html,slug,language){
 const spec=entry(slug,language);if(!spec)return html;
 const full=/<(?:!doctype|html)\b/i.test(html),dom=new JSDOM(html),d=dom.window.document;
 try{
  const article=d.querySelector('article'),h1=article?.querySelector('h1');if(!h1)throw Error('Missing pilot article '+spec.route);
  const byline=[...article.querySelectorAll('p')].find(p=>p.hasAttribute('data-pilot-byline')||/^(?:By |Por el equipo editorial)/.test(p.textContent.trim()));
  const notices=[...article.querySelectorAll('p')].filter(p=>/Editorial review status:|Revisión pendiente:/.test(p.textContent));
  const sources=[...new Set(spec.sections.flatMap(s=>s.sources||[]))];
  const refs=ids=>(ids||[]).map(id=>{const source=data.sources[id];if(!source)throw Error('Unknown source '+id);return '<a href="'+esc(source.url)+'">'+esc(source.label)+'</a>';}).join(' · ');
  const sections=spec.sections.map(s=>'<section data-pilot-specific><h2>'+esc(s.heading)+'</h2>'+(s.paragraphs||[]).map(p=>'<p>'+esc(p)+'</p>').join('')+(s.steps?'<ol>'+s.steps.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ol>':'')+(s.sources?'<p data-pilot-citations>'+refs(s.sources)+'</p>':'')+'</section>').join('');
  const es=language==='es';
  article.setAttribute('data-answer-first-pilot',spec.route);
  article.innerHTML=h1.outerHTML+'<p data-pilot-direct-answer>'+esc(spec.answer)+'</p>'+sections+
   '<section data-pilot-sources><h2>'+(es?'Fuentes oficiales y límites':'Official sources and limits')+'</h2><ul>'+sources.map(id=>'<li>'+refs([id])+'</li>').join('')+'</ul><p>'+(es?'Consultamos descripciones de las marcas, no realizamos ensayos de uso ni autenticamos frascos.':'We consulted brand descriptions; we did not perform wear tests or authenticate bottles.')+'</p></section>'+
   '<aside data-pilot-secondary><h2>'+(es?'Información editorial y consulta del catálogo':'Editorial information and optional catalog browsing')+'</h2>'+(byline?'<p data-pilot-byline>'+byline.innerHTML+'</p>':'')+notices.map(n=>n.outerHTML).join('')+
   '<p data-pilot-review>'+(es?'Propuesta editorial pendiente de aprobación de esta página.':'This page’s editorial proposal is awaiting owner approval.')+'</p><p>'+(es?'Perfume Registry vende fragancias. Las fichas comerciales y sus precios no verifican autenticidad ni demuestran rendimiento.':'Perfume Registry sells fragrances. Commercial listings and their prices do not authenticate bottles or establish performance.')+'</p><a href="'+(es?'/es/tienda':'/shop')+'">'+(es?'Consultar catálogo':'Browse catalog')+'</a> · <a href="'+(es?'/es/guias':'/guides')+'">'+(es?'Más guías':'More guides')+'</a></aside>';
  const main=article.closest('main');if(main)for(const child of [...main.children])if(child!==article&&!child.contains(article)&&!child.matches('script,style'))child.remove();
  function schema(node){if(!node||typeof node!=='object')return node;if(Array.isArray(node))return node.map(schema).filter(Boolean);if(['FAQPage','ItemList'].includes(node['@type']))return null;const out={...node};if(out['@type']==='Article')out.description=spec.answer;for(const key of ['@graph','mainEntity'])if(out[key])out[key]=schema(out[key]);return out;}
  for(const tag of d.querySelectorAll('script[type="application/ld+json"]')){const next=schema(JSON.parse(tag.textContent));if(!next)tag.remove();else tag.textContent=JSON.stringify(next).replace(/</g,'\\u003c');}
  const description=d.querySelector('meta[name="description"]');if(description)description.content=spec.answer.split(/(?<=[.!?])\s+/)[0];
  return full?dom.serialize():d.body.innerHTML;
 }finally{dom.window.close();}
}
module.exports={data,entry,apply};
