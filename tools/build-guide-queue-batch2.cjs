'use strict';
// Batch 2: appends ~50 NEW EN+ES guides to scripts/data/daily-guides-queue.json
// (existing queue order preserved; publisher pops from the front).
// Fresh paragraph bank + FAQ bank (not batch-1 rotations). Product facts are
// limited to PerfumeRegistry catalog listing fields; every hero below is a
// listing whose live product page was opened when this batch was authored
// (see each guide's `sources`). No notes/longevity/price claims.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const products=require('../products.json');
const engine=require('../scripts/generate-daily-guides.cjs');
const {allSlugs}=require('../scripts/generate-citation-guides.cjs');
const routes=require('../scripts/spanish-route-map.json');
const retired=new Set(require('../scripts/data/retired-guide-routes.json').map(r=>r.slug));
const byId=new Map(products.map(p=>[String(p.id),p]));
const dailyFile=path.join(__dirname,'../scripts/data/daily-guides.json');
const queueFile=path.join(__dirname,'../scripts/data/daily-guides-queue.json');
const daily=JSON.parse(fs.readFileSync(dailyFile,'utf8'));
const queueNow=JSON.parse(fs.readFileSync(queueFile,'utf8'));

const NEW=[
 {id:'535162',key:'aventus',short:'Aventus',esShort:'Aventus'},
 {id:'542014',key:'sauvage',short:'Sauvage',esShort:'Sauvage'},
 {id:'517436',key:'black-opium',short:'Black Opium',esShort:'Black Opium'},
 {id:'489386',key:'1-million',short:'1 Million',esShort:'1 Million'},
 {id:'514857',key:'la-vie-est-belle',short:'La Vie Est Belle',esShort:'La Vie Est Belle'},
 {id:'433214',key:'bright-crystal',short:'Bright Crystal',esShort:'Bright Crystal'},
 {id:'413073',key:'eternity',short:'Eternity',esShort:'Eternity'},
 {id:'480960',key:'boss-bottled-night',short:'Boss Bottled Night',esShort:'Boss Bottled Night'},
];
const OLD=[
 {id:'532708',key:'coco-mademoiselle',short:'Coco Mademoiselle',esShort:'Coco Mademoiselle'},
 {id:'535900',key:'club-de-nuit-intense',short:'Club De Nuit Intense',esShort:'Club De Nuit Intense'},
 {id:'563816',key:'khamrah',short:'Khamrah',esShort:'Khamrah'},
 {id:'564696',key:'yara',short:'Yara',esShort:'Yara'},
 {id:'536140',key:'good-girl',short:'Good Girl',esShort:'Good Girl'},
 {id:'498150',key:'eros',short:'Eros',esShort:'Eros'},
 {id:'558931',key:'born-in-roma',short:'Donna Born in Roma',esShort:'Donna Born in Roma'},
 {id:'416537',key:'acqua-di-gio',short:'Acqua Di Gio',esShort:'Acqua Di Gio'},
 {id:'513583',key:'eau-sauvage',short:'Eau Sauvage',esShort:'Eau Sauvage'},
 {id:'511259',key:'armani-si',short:'Armani Si',esShort:'Armani Si'},
];
const AUD={women:{en:'for women',es:'para mujeres',enShort:'women',esShort:'mujeres'},men:{en:'for men',es:'para hombres',enShort:'men',esShort:'hombres'},unisex:{en:'for anyone',es:'para cualquier persona',enShort:'unisex',esShort:'unisex'}};
for(const h of [...NEW,...OLD]){
  const p=byId.get(h.id);assert.ok(p,'hero not in catalog: '+h.id);
  const feed=require('../scripts/lib/product-feed.cjs');
  assert.equal(feed.availability(p),'in_stock','hero not in stock: '+h.id+' '+p.name);
  h.p=p;h.brand=p.brand;h.size=p.size;h.gender=p.gender==='Women'?'women':p.gender==='Men'?'men':'unisex';
  h.conc=/Eau De Parfum/i.test(p.type)?'eau de parfum':/Eau De Toilette/i.test(p.type)?'eau de toilette':'fragrance spray';
  h.concLabel=h.conc==='eau de parfum'?'Eau De Parfum':'Eau De Toilette';
  h.url='https://www.perfumeregistry.com/products/'+p.slug;
  h.full=p.name;
}
const ALL=[...NEW,...OLD];
const byKey=k=>ALL.find(h=>h.key===k);
const OCC={
 office:{en:'office wear',es:'la oficina',enSlug:'office-perfume',esSlug:'perfume-para-la-oficina',forEn:'for office days',forEs:'para los días de oficina'},
 evening:{en:'evening wear',es:'la noche',enSlug:'evening-perfume',esSlug:'perfume-para-la-noche',forEn:'for evenings out',forEs:'para salir por la noche'},
 gift:{en:'gifting',es:'los regalos',enSlug:'gift-perfume',esSlug:'perfume-para-regalar',forEn:'as a gift',forEs:'como regalo'},
 everyday:{en:'everyday wear',es:'el día a día',enSlug:'everyday-perfume',esSlug:'perfume-para-todos-los-dias',forEn:'for everyday wear',forEs:'para el día a día'},
};

