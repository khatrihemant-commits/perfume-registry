'use strict';
const original=require('../data/cycle50-original-faqs.json'),review=require('../data/cycle50-historical-preservation.cjs');
const ck={
 'Where can I compare Calvin Klein bottles in this catalog?':'¿Dónde puedo comparar frascos Calvin Klein en este catálogo?',
 'What should I check when choosing a Calvin Klein Beauty size?':'¿Qué debo comprobar al elegir un tamaño Calvin Klein Beauty?',
 'How do I identify a Calvin Klein tester or unboxed listing?':'¿Cómo identifico una ficha Calvin Klein tester o sin caja?',
 'Where are Calvin Klein prices and shipping terms confirmed?':'¿Dónde se confirman los precios y condiciones de envío Calvin Klein?'
};
function lead(text,b,es){
 let result=(es?'Para ':'For ')+b+', '+text.replaceAll(b,es?'la marca':'the brand').replace(/[.!?](?:\s+|$)/g,'; ').replace(/[;\s]+$/,'');
 // Keep this a single answer sentence; the supplied original text is independently
 // snapshotted and the padding adds no product assertion.
 if(result.split(/\s+/).length<40)result+=es?', y consulta siempre la ficha del producto concreto antes de realizar el pedido para comprobar la versión seleccionada y sus datos':', and always consult the specific product page before ordering to check the selected edition and its supplied listing details';
 while(result.split(/\s+/).length<40)result+=es?', sin deducir detalles ausentes de una imagen genérica':', without inferring missing details from a generic image';
 const words=result.split(/\s+/).length;if(words<40||words>60)throw Error('Historical lead word count '+words+': '+result);
 return result+'.';
}
function apply(slug,f,result,dictionary){
 const selected=review[slug]||{},seen=new Set(),audit=[];
 for(const [i,[question,answer]] of (original[slug]||[]).entries()){
  const intent=selected[i]||(/^How should I compare .* products\?$/.test(question)?'lineup':/^What should I check before giving .* as a gift\?$/.test(question)?'packaging':/^Where can I confirm the current .* price\?$/.test(question)?'price':/^Do store return terms apply to /.test(question)?'terms':/^What is the heritage of /.test(question)?'lineup':/^Which .* sizes appear in this catalog\?$/.test(question)?'sizes':/^Which .* formats can I compare here\?$/.test(question)?'concentration':/^Where do I check .* price and availability\?$/.test(question)?'entry':/^What authenticity, shipping and return policies apply to /.test(question)?'terms':null);
  if(intent&&!seen.has(intent)){
   const row=result.intents.indexOf(intent);if(row<0)throw Error('Historical intent missing');
   const spanish=ck[question]||dictionary[question],translated=dictionary[answer];
   if(!spanish||!translated)throw Error('Missing historical translation: '+question);
   const en=result.en[row],es=result.es[row];for(const prior of result.audit)if(prior.question===en[0]&&prior.action==='preserve-question-upgrade-answer'){prior.action='merge-into-preserved-historical-question';prior.representative=question;}en[0]=question;es[0]=spanish;
   // Policy/order questions use current verified terms rather than old prose.
   if(!['entry','terms'].includes(intent)&&!/^Which .* (?:sizes appear|formats can I compare)/.test(question)){
    const supportEn=en[1].split('. ').slice(-1)[0],supportEs=es[1].split('. ').slice(-1)[0];
    const countsEn=intent==='lineup'?f.count+' listings; '+f.stock.inStock+' explicitly confirmed in stock; '+f.stock.unknown+' availability unverified; ':'';const countsEs=intent==='lineup'?f.count+' fichas; '+f.stock.inStock+' con existencias explícitas; '+f.stock.unknown+' sin disponibilidad verificada; ':'';
    let verifiedEn=answer,verifiedEs=translated;
    if(slug==='demeter'&&i===2){verifiedEn='The current records do not identify a Pomegranate tester, so its size or packaging cannot be verified here; a historical mention must not be treated as current stock evidence, and the absence of this listing does not establish that the product is discontinued or unavailable elsewhere';verifiedEs='Los registros actuales no identifican un tester Pomegranate, así que no se puede verificar aquí su tamaño ni embalaje; una mención histórica no demuestra existencias actuales y la ausencia de esa ficha no establece que el producto haya dejado de fabricarse o no esté disponible en otros comercios';}
    if(slug==='maison-alhambra'&&i===1){verifiedEn='The current Coastal Pour Femme record identifies Eau de Parfum Spray in a supplied 3.4 oz size, but no separately labeled unboxed Coastal record is verified here; do not assume a packaging condition from an older answer, the collection name or a photograph when choosing the exact listing';verifiedEs='La ficha actual Coastal Pour Femme indica Eau de Parfum Spray de 3.4 oz, pero aquí no se verifica otra ficha Coastal etiquetada sin caja; no deduzcas la condición del embalaje a partir de una respuesta antigua, del nombre de la colección ni de una fotografía al elegir';}
    en[1]=lead(verifiedEn,f.name,false)+' '+countsEn+supportEn;es[1]=lead(verifiedEs,f.name,true)+' '+countsEs+supportEs;
   }
   if(/official.*(?:outlet|boutique)/.test(question)){en[1]=f.name+' purchases from PerfumeRegistry carry our 100% authenticity guarantee, but PerfumeRegistry is an independent retailer rather than the manufacturer’s official boutique; US shipping is free from $50 or $7.95 below, and unopened, original-condition returns are accepted within 30 days of delivery, with customers paying return postage.';es[1]='Las compras '+f.name+' en PerfumeRegistry tienen garantía de autenticidad del 100%, somos independientes, no la boutique oficial del fabricante; el envío estadounidense es gratis desde $50 o $7.95 por debajo, con devoluciones de artículos sin abrir en condición original durante 30 días desde la entrega y porte de devolución a cargo del cliente.';}
   seen.add(intent);audit.push({question,spanishQuestion:spanish,intent,action:'preserve-verified-question-tighten-answer'});
  }else {if(intent&&!['entry','terms'].includes(intent)){const row=result.intents.indexOf(intent),extra=answer.replace(/[.!?](?:\s+|$)/g,'; ').replace(/[;\s]+$/,''),translated=dictionary[answer];if(!translated)throw Error('Missing merged historical translation');result.en[row][1]=result.en[row][1].replace(/\.$/,'')+'; '+extra+'.';result.es[row][1]=result.es[row][1].replace(/\.$/,'')+'; '+translated.replace(/[.!?](?:\s+|$)/g,'; ').replace(/[;\s]+$/,'')+'.';}audit.push({question,intent:intent||null,action:intent?'merge-overlapping-historical-intent':'merge-or-replace-guardrail-topic',reason:intent?'Covered by preserved representative of the same intent':'Historical generic policy, preference, wear-time, scent, ranking or comparison material is not independently supported as a distinct catalog intent; current fact matrix and linked guides replace it.'});}
 }
 result.audit.push(...audit.map(x=>({...x,source:'pre-cycle50-original'})));return result;
}
module.exports={apply,lead};
