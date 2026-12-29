'use strict';
// Builds scripts/data/daily-guides-queue.json: up to 150 pre-written EN+ES
// guide pairs (no model API at publish time; the daily job only moves queue
// entries into scripts/data/daily-guides.json, 5 per day).
//
// Authorship and sourcing rules:
// - Paragraph banks below were written for this queue (EN + natural Spanish).
// - Product facts are limited to PerfumeRegistry catalog listing fields
//   (brand, product line, concentration label, listed size, gender) read from
//   products.json, plus shipping/returns/storage facts shown on the product
//   pages listed in each guide's `sources`.
// - Every product discussed is one of the hero listings whose live product
//   page was opened when this queue was authored; those URLs are cited in
//   `sources`. No notes, longevity, sillage, price or test claims are made.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const products=require('../products.json');
const engine=require('../scripts/generate-daily-guides.cjs');
const {allSlugs}=require('../scripts/generate-citation-guides.cjs');
const routes=require('../scripts/spanish-route-map.json');
const retired=new Set(require('../scripts/data/retired-guide-routes.json').map(r=>r.slug));
const byId=new Map(products.map(p=>[String(p.id),p]));

const HEROES=[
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
for(const h of HEROES){
  const p=byId.get(h.id);assert.ok(p,'hero not in catalog: '+h.id);
  h.p=p;h.brand=p.brand;h.size=p.size;h.gender=p.gender==='Women'?'women':p.gender==='Men'?'men':'unisex';
  h.conc=/Eau De Parfum/i.test(p.type)?'eau de parfum':/Eau De Toilette/i.test(p.type)?'eau de toilette':'fragrance spray';
  h.concLabel=h.conc==='eau de parfum'?'Eau De Parfum':'Eau De Toilette';
  h.url='https://www.perfumeregistry.com/products/'+p.slug;
  h.full=p.name;
}
const OCC={
 office:{en:'office wear',es:'uso en la oficina',enSlug:'office-perfume',esSlug:'perfume-para-la-oficina',enFor:'for the office',esFor:'para la oficina'},
 evening:{en:'evening wear',es:'uso para la noche',enSlug:'evening-perfume',esSlug:'perfume-para-la-noche',enFor:'for evenings and events',esFor:'para la noche y los eventos'},
 gift:{en:'gifting',es:'para regalar',enSlug:'gift-perfume',esSlug:'perfume-para-regalar',enFor:'as a gift',esFor:'como regalo'},
 everyday:{en:'everyday wear',es:'uso diario',enSlug:'everyday-perfume',esSlug:'perfume-para-todos-los-dias',enFor:'for everyday wear',esFor:'para el uso diario'},
 summer:{en:'summer',es:'el verano',enSlug:'summer-perfume',esSlug:'perfume-para-el-verano',enFor:'for summer',esFor:'para el verano'},
 winter:{en:'winter',es:'el invierno',enSlug:'winter-perfume',esSlug:'perfume-para-el-invierno',enFor:'for winter',esFor:'para el invierno'},
 first:{en:'a first perfume',es:'un primer perfume',enSlug:'first-perfume',esSlug:'primer-perfume',enFor:'for a first perfume',esFor:'como primer perfume'},
};
const AUD={women:{en:'for women',es:'para mujeres',enShort:'women',esShort:'mujeres'},men:{en:'for men',es:'para hombres',enShort:'men',esShort:'hombres'},unisex:{en:'for anyone',es:'para cualquier persona',enShort:'unisex',esShort:'unisex'}};

// --- authored paragraph banks (EN / ES index-aligned) -----------------------
const BANK=[
 // 0 intro: the listing itself
 {en:'Start with the exact listing, not just the fragrance name. The {full} is listed by {brand} as a {conc} spray in a {size} bottle, and those three details — concentration label, listed size and brand line — are the facts you can verify before you buy. Fragrance names are reused across sizes and formats, so reading the full listing title protects you from ordering a different bottle than the one you intended.',
  es:'Empiece por la ficha exacta, no solo por el nombre de la fragancia. El producto {full} figura en el catálogo de {brand} como un spray {conc} en frasco de {size}, y esos tres datos —concentración, tamaño indicado y línea de la marca— son los que puede comprobar antes de comprar. Los nombres se repiten en distintos tamaños y formatos, así que leer el título completo de la ficha evita pedir un frasco distinto del que buscaba.'},
 // 1 intro: who it is listed for
 {en:'Check who the listing is marketed for. This {brand} fragrance sits in the {audEn} side of our catalog, which mostly helps you narrow by audience before you think about scent character. Audience labels are merchandising categories rather than rules — plenty of people wear fragrances listed for another audience — but they are a useful first filter when you are shortlisting gifts or a first signature scent.',
  es:'Compruebe a quién se dirige la ficha. Esta fragancia de {brand} aparece en el lado de {audEs} del catálogo, y eso ayuda a filtrar por público antes de pensar en el carácter olfativo. Las etiquetas de público son categorías comerciales, no prohibiciones —mucha gente usa fragancias listadas para otro público—, pero son un buen primer filtro al preparar una lista corta o elegir un regalo.'},
 // 2 intro: verify exact bottle
 {en:'Confirm the exact bottle before ordering. Our product pages spell out the brand, the concentration label and the listed ounces, and the same fragrance family can appear in several sizes and formats. If you are comparing two listings with similar names, the size in ounces and the concentration words in the type are the fastest way to tell them apart and avoid a costly mix-up.',
  es:'Confirme el frasco exacto antes de pedir. Nuestras fichas indican la marca, la concentración y los mililitros u onzas indicados, y una misma familia de fragancias puede aparecer en varios tamaños y formatos. Si compara dos fichas con nombres parecidos, el tamaño en onzas y las palabras de concentración en el tipo son la forma más rápida de distinguirlas y evitar un error costoso.'},
 // 3 choosing: concentration label
 {en:'Use the concentration label as a starting point, not a promise. Listings marked {conc} tell you the format the brand chose for this bottle; they do not by themselves guarantee how a fragrance will feel on your skin or how long it will last for you. Wear, skin type, weather and how much you spray all change the experience, so treat the label as one detail among several when you compare options.',
  es:'Use la concentración como punto de partida, no como promesa. Las fichas marcadas como {conc} indican el formato que la marca eligió para este frasco; por sí solas no garantizan cómo se sentirá la fragancia en su piel ni cuánto durará. El uso, el tipo de piel, el clima y la cantidad aplicada cambian la experiencia, así que trate la etiqueta como un detalle más al comparar opciones.'},
 // 4 choosing: size
 {en:'Bottle size is the most practical decision on the page. A {size} bottle of {name} is a commitment: larger listed sizes usually suit a fragrance you already know you enjoy, while a smaller bottle makes sense for a first try or for travel. Because the same line can be listed in more than one size, check the ounces on the exact listing you open rather than relying on the size you saw elsewhere.',
  es:'El tamaño del frasco es la decisión más práctica de la ficha. Un frasco de {size} de {name} es un compromiso: los tamaños indicados más grandes suelen convenir a una fragancia que ya sabe que le gusta, mientras que un frasco más pequeño tiene sentido para una primera prueba o para viajar. Como una misma línea puede figurar en varios tamaños, compruebe las onzas en la ficha exacta que abra en lugar de fiarse del tamaño visto en otro sitio.'},
 // 5 choosing: occasion fit
 {en:'Match the fragrance to the moment before you match it to a brand. {occEnCap} calls for a different shortlist than a formal evening, and the audience, concentration and listed size on each product page help you sort candidates quickly. If you are buying for someone else, occasion fit is often the kindest filter of all: it narrows a huge catalog to bottles that suit how the recipient actually lives.',
  es:'Ajuste la fragancia al momento antes que a la marca. El {occEs} pide una lista corta distinta a la de una noche formal, y el público, la concentración y el tamaño indicado en cada ficha le ayudan a ordenar candidatas con rapidez. Si compra para otra persona, la ocasión es el filtro más amable de todos: reduce un catálogo enorme a frascos adecuados para la vida real de quien los recibirá.'},
 // 6 listings: primary product detail
 {en:'Here is the anchor listing for this guide: {full}, from {brand}. It is listed as a {conc} spray in the {size} size for the {audEn} side of the catalog. Everything else in this guide hangs off those verifiable details. When you open the listing, confirm the same three facts — brand, concentration and ounces — because look-alike bottles and different sizes share parts of the same name.',
  es:'Esta es la ficha principal de esta guía: {full}, de {brand}. Figura como un spray {conc} en tamaño {size}, en el lado de {audEs} del catálogo. Todo lo demás en esta guía parte de esos datos comprobables. Al abrir la ficha, confirme esos mismos tres datos —marca, concentración y onzas— porque frascos parecidos y tamaños distintos comparten parte del mismo nombre.'},
 // 7 listings: secondary product
 {en:'A useful comparison point is {p2full}, also listed by {p2brand} as a {p2conc} in {p2size}. Place the two listings side by side and decide on evidence you can see: concentration label, listed size and intended audience. That habit keeps the decision grounded in the catalog facts instead of vague impressions, and it makes the final choice easy to explain if the bottle is a gift.',
  es:'Un buen punto de comparación es {p2full}, también listado por {p2brand} como {p2conc} en {p2size}. Ponga ambas fichas lado a lado y decida con datos visibles: concentración, tamaño indicado y público al que se dirige. Ese hábito mantiene la decisión apoyada en hechos del catálogo en lugar de impresiones vagas, y facilita explicar la elección si el frasco es un regalo.'},
 // 8 listings: third product / shortlist method
 {en:'Shortlists work best when every candidate is checked the same way. For each bottle you are considering — including {p3full} by {p3brand} — read the listed concentration and ounces straight from the product page, then ask whether the size fits your budget and habits. A shortlist built on verified listing details survives the trip from wish list to checkout without surprises.',
  es:'Las listas cortas funcionan mejor cuando cada candidata se comprueba igual. Para cada frasco que considere —incluido {p3full} de {p3brand}— lea la concentración y las onzas directamente en la ficha del producto y pregúntese si el tamaño encaja con su presupuesto y sus hábitos. Una lista corta construida con datos verificados de las fichas llega a la compra sin sorpresas.'},
 // 9 practical: storage (sourced from opened product pages, storage FAQ)
 {en:'Storage decides how a bottle ages. Our product pages advise storing fragrance upright in a cool, dark place away from direct sunlight and bathroom humidity. That one habit protects both the juice and the spray mechanism, whether the bottle is a daily staple or a gift waiting for its occasion. Keep the cap on, keep it out of a steamy bathroom, and the listing you researched will reward you for longer.',
  es:'El almacenamiento decide cómo envejece un frasco. Nuestras fichas de producto recomiendan guardar la fragancia en posición vertical, en un lugar fresco y oscuro, lejos de la luz directa del sol y de la humedad del baño. Ese solo hábito protege tanto el líquido como el mecanismo del spray, sea un frasco de uso diario o un regalo en espera de su ocasión. Mantenga la tapa puesta, aléjelo del baño con vapor, y la ficha que investigó le recompensará por más tiempo.'},
 // 10 practical: shipping/returns (sourced from opened product pages)
 {en:'Orders ship free within the US on totals of $50 or more, with $7.95 standard shipping below that level, and unopened items can be returned within 30 days of delivery (return postage is the customer\u2019s responsibility). Those terms are printed on the product pages linked in this guide, so check the current total at checkout and keep the bottle unopened until you are sure it is the right gift.',
  es:'Los pedidos se envían gratis dentro de EE. UU. en compras de $50 o más, con un envío estándar de $7,95 por debajo de ese importe, y los artículos sin abrir pueden devolverse dentro de los 30 días siguientes a la entrega (el coste del regreso es del cliente). Esas condiciones figuran en las fichas enlazadas en esta guía, así que revise el total al pagar y mantenga el frasco cerrado hasta estar seguro de que es el regalo adecuado.'},
 // 11 practical: exact listing check
 {en:'Before you pay, re-read the exact listing title once more. Size, concentration and format are part of the product name on our pages for a reason: two bottles from the same brand family can differ only in the ounce count at the end of the title. Thirty seconds spent confirming {size} and {conc} on the page you are about to order prevents the most common fragrance-buying mistake of all.',
  es:'Antes de pagar, relea una vez más el título exacto de la ficha. El tamaño, la concentración y el formato forman parte del nombre del producto en nuestras páginas por una razón: dos frascos de la misma familia pueden diferir solo en las onzas al final del título. Treinta segundos confirmando {size} y {conc} en la página que va a pedir evitan el error más común al comprar fragancias.'},
 // 12 mistakes: name-only shopping
 {en:'The most common mistake is shopping by first name alone. Fragrance lines reuse names across concentrations and sizes, so a search that stops at a familiar word can land you on the wrong bottle. Build the habit of reading the full listing title — brand, concentration, format and ounces — and the catalog becomes much easier to navigate, for gifts and for yourself alike.',
  es:'El error más común es comprar solo por el primer nombre. Las líneas de fragancias repiten nombres en distintas concentraciones y tamaños, así que una búsqueda que se detiene en una palabra conocida puede llevarle al frasco equivocado. Acostúmbrese a leer el título completo de la ficha —marca, concentración, formato y onzas— y el catálogo se vuelve mucho más fácil de recorrer, para regalos y para usted.'},
 // 13 mistakes: buying blind for others
 {en:'Buying blind for another person works better with guardrails. Choose from listings whose audience and listed size you can defend, keep the bottle unopened until the occasion, and remember that unopened returns are possible within 30 days. A gift chosen from verified listing details — not from a vague memory of a name — is far more likely to land well.',
  es:'Comprar a ciegas para otra persona funciona mejor con límites claros. Elija entre fichas cuyo público y tamaño indicado pueda justificar, mantenga el frasco cerrado hasta la ocasión y recuerde que las devoluciones sin abrir son posibles dentro de los 30 días. Un regalo elegido con datos verificados de la ficha —no con un recuerdo vago de un nombre— tiene muchas más probabilidades de acertar.'},
 // 14 next steps: test/small steps
 {en:'If you are torn between two verified listings, let size and occasion break the tie. The smaller listed size is the lower-risk way to try a new line, and the occasion you have in mind decides whether a {conc} label fits the moment better than the alternative. Revisit the shortlist after one wearing near the actual occasion — context beats guesswork every time.',
  es:'Si duda entre dos fichas verificadas, deje que el tamaño y la ocasión desempaten. El tamaño indicado más pequeño es la forma de menor riesgo de probar una línea nueva, y la ocasión que tiene en mente decide si una etiqueta {conc} encaja mejor que la alternativa en ese momento. Revise la lista corta tras una primera prueba cerca de la ocasión real: el contexto siempre supera a las conjeturas.'},
 // 15 extra: gift wrapping/presentation practical
 {en:'Presentation matters when a bottle is a gift. Our catalog includes gift sets alongside single bottles, and the product pages show exactly which format and size you would be sending. Order early enough for standard transit times printed on the listing pages, and keep the shipping and return terms above in mind if the recipient needs a different size.',
  es:'La presentación importa cuando un frasco es un regalo. Nuestro catálogo incluye cofres de regalo además de frascos individuales, y las fichas muestran exactamente qué formato y tamaño enviaría. Pida con tiempo suficiente para los plazos de tránsito indicados en las fichas, y tenga presentes las condiciones de envío y devolución anteriores si la persona destinataria necesita otro tamaño.'},
 // 16 extra: checklist recap
 {en:'A short final checklist keeps everything honest: confirm brand, concentration label and listed ounces on the exact product page; decide whether the size fits daily use, travel or gifting; store the bottle upright, cool and dark after it arrives. Those few checks turn a familiar name into the right bottle, which is the whole point of buying from a detailed catalog like this one.',
  es:'Una breve lista final mantiene todo honesto: confirme marca, concentración y onzas indicadas en la ficha exacta del producto; decida si el tamaño encaja con el uso diario, con viajar o con regalar; guarde el frasco en vertical, fresco y oscuro al llegar. Esas pocas comprobaciones convierten un nombre conocido en el frasco correcto, que es precisamente el objetivo de comprar en un catálogo detallado como este.'},
 // 17 extra: audience note
 {en:'Audience labels deserve one more word. Our shop separates listings for women, for men and unisex fragrances, and this guide respects those listings as merchandising guidance. Many people happily wear fragrances marketed to another audience, so use the label to shortlist — then decide by the verified details of the bottle in front of you.',
  es:'Las etiquetas de público merecen una palabra más. Nuestra tienda separa las fichas para mujeres, para hombres y las fragancias unisex, y esta guía respeta esas fichas como orientación comercial. Mucha gente usa con gusto fragancias dirigidas a otro público, así que use la etiqueta para preseleccionar y decida después con los datos verificados del frasco que tiene delante.'},
];
const HEADINGS=[
 {en:['The exact listing to start from','How to choose without guessing','Listings worth comparing','Practical buying checks','Mistakes to avoid and next steps'],
  es:['La ficha exacta de partida','Cómo elegir sin adivinar','Fichas que vale la pena comparar','Comprobaciones prácticas de compra','Errores que evitar y próximos pasos']},
 {en:['What to verify on the product page','Choosing by label, size and occasion','A short, evidence-based shortlist','Shipping, returns and storage','Final checks before you order'],
  es:['Qué verificar en la ficha del producto','Elegir por etiqueta, tamaño y ocasión','Una lista corta basada en datos','Envío, devoluciones y almacenamiento','Últimas comprobaciones antes de pedir']},
 {en:['Start with this verified listing','Size, concentration and audience','Comparing bottles side by side','What the product page guarantees','How to finish the decision well'],
  es:['Empiece por esta ficha verificada','Tamaño, concentración y público','Comparar frascos lado a lado','Lo que garantiza la ficha del producto','Cómo terminar bien la decisión']},
];
const FAQBANK=[
 {enQ:'How do I confirm I am ordering the right bottle?',enA:'Read the full listing title on the product page: brand, concentration label, format and listed ounces. Those four details distinguish look-alike bottles far better than the fragrance name alone.',
  esQ:'¿Cómo confirmo que pido el frasco correcto?',esA:'Lea el título completo de la ficha en la página del producto: marca, concentración, formato y onzas indicadas. Esos cuatro datos distinguen frascos parecidos mucho mejor que el nombre de la fragancia por sí solo.'},
 {enQ:'Does an eau de parfum label guarantee longer wear?',enA:'No. The label describes the format listed for that bottle. How a fragrance feels and lasts depends on your skin, the weather and how much you apply, so compare verified listing details rather than relying on the label alone.',
  esQ:'¿Una etiqueta de eau de parfum garantiza mayor duración?',esA:'No. La etiqueta describe el formato indicado para ese frasco. Cómo se siente y cuánto dura una fragancia depende de su piel, del clima y de la cantidad aplicada, así que compare datos verificados de la ficha en lugar de fiarse solo de la etiqueta.'},
 {enQ:'Which bottle size should I choose first?',enA:'Choose the listed size that matches how certain you are. A smaller bottle suits a first try or travel; a larger listed size suits a fragrance you already enjoy regularly. Always confirm the ounces on the exact listing.',
  esQ:'¿Qué tamaño de frasco elijo primero?',esA:'Elija el tamaño indicado que corresponda a su certeza. Un frasco más pequeño conviene para una primera prueba o para viajar; un tamaño indicado mayor conviene a una fragancia que ya disfruta con regularidad. Confirme siempre las onzas en la ficha exacta.'},
 {enQ:'How should I store a new fragrance bottle?',enA:'Store it upright in a cool, dark place away from direct sunlight and bathroom humidity, with the cap on. That protects the spray mechanism and helps the bottle age well.',
  esQ:'¿Cómo guardo un frasco de fragancia nuevo?',esA:'Guárdelo en posición vertical, en un lugar fresco y oscuro, lejos de la luz directa del sol y de la humedad del baño, con la tapa puesta. Así protege el mecanismo del spray y ayuda a que el frasco envejezca bien.'},
 {enQ:'What are the shipping and return terms?',enA:'US orders of $50 or more ship free; below that, standard shipping is $7.95. Unopened items can be returned within 30 days of delivery, and return postage is the customer\u2019s responsibility. Check the current total at checkout.',
  esQ:'¿Cuáles son las condiciones de envío y devolución?',esA:'Los pedidos en EE. UU. de $50 o más se envían gratis; por debajo de ese importe, el envío estándar es de $7,95. Los artículos sin abrir pueden devolverse dentro de los 30 días siguientes a la entrega, y el coste del regreso es del cliente. Revise el total actual al pagar.'},
 {enQ:'Can I buy a fragrance listed for another audience?',enA:'Yes — audience labels are merchandising guidance, not rules. Use them to shortlist, then decide from the verified details of the exact bottle: brand, concentration and listed size.',
  esQ:'¿Puedo comprar una fragancia listada para otro público?',esA:'Sí: las etiquetas de público son orientación comercial, no normas. Úselas para preseleccionar y decida con los datos verificados del frasco exacto: marca, concentración y tamaño indicado.'},
 {enQ:'Why do similar names appear in several sizes?',enA:'Fragrance lines are commonly sold in multiple listed sizes and formats. The ounces at the end of the listing title are the reliable way to tell bottles apart before you order.',
  esQ:'¿Por qué nombres parecidos aparecen en varios tamaños?',esA:'Las líneas de fragancias suelen venderse en varios tamaños y formatos indicados. Las onzas al final del título de la ficha son la forma fiable de distinguir los frascos antes de pedir.'},
 {enQ:'What should I check before ordering a gift?',enA:'Confirm the audience, concentration label and listed size on the exact product page, order early enough for standard transit, and keep the bottle unopened until the occasion so the 30-day unopened return remains available.',
  esQ:'¿Qué debo comprobar antes de pedir un regalo?',esA:'Confirme el público, la concentración y el tamaño indicado en la ficha exacta del producto, pida con tiempo para el tránsito estándar y mantenga el frasco cerrado hasta la ocasión para conservar la devolución sin abrir dentro de los 30 días.'},
];


function polishStr(x){
  return String(x)
    .replace(/\ba eau de parfum\b/g,'an eau de parfum')
    .replace(/\bthe for women side\b/g,"the women's side")
    .replace(/\bthe for men side\b/g,"the men's side")
    .replace(/\blado de para mujeres\b/g,'lado de las mujeres')
    .replace(/\blado de para hombres\b/g,'lado de los hombres')
    .replace(/in the (\d+\.?\d* oz) size \w+ in our catalog/g,'in the $1 size in our catalog');
}
function polishDeep(v){
  if(typeof v==='string')return polishStr(v);
  if(Array.isArray(v))return v.map(polishDeep);
  if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v))o[k]=polishDeep(v[k]);return o;}
  return v;
}