// --- authored batch-2 paragraph banks (EN / ES index-aligned) ---------------
const BANK=[
 {en:'Fragrance names travel further than the bottles themselves. The same {short} name can appear at retail in more than one size and format, which is why this guide begins with the exact {brand} listing: {full}. Reading the whole title — brand, concentration words, format and ounces — takes ten seconds and removes nearly all of the guesswork from the purchase.',
  es:'Los nombres de fragancia viajan más lejos que los propios frascos. Un mismo nombre, como {esShort}, puede aparecer en tienda en más de un tamaño y formato, por eso esta guía empieza por la ficha exacta de {brand}: {full}. Leer el título completo —marca, concentración, formato y onzas— lleva diez segundos y elimina casi toda la incertidumbre de la compra.'},
 {en:'If the bottle is for someone else, start with what you can verify about them rather than what you remember about the scent. This {brand} listing is merchandised {audEn}, in a {size} {conc} spray, and those plain facts — audience, format and size — are a dependable frame for a gift decision. Taste in fragrance is personal, but a well-chosen size and format rarely miss.',
  es:'Si el frasco es para otra persona, empiece por lo que puede verificar de ella y no por lo que recuerda del aroma. Esta ficha de {brand} se ofrece {audEs}, como spray {conc} de {size}, y esos datos sencillos —público, formato y tamaño— son un marco fiable para decidir un regalo. El gusto por las fragancias es personal, pero acertar el tamaño y el formato rara vez falla.'},
 {en:'A reliable habit before paying: open the listing one last time and compare its title word by word with the bottle you intend to order. Concentrations are written into our product names, and the ounce count sits at the end, so {brand} {name} in {size} cannot be confused with a smaller sibling once you actually look. Most wrong-bottle stories end right there.',
  es:'Un hábito fiable antes de pagar: abra la ficha una última vez y compare su título palabra por palabra con el frasco que piensa pedir. La concentración forma parte del nombre de nuestros productos y el número de onzas va al final, así que {brand} {name} de {size} no puede confundirse con un hermano menor cuando uno mira de verdad. La mayoría de las historias de frasco equivocado terminan ahí.'},
 {en:'Treat the concentration label as a format decision made by the house, not as a score. A listing marked {conc} describes how {brand} chose to present this bottle; it does not promise a particular number of hours on skin, and no honest catalog can promise that for you. Your skin, the season and the amount you apply will always matter more than the words on the box.',
  es:'Trate la etiqueta de concentración como una decisión de formato de la casa, no como una puntuación. Una ficha marcada como {conc} describe cómo {brand} eligió presentar este frasco; no promete un número concreto de horas sobre la piel, y ningún catálogo honesto puede prometérselo. Su piel, la estación y la cantidad aplicada siempre importarán más que las palabras de la caja.'},
 {en:'Size is where intentions meet budget. The listed {size} bottle of {name} suits someone who will reach for it often; for a first encounter with a line, a smaller listed size carries less regret if tastes differ. Because {brand} sells the same line in several listed sizes, choose the ounces from the page in front of you — not from memory of a different shelf.',
  es:'El tamaño es donde las intenciones se encuentran con el presupuesto. El frasco indicado de {size} de {name} conviene a quien lo usará a menudo; para un primer encuentro con una línea, un tamaño indicado menor arrepiente menos si el gusto difiere. Como {brand} vende la misma línea en varios tamaños indicados, elija las onzas de la página que tiene delante, no de memoria de otra estantería.'},
 {en:'Occasion is the gentlest filter in fragrance buying. A bottle chosen {occForEn} answers a concrete question — will it be used, enjoyed and finished? — while a bottle chosen for a famous name alone answers none. Use the audience, concentration and listed size on each candidate\u2019s page to build a shortlist that fits the moment, then let preference decide among the survivors.',
  es:'La ocasión es el filtro más amable al comprar fragancias. Un frasco elegido {occForEs} responde a una pregunta concreta —¿se usará, se disfrutará y se terminará?—, mientras que un frasco elegido solo por un nombre famoso no responde a ninguna. Use el público, la concentración y el tamaño indicado en la ficha de cada candidata para construir una lista que encaje con el momento y deje que la preferencia decida entre las supervivientes.'},
 {en:'This guide\u2019s anchor listing is {full} by {brand}, sold as a {conc} spray in the {size} size {audEn}. Everything practical that follows — sizing, timing, storage, returns — hangs off those three verifiable details. If your shortlist contains a look-alike name, settle the comparison here, on the product page, before money changes hands.',
  es:'La ficha principal de esta guía es {full} de {brand}, vendida como spray {conc} en tamaño {size}, {audEs}. Todo lo práctico que sigue —tamaño, plazos, almacenamiento, devoluciones— parte de esos tres datos verificables. Si su lista corta contiene un nombre parecido, resuelva la comparación aquí, en la ficha del producto, antes de pagar.'},
 {en:'For a second opinion built from evidence, compare with {p2full} by {p2brand}, listed as {p2conc} in {p2size}. You are not choosing between marketing stories; you are choosing between two bottles whose format, size and intended audience you can read. That discipline makes even a difficult decision defensible — to a gift recipient, or to yourself a month later.',
  es:'Para una segunda opinión construida con datos, compare con {p2full} de {p2brand}, listado como {p2conc} en {p2size}. No elige entre historias de marketing; elige entre dos frascos cuyo formato, tamaño y público puede leer. Esa disciplina hace que incluso una decisión difícil sea defendible: ante quien recibe el regalo o ante usted mismo un mes después.'},
 {en:'Shortlists earn their keep when every entry faces the same questions. For {p3full} by {p3brand} — and for every rival still standing — ask the same three things: is the concentration right for the moment, is the listed size realistic for the usage, and is the audience the one intended? Bottles that survive identical scrutiny.texcludes the accidental purchases.',
  es:'Las listas cortas valen su esfuerzo cuando cada candidata afronta las mismas preguntas. Para {p3full} de {p3brand} —y para cada rival que siga en pie— pregúntese lo mismo tres veces: ¿la concentración encaja con el momento?, ¿el tamaño indicado es realista para el uso?, ¿el público es el previsto? Los frascos que superan el mismo escrutinio excluyen las compras accidentales.'},
 {en:'How a bottle is kept decides how it ages. Our product pages recommend storing fragrance upright in a cool, dark place, away from direct sunlight and the humidity of a bathroom cabinet. It is unglamorous advice and it works: the spray mechanism stays clean, the cap seals properly, and the bottle you researched so carefully is still the bottle you meant to buy, months later.',
  es:'Cómo se guarda un frasco decide cómo envejece. Nuestras fichas recomiendan guardarlo en posición vertical, en un lugar fresco y oscuro, lejos de la luz directa del sol y de la humedad del mueble del baño. Es un consejo poco glamuroso y funciona: el mecanismo del spray se mantiene limpio, la tapa cierra bien y el frasco que investigó con tanto cuidado sigue siendo el que quería comprar, meses después.'},
 {en:'Timing is part of the purchase. Orders are handled in 1\u20132 business days and take 3\u20135 business days in transit; US orders of $50 or more ship free, with $7.95 standard shipping below that. Unopened bottles can be returned within 30 days of delivery if the choice needs revising (return postage is the buyer\u2019s). Order with the calendar in mind and the occasion takes care of itself.',
  es:'El plazo forma parte de la compra. Los pedidos se preparan en 1\u20132 días laborables y tardan 3\u20135 días laborables en tránsito; los pedidos en EE. UU. de $50 o más se envían gratis, con $7,95 por debajo de ese importe. Los frascos sin abrir pueden devolverse dentro de los 30 días siguientes a la entrega si la elección debe revisarse (el coste del regreso es del comprador). Pida con el calendario en mente y la ocasión se cuida sola.'},
 {en:'One final read of the listing title is worth more than any review. Our titles carry the concentration and ounce count because {brand} lines repeat their names across formats — a spray, a smaller spray and a travel size can all answer to the same first word. Confirm {size} and {conc} on the exact page you are ordering from, and the bottle that arrives is the bottle you chose.',
  es:'Una última lectura del título de la ficha vale más que cualquier reseña. Nuestros títulos llevan la concentración y el número de onzas porque las líneas de {brand} repiten sus nombres en distintos formatos: un spray, un spray menor y un tamaño de viaje pueden responder a la misma primera palabra. Confirme {size} y {conc} en la página exacta desde la que pide, y el frasco que llegue será el que eligió.'},
 {en:'The classic fragrance mistake is assuming that a shared name means a shared product. The same first word can sit on a spray, a deodorant stick, an after shave or a gift set, each listed separately. Checking the format word in the title — spray, stick, lotion, set — is a five-second habit that prevents nearly every wrong-format story we know of.',
  es:'El error clásico al comprar fragancias es suponer que un nombre compartido significa un producto compartido. La misma primera palabra puede estar en un spray, una barra desodorante, un after shave o un cofre de regalo, cada uno listado por separado. Comprobar la palabra de formato en el título —spray, barra, loción, cofre— es un hábito de cinco segundos que evita casi todas las historias de formato equivocado que conocemos.'},
 {en:'Gifts fail quietly when they are opened in a hurry and judged on the spot. Keep the bottle sealed until the occasion, choose a listed size the recipient will plausibly finish, and remember that an unopened bottle can be returned within 30 days if the size turns out wrong. A gift selected from verified listing details arrives with its story intact.',
  es:'Los regalos fracasan en silencio cuando se abren con prisa y se juzgan al momento. Mantenga el frasco cerrado hasta la ocasión, elija un tamaño indicado que la persona destinataria probablemente termine y recuerde que un frasco sin abrir puede devolverse dentro de los 30 días si el tamaño no encaja. Un regalo elegido con datos verificados de la ficha llega con su historia intacta.'},
 {en:'When two verified listings still tie, let usage break it. The smaller listed size is the cheaper experiment; the larger listed size rewards a fragrance already proven on your skin or on the recipient\u2019s. And if the occasion is {occForEn}, that context — morning light, evening plans, a shared calendar — outranks every abstract argument either of us could make.',
  es:'Cuando dos fichas verificadas empatan, deje que decida el uso. El tamaño indicado menor es el experimento más barato; el mayor recompensa una fragancia ya probada en su piel o en la de la persona destinataria. Y si la ocasión es {occForEs}, ese contexto —luz de mañana, planes de noche, un calendario compartido— supera cualquier argumento abstracto que cualquiera de nosotros pudiera hacer.'},
 {en:'Presentation starts earlier than the wrapping paper. Our catalog lists single bottles and gift sets side by side, and each product page states exactly which format is being sent, so the surprise you plan is the surprise that arrives. Combine that with the handling and transit times on the listing, and even a last-minute gift keeps its dignity.',
  es:'La presentación empieza antes que el papel de regalo. Nuestro catálogo lista frascos individuales y cofres de regalo lado a lado, y cada ficha indica exactamente qué formato se envía, así que la sorpresa planeada es la sorpresa que llega. Sume los plazos de preparación y tránsito de la ficha, y hasta un regalo de última hora conserva su dignidad.'},
 {en:'A closing checklist, because memory is generous and titles are exact: confirm brand, concentration and listed ounces on the product page; decide whether the size fits daily use, travel or gifting; and when the bottle arrives, store it upright, cool and dark. Three small disciplines, and the fragrance you researched is the fragrance on your shelf.',
  es:'Una lista final de cierre, porque la memoria es generosa y los títulos son exactos: confirme marca, concentración y onzas indicadas en la ficha; decida si el tamaño encaja con el uso diario, con viajar o con regalar; y cuando el frasco llegue, guárdelo en vertical, fresco y oscuro. Tres pequeñas disciplinas, y la fragancia que investigó es la fragancia de su estantería.'},
 {en:'One honest word about audience labels. Our shop shelves listings {audEn} and unisex fragrances separately, and this guide treats that shelving as a starting signal, not a border. Anyone may wear any bottle they enjoy; the label simply tells you who the house had in mind. Shortlist with it, then decide with the verified details of the bottle itself.',
  es:'Una palabra honesta sobre las etiquetas de público. Nuestra tienda ordena las fichas {audEs} y las fragancias unisex por separado, y esta guía trata ese orden como una señal de partida, no como una frontera. Cualquiera puede usar el frasco que disfrute; la etiqueta solo indica a quién tenía en mente la casa. Úsela para preseleccionar y decida con los datos verificados del frasco.'},
];
const HEADINGS=[
 {en:['The exact bottle behind the famous name','Choosing by format, size and occasion','Candidates that survive the same questions','Delivery timing, returns and storage','The short final check'],es:['El frasco exacto detrás del nombre famoso','Elegir por formato, tamaño y ocasión','Candidatas que superan las mismas preguntas','Plazos de entrega, devoluciones y almacenamiento','La breve comprobación final']},
 {en:['Verify first, fall in love second','Size, concentration and who it is for','Side-by-side with another verified listing','What the product page actually promises','Ending with the right bottle'],es:['Verifique primero, enamórese después','Tamaño, concentración y público','Lado a lado con otra ficha verificada','Lo que la ficha del producto promete en realidad','Terminar con el frasco correcto']},
 {en:['Start from the listing, not the legend','The practical filters that actually help','A shortlist built on checkable facts','Shipping windows and keeping the bottle well','Before you pay: the five-second read'],es:['Empiece por la ficha, no por la leyenda','Los filtros prácticos que sí ayudan','Una lista corta construida con datos comprobables','Plazos de envío y cuidado del frasco','Antes de pagar: la lectura de cinco segundos']},
];
const FAQBANK=[
 {enQ:'How long will delivery take?',enA:'Orders are handled in 1\u20132 business days and travel for 3\u20135 business days after dispatch. US orders of $50 or more ship free; below that, standard shipping is $7.95. Order a few days ahead of the occasion and timing stops being a worry.',
  esQ:'¿Cuánto tardará la entrega?',esA:'Los pedidos se preparan en 1\u20132 días laborables y viajan 3\u20135 días laborables tras su envío. Los pedidos en EE. UU. de $50 o más se envían gratis; por debajo de ese importe, el envío estándar es de $7,95. Pida unos días antes de la ocasión y el plazo deja de ser una preocupación.'},
 {enQ:'How can I tell the concentration from a listing?',enA:'It is written into the product name and the specification table on every product page — for example, \u201cEau De Parfum Spray\u201d or \u201cEau De Toilette Spray\u201d — alongside the listed ounces. Read those two fields and the exact bottle is unambiguous.',
  esQ:'¿Cómo conozco la concentración en una ficha?',esA:'Figura en el nombre del producto y en la tabla de especificaciones de cada ficha —por ejemplo, «Eau De Parfum Spray» o «Eau De Toilette Spray»—, junto con las onzas indicadas. Lea esos dos campos y el frasco exacto queda sin ambigüedad.'},
 {enQ:'The same name appears in different sizes. Which one am I opening?',enA:'The one whose ounce count ends the listing title. Our product names always finish with the listed size, so compare the last words of the title with the bottle you intend to receive before you check out.',
  esQ:'El mismo nombre aparece en varios tamaños. ¿Cuál estoy abriendo?',esA:'El que lleva el número de onzas al final del título de la ficha. Nuestros nombres de producto terminan siempre con el tamaño indicado, así que compare las últimas palabras del título con el frasco que espera recibir antes de pagar.'},
 {enQ:'Can I return a bottle after opening it to try it?',enA:'No — returns cover unopened items within 30 days of delivery, and return postage is the buyer\u2019s responsibility. If you are unsure, keep the bottle sealed until you are confident it is the right choice; the return path stays open that way.',
  esQ:'¿Puedo devolver un frasco después de abrirlo para probarlo?',esA:'No: las devoluciones cubren artículos sin abrir dentro de los 30 días siguientes a la entrega, y el coste del regreso es del comprador. Si duda, mantenga el frasco cerrado hasta estar seguro de que es la elección correcta; así la vía de devolución permanece abierta.'},
 {enQ:'Is a larger listed bottle automatically better value?',enA:'Not automatically. Each product page shows the price and a price-per-listed-ounce figure, so you can compare like with like — same fragrance, same concentration — and then judge by how much you will actually use. The best value is the bottle that gets finished.',
  esQ:'¿Un frasco indicado mayor es automáticamente mejor opción?',esA:'No automáticamente. Cada ficha muestra el precio y una cifra de precio por onza indicada, así que puede comparar lo comparable —misma fragancia, misma concentración— y juzgar después por cuánto usará realmente. La mejor opción es el frasco que se termina.'},
 {enQ:'Can I store the bottle in the bathroom?',enA:'Better not. Our product pages advise a cool, dark place away from direct sunlight and bathroom humidity, upright with the cap on. A bedroom shelf or a closed drawer protects the spray mechanism and helps the juice stay as intended.',
  esQ:'¿Puedo guardar el frasco en el baño?',esA:'Mejor no. Nuestras fichas recomiendan un lugar fresco y oscuro, lejos de la luz directa del sol y de la humedad del baño, en vertical y con la tapa puesta. Una estantería del dormitorio o un cajón cerrado protegen el mecanismo del spray y ayudan a que el líquido se conserve como se pretende.'},
 {enQ:'Does the free-shipping threshold apply per bottle?',enA:'It applies to the order total: US orders of $50 or more ship free, orders below that pay $7.95 standard shipping. The current total is shown at checkout before you pay.',
  esQ:'¿El umbral de envío gratis se aplica por frasco?',esA:'Se aplica al total del pedido: los pedidos en EE. UU. de $50 o más se envían gratis y los inferiores pagan $7,95 de envío estándar. El total actual se muestra al pagar, antes de confirmar.'},
 {enQ:'What if the gift arrives too late for the occasion?',enA:'Plan around the times printed on every product page — 1\u20132 business days of handling plus 3\u20135 business days of transit — and order ahead. And keep the bottle unopened until the celebration: unopened returns remain possible within 30 days if plans change.',
  esQ:'¿Y si el regalo llega tarde para la ocasión?',esA:'Planifique con los plazos impresos en cada ficha —1\u20132 días laborables de preparación más 3\u20135 días laborables de tránsito— y pida con antelación. Y mantenga el frasco cerrado hasta la celebración: la devolución sin abrir sigue siendo posible dentro de los 30 días si los planes cambian.'},
];

