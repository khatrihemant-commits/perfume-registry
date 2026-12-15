'use strict';
// One observed outside-top20 page only. Unknown/unreported pages are never
// assumed unranked; existing broad winner-family holds take precedence.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const target='https://www.perfumeregistry.com/es/guias/revisar-perfumes-parecidos-antes-de-comprar-otro';
const block='<aside data-spanish-nonwinner-pathway><h2>Si decides comparar fichas antes de comprar</h2><p>Revisa la edición, el tamaño y la presentación indicados en cada ficha. Que dos nombres o descripciones se parezcan no demuestra que los aromas sean equivalentes.</p><p><a href="/es/tienda">Consultar las fichas del catálogo</a> · <a href="/es/envios-y-devoluciones">Revisar envío y devoluciones antes de comprar</a></p></aside>';
function generate(root=path.resolve(__dirname,'..')){
 assert.equal(require('./lib/spanish-ranking-protection.cjs').disposition(target),'REVIEW_ELIGIBLE','Ranking page is not eligible');
 const routes=require(path.join(root,'scripts/spanish-route-map.json')),matches=Object.entries(routes).filter(([en,es])=>en.startsWith('/guides/')&&es===new URL(target).pathname);assert.equal(matches.length,1);
 const file=path.join(root,'public/guide-content-es',matches[0][0].slice(8)+'.html'),html=fs.readFileSync(file,'utf8');assert.ok(!html.includes('data-spanish-nonwinner-pathway'),'Duplicate pathway');assert.equal(html.split('</article>').length,2);fs.writeFileSync(file,html.replace('</article>',()=>block+'</article>'));return {modifiedSpanishPages:[target],links:['/es/tienda','/es/envios-y-devoluciones']};
}
module.exports={target,block,generate};if(require.main===module)console.log(JSON.stringify(generate()));
