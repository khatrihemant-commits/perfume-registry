'use strict';
// Ten distinct catalog intents; no Google scrape or assertions of PAA placement.
const topicOrder=['lineup','gender','concentration','sizes','small-format','sets-value','packaging','price','entry','terms'];
const labelEs={Men:'hombre',Women:'mujer',Unisex:'unisex','Not supplied':'sin indicar',mens:'hombre',womens:'mujer',unisex:'unisex','gift-sets':'sets de regalo','Body Mist':'bruma corporal','Perfume Oil':'aceite perfumado','Body Spray':'espray corporal','After Shave':'loción para después del afeitado',Deodorant:'desodorante',Cologne:'colonia'};
const price=p=>p==null?'—':'$'+p.toFixed(2);
function candidates(f,es=false){
 const b=f.name,n=f.count,st=f.stock,fmt=Object.keys(f.formatCounts).length,stock=st.inStock,unknown=st.unknown,condition=f.pack.unknown,formatCounts=Object.entries(f.formatCounts).map(([k,v])=>(es?labelEs[k]||k:k)+': '+v).join('; '),gender=Object.entries(f.genders).map(([k,v])=>(es?labelEs[k]||k:k)+': '+v).join('; '),sizes=Object.entries(f.ranges).map(([u,[a,z]])=>a+'–'+z+' '+u).join('; ')||(es?'sin volumen simple verificable':'no verified simple volume'),smallest=Object.entries(f.ranges).map(([u,[a]])=>a+' '+u).join('; ')||(es?'sin volumen simple verificable':'no verified simple volume'),common=Object.entries(f.sizeCounts).filter(([k])=>k!=='Not supplied').sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,3).map(([k,v])=>k+' ('+v+')').join('; '),range=f.price?price(f.price[0])+'–'+price(f.price[1]):es?'sin precio verificable':'not verified',examples=f.examples.join(' | ')||(es?'sin ejemplos seleccionados':'no selected examples'),travel=f.travelSizes.join('; ')||(es?'sin volumen indicado':'volume not supplied'),setTitles=f.sets.map(p=>p.title).join(' | ')||(es?'consulta las fichas enlazadas':'see linked listings'),unit=f.lowestUnit,entry=f.lowestInStock,travelPresent=f.travelCount>0,setPresent=f.pack.set>0;
 const packaging=(es?'caja explícita: ':'explicitly boxed: ')+f.pack.boxed+'; tester: '+f.pack.tester+(es?'; sin caja: ':'; unboxed: ')+f.pack.unboxed+(es?'; sin condición indicada: ':'; condition not labeled: ')+condition;
 const en=[
  ['What '+b+' fragrances and collections are available on PerfumeRegistry?',
   'The '+b+' catalog contains '+n+' listings, with '+stock+' explicitly confirmed in stock and '+unknown+' lacking explicit availability evidence; these totals describe catalog records rather than unique fragrances or warehouse quantities, and the supplied title examples identify listed products rather than a popularity ranking or a complete historical collection archive. '+
   'Examples of supplied titles: '+examples+'.'],
  ['Does '+b+' list fragrances for men, women, or unisex wear?',
   b+' listings carry '+Object.keys(f.genders).length+' supplied gender labels across '+n+' catalog records, reflecting the supplier’s classification rather than a rule about who may choose an item; use those recorded labels when narrowing the catalog, and check any title or category disagreement on the individual product page. '+
   'Supplied gender counts: '+gender+'.'],
  ['Which '+b+' concentrations and formats can I compare?',
   b+' records contain '+fmt+' distinct concentration or format labels, counting an unspecified label where necessary; compare the exact wording for the selected edition rather than treating different labels as interchangeable, because these records do not verify oil percentages or establish the composition of a particular bottle. '+
   'Recorded labels and counts: '+formatCounts+'.'],
  ['What bottle sizes are listed for '+b+' fragrances?',
   b+' has '+f.validSizes+' listings with comparable simple bottle volumes and '+f.sizeMissing+' without a comparable single volume; the recorded ranges below keep ounces and milliliters separate, exclude mixed-component totals, and describe the supplied size fields rather than converting quantities or assuming that every set represents one bottle. '+
   'Supplied size ranges: '+sizes+'; most frequent size labels: '+(common||'not supplied')+'.'],
  [travelPresent?'Does '+b+' have travel, roll-on or mini listings?':'What is the smallest listed bottle volume for '+b+'?',
   travelPresent?
    b+' has '+f.travelCount+' listings identified by a small supplied volume or an explicit travel, mini or roll-on label; this grouping includes simple volumes at or below one listed ounce or thirty milliliters, without assuming the number of bottles or adding quantities within mixed-component sets. '+
    'Their supplied size labels are: '+travel+'.':
    'The smallest comparable '+b+' volume is '+smallest+' in its supplied unit, and no listing meets the small-volume or explicit travel-label criteria used here; this identifies a catalog size rather than confirmed stock, and it does not establish that the manufacturer offers no smaller products elsewhere. '+
    'Compare the linked catalog records rather than assuming a missing travel format is discontinued.'],
  [setPresent?'Does '+b+' have fragrance gift sets or multi-piece sets?':'Which '+b+' listing has the lowest eligible price per ounce?',
   setPresent?
    b+' has '+f.pack.set+' listings carrying an explicit gift-set or multi-piece label, so those records can be reviewed separately from individual bottles; the label alone does not establish presentation quality, sealed packaging, or the quantities of every component, and mixed sets are not treated as one bottle for ounce comparisons. '+
    'Examples of supplied set titles: '+setTitles+'.':unit?
    'The lowest eligible '+b+' comparison is '+price(unit.perOunce)+' per listed ounce for the '+unit.size+' listing identified below, using its current catalog retail price divided by the supplied ounces; this excludes shipping and tax and does not convert milliliters, add set components, or promise the same value for another edition. '+
    'Eligible listing: '+unit.title+'; catalog price '+price(unit.price)+' USD.':
    'No '+b+' listing currently meets the existing per-ounce calculation rules, so an exact lowest unit price cannot be verified from these records; missing sizes, unsupported formats and mixed components must not be replaced with guessed quantities, and a low item price alone does not establish ounce value. '+
    'Compare the exact format and quantity on the linked product page before ordering.'],
  ['What packaging conditions are disclosed for '+b+' listings?',
   b+' catalog records include '+f.pack.boxed+' explicitly boxed labels and '+condition+' listings without an explicit packaging-condition label, alongside any other disclosed formats counted below; these are supplier descriptions, not proof of a seal, cap, identical contents, or the physical condition of a particular item before it is checked. '+
   'Recorded condition labels: '+packaging+'.'],
  ['How much do '+b+' perfumes and colognes cost?',
   'Current '+b+' catalog retail prices span '+range+' USD across '+n+' listings, with each edition, size and presentation treated as a distinct purchase; this is an item-price range rather than a stock guarantee or a total including delivery and tax, and eligible unit comparisons use the exact supplied ounce quantity. '+
   'Compare labeled quantities before treating a lower item price as better per-ounce value.'],
  [entry?'What is the lowest-priced '+b+' listing explicitly confirmed in stock?':'Can I verify a lowest-priced in-stock '+b+' fragrance?',
   entry?
    'The lowest-priced '+b+' listing with explicit in-stock evidence is priced at '+price(entry.price)+' USD in the current catalog snapshot, with its exact title, format and size identified below; that recorded status is not a live warehouse quantity guarantee, and the final product page should be checked again before ordering. '+
    entry.title+'; '+entry.type+'; '+entry.size+'.':
    'No '+b+' listing has explicit in-stock confirmation in the catalog evidence used for this page, so a cheapest in-stock product cannot be verified; '+unknown+' availability records are unknown, which does not mean sold out, and neither a product price nor its presence in the catalog proves warehouse stock. '+
    (f.entry?'The lowest catalog item price is '+price(f.entry.price)+' USD; its linked product page must be checked for availability.':'No verified catalog entry price is available.')],
  ['Are '+b+' fragrances on PerfumeRegistry authentic?',
   'Yes, '+b+' fragrances on PerfumeRegistry carry our 100% authenticity guarantee; US shipping is free on orders of $50 or more and $7.95 below that threshold, while unopened items in original condition may be returned within 30 days of delivery with return postage paid by the customer.']
 ];
 const spanish=[
  ['¿Qué fragancias y colecciones de '+b+' hay en PerfumeRegistry?',
   'El catálogo de '+b+' reúne '+n+' fichas, con '+stock+' confirmaciones explícitas de existencias y '+unknown+' registros sin ese dato; estas cifras describen productos del catálogo, no cantidades de almacén ni fragancias únicas, y los ejemplos proceden de títulos indicados, no de una clasificación de popularidad ni de un archivo histórico completo. '+
   'Ejemplos de títulos del catálogo: '+examples+'.'],
  ['¿'+b+' incluye fragancias para hombre, mujer o unisex?',
   'Las '+n+' fichas de '+b+' presentan '+Object.keys(f.genders).length+' etiquetas de género suministradas por el proveedor, que sirven para explorar el catálogo y no para decidir quién puede utilizar una fragancia; compara esa clasificación con la ficha concreta si el título o la categoría parecen indicar otra cosa. '+
   'Recuento por género indicado: '+gender+'.'],
  ['¿Qué concentraciones y formatos de '+b+' puedo comparar?',
   'El catálogo de '+b+' contiene '+fmt+' etiquetas distintas de concentración o formato, incluyendo las fichas sin información cuando corresponda; conviene comprobar la denominación exacta de cada versión y no tratar etiquetas diferentes como equivalentes, ya que estos registros no verifican porcentajes de aceites ni la composición de un frasco concreto. '+
   'Etiquetas y recuentos indicados: '+formatCounts+'.'],
  ['¿Qué tamaños de botella figuran para las fragancias de '+b+'?',
   'Hay '+f.validSizes+' fichas de '+b+' con volúmenes simples comparables y '+f.sizeMissing+' sin un volumen único comparable; los intervalos mantienen separadas las onzas y los mililitros, excluyen sumas de componentes y describen el campo de tamaño suministrado, sin convertir unidades ni suponer que todos los sets corresponden a una sola botella. '+
   'Intervalos indicados: '+sizes+'; tamaños más repetidos en las fichas: '+(common||'sin indicar')+'.'],
  [travelPresent?'¿'+b+' tiene fichas de viaje, roll-on o miniaturas?':'¿Cuál es el volumen de botella más pequeño indicado de '+b+'?',
   travelPresent?
    b+' tiene '+f.travelCount+' fichas identificadas por un volumen pequeño o una etiqueta explícita de viaje, miniatura o roll-on; el grupo incluye volúmenes simples de hasta una onza indicada o treinta mililitros, sin deducir el número de frascos ni sumar las cantidades de los sets con varios componentes. '+
    'Tamaños suministrados para esas fichas: '+travel+'.':
    'El menor volumen comparable de '+b+' es '+smallest+' en su unidad indicada y ninguna ficha cumple aquí los criterios de volumen pequeño o etiqueta de viaje; se trata de una medida del catálogo, no de una confirmación de existencias ni de una afirmación sobre todos los formatos del fabricante. '+
    'Consulta las fichas enlazadas sin interpretar la ausencia de un formato como prueba de que se haya dejado de fabricar.'],
  [setPresent?'¿'+b+' tiene sets de regalo o de varias piezas?':'¿Qué ficha de '+b+' ofrece el menor precio por onza calculable?',
   setPresent?
    b+' cuenta con '+f.pack.set+' fichas que indican expresamente un set de regalo o de varias piezas y permiten revisar esas presentaciones por separado; esa etiqueta no demuestra el precinto, la condición del embalaje ni la cantidad de cada componente, y los sets mixtos no se calculan como un solo frasco. '+
    'Ejemplos de títulos de sets: '+setTitles+'.':unit?
    'La comparación calculable más baja de '+b+' es '+price(unit.perOunce)+' por onza indicada para la ficha de '+unit.size+' identificada abajo, dividiendo su precio de catálogo entre las onzas suministradas; no incluye envío ni impuestos, no convierte mililitros y no suma componentes de sets ni garantiza el mismo valor para otra versión. '+
    'Ficha calculable: '+unit.title+'; precio del artículo '+price(unit.price)+' USD.':
    'Ninguna ficha de '+b+' cumple actualmente las reglas existentes para calcular el precio por onza, por lo que no se puede verificar un mínimo exacto; los tamaños ausentes, los formatos no compatibles y los componentes mezclados no deben sustituirse por cantidades supuestas, ni un precio bajo demuestra mejor valor por onza. '+
    'Comprueba el formato y la cantidad exactos de la ficha enlazada antes de pedir.'],
  ['¿Qué condiciones de embalaje se indican para las fichas de '+b+'?',
   'El catálogo de '+b+' muestra '+f.pack.boxed+' etiquetas explícitas de caja y '+condition+' fichas sin una etiqueta explícita de condición del embalaje, además de las otras presentaciones desglosadas abajo; son descripciones del proveedor, no pruebas de precinto, tapón, contenido idéntico ni del estado físico de un artículo concreto antes de revisarlo. '+
   'Condiciones indicadas: '+packaging+'.'],
  ['¿Cuánto cuestan los perfumes y colonias de '+b+'?',
   'Los precios de venta de '+b+' en el catálogo van de '+range+' USD entre '+n+' fichas, tratando cada versión, tamaño y presentación como una compra distinta; el intervalo no garantiza existencias ni incluye entrega o impuestos, y las comparaciones por onza solo utilizan la cantidad exacta indicada en formatos compatibles. '+
   'Compara las cantidades etiquetadas antes de equiparar un precio de artículo menor con mejor valor por onza.'],
  [entry?'¿Cuál es la ficha de '+b+' más barata con existencias confirmadas explícitamente?':'¿Puedo verificar la fragancia de '+b+' más barata con existencias?',
   entry?
    'La ficha de '+b+' de menor precio con una confirmación explícita de existencias cuesta '+price(entry.price)+' USD en esta captura del catálogo y se identifica abajo con su título, formato y tamaño exactos; ese dato no garantiza cantidades de almacén en tiempo real y debe comprobarse de nuevo antes de pedir. '+
    entry.title+'; '+entry.type+'; '+entry.size+'.':
    'Ninguna ficha de '+b+' tiene confirmación explícita de existencias en los datos utilizados, así que no se puede verificar la opción más barata con stock; '+unknown+' registros carecen de ese dato, lo cual no significa agotado, y ni el precio ni aparecer en el catálogo prueban cantidades en almacén. '+
    (f.entry?'El menor precio de artículo del catálogo es '+price(f.entry.price)+' USD; consulta la disponibilidad en su ficha enlazada.':'No hay un precio de entrada verificable en el catálogo.')],
  ['¿Son auténticas las fragancias '+b+' de PerfumeRegistry?',
   'Sí, las fragancias de '+b+' en PerfumeRegistry tienen garantía de autenticidad del 100%; el envío a Estados Unidos es gratis desde $50 y cuesta $7.95 por debajo, y puedes devolver artículos sin abrir y en condición original durante 30 días desde la entrega, pagando el porte de devolución.']
 ];
 return (es?spanish:en).map((pair,i)=>({intent:topicOrder[i],pair}));
}
// Deterministic, auditable intent classification, not a claim of NLP similarity.
function classify(question){
 const q=question.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/authentic|autentic|shipping|returns|devoluci/.test(q))return ['terms'];
 if(/special packaging.*cost|presentaciones especiales.*cuanto/.test(q))return ['packaging','price'];
 if(/concentrations and bottle sizes|concentraciones y tamanos/.test(q))return ['concentration','sizes'];
 if(/lowest.priced|cheapest|mas barata.*existencias|mas economica/.test(q))return ['entry'];
 if(/travel|mini|roll.on|smallest|mas pequeno/.test(q))return ['small-format'];
 if(/gift.set|coffret|per ounce|por onza|sets de regalo/.test(q))return ['sets-value'];
 if(/packaging|tester|unboxed|embalaje/.test(q))return ['packaging'];
 if(/concentration|concentracion|formatos/.test(q))return ['concentration'];
 if(/bottle sizes|bottle volume|tamanos de botella/.test(q))return ['sizes'];
 if(/\bcost\b|\bprice\b|cuanto cuest/.test(q))return ['price'];
 if(/men, women|hombre, mujer|unisex wear/.test(q))return ['gender'];
 if(/fragrances and collections|fragancias y colecciones|main.*perfumes/.test(q))return ['lineup'];
 return [];
}
function preserve(oldEn,oldEs,en,es,items=[],bespoke=[]){
 const rows=en.map((x,i)=>({intent:x.intent,en:[...x.pair],es:[...es[i].pair]})),audit=[];
 const handled=new Set();
 for(let i=0;i<oldEn.length;i++){
  const intents=classify(oldEn[i][0]),other=oldEs[i];
  if(other&&intents.length&&JSON.stringify(classify(other[0]))!==JSON.stringify(intents))throw Error('EN/ES existing question intents differ: '+oldEn[i][0]);
  if(intents.length===1){const row=rows.find(r=>r.intent===intents[0]);if(row&&!handled.has(row.intent)){row.en[0]=oldEn[i][0];if(other)row.es[0]=other[0];handled.add(row.intent);audit.push({question:oldEn[i][0],spanishQuestion:other?.[0],action:'preserve-question-upgrade-answer',intents});}else audit.push({question:oldEn[i][0],action:'merge-duplicate-intent',intents});}
  else if(intents.length>1)audit.push({question:oldEn[i][0],spanishQuestion:other?.[0],action:'split-overlapping-compound',intents});
  else{
   const approved=bespoke.find(r=>r.en[0]===oldEn[i][0]&&r.es[0]===other?.[0]);
   const safe=approved&&approved.reviewed===true&&approved.intent.startsWith('bespoke:')&&!require('./brand-paa.cjs').prohibited.test(approved.en.join(' ')+approved.es.join(' '))&&approved.evidence.length&&approved.evidence.every(e=>['brand','name','title','type','size','gender','condition','in_stock','price'].includes(e.field)&&items.some(p=>String(p.id)===String(e.sku)&&String(p[e.field])===e.value));
   if(safe){rows.unshift({intent:approved.intent,en:[...oldEn[i]],es:[...other]});audit.push({question:oldEn[i][0],action:'preserve-verified-bespoke',intents:[approved.intent]});}
   else throw Error('Unreviewed bespoke brand question: '+oldEn[i][0]);
  }
 }
 // Never silently discard a verified intent to hit the numerical target.
 if(new Set(rows.map(r=>r.intent)).size>10)throw Error('Reviewed bespoke intent requires explicit consolidation before generation');
 const final=[],seen=new Set(),ordered=[...rows.filter(r=>r.intent.startsWith('bespoke:')),...rows.filter(r=>handled.has(r.intent)),...rows];for(const row of ordered)if(!seen.has(row.intent)&&final.length<10){seen.add(row.intent);final.push(row);}
 if(final.length!==10)throw Error('Expected 10 distinct brand intents');final.sort((a,b)=>(a.intent.startsWith('bespoke:')?-1:topicOrder.indexOf(a.intent))-(b.intent.startsWith('bespoke:')?-1:topicOrder.indexOf(b.intent)));
 return {en:final.map(r=>r.en),es:final.map(r=>r.es),intents:final.map(r=>r.intent),audit};
}
module.exports={candidates,classify,preserve,topicOrder};