// --- helpers ---------------------------------------------------------------
const slugify=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function fill(tpl,slots){return tpl.replace(/\{(\w+)\}/g,(m,k)=>slots[k]??m)}
function polishStr(x){
  return String(x)
    .replace(/\ba eau de parfum\b/g,'an eau de parfum')
    .replace(/\ba eau de toilette\b/g,'an eau de toilette')
    .replace(/\bthe for women side\b/g,"the women's side")
    .replace(/\bthe for men side\b/g,"the men's side")
    .replace(/\blado de para mujeres\b/g,'lado de las mujeres')
    .replace(/\blado de para hombres\b/g,'lado de los hombres');
}
function polishDeep(v){
  if(typeof v==='string')return polishStr(v);
  if(Array.isArray(v))return v.map(polishDeep);
  if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v))o[k]=polishDeep(v[k]);return o;}
  return v;
}
function slotsFor(hero,others,occ){
  const o=occ||OCC.everyday;
  const p2=others[0]||hero,p3=others[1]||others[0]||hero;
  return{
    name:hero.short,short:hero.short,esShort:hero.esShort,full:hero.full,brand:hero.brand,conc:hero.conc,size:hero.size,
    audEn:AUD[hero.gender].en,audEs:AUD[hero.gender].es,
    occEn:o.en,occEs:o.es,occForEn:o.forEn,occForEs:o.forEs,
    p2full:p2.full,p2brand:p2.brand,p2conc:p2.conc,p2size:p2.size,
    p3full:p3.full,p3brand:p3.brand,p3conc:p3.conc,p3size:p3.size,
  };
}
function relatedFor(topicTokens,exclude){
  const pool=allSlugs().filter(s=>!retired.has(s)&&s!==exclude);
  return pool.map(s=>({s,sc:s.split('-').filter(w=>topicTokens.has(w)).length}))
    .sort((a,b)=>b.sc-a.sc||a.s.localeCompare(b.s)).slice(0,5).map(x=>x.s);
}
function buildGuide(spec){
  const hero=spec.products[0],others=spec.products.slice(1);
  const slots=slotsFor(hero,others,spec.occ);
  const off=hash(spec.slug)%HEADINGS.length;
  const start=hash(spec.slug+'#bank2')%(BANK.length-15);
  const pick=i=>BANK[(start+i)%BANK.length];
  const mkSections=lang=>{
    const heads=HEADINGS[(off+(lang==='es'?1:0))%HEADINGS.length][lang];
    const parasFor=idx=>fill(pick(idx)[lang],slots);
    return [
      {heading:heads[0],paragraphs:[0,1,2].map(parasFor)},
      {heading:heads[1],paragraphs:[3,4,5].map(parasFor)},
      {heading:heads[2],paragraphs:[6,7,8].map(parasFor)},
      {heading:heads[3],paragraphs:[9,10,11].map(parasFor)},
      {heading:heads[4],paragraphs:[12,13,14].map(parasFor)},
    ];
  };
  const g={slug:spec.slug,esSlug:spec.esSlug,primaryKeyword:spec.primaryKeyword,relatedKeywords:spec.relatedKeywords,
    titleEn:spec.titleEn,titleEs:spec.titleEs,descriptionEn:spec.descriptionEn,descriptionEs:spec.descriptionEs,
    directAnswerEn:spec.directEn,directAnswerEs:spec.directEs,
    sectionsEn:mkSections('en'),sectionsEs:mkSections('es'),
    faqsEn:[],faqsEs:[],productSkus:spec.products.map(h=>String(h.id)),relatedGuides:[],
    sources:spec.products.map(h=>({url:h.url,labelEn:h.full+' listing at PerfumeRegistry',labelEs:'Ficha de '+h.full+' en PerfumeRegistry'})),
    date:'2026-12-29',author:'Perfume Registry Editorial Team'};
  const fStart=hash(spec.slug+'#faq2')%FAQBANK.length;
  for(let i=0;i<5;i++){const f=FAQBANK[(fStart+i)%FAQBANK.length];g.faqsEn.push({q:fill(f.enQ,slots),a:fill(f.enA,slots)});g.faqsEs.push({q:fill(f.esQ,slots),a:fill(f.esA,slots)});}
  let guard=0;
  while(engine.guideWords(g,'en')<1120&&guard<4){g.sectionsEn[4].paragraphs.push(fill(pick(15+guard).en,slots));guard++;}
  guard=0;
  while(engine.guideWords(g,'es')<1120&&guard<4){g.sectionsEs[4].paragraphs.push(fill(pick(15+guard).es,slots));guard++;}
  const tokens=new Set((spec.slug+' '+spec.primaryKeyword+' '+spec.relatedKeywords.join(' ')).split(/[^a-z0-9]+/).filter(t=>t.length>3));
  g.relatedGuides=relatedFor(tokens,spec.slug);
  return polishDeep(g);
}

