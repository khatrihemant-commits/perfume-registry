'use strict';
// Current display eligibility is separate from immutable published owner membership.
const seg=require('./catalog-segments.cjs'),depth=require('../../assets/pdp-depth.js');
const norm=s=>String(s||'').trim().toLowerCase(),slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function growthKeys(p){const brand=String(p.brand||'').trim(),c=seg.concentration(p),size=/^\d+(?:\.\d+)? oz$/i.test(p.size||'')?p.size:null,pack=depth.packaging(p,false),prefix='brand-'+slug(brand)+'-',keys=[];if(!brand)return keys;if(c)keys.push(prefix+c);if(size)keys.push(prefix+slug(size));if(['Tester','Unboxed','Gift Set'].includes(pack))keys.push(prefix+slug(pack));if(c&&size)keys.push(prefix+c+'-'+slug(size));return keys;}
function qualifies(page,p){
 if(!Number.isFinite(Number(p.price))||Number(p.price)<=0||p.active===false||p.status==='archived')return false;
 // A published, unavailable listing may still match descriptive/price criteria.
 // This object exists only for predicate evaluation and is never rendered or returned.
 const q={...p,availability:'in_stock',in_stock:true,orderable:true},key=page.key;
 if(page.kind==='catalog'||page.kind==='directory')return true;
 if(typeof page.matchesCurrent==='function')return !!page.matchesCurrent(q);
 if(key.startsWith('scale-intent-v65-'))return growthKeys(q).includes(key.slice('scale-intent-v65-'.length));
 if(key.startsWith('scale-intent-')){const d=require('./long-tail-expansion.cjs').definitions.find(d=>'scale-intent-'+d.key===key);if(d)return !!d.test(q);}
 if(/^scale-cycle(?:68|69|70|71)-/.test(key)||key.startsWith('cycle73-')){
  if(!require('./catalog-link-priority.cjs').linkable(q))return false;
  if(key.startsWith('scale-cycle68-')){const d=require('./cycle68-slices.cjs').definitions().find(d=>'scale-cycle68-'+d.key===key);if(d)return !!d.test(q);}
  if(key.startsWith('scale-cycle69-')){const d=require('./cycle69-cohorts.cjs').definitions.find(d=>'scale-cycle69-'+d.key===key);if(d)return !!d.test(q);}
  if(key.startsWith('scale-cycle70-')||key.startsWith('scale-cycle71-'))return require('./cycle70-cohorts.cjs').matches(page,q);
  if(key.startsWith('cycle73-'))return require('./cycle73-cohorts.cjs').matches(page,q);
 }
 throw Error('Missing current membership predicate: '+key);
}
function view(page){return page.currentItems?{...page,items:page.currentItems}:page;}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function references(page,es){if(!page.referenceItems?.length)return '';return '<section data-historical-references><h2>'+(es?'Referencias publicadas fuera de la selección actual':'Published references outside the current selection')+'</h2><p>'+(es?'Conservamos estos enlaces publicados. Estas fichas no cumplen actualmente los criterios de esta selección; no se cuentan como coincidencias actuales. Consulta el precio y los detalles actuales en cada ficha.':'We preserve these published links. These listings do not currently meet this selection’s criteria and are not counted as current matches. Check each listing for current price and details.')+'</p><ul>'+page.referenceItems.map(p=>'<li><a href="'+(es?'/es/productos/':'/products/')+esc(p.slug)+'">'+esc(p.name)+'</a> — USD '+seg.listingPrice(p).toFixed(2)+'</li>').join('')+'</ul></section>';}
module.exports={qualifies,view,references};