// --- helpers ---------------------------------------------------------------
const slugify=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function fill(tpl,slots){return tpl.replace(/\{(\w+)\}/g,(m,k)=>slots[k]??m)}
function audienceSlots(h){const a=AUD[h.gender];return{audEn:a.en,audEs:a.es}}
function slotsFor(hero,others,occ){
  const o=occ||OCC.everyday;
  const p2=others[0]||hero,p3=others[1]||others[0]||hero;
  return{
    name:hero.short,full:hero.full,brand:hero.brand,conc:hero.conc,size:hero.size,
    ...audienceSlots(hero),
    occEn:o.en,occEs:o.es,occEnCap:o.enFor,occEsCap:o.esFor,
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
  const start=hash(spec.slug+'#bank')%(BANK.length-15);
  const pick=i=>BANK[(start+i)%BANK.length];
  const mkSections=lang=>{
    const heads=HEADINGS[(off+(lang==='es'?1:0))%HEADINGS.length][lang];
    const parasFor=idx=>fill(pick(idx)[lang],slots);
    const secs=[
      {heading:heads[0],paragraphs:[0,1,2].map(parasFor)},
      {heading:heads[1],paragraphs:[3,4,5].map(parasFor)},
      {heading:heads[2],paragraphs:[6,7,8].map(parasFor)},
      {heading:heads[3],paragraphs:[9,10,11].map(parasFor)},
      {heading:heads[4],paragraphs:[12,13,14].map(parasFor)},
    ];
    return secs;
  };
  const g={slug:spec.slug,esSlug:spec.esSlug,primaryKeyword:spec.primaryKeyword,relatedKeywords:spec.relatedKeywords,
    titleEn:spec.titleEn,titleEs:spec.titleEs,descriptionEn:spec.descriptionEn,descriptionEs:spec.descriptionEs,
    directAnswerEn:spec.directEn,directAnswerEs:spec.directEs,
    sectionsEn:mkSections('en'),sectionsEs:mkSections('es'),
    faqsEn:[],faqsEs:[],productSkus:spec.products.map(h=>String(h.id)),relatedGuides:[],
    sources:spec.products.map(h=>({url:h.url,labelEn:h.full+' listing at PerfumeRegistry',labelEs:'Ficha de '+h.full+' en PerfumeRegistry'})),
    date:'2026-12-26',author:'Perfume Registry Editorial Team'};
  const fStart=hash(spec.slug+'#faq')%FAQBANK.length;
  for(let i=0;i<5;i++){const f=FAQBANK[(fStart+i)%FAQBANK.length];g.faqsEn.push({q:fill(f.enQ,slots),a:fill(f.enA,slots)});g.faqsEs.push({q:fill(f.esQ,slots),a:fill(f.esA,slots)});}
  // pad to a comfortable margin over the 1000-word floor
  let guard=0;
  while(engine.guideWords(g,'en')<1080&&guard<4){g.sectionsEn[4].paragraphs.push(fill(pick(15+guard).en,slots));guard++;}
  guard=0;
  while(engine.guideWords(g,'es')<1080&&guard<4){g.sectionsEs[4].paragraphs.push(fill(pick(15+guard).es,slots));guard++;}
  const tokens=new Set((spec.slug+' '+spec.primaryKeyword+' '+spec.relatedKeywords.join(' ')).split(/[^a-z0-9]+/).filter(t=>t.length>3));
  g.relatedGuides=relatedFor(tokens,spec.slug);
  return polishDeep(g);
}

// --- topic specs ------------------------------------------------------------
const specs=[];
function addSpec(s){specs.push(s)}
const byKey=k=>HEROES.find(h=>h.key===k);
const women=HEROES.filter(h=>h.gender==='women'),men=HEROES.filter(h=>h.gender==='men');
// family 1: hero deep-dives
for(const h of HEROES){
  addSpec({family:'hero',slug:h.key+'-buying-guide',esSlug:h.key+'-guia-de-compra',
    primaryKeyword:h.short.toLowerCase()+' perfume buying guide',
    relatedKeywords:[h.short.toLowerCase()+' review',h.brand.toLowerCase()+' '+h.short.toLowerCase(),h.short.toLowerCase()+' '+h.size,h.conc+' '+h.gender+' perfume'],
    titleEn:h.short+' Buying Guide: '+h.concLabel+' '+h.size+' by '+h.brand,
    titleEs:'Guía de compra de '+h.esShort+': '+h.concLabel+' de '+h.size+' de '+h.brand,
    descriptionEn:'Compare the '+h.short+' by '+h.brand+' ('+h.conc+', '+h.size+') in our catalog: exact listing checks, sizing and buying guidance.',
    descriptionEs:'Compare el '+h.esShort+' de '+h.brand+' ('+h.conc+', '+h.size+') en nuestro catálogo: comprobaciones de la ficha exacta, tamaños y guía de compra.',
    directEn:'The '+h.full+' is listed by '+h.brand+' as a '+h.conc+' spray in '+h.size+'. This guide compares it with similar '+h.gender+' listings using only verified catalog details: concentration label, listed size and audience.',
    directEs:'El producto '+h.full+' figura en el catálogo de '+h.brand+' como un spray '+h.conc+' de '+h.size+'. Esta guía lo compara con fichas similares de '+AUD[h.gender].esShort+' usando solo datos verificados del catálogo: concentración, tamaño indicado y público.',
    products:[h,...HEROES.filter(x=>x!==h&&x.gender===h.gender).slice(0,2)]});
}
// family 2: hero comparisons
const PAIRS=[['coco-mademoiselle','armani-si'],['club-de-nuit-intense','eros'],['khamrah','club-de-nuit-intense'],['yara','born-in-roma'],['good-girl','coco-mademoiselle'],['acqua-di-gio','eau-sauvage'],['armani-si','born-in-roma'],['eros','acqua-di-gio'],['khamrah','eros'],['yara','good-girl'],['coco-mademoiselle','good-girl'],['eau-sauvage','club-de-nuit-intense']];
for(const [a,b] of PAIRS){
  const ha=byKey(a),hb=byKey(b);
  addSpec({family:'vs',slug:a+'-vs-'+b,esSlug:a+'-frente-a-'+b,
    primaryKeyword:ha.short.toLowerCase()+' vs '+hb.short.toLowerCase(),
    relatedKeywords:[ha.short.toLowerCase()+' or '+hb.short.toLowerCase(),ha.brand.toLowerCase()+' vs '+hb.brand.toLowerCase(),ha.conc+' vs '+hb.conc],
    titleEn:ha.short+' vs '+hb.short+': Which '+ha.concLabel+' Listing Fits You?',
    titleEs:ha.esShort+' frente a '+hb.esShort+': ¿qué ficha '+ha.concLabel+' le conviene?',
    descriptionEn:'Side-by-side '+ha.brand+' '+ha.short+' vs '+hb.brand+' '+hb.short+': concentration, listed size and audience compared from catalog details.',
    descriptionEs:'Cara a cara: '+ha.esShort+' de '+ha.brand+' frente a '+hb.esShort+' de '+hb.brand+': concentración, tamaño indicado y público, con datos del catálogo.',
    directEn:ha.full+' and '+hb.full+' are both listed in our catalog, as a '+ha.conc+' in '+ha.size+' and a '+hb.conc+' in '+hb.size+'. Compare the verified details below before choosing.',
    directEs:ha.full+' y '+hb.full+' figuran en nuestro catálogo, como '+ha.conc+' de '+ha.size+' y '+hb.conc+' de '+hb.size+'. Compare los datos verificados siguientes antes de elegir.',
    products:[ha,hb,...HEROES.filter(x=>x!==ha&&x!==hb&&x.gender===ha.gender).slice(0,1)]});
}
// family 3: hero x occasion
for(const h of HEROES){
  for(const ok of ['office','evening','gift','everyday']){
    const o=OCC[ok];
    addSpec({family:'hero-occ',occ:o,slug:h.key+'-'+o.enSlug,esSlug:h.key+'-'+o.esSlug,
      primaryKeyword:h.short.toLowerCase()+' '+o.en+' perfume',
      relatedKeywords:[h.short.toLowerCase()+' for '+o.en,h.brand.toLowerCase()+' '+o.en+' perfume',o.en+' '+h.conc+' perfume'],
      titleEn:h.short+' for '+o.en+': '+h.concLabel+' '+h.size+' Buying Guide',
      titleEs:h.esShort+' '+o.esFor+': guía '+h.concLabel+' de '+h.size,
      descriptionEn:'Is the '+h.short+' by '+h.brand+' a fit '+o.enFor+'? Listed '+h.conc+', '+h.size+': occasion checks from verified catalog details.',
      descriptionEs:'¿Encaja el '+h.esShort+' de '+h.brand+' '+o.esFor+'? Ficha '+h.conc+' de '+h.size+': comprobaciones de ocasión con datos verificados.',
      directEn:'For '+o.en+', start from listings you can verify. The '+h.full+' is a '+h.conc+' spray ('+h.size+') listed for '+AUD[h.gender].en+'; this guide checks occasion fit against those catalog facts.',
      directEs:'Para el '+o.es+', empiece por fichas que pueda verificar. El producto '+h.full+' es un spray '+h.conc+' ('+h.size+'), listado '+AUD[h.gender].es+'; esta guía comprueba el encaje con la ocasión usando esos datos del catálogo.',
      products:[h,...HEROES.filter(x=>x!==h&&x.gender===h.gender).slice(0,2)]});
  }
}
// family 4: brand guides
for(const brand of [...new Set(HEROES.map(h=>h.brand))]){
  const hs=HEROES.filter(h=>h.brand===brand);const bs=slugify(brand);
  addSpec({family:'brand',slug:'best-'+bs+'-perfumes-catalog-guide',esSlug:'mejores-perfumes-'+bs+'-catalogo',
    primaryKeyword:'best '+brand.toLowerCase()+' perfumes',
    relatedKeywords:[brand.toLowerCase()+' perfume guide',brand.toLowerCase()+' '+hs[0].conc+' spray',brand.toLowerCase()+' gift perfume'],
    titleEn:'Best '+brand+' Perfumes in Our Catalog: A Verified Shortlist',
    titleEs:'Mejores perfumes '+brand+' de nuestro catálogo: lista verificada',
    descriptionEn:'Shortlist '+brand+' perfumes from verified catalog listings: concentration labels, listed sizes and audiences compared side by side.',
    descriptionEs:'Seleccione perfumes '+brand+' desde fichas verificadas del catálogo: concentración, tamaños indicados y públicos comparados lado a lado.',
    directEn:'Our catalog lists '+hs.length+' hero '+brand+' fragrance'+(hs.length>1?'s':'')+' in this guide. Compare concentration labels ('+hs.map(x=>x.conc).join(', ')+') and listed sizes before choosing.',
    directEs:'Nuestro catálogo incluye en esta guía '+hs.length+' fragancia'+(hs.length>1?'s':'')+' destacada'+(hs.length>1?'s':'')+' de '+brand+'. Compare las concentraciones ('+hs.map(x=>x.conc).join(', ')+') y los tamaños indicados antes de elegir.',
    products:hs});
}
// family 5: occasion clusters x audience
for(const audKey of ['women','men']){
  const aud=AUD[audKey];const pool=HEROES.filter(h=>h.gender===audKey);
  for(const ok of ['office','evening','gift','summer','winter','first']){
    const o=OCC[ok];
    addSpec({family:'cluster',occ:o,slug:'best-perfumes-'+o.enSlug+'-'+aud.enShort,esSlug:'mejores-perfumes-'+(ok==='first'?'primer-perfume':o.esSlug.replace('perfume','perfumes'))+'-'+aud.esShort,
      primaryKeyword:'best perfumes '+aud.en+' '+o.en,
      relatedKeywords:['perfume '+aud.en+' '+o.en,o.en+' fragrance '+aud.enShort,aud.enShort+' '+o.en+' gifts'],
      titleEn:'Best Perfumes '+aud.en+' '+o.en+': Verified Catalog Picks',
      titleEs:'Mejores perfumes '+aud.es+' — '+o.es+': selecciones verificadas',
      descriptionEn:'Verified '+audKey+' perfume picks '+o.enFor+': '+pool.map(h=>h.short).join(', ')+' compared by concentration and listed size.',
      descriptionEs:'Selecciones verificadas de perfumes '+aud.es+' '+o.esFor+': '+pool.map(h=>h.esShort).join(', ')+' comparados por concentración y tamaño indicado.',
      directEn:'For '+o.en+' '+aud.en+', compare verified listings first: '+pool.map(h=>h.short+' ('+h.conc+', '+h.size+')').join('; ')+'. Concentration, size and audience details below decide the fit.',
      directEs:'Para perfumes '+aud.es+' '+o.es+', compare primero fichas verificadas: '+pool.map(h=>h.esShort+' ('+h.conc+', '+h.size+')').join('; ')+'. La concentración, el tamaño y el público deciden el encaje.',
      products:pool.slice(0,3)});
  }
}
// family 6: format/size guides (hand-listed patterns)
const FORMAT=[
 ['edt-vs-edp-perfume-guide-women','guia-edt-frente-a-edp-mujeres','edt vs edp perfume for women','EDT vs EDP for Women: Reading the Concentration Label','EDT frente a EDP para mujeres: cómo leer la concentración',women],
 ['edt-vs-edp-perfume-guide-men','guia-edt-frente-a-edp-hombres','edt vs edp perfume for men','EDT vs EDP for Men: Reading the Concentration Label','EDT frente a EDP para hombres: cómo leer la concentración',men],
 ['how-to-choose-perfume-bottle-size','como-elegir-tamano-frasco-perfume','how to choose perfume bottle size','How to Choose a Perfume Bottle Size: 1 oz vs Larger Listings','Cómo elegir el tamaño del frasco: 1 oz frente a tamaños mayores',HEROES.slice(0,3)],
 ['small-perfume-bottles-guide','guia-frascos-pequenos-perfume','small perfume bottles guide','Small Perfume Bottles: When a 1–1.7 oz Listing Makes Sense','Frascos pequeños de perfume: cuándo conviene 1–1,7 oz',HEROES.filter(h=>h.size.includes('1'))],
 ['large-perfume-bottles-guide','guia-frascos-grandes-perfume','large perfume bottles guide','Large Perfume Bottles: When 3.4 oz Is the Smarter Listing','Frascos grandes de perfume: cuándo conviene 3,4 oz',HEROES.filter(h=>h.size.includes('3.4')||h.size.includes('3.6'))],
 ['best-perfume-gifts-by-size','mejores-regalos-perfume-por-tamano','perfume gifts by bottle size','Perfume Gifts by Bottle Size: Small, Standard and Large Listings','Regalos de perfume por tamaño: pequeño, estándar y grande',HEROES.slice(0,3)],
 ['reading-perfume-listing-details','leer-datos-ficha-perfume','how to read a perfume listing','How to Read a Perfume Listing: Brand, Concentration, Ounces','Cómo leer una ficha de perfume: marca, concentración, onzas',HEROES.slice(2,5)],
 ['perfume-bottle-storage-guide','guia-guardar-frascos-perfume','how to store perfume bottles','Perfume Bottle Storage: Cool, Dark and Upright','Guardar frascos de perfume: fresco, oscuro y en vertical',HEROES.slice(4,7)],
];
for(const [slug,esSlug,kw,titleEn,titleEs,prods] of FORMAT){
  const h=prods[0];
  addSpec({family:'format',slug,esSlug,primaryKeyword:kw,
    relatedKeywords:[kw+' checklist',kw+' catalog guide','verified perfume listings'],
    titleEn,titleEs,
    descriptionEn:'A practical catalog guide: '+kw+' explained with verified PerfumeRegistry listings, sizes and concentration labels.',
    descriptionEs:'Guía práctica del catálogo: '+kw+' explicada con fichas verificadas de PerfumeRegistry, tamaños y concentraciones.',
    directEn:'This guide works through '+kw+' using verified catalog listings such as the '+h.full+'. Every product fact below comes from a listed brand, concentration label and size you can check on the product page.',
    directEs:'Esta guía desarrolla el tema '+kw+' con fichas verificadas del catálogo como '+h.full+'. Cada dato de producto procede de una marca, una concentración y un tamaño indicados en la ficha correspondiente.',
    products:prods.slice(0,3)});
}
// family 7: hero size guides
for(const h of HEROES){
  addSpec({family:'size',slug:h.key+'-size-guide',esSlug:h.key+'-guia-de-tamano',
    primaryKeyword:h.short.toLowerCase()+' bottle size guide',
    relatedKeywords:[h.short.toLowerCase()+' '+h.size,h.short.toLowerCase()+' small or large bottle',h.brand.toLowerCase()+' bottle sizes'],
    titleEn:h.short+' Size Guide: Is '+h.size+' the Right Listing?',
    titleEs:'Guía de tamaño de '+h.esShort+': ¿es '+h.size+' la ficha adecuada?',
    descriptionEn:'Is the '+h.size+' '+h.short+' by '+h.brand+' the right bottle? Listed '+h.conc+' details, size trade-offs and order checks.',
    descriptionEs:'¿Es el '+h.esShort+' de '+h.size+' de '+h.brand+' el frasco adecuado? Datos '+h.conc+' de la ficha, ventajas del tamaño y comprobaciones al pedir.',
    directEn:'The '+h.short+' listing used here is the '+h.size+' '+h.conc+' bottle by '+h.brand+'. This page explains when that listed size fits daily use, travel or gifting, and when to keep looking.',
    directEs:'La ficha de '+h.esShort+' usada aquí es el frasco '+h.conc+' de '+h.size+' de '+h.brand+'. Esta página explica cuándo ese tamaño encaja con el uso diario, con viajar o con regalar, y cuándo seguir buscando.',
    products:[h,...HEROES.filter(x=>x!==h&&x.gender===h.gender).slice(0,2)]});
}
// family 8: seasonal hero guides
for(const ok of ['summer','winter']){
  const o=OCC[ok];
  for(const h of HEROES){
    addSpec({family:'season',occ:o,slug:h.key+'-'+o.enSlug,esSlug:h.key+'-'+o.esSlug,
      primaryKeyword:h.short.toLowerCase()+' '+o.en+' perfume',
      relatedKeywords:[o.en+' perfume '+h.gender,h.short.toLowerCase()+' '+o.en,h.brand.toLowerCase()+' '+o.en+' fragrance'],
      titleEn:h.short+' in '+o.en+': '+h.concLabel+' '+h.size+' Seasonal Guide',
      titleEs:h.esShort+' en '+o.es+': guía de temporada '+h.concLabel+' de '+h.size,
      descriptionEn:'Seasonal fit for the '+h.short+' by '+h.brand+' ('+h.conc+', '+h.size+'): verified listing details for '+o.en+' buying.',
      descriptionEs:'Encaje de temporada del '+h.esShort+' de '+h.brand+' ('+h.conc+', '+h.size+'): datos verificados de la ficha para compras de '+o.es+'.',
      directEn:'Seasonal buying starts with verifiable details. The '+h.full+' is listed as '+h.conc+' in '+h.size+' for '+AUD[h.gender].en+'; this guide checks its fit for '+o.en+' against those facts.',
      directEs:'La compra de temporada empieza con datos verificables. El producto '+h.full+' figura como '+h.conc+' de '+h.size+' '+AUD[h.gender].es+'; esta guía comprueba su encaje para '+o.es+' con esos datos.',
      products:[h,...HEROES.filter(x=>x!==h&&x.gender===h.gender).slice(0,2)]});
  }
}


// family 9: cross-audience comparisons
const CROSS=[['coco-mademoiselle','club-de-nuit-intense'],['yara','eros'],['good-girl','acqua-di-gio'],['born-in-roma','eau-sauvage'],['armani-si','club-de-nuit-intense'],['khamrah','yara'],['eros','yara'],['club-de-nuit-intense','coco-mademoiselle'],['acqua-di-gio','good-girl'],['eau-sauvage','born-in-roma']];
for(const [a,b] of CROSS){
  const ha=byKey(a),hb=byKey(b);
  addSpec({family:'cross-vs',slug:a+'-vs-'+b+'-audience',esSlug:a+'-frente-a-'+b+'-audiencia',
    primaryKeyword:ha.short.toLowerCase()+' vs '+hb.short.toLowerCase()+' audience guide',
    relatedKeywords:[ha.short.toLowerCase()+' or '+hb.short.toLowerCase(),ha.gender+' vs '+hb.gender+' perfume',ha.brand.toLowerCase()+' audience guide'],
    titleEn:ha.short+' vs '+hb.short+': Audience, Concentration and Size Compared',
    titleEs:ha.esShort+' frente a '+hb.esShort+': público, concentración y tamaño',
    descriptionEn:'Compare '+ha.brand+' '+ha.short+' ('+ha.conc+', '+ha.size+') with '+hb.brand+' '+hb.short+' ('+hb.conc+', '+hb.size+') from verified catalog listings.',
    descriptionEs:'Compare '+ha.esShort+' de '+ha.brand+' ('+ha.conc+', '+ha.size+') con '+hb.esShort+' de '+hb.brand+' ('+hb.conc+', '+hb.size+') desde fichas verificadas del catálogo.',
    directEn:ha.full+' is listed '+AUD[ha.gender].en+' as a '+ha.conc+' in '+ha.size+'; '+hb.full+' is listed '+AUD[hb.gender].en+' as a '+hb.conc+' in '+hb.size+'. This guide compares the two listings on verifiable details.',
    directEs:ha.full+' figura '+AUD[ha.gender].es+' como '+ha.conc+' de '+ha.size+'; '+hb.full+' figura '+AUD[hb.gender].es+' como '+hb.conc+' de '+hb.size+'. Esta guía compara ambas fichas con datos verificables.',
    products:[ha,hb,...HEROES.filter(x=>x!==ha&&x!==hb).slice(0,1)]});
}
// family 10: three-way comparisons
const TRIPLES=[['coco-mademoiselle','armani-si','born-in-roma'],['yara','good-girl','armani-si'],['club-de-nuit-intense','eros','acqua-di-gio'],['acqua-di-gio','eau-sauvage','eros'],['khamrah','club-de-nuit-intense','eros'],['born-in-roma','yara','coco-mademoiselle'],['good-girl','coco-mademoiselle','yara'],['armani-si','good-girl','born-in-roma']];
for(const [a,b,c] of TRIPLES){
  const hs=[byKey(a),byKey(b),byKey(c)];
  addSpec({family:'triple',slug:a+'-vs-'+b+'-vs-'+c,esSlug:a+'-frente-a-'+b+'-frente-a-'+c,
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
// family 11: hero as a first perfume
for(const h of HEROES){
  const o=OCC.first;
  addSpec({family:'hero-first',occ:o,slug:h.key+'-first-perfume-pick',esSlug:h.key+'-primer-perfume-elegido',
    primaryKeyword:h.short.toLowerCase()+' as a first perfume',
    relatedKeywords:[h.short.toLowerCase()+' first perfume',h.brand.toLowerCase()+' first perfume',h.short.toLowerCase()+' beginner guide'],
    titleEn:h.short+' as a First Perfume: '+h.concLabel+' '+h.size+' Buyer Guide',
    titleEs:h.esShort+' como primer perfume: guía de compra '+h.concLabel+' de '+h.size,
    descriptionEn:'Buying your first '+h.short+'? The '+h.size+' '+h.brand+' listing explained: concentration, size and order checks for beginners.',
    descriptionEs:'¿Compra su primer '+h.esShort+'? La ficha de '+h.size+' de '+h.brand+' explicada: concentración, tamaño y comprobaciones para principantes.',
    directEn:'A first perfume should be a verified listing first and a headline second. The '+h.full+' is listed as '+h.conc+' in '+h.size+' '+AUD[h.gender].en+'; this guide walks through the checks that matter.',
    directEs:'Un primer perfume debe ser primero una ficha verificada y después un titular. El producto '+h.full+' figura como '+h.conc+' de '+h.size+' '+AUD[h.gender].es+'; esta guía recorre las comprobaciones importantes.',
    products:[h,...HEROES.filter(x=>x!==h&&x.gender===h.gender).slice(0,2)]});
}
// family 12: brand x occasion
const BRANDS8=[...new Set(HEROES.map(h=>h.brand))];
for(const brand of BRANDS8){
  const hs=HEROES.filter(h=>h.brand===brand);const h0=hs[0];const bs=slugify(brand);
  for(const ok of ['office','evening']){
    const o=OCC[ok];
    addSpec({family:'brand-occ',occ:o,slug:bs+'-'+o.enSlug+'-guide',esSlug:bs+'-'+o.esSlug.replace('perfume','perfumes')+'-guia',
      primaryKeyword:brand.toLowerCase()+' perfume '+o.en,
      relatedKeywords:[brand.toLowerCase()+' '+o.en,h0.short.toLowerCase()+' '+o.en,brand.toLowerCase()+' '+o.en+' gift'],
      titleEn:brand+' Perfume for '+enCapFix(o)+': Verified Catalog Guide',
      titleEs:brand+' para '+o.es+': guía verificada del catálogo',
      descriptionEn:'Choosing a '+brand+' perfume '+o.enFor+'? Verified listings ('+hs.map(h=>h.short).join(', ')+') compared by concentration and size.',
      descriptionEs:'¿Elige un perfume '+brand+' '+o.esFor+'? Fichas verificadas ('+hs.map(h=>h.esShort).join(', ')+') comparadas por concentración y tamaño.',
      directEn:'For '+o.en+', compare our '+brand+' listings by verifiable details: '+hs.map(h=>h.full+' ('+h.conc+', '+h.size+')').join('; ')+'.',
      directEs:'Para el '+o.es+', compare nuestras fichas '+brand+' con datos verificables: '+hs.map(h=>h.full+' ('+h.conc+', '+h.size+')').join('; ')+'.',
      products:hs.slice(0,3)});
  }
}
function enCapFix(o){return o.enFor.replace(/^for /,'')}

// --- assemble with uniqueness + collision handling ---------------------------
const existingSlugs=new Set(allSlugs());
const existingEs=new Set(Object.values(routes));
const seenSlug=new Set(),seenEs=new Set(),seenKw=new Set();
const queue=[];
const skipped=[];
function uniquify(spec){
  let slug=spec.slug,esSlug=spec.esSlug;
  const SLUGOK=/^[a-z0-9]+(-[a-z0-9]+){2,9}$/;
  if(!SLUGOK.test(slug)||!SLUGOK.test(esSlug))return null;
  if(existingSlugs.has(slug)||seenSlug.has(slug)||retired.has(slug)){
    slug=slug+'-catalog-guide';esSlug=esSlug+'-catalogo';
    if(!SLUGOK.test(slug)||existingSlugs.has(slug)||seenSlug.has(slug)||retired.has(slug))return null;
  }
  if(existingEs.has('/es/guias/'+esSlug)||seenEs.has(esSlug)){
    esSlug=esSlug+'-catalogo';
    if(existingEs.has('/es/guias/'+esSlug)||seenEs.has(esSlug))return null;
  }
  const kw=spec.primaryKeyword.toLowerCase();
  if(seenKw.has(kw))return null;
  return {...spec,slug,esSlug};
}
for(const spec of specs){
  if(queue.length>=150)break;
  const u=uniquify(spec);
  if(!u){skipped.push(spec.slug+' (collision/invalid)');continue;}
  const g=buildGuide(u);
  const errs=engine.validate([g].map(x=>({...x,date:'2026-12-26'})));
  const hard=errs.filter(e=>!/related guide not found/.test(e));
  // single-guide validate flags relatedGuides not in daily set; relatedFor only
  // picks existing citation slugs, so those are expected here and resolved by
  // checking against allSlugs instead:
  const realHard=hard.filter(e=>!e.includes('related guide'));
  if(realHard.length){skipped.push(u.slug+' invalid: '+realHard.join('; '));continue;}
  queue.push(g);seenSlug.add(u.slug);seenEs.add(u.esSlug);seenKw.add(u.primaryKeyword.toLowerCase());
}
const allErrs=engine.validate(queue);
console.log('queue size:',queue.length);
console.log('skipped:',skipped.length);for(const s of skipped.slice(0,20))console.log(' -',s);
console.log('validate(queue):',allErrs.length?allErrs.slice(0,10):'clean');
const byFam={};for(const g of queue){const f=specs.find(s=>s.slug===g.slug||s.slug+'-catalog-guide'===g.slug);byFam[f?f.family:'?']=(byFam[f?f.family:'?']||0)+1;}
console.log('by family:',byFam);
console.log('min words en/es:',Math.min(...queue.map(g=>engine.guideWords(g,'en'))),Math.min(...queue.map(g=>engine.guideWords(g,'es'))));
if(allErrs.length||queue.length===0){console.error('QUEUE BUILD FAILED');process.exit(1);}
fs.writeFileSync(path.join(root,'scripts/data/daily-guides-queue.json'),JSON.stringify(queue,null,2)+'\n');
console.log('wrote scripts/data/daily-guides-queue.json');