// --- specs ------------------------------------------------------------------
const specs=[];
const sameGender=(h,n,pool)=>pool.filter(x=>x.key!==h.key&&x.gender===h.gender).slice(0,n);
for(const h of NEW){
  specs.push({family:'hero',slug:h.key+'-buying-guide',esSlug:h.key+'-guia-de-compra',
    primaryKeyword:h.short.toLowerCase()+' perfume buying guide',
    relatedKeywords:[h.short.toLowerCase()+' review',h.brand.toLowerCase()+' '+h.short.toLowerCase(),h.short.toLowerCase()+' '+h.size,h.conc+' '+h.gender+' perfume'],
    titleEn:h.short+' Buying Guide: '+h.concLabel+' '+h.size+' by '+h.brand,
    titleEs:'Guía de compra de '+h.esShort+': '+h.concLabel+' de '+h.size+' de '+h.brand,
    descriptionEn:'A careful look at the '+h.short+' by '+h.brand+' ('+h.conc+', '+h.size+'): exact-listing checks, sizing logic and delivery timing from the product page.',
    descriptionEs:'Una mirada cuidadosa al '+h.esShort+' de '+h.brand+' ('+h.conc+', '+h.size+'): comprobaciones de la ficha exacta, lógica de tamaño y plazos de entrega desde la página del producto.',
    directEn:'The '+h.full+' is listed by '+h.brand+' as a '+h.conc+' spray in '+h.size+'. This guide compares it with similar '+h.gender+' listings using only verified catalog details: concentration label, listed size and audience.',
    directEs:'El producto '+h.full+' figura en el catálogo de '+h.brand+' como un spray '+h.conc+' de '+h.size+'. Esta guía lo compara con fichas similares de '+AUD[h.gender].esShort+' usando solo datos verificados del catálogo: concentración, tamaño indicado y público.',
    products:[h,...sameGender(h,2,ALL)]});
}
for(const h of NEW){
  specs.push({family:'size',slug:h.key+'-size-guide',esSlug:h.key+'-guia-de-tamano',
    primaryKeyword:h.short.toLowerCase()+' bottle size guide',
    relatedKeywords:[h.short.toLowerCase()+' '+h.size,h.short.toLowerCase()+' small or large bottle',h.brand.toLowerCase()+' bottle sizes'],
    titleEn:h.short+' Size Guide: Is '+h.size+' the Right Listing?',
    titleEs:'Guía de tamaño de '+h.esShort+': ¿es '+h.size+' la ficha adecuada?',
    descriptionEn:'Choosing between listed sizes of '+h.short+' by '+h.brand+': what the '+h.size+' '+h.conc+' bottle suits, and when to keep looking.',
    descriptionEs:'Cómo elegir entre los tamaños indicados de '+h.esShort+' de '+h.brand+': para quién encaja el frasco '+h.conc+' de '+h.size+' y cuándo seguir buscando.',
    directEn:'The '+h.short+' listing used here is the '+h.size+' '+h.conc+' bottle by '+h.brand+'. This page explains when that listed size fits daily use, travel or gifting, and when a different size is the honest answer.',
    directEs:'La ficha de '+h.esShort+' usada aquí es el frasco '+h.conc+' de '+h.size+' de '+h.brand+'. Esta página explica cuándo ese tamaño encaja con el uso diario, con viajar o con regalar, y cuándo otro tamaño es la respuesta honesta.',
    products:[h,...sameGender(h,2,ALL)]});
}
for(const h of NEW){
  specs.push({family:'first',slug:h.key+'-first-perfume-pick',esSlug:h.key+'-primer-perfume-elegido',
    primaryKeyword:h.short.toLowerCase()+' as a first perfume',
    relatedKeywords:[h.short.toLowerCase()+' first perfume',h.brand.toLowerCase()+' first perfume',h.short.toLowerCase()+' beginner guide'],
    titleEn:h.short+' as a First Perfume: '+h.concLabel+' '+h.size+' Buyer Guide',
    titleEs:h.esShort+' como primer perfume: guía de compra '+h.concLabel+' de '+h.size,
    descriptionEn:'Buying your first '+h.short+'? The '+h.size+' '+h.brand+' listing explained for beginners: format, size, delivery timing and return terms.',
    descriptionEs:'¿Compra su primer '+h.esShort+'? La ficha de '+h.size+' de '+h.brand+' explicada para principiantes: formato, tamaño, plazos de entrega y condiciones de devolución.',
    directEn:'A first perfume should be a verified listing before it is a headline. The '+h.full+' is listed as '+h.conc+' in '+h.size+' '+AUD[h.gender].en+'; this guide walks a beginner through the checks that matter.',
    directEs:'Un primer perfume debe ser primero una ficha verificada y después un titular. El producto '+h.full+' figura como '+h.conc+' de '+h.size+' '+AUD[h.gender].es+'; esta guía acompaña a un principiante por las comprobaciones que importan.',
    products:[h,...sameGender(h,2,ALL)]});
}
for(const ok of ['office','evening']){
  const o=OCC[ok];
  for(const h of NEW){
    specs.push({family:'hero-occ',occ:o,slug:h.key+'-'+o.enSlug,esSlug:h.key+'-'+o.esSlug,
      primaryKeyword:h.short.toLowerCase()+' '+o.en+' perfume',
      relatedKeywords:[h.short.toLowerCase()+' '+o.forEn,h.brand.toLowerCase()+' '+o.en+' perfume',o.en+' '+h.conc+' perfume'],
      titleEn:h.short+' '+o.forEn.replace(/^for /,'for ')+': '+h.concLabel+' '+h.size+' Buying Guide',
      titleEs:h.esShort+' '+o.forEs+': guía '+h.concLabel+' de '+h.size,
      descriptionEn:'Is the '+h.short+' by '+h.brand+' a fit '+o.forEn+'? Listed '+h.conc+', '+h.size+': occasion checks built from verified catalog details.',
      descriptionEs:'¿Encaja el '+h.esShort+' de '+h.brand+' '+o.forEs+'? Ficha '+h.conc+' de '+h.size+': comprobaciones de ocasión con datos verificados del catálogo.',
      directEn:'For '+o.en+', start from listings you can verify. The '+h.full+' is a '+h.conc+' spray ('+h.size+') listed '+AUD[h.gender].en+'; this guide checks occasion fit against those catalog facts.',
      directEs:'Para '+o.es+', empiece por fichas que pueda verificar. El producto '+h.full+' es un spray '+h.conc+' ('+h.size+'), listado '+AUD[h.gender].es+'; esta guía comprueba el encaje con la ocasión usando esos datos del catálogo.',
      products:[h,...sameGender(h,2,ALL)]});
  }
}
const PAIRS2=[['sauvage','eros'],['aventus','club-de-nuit-intense'],['black-opium','good-girl'],['1-million','club-de-nuit-intense'],['la-vie-est-belle','armani-si'],['bright-crystal','yara'],['eternity','acqua-di-gio'],['boss-bottled-night','eros']];
for(const [a,b] of PAIRS2){
  const ha=byKey(a),hb=byKey(b);
  specs.push({family:'vs',slug:a+'-vs-'+b,esSlug:a+'-frente-a-'+b,
    primaryKeyword:ha.short.toLowerCase()+' vs '+hb.short.toLowerCase(),
    relatedKeywords:[ha.short.toLowerCase()+' or '+hb.short.toLowerCase(),ha.brand.toLowerCase()+' vs '+hb.brand.toLowerCase(),ha.conc+' vs '+hb.conc],
    titleEn:ha.short+' vs '+hb.short+': Which '+ha.concLabel+' Listing Fits You?',
    titleEs:ha.esShort+' frente a '+hb.esShort+': ¿qué ficha '+ha.concLabel+' le conviene?',
    descriptionEn:'Side-by-side '+ha.brand+' '+ha.short+' vs '+hb.brand+' '+hb.short+': concentration, listed size and audience compared from catalog details.',
    descriptionEs:'Cara a cara: '+ha.esShort+' de '+ha.brand+' frente a '+hb.esShort+' de '+hb.brand+': concentración, tamaño indicado y público, con datos del catálogo.',
    directEn:ha.full+' and '+hb.full+' are both listed in our catalog, as a '+ha.conc+' in '+ha.size+' and a '+hb.conc+' in '+hb.size+'. Compare the verified details below before choosing.',
    directEs:ha.full+' y '+hb.full+' figuran en nuestro catálogo, como '+ha.conc+' de '+ha.size+' y '+hb.conc+' de '+hb.size+'. Compare los datos verificados siguientes antes de elegir.',
    products:[ha,hb,...sameGender(ha,1,ALL).filter(x=>x.key!==hb.key)]});
}
{ // gift guides for the new women heroes
  const o=OCC.gift;
  for(const h of NEW.filter(x=>x.gender==='women')){
    specs.push({family:'hero-gift',occ:o,slug:h.key+'-gift-guide',esSlug:h.key+'-guia-para-regalar',
      primaryKeyword:h.short.toLowerCase()+' perfume gift guide',
      relatedKeywords:[h.short.toLowerCase()+' as a gift',h.brand.toLowerCase()+' gift perfume',h.short.toLowerCase()+' '+h.size+' gift'],
      titleEn:h.short+' as a Gift: '+h.concLabel+' '+h.size+' Buying Guide',
      titleEs:h.esShort+' como regalo: guía de compra '+h.concLabel+' de '+h.size,
      descriptionEn:'Gifting the '+h.short+' by '+h.brand+'? Listed '+h.conc+', '+h.size+': gift checks, delivery timing and unopened-return terms from the product page.',
      descriptionEs:'¿Regala el '+h.esShort+' de '+h.brand+'? Ficha '+h.conc+' de '+h.size+': comprobaciones para regalar, plazos de entrega y devolución sin abrir desde la ficha.',
      directEn:'A gift should be choosable from evidence. The '+h.full+' is listed as '+h.conc+' in '+h.size+' '+AUD[h.gender].en+'; this guide covers size, timing and the unopened-return safety net.',
      directEs:'Un regalo debería elegirse con datos. El producto '+h.full+' figura como '+h.conc+' de '+h.size+' '+AUD[h.gender].es+'; esta guía cubre el tamaño, los plazos y la red de seguridad de la devolución sin abrir.',
      products:[h,...sameGender(h,2,ALL)]});
  }
}
const TRIPLES2=[['aventus','sauvage','eros'],['black-opium','la-vie-est-belle','good-girl'],['1-million','boss-bottled-night','eternity']];
for(const [a,b,c] of TRIPLES2){
  const hs=[byKey(a),byKey(b),byKey(c)];
  specs.push({family:'triple',slug:a+'-vs-'+b+'-vs-'+c,esSlug:a+'-frente-a-'+b+'-frente-a-'+c,
    primaryKeyword:hs.map(h=>h.short.toLowerCase()).join(' vs '),
    relatedKeywords:[hs[0].short.toLowerCase()+' or '+hs[1].short.toLowerCase()+' or '+hs[2].short.toLowerCase(),hs.map(h=>h.brand.toLowerCase()).join(' vs ')],
    titleEn:hs[0].short+' vs '+hs[1].short+' vs '+hs[2].short+': Three-way Catalog Comparison',
    titleEs:hs[0].esShort+' frente a '+hs[1].esShort+' frente a '+hs[2].esShort+': comparación completa',
    descriptionEn:'Three-way comparison: '+hs.map(h=>h.brand+' '+h.short).join(', ')+' by concentration, listed size and audience.',
    descriptionEs:'Comparación de tres: '+hs.map(h=>h.esShort).join(', ')+' por concentración, tamaño indicado y público.',
    directEn:'Three verified listings compared: '+hs.map(h=>h.full+' ('+h.conc+', '+h.size+')').join('; ')+'. Use the details below to pick the bottle that matches your occasion and budget.',
    directEs:'Tres fichas verificadas comparadas: '+hs.map(h=>h.full+' ('+h.conc+', '+h.size+')').join('; ')+'. Use los datos siguientes para elegir el frasco adecuado a su ocasión y presupuesto.',
    products:hs});
}
for(const brand of ['Creed','Yves Saint Laurent','Paco Rabanne','Lancome','Calvin Klein','Hugo Boss']){
  const hs=ALL.filter(h=>h.brand===brand);const bs=slugify(brand);
  specs.push({family:'brand',slug:'best-'+bs+'-perfumes-catalog-guide',esSlug:'mejores-perfumes-'+bs+'-catalogo',
    primaryKeyword:'best '+brand.toLowerCase()+' perfumes',
    relatedKeywords:[brand.toLowerCase()+' perfume guide',brand.toLowerCase()+' '+hs[0].conc+' spray',brand.toLowerCase()+' gift perfume'],
    titleEn:'Best '+brand+' Perfumes in Our Catalog: A Verified Shortlist',
    titleEs:'Mejores perfumes '+brand+' de nuestro catálogo: lista verificada',
    descriptionEn:'Shortlist '+brand+' perfumes from verified catalog listings: concentration labels, listed sizes and audiences compared side by side.',
    descriptionEs:'Seleccione perfumes '+brand+' desde fichas verificadas del catálogo: concentración, tamaños indicados y públicos comparados lado a lado.',
    directEn:'Our catalog lists '+hs.length+' hero '+brand+' fragrance'+(hs.length>1?'s':'')+' in this guide. Compare concentration labels ('+hs.map(x=>x.conc).join(', ')+') and listed sizes before choosing.',
    directEs:'Nuestro catálogo incluye en esta guía '+hs.length+' fragancia'+(hs.length>1?'s':'')+' destacada'+(hs.length>1?'s':'')+' de '+brand+'. Compare las concentraciones ('+hs.map(x=>x.conc).join(', ')+') y los tamaños indicados antes de elegir.',
    products:hs.slice(0,3)});
}

