'use strict';
// Explicit editorial navigation between existing owners, not inferred scent/product claims.
// Product and brand destinations remain each owner's exact referenced catalog listings.
const groups=[
 ['best-beginner-fragrances-for-men','best-office-colognes-for-men','edt-vs-edp-vs-parfum'],
 ['best-date-night-colognes-men','best-clubbing-fragrances','best-winter-colognes-for-men'],
 ['best-date-night-perfumes-for-women','top-winter-fragrances-for-women','best-floral-perfumes-for-women'],
 ['best-niche-unisex-fragrances-2024','niche-vs-designer-fragrances','best-oud-fragrances'],
 ['best-woody-fragrances','best-fresh-citrus-colognes','edt-vs-edp-vs-parfum'],
 ['best-oud-fragrances','best-winter-colognes-for-men','edt-vs-edp-vs-parfum']
];
function targets(slug){return [...new Set(groups.filter(g=>g.includes(slug)).flat())].filter(s=>s!==slug).slice(0,4);}
function render(guide,library,routes,spanish=false,translate=s=>s){
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const links=targets(guide.slug).map(s=>library[s]).filter(g=>g&&!g.editorialWithdrawn);
 if(!links.length)return '';
 return '<nav data-intent-pathways aria-label="'+(spanish?'Comparar ocasiones y familias':'Compare occasions and scent families')+'"><h2>'+(spanish?'Conecta la ocasión, la familia y la concentración':'Connect occasion, scent family and concentration')+'</h2><p>'+(spanish?'Compara los criterios de estas guías y sus fichas de catálogo. Una familia o concentración no garantiza rendimiento.':'Compare these guides’ buying criteria and exact catalog listings. Family or concentration does not guarantee performance.')+'</p><ul>'+links.map(g=>{const en='/guides/'+g.slug,href=spanish?routes[en]:en;if(!href)throw Error('Missing intent pathway translation: '+en);return '<li><a href="'+esc(href)+'">'+esc(translate(g.title))+'</a></li>';}).join('')+'</ul></nav>';
}
module.exports={groups,targets,render};