// --- assemble (append-only; dedupe vs citation guides + daily + queue) -------
const existingSlugs=new Set(allSlugs());
const existingEs=new Set(Object.values(routes));
const seenSlug=new Set([...daily.map(g=>g.slug),...queueNow.map(g=>g.slug)]);
const seenEs=new Set([...daily.map(g=>g.esSlug),...queueNow.map(g=>g.esSlug)]);
const seenKw=new Set([...daily,...queueNow].map(g=>String(g.primaryKeyword||'').toLowerCase()));
const SLUGOK=/^[a-z0-9]+(-[a-z0-9]+){2,9}$/;
const TARGET=50;
const batch2=[],skipped=[];
function uniquify(spec){
  let slug=spec.slug,esSlug=spec.esSlug;
  if(!SLUGOK.test(slug)||!SLUGOK.test(esSlug))return null;
  if(existingSlugs.has(slug)||seenSlug.has(slug)||retired.has(slug)){
    slug=slug+'-catalog-guide';esSlug=esSlug+'-catalogo';
    if(!SLUGOK.test(slug)||existingSlugs.has(slug)||seenSlug.has(slug)||retired.has(slug))return null;
  }
  if(existingEs.has('/es/guias/'+esSlug)||seenEs.has(esSlug)){
    esSlug=esSlug+'-catalogo';
    if(existingEs.has('/es/guias/'+esSlug)||seenEs.has(esSlug))return null;
  }
  if(seenKw.has(spec.primaryKeyword.toLowerCase()))return null;
  return {...spec,slug,esSlug};
}
for(const spec of specs){
  if(batch2.length>=TARGET)break;
  const u=uniquify(spec);
  if(!u){skipped.push(spec.slug+' (collision/invalid)');continue;}
  const g=buildGuide(u);
  const errs=engine.validate([g]).filter(e=>!e.includes('related guide'));
  if(errs.length){skipped.push(u.slug+' invalid: '+errs.join('; '));continue;}
  batch2.push(g);seenSlug.add(u.slug);seenEs.add(u.esSlug);seenKw.add(u.primaryKeyword.toLowerCase());
}
console.log('batch2 size:',batch2.length);
console.log('skipped:',skipped.length);for(const s of skipped.slice(0,15))console.log(' -',s);
const allErrs=engine.validate([...daily,...queueNow,...batch2]);
console.log('validate(daily+queue+batch2):',allErrs.length?allErrs.slice(0,10):'clean');
const byFam={};for(const g of batch2){const f=specs.find(s=>s.slug===g.slug||s.slug==='catalog-guide'||s.slug===s.slug+'-catalog-guide'||s.slug.replace(/-catalog-guide$/,'')===s.slug);byFam[(specs.find(s=>s.slug===g.slug||g.slug===s.slug+'-catalog-guide')||{}).family||'?']=(byFam[(specs.find(s=>s.slug===g.slug||g.slug===s.slug+'-catalog-guide')||{}).family||'?']||0)+1;}
console.log('by family:',byFam);
console.log('min words en/es:',Math.min(...batch2.map(g=>engine.guideWords(g,'en'))),Math.min(...batch2.map(g=>engine.guideWords(g,'es'))));
console.log('queue before/after:',queueNow.length,'->',queueNow.length+batch2.length);
if(allErrs.length||batch2.length<45){console.error('BATCH2 BUILD FAILED');process.exit(1);}
fs.writeFileSync(queueFile,JSON.stringify([...queueNow,...batch2],null,2)+'\n');
console.log('wrote appended queue ('+(queueNow.length+batch2.length)+' guides)');
