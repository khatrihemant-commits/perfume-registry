'use strict';
// Correct known unsafe template claims without pretending this is independent product research.
// Retain every guide URL and FAQ question owner. Legacy review notices remain in place.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
function revise(){
 const {loadLegacy:load}=require('./generate-citation-guides.cjs');
 const dict=JSON.parse(fs.readFileSync(path.join(root,'assets/spanish-ui-overrides.json'),'utf8'));
 const pair=(en,es)=>{dict[en]=es;return en;};
 const guides={};
 for(const [slug,original] of Object.entries(load())){
  if(original.category!=='Brand Topic Pages')continue;
  const g=JSON.parse(JSON.stringify(original));
  const brand=g.editorialBrandName||g.relatedBrandAnchor.replace(/^Shop all authentic /,'');
  g.editorialBrandName=brand;
  const item=(en,es,text,translation)=>({name:pair(en,es),tagline:'',body:pair(text,translation)});
  let title,description,intro,items,answers;
  if(slug.endsWith('-for-the-office')){
   title=[`${brand} fragrances for work: what to check before choosing`,`Fragancias ${brand} para el trabajo: qué comprobar antes de elegir`];
   description=[`Compare ${brand} fragrances for a workplace context without assuming a universal spray count, guaranteed discretion or a fixed wear time.`,`Compara fragancias ${brand} para el trabajo sin asumir una dosis universal, discreción garantizada ni duración fija.`];
   intro=[`A ${brand} fragrance is not automatically suitable for every workplace. Check fragrance restrictions first; where perfume is not permitted, choosing a lighter concentration is not a workaround. If use is appropriate, consider the actual product and the shared setting rather than the brand's reputation.`,`Una fragancia ${brand} no es apropiada para todo trabajo por el nombre de la marca. Consulta primero las normas: una concentración más ligera no permite eludir una restricción. Si se admite perfume, valora el producto concreto y el espacio compartido, no la reputación de la marca.`];
   items=[
    item('Start with the workplace rules','Empieza por las normas del trabajo','A meeting room, a shared vehicle and an outdoor work setting can involve different expectations. Respect requests to avoid fragrance. Do not use a colleague as an involuntary test of a new sample.','Una sala de reuniones, un vehículo compartido y un trabajo exterior pueden tener expectativas distintas. Respeta las peticiones de evitar fragancias. No conviertas a tus compañeros en participantes involuntarios de la prueba de una muestra.'),
    item('Do not infer projection from the label','No deduzcas la proyección por la etiqueta',`EDT, EDP and Parfum do not supply a reliable spray count or personal-space guarantee for every ${brand} release. Try an appropriate sample away from the workplace first, following directions. Your own fading perception is not a reason to keep applying more.`,`EDT, EDP y Parfum no fijan una dosis ni garantizan discreción en todas las fragancias ${brand}. Prueba una muestra adecuada fuera del trabajo y sigue las instrucciones. Dejar de percibirla no es motivo suficiente para volver a aplicar.`),
    item('Choose for a real routine','Elige según tu rutina','Decide whether you would choose the sample on an ordinary day, not only whether its opening seems impressive. A familiar fragrance you already enjoy may make more sense than buying a separate office bottle.','Decide si elegirías la muestra en un día normal, no solo si impresiona al principio. Un perfume conocido que ya disfrutas puede tener más sentido que comprar otro exclusivamente para la oficina.')];
   if(slug==='best-lattafa-for-the-office')items.push(item('Official notes for two fragrances','Notas oficiales de dos fragancias','Lattafa describes Asad (2021) on its official site as black pepper, pineapple and tobacco over coffee, iris and patchouli, with amber, vanilla, dry woods, benzoin and labdanum; and Maahir (2020) as red berries, peach and bergamot over jasmine, peony and red lily, with sandalwood, vanilla flower and musk. These are the house\'s own descriptions of the compositions, not wear or projection tests. Check the current price and availability of each exact listing on its product page.','Lattafa describe Asad (2021) en su web oficial como pimienta negra, piña y tabaco sobre café, iris y pachulí, con ámbar, vainilla, maderas secas, benjuí y labdano; y Maahir (2020) como frutos rojos, melocotón y bergamota sobre jazmín, peonía y lirio rojo, con sándalo, flor de vainilla y almizcle. Son descripciones de la casa sobre la composición, no pruebas de duración ni proyección. Consulta el precio y la disponibilidad actuales de cada ficha concreta en su página de producto.'));
   answers=[['There is no universal best choice. Start with workplace restrictions, then compare suitable samples of exact products. Neither freshness nor a concentration label guarantees that others will find a fragrance comfortable.','No hay una elección universal. Empieza por las normas del trabajo y después compara muestras adecuadas de productos concretos. Ni la frescura ni la concentración garantizan comodidad para otras personas.'],['Review the exact listing, seller information and current terms. Batch codes, a familiar scent and packaging appearance do not independently authenticate a bottle.','Revisa la ficha exacta, la información del vendedor y las condiciones actuales. Un código de lote, un olor familiar y el aspecto del embalaje no autentican por sí solos un frasco.'],['Wear time varies by exact fragrance and experience. This guide has no independent wear tests supporting a duration for the whole brand.','La duración varía según la fragancia y la experiencia personal. Esta guía no dispone de pruebas independientes que establezcan una duración para toda la marca.']];
  }else if(slug.includes('-fragrances-under-50')){
   title=[`${brand} on a $50 budget: compare the exact listing`,`${brand} con un presupuesto de 50 dólares: compara la ficha exacta`];
   description=[`Check total cost, concentration, size and packaging when considering ${brand} on a $50 budget. Current availability is not guaranteed.`,`Comprueba coste total, concentración, tamaño y embalaje al buscar ${brand} con 50 dólares de presupuesto. La disponibilidad puede cambiar.`];
   intro=[`A page about a $50 budget is not a promise that a particular ${brand} bottle currently fits it. Prices and available formats change. Begin with your complete spending limit, including delivery and any applicable tax, then compare the exact listings you can actually order.`,`Una guía sobre un presupuesto de 50 dólares no promete que un frasco ${brand} concreto encaje ahora. Cambian precios y formatos. Empieza por el límite total, con envío e impuestos aplicables, y compara las fichas que realmente puedes pedir.`];
   items=[
    item('Identify the exact version','Identifica la versión exacta','Check the full fragrance name, concentration, volume and packaging condition. A tester, an unboxed item and a different size are not interchangeable price comparisons. Do not assume a low price identifies a counterfeit or proves a bargain.','Comprueba nombre completo, concentración, volumen y estado del embalaje. Un tester, un artículo sin caja y otro tamaño no son comparaciones equivalentes. Un precio bajo no demuestra falsificación ni garantiza una buena compra.'),
    item('Compare total cost and useful quantity','Compara coste total y cantidad útil','Price per ounce can help compare equivalent items, but the smaller total may be the better choice if you do not want the extra volume. Include shipping and applicable tax before deciding whether a listing fits the budget.','El precio por unidad ayuda entre artículos equivalentes, pero un total menor puede convenir si no quieres más cantidad. Incluye envío e impuestos aplicables antes de decidir si la ficha cabe en el presupuesto.'),
    item('Read sets instead of assuming their contents','Lee el contenido de los estuches','A gift set is not automatically better value. Check each included item and amount, whether you want the extras and the actual return terms. A lotion does not substitute for fragrance volume, and a travel item is not necessarily refillable.','Un estuche no ofrece automáticamente más valor. Revisa artículos, cantidades, utilidad de los extras y condiciones de devolución. Una loción no sustituye volumen de perfume y un formato de viaje no tiene por qué ser recargable.')];
   answers=[['There is no fixed winner or guaranteed under-budget stock. Compare exact current listings and complete delivered totals. If none fits, waiting is a valid option.','No hay ganador fijo ni existencias garantizadas dentro del límite. Compara fichas actuales y totales con entrega. Si ninguna encaja, esperar es una opción válida.'],['Price alone cannot authenticate a fragrance. Review the seller, exact item, condition and current policies; a matching batch code is not independent proof.','El precio no autentica una fragancia. Revisa vendedor, artículo, estado y políticas actuales; un código de lote coincidente no constituye prueba independiente.'],['Value depends on the exact price, useful quantity and your preference. This guide does not establish a percentage discount or a quality ranking for the brand.','El valor depende del precio concreto, la cantidad útil y tus gustos. Esta guía no establece un porcentaje de descuento ni una clasificación de calidad de la marca.']];
  }else if(slug.startsWith('is-')){
   title=[`Is ${brand} Authentic? Evidence and Verification Limits`,`${brand}: comprobaciones de autenticidad y sus límites`];
   description=[`Understand the limits of batch codes, packaging and price when checking a ${brand} fragrance listing.`,`Conoce los límites de códigos de lote, embalaje y precio al revisar una ficha de perfume ${brand}.`];
   intro=[`No single visual detail can authenticate a ${brand} bottle. A matching batch code, a seal or a familiar smell is not enough on its own. Review the exact item and seller information, and seek clarification when something does not match the description.`,`Ningún detalle visual aislado autentica un frasco ${brand}. Un código coincidente, un precinto o un olor familiar no bastan por sí solos. Revisa artículo y vendedor y pide aclaraciones si algo no coincide con la descripción.`];
   items=[
    item('Record the item and any discrepancy','Documenta el artículo y las diferencias','Keep the order information and clear photographs of the item, label and packaging. Describe the concern accurately. Missing, unclear or mismatched markings call for clarification, not an automatic verdict based on a universal code rule.','Conserva información del pedido y fotografías claras del artículo, etiqueta y embalaje. Describe la duda con precisión. Marcas ausentes, borrosas o distintas requieren aclaración, no un veredicto automático basado en una regla universal de códigos.'),
    item('Do not treat a decoder as authentication','Un buscador de códigos no autentica','A third party code lookup may be incomplete or misinterpret a code. A recognized code can also be copied. Do not infer a universal production date, expiry date or genuine status from a lookup result.','Una consulta de códigos de terceros puede ser incompleta o interpretar mal el código. Además, un código reconocido puede copiarse. No deduzcas fecha de fabricación, caducidad o autenticidad universales a partir del resultado.'),
    item('Separate packaging condition from authenticity','Separa embalaje y autenticidad','Tester and unboxed labels describe listing conditions; they do not independently authenticate an item or promise identical accessories. Read exactly what is included. Contact the seller through the stated process and avoid using a product when you have unresolved safety concerns.','Tester y sin caja describen condiciones de la ficha; no autentican el artículo ni prometen accesorios idénticos. Lee qué incluye. Contacta al vendedor por el procedimiento indicado y no uses un producto si tienes dudas de seguridad sin resolver.')];
   answers=[['This guide cannot authenticate an individual bottle remotely. Review the exact item, seller information and current terms, and ask for clarification about discrepancies.','Esta guía no puede autenticar a distancia un frasco concreto. Revisa artículo, vendedor y condiciones actuales y solicita aclaraciones ante diferencias.'],['Record the code and consult appropriate product or manufacturer information if available. A matching code or successful third party lookup is not conclusive authentication.','Anota el código y consulta información apropiada del producto o fabricante cuando exista. Coincidir o aparecer en un buscador de terceros no demuestra autenticidad.'],['Choose a seller whose identity, item description and support and return procedures you can evaluate. Do not rely on a seal, price or code as a substitute for that review.','Elige un vendedor cuya identidad, descripción y atención y devoluciones puedas evaluar. Un precinto, precio o código no sustituye esa revisión.'],['A tester label does not prove or disprove authenticity. Check the exact concentration, size, packaging and included accessories rather than assuming every tester is identical to a retail presentation.','La etiqueta tester no demuestra ni descarta autenticidad. Revisa concentración, tamaño, embalaje y accesorios sin asumir que todo tester es idéntico a una presentación de venta habitual.']];
  }else if(slug.endsWith('-gift')){
   title=[`${brand} fragrance gifts: choose for the recipient`,`Perfumes ${brand} para regalar: elige según la persona`];
   description=[`Compare ${brand} bottles and gift sets using the recipient's known preferences, exact versions and current return conditions.`,`Compara frascos y estuches ${brand} según gustos conocidos, versiones exactas y condiciones actuales de devolución.`];
   intro=[`A familiar brand name does not make a fragrance a guaranteed gift. Start with something the recipient actually wears or has asked to try. If you do not know their preferences, asking a discreet question is more useful than assuming a fresh or expensive ${brand} perfume will please everyone.`,`Una marca conocida no garantiza acertar. Empieza por algo que la persona usa o quiere probar. Si no conoces sus gustos, preguntar con discreción ayuda más que suponer que un perfume ${brand} fresco o caro gustará a cualquiera.`];
   items=[
    item('Confirm the exact favorite','Confirma el favorito exacto','Photograph or write down the full name, concentration and size with permission. Similar bottles and flankers can be different fragrances. A gift intended as a replacement should not silently change to a tester, another concentration or another edition.','Con permiso, fotografía o anota nombre completo, concentración y tamaño. Frascos parecidos y variantes pueden ser fragancias distintas. Una reposición no debería cambiar sin avisar a tester, otra concentración u otra edición.'),
    item('Check every part of a set','Comprueba cada pieza del estuche','Read the included products and their amounts. A set may repeat one scent rather than offer a choice, so it does not solve uncertainty about preference. Check packaging condition and whether the presentation fits the gift you intend.','Lee productos y cantidades. Un estuche puede repetir un solo aroma y no ofrecer variedad, así que no resuelve gustos desconocidos. Revisa embalaje y si la presentación corresponde al regalo que quieres hacer.'),
    item('Plan around current terms','Decide con las condiciones actuales','Read the actual shipping and return policy before ordering. Do not assume an opened or tried fragrance can be returned. Keep the total within your budget and avoid buying a large quantity merely because it looks more impressive.','Lee políticas de envío y devolución antes de pedir. No supongas que se admite devolver una fragancia abierta o probada. Respeta presupuesto y evita más cantidad solo porque parezca un regalo más llamativo.')];
   answers=[['There is no universally safe scent gift. A confirmed favorite in the exact version is a clearer starting point than a broad fresh, sweet or age-based recommendation.','No existe aroma infalible para regalar. Un favorito confirmado en su versión exacta orienta mejor que recomendar por frescura, dulzor o edad.'],['Choose by the recipient and the actual contents. A gift set may contain several products in one scent, not several fragrances to choose between.','Elige según la persona y el contenido real. Un estuche puede incluir varios productos de un mismo aroma, no varias fragancias entre las que elegir.'],['Review the exact listing, condition and seller information. Neither gift packaging nor a matching batch code independently authenticates a product.','Revisa ficha, estado e información del vendedor. Ni un embalaje de regalo ni un código coincidente autentican por sí solos el producto.'],['Ask about preferences and whether fragrance use is appropriate. Age alone does not identify a suitable scent or justify a surprise purchase of an unfamiliar perfume.','Pregunta por gustos y si resulta apropiado usar perfume. La edad no identifica por sí sola un aroma adecuado ni justifica sorprender con uno desconocido.']];
  }else if(slug.includes('-vs-')){
   const other=g.editorialComparisonBrand||(g.title.match(/ vs (.+?):/)||[])[1];if(!other)throw Error('Unknown comparison '+slug);g.editorialComparisonBrand=other;
   title=[`${brand} vs ${other}: compare exact fragrances, not whole brands`,`${brand} frente a ${other}: compara perfumes concretos, no marcas enteras`];
   description=[`Build a useful ${brand} and ${other} comparison around exact editions, personal preferences and complete costs rather than brand-wide performance promises.`,`Compara ${brand} y ${other} por ediciones concretas, gustos y coste total, sin promesas de rendimiento para marcas enteras.`];
   intro=[`There is no single scent, duration or projection shared by every ${brand} fragrance or every ${other} fragrance. Choose two identifiable products before comparing them. A brand-level reputation cannot tell you which particular bottle you would enjoy wearing.`,`No todos los perfumes ${brand} ni todos los ${other} comparten aroma, duración o proyección. Elige dos productos identificables antes de comparar. La reputación de una marca no decide qué frasco concreto disfrutarías llevando.`];
   items=[
    item('Make the comparison identifiable','Identifica qué estás comparando','Record full names, concentrations, editions and amounts. A review about a different flanker or version does not settle your comparison. Use suitable samples when practical and judge the later experience as well as the opening.','Anota nombres completos, concentraciones, ediciones y cantidades. Una reseña de otra variante no resuelve esta comparación. Usa muestras adecuadas cuando sea práctico y valora evolución e inicio.'),
    item('Compare preferences, not personalities','Compara preferencias, no personalidades','Decide which impressions matter to you and what you would avoid. You do not need to choose the brand that a review calls more confident, luxurious or mature. A pleasant sample can still be redundant beside fragrances you already enjoy.','Decide qué impresiones importan y qué evitarías. No tienes que elegir la marca descrita como más segura, lujosa o madura. Una muestra agradable puede repetir algo que ya disfrutas en tu colección.'),
    item('Compare equivalent costs','Compara costes equivalentes','Check volume, packaging condition, included items and the full delivered total. A lower price per ounce does not automatically make extra volume useful, and a higher price does not establish better performance or quality.','Revisa volumen, embalaje, contenido y total con entrega. Un precio unitario menor no hace útil más cantidad y un precio mayor no demuestra mejor rendimiento o calidad.')];
   answers=[['There is no universal brand winner. Compare exact products using the preferences and suitable wearing contexts that matter to you.','No hay una marca ganadora universal. Compara productos concretos según tus preferencias y los contextos apropiados donde los usarías.'],['Duration cannot be ranked reliably for two entire brands. This guide has no independent comparative wear testing; descriptions and personal reviews are not guarantees.','No se puede clasificar de forma fiable la duración de dos marcas enteras. Esta guía no cuenta con pruebas comparativas independientes; descripciones y reseñas personales no son garantías.'],['Compare exact current listings and complete costs. Neither price nor the brand name establishes which fragrance is better value for your actual use.','Compara fichas actuales y costes completos. Ni el precio ni la marca establecen qué perfume aporta más valor para tu uso real.']];
  }else throw Error('Unclassified legacy topic '+slug);
  if(slug.includes('-vs-')){
   answers=[answers[0],
    ['Similarity depends on the exact fragrances, not the two brand names. Compare identifiable samples and describe the particular impressions they share or do not share.','El parecido depende de perfumes concretos, no de los nombres de las marcas. Compara muestras identificables y describe qué impresiones comparten o no.'],
    answers[1],
    ['A brand comparison does not authenticate individual products. Review exact listings, condition, seller information and current policies; codes and packaging alone are not proof.','Comparar marcas no autentica artículos individuales. Revisa fichas, estado, vendedor y políticas actuales; códigos y embalaje no bastan como prueba.']];
  }
  g.title=pair(...title);g.metaDescription=pair(...description);g.excerpt=g.metaDescription;g.breadcrumb=g.title;
  g.intro=[pair(...intro)];g.items=items;g.tips=[];g.table=null;
  g.faq=(g.faq||[]).map((f,i)=>({...f,a:pair(...answers[Math.min(i,answers.length-1)])}));
  g.productsHeading=pair('Related catalog listings, not a ranked shortlist','Fichas relacionadas del catálogo, no una clasificación');
  g.ctaHeading=pair('Explore current listings','Consulta las fichas actuales');
  g.relatedBrandAnchor=pair(`Browse ${brand} listings`,`Ver fichas de ${brand}`);
  g.ctaText='<a href="'+g.relatedBrandUrl+'">'+g.relatedBrandAnchor+'</a>';
  g.readTime='3 min read';
  guides[slug]=g;
 }
 for(const entry of require('./data/guide-core-corrections.json')){
  const g=JSON.parse(JSON.stringify(load()[entry.slug]));
  g.title=pair(...entry.title);g.metaDescription=pair(...entry.description);g.excerpt=g.metaDescription;g.breadcrumb=g.title;
  g.intro=[pair(...entry.intro)];g.items=entry.sections.map(s=>({name:pair(...s.heading),tagline:'',body:pair(...s.text)}));g.tips=[];g.table=null;
  if(entry.slug==='how-to-layer-fragrances'){
   const answers=[
    ['Know each product separately, choose one comparison question and follow each product’s intended directions. There is no universal application order or dose.','Conoce cada producto por separado, plantea una pregunta y respeta sus indicaciones. No hay orden ni dosis universales.'],
    ['Personal preference and the exact products matter more than matching scent family names. No named pairing guarantees a pleasant result.','Importan más los gustos y los productos concretos que hacer coincidir familias. Ninguna combinación garantiza un resultado agradable.'],
    ['Not necessarily. This guide has no independent tests showing that combining fragrances extends wear or projection. Do not apply more in pursuit of a promised effect.','No necesariamente. Esta guía no dispone de pruebas independientes de que combinar prolongue duración o proyección. No apliques más para perseguir un efecto prometido.'],
    ['Yes, you may prefer either product separately. Stop an uncomfortable experiment; you do not need to buy another fragrance to correct it.','Sí, puedes preferir cada producto por separado. Detén una prueba incómoda; no necesitas comprar otro perfume para corregirla.']
   ];g.faq=g.faq.map((f,i)=>({...f,a:pair(...answers[i])}));
  }
  guides[entry.slug]=g;
 }
 const cycle10b=require('./data/cycle10b-guide-copy.json');
 for(const [slug,copy]of Object.entries(cycle10b)){
  const g=guides[slug]||JSON.parse(JSON.stringify(load()[slug]));if(!g)throw Error('Missing CTR guide '+slug);
  g.title=pair(...copy.title);g.metaDescription=pair(...copy.description);g.excerpt=g.metaDescription;
  if(copy.answer)g.intro=[pair(...copy.answer),...(g.intro||[]).slice(1)];
  const label=pair('Compare concentration labels and editions','Compara concentraciones y versiones');
  if(slug==='best-beginner-fragrances-for-men')g.ctaText=String(g.ctaText||'').replace(/<p data-cycle10b>[\s\S]*?<\/p>/g,'');
  if(slug!=='best-beginner-fragrances-for-men'&&!String(g.ctaText).includes('data-cycle10b'))g.ctaText=(g.ctaText||'')+'<p data-cycle10b><a href="/guides/edt-vs-edp-vs-parfum">'+label+'</a></p>';
  guides[slug]=g;
 }
 // Cycle11: substantive revisions use today's authored modification date, never republish old articles.
 const revisedDate='2026-11-07T00:00:00+00:00';
 const own=slug=>guides[slug]||(guides[slug]=JSON.parse(JSON.stringify(load()[slug])));
 // These pages receive substantive new query-intent sections; preserve publication dates.
 for(const entry of require('./lib/query-intent.cjs').sections)for(const slug of entry.slugs)own(slug).modifiedDate=revisedDate;
 own('club-de-nuit-intense-man-vs-aventus').modifiedDate=revisedDate;
 const eros=own('versace-eros-edt-vs-edp-vs-parfum');
 eros.modifiedDate=revisedDate;eros.featuredSkus=['498150','554295','567334'];
 eros.intro=[pair('Quick verdict: Eros EDP is our editorial starting point for an all round comparison, EDT for a club night shortlist and Parfum for a winter shortlist. These are shopping suggestions, not tested winners. Sample the exact edition: concentration alone does not establish longevity or projection.','Veredicto rápido: Eros EDP es nuestro punto de partida editorial para comparar usos variados, EDT para una lista de fiesta y Parfum para una lista de invierno. Son sugerencias de compra, no ganadores de pruebas. Prueba la edición exacta: la concentración no establece duración ni proyección.')];
 eros.table={heading:pair('Quick Verdict: editorial shortlist, not a tested ranking','Veredicto rápido: selección editorial, no clasificación probada'),cols:[pair('Use case','Uso'),pair('Starting point','Punto de partida'),pair('Longevity and projection','Duración y proyección')],rows:[
  [pair('Best Overall','Mejor opción general'),'Eros EDP',pair('No measured hours or projection guarantee; compare a sample in your routine.','Sin horas medidas ni proyección garantizada; compara una muestra en tu rutina.')],
  [pair('Best for Clubs','Mejor para salir de fiesta'),'Eros EDT',pair('Venue and personal preference matter; do not expect room filling performance.','Importan el lugar y tus gustos; no esperes llenar la sala.')],
  [pair('Best for Winter','Mejor para invierno'),'Eros Parfum',pair('An edition to sample, not proof of stronger or longer wear in cold weather.','Una edición para probar, no prueba de mayor intensidad o duración con frío.')]
 ]};
 eros.items=[
  {name:pair('Which Eros should I choose for everyday use?','¿Qué Eros elegir para el día a día?'),tagline:'',body:pair('Start by comparing the EDP with the EDT rather than buying the highest concentration automatically. Our all round suggestion reflects a comparison starting point, not a measured superiority claim. Choose the opening and later scent you actually enjoy. Check the full edition, bottle size and delivered total on the linked listing.','Empieza comparando EDP y EDT en vez de comprar automáticamente la mayor concentración. La sugerencia general orienta la comparación y no afirma superioridad medida. Elige el inicio y la evolución que disfrutes. Comprueba edición completa, tamaño y total con entrega en la ficha enlazada.')},
  {name:pair('Is Eros EDT suitable for clubs?','¿Es Eros EDT una opción para salir de fiesta?'),tagline:'',body:pair('It is an editorial option to consider if you already like Eros EDT. Neither a nightclub nor a concentration label establishes a spray count. Respect the people around you and follow product directions. Eros Flame and Eros Energy are separate flankers, not substitutes for the EDT linked here.','Es una opción editorial si ya disfrutas Eros EDT. Ni una discoteca ni la concentración establecen una dosis. Respeta a otras personas y sigue las indicaciones. Eros Flame y Eros Energy son variantes diferentes, no sustitutos del EDT enlazado aquí.')},
  {name:pair('Does Eros Parfum last longer in winter?','¿Dura más Eros Parfum en invierno?'),tagline:'',body:pair('We have no controlled wear tests establishing a fixed number of hours for these editions. Parfum is a winter sampling suggestion, not a promise of stronger projection or better value. Compare the exact scent over an ordinary wear and avoid reapplying simply because you stop noticing it.','No disponemos de pruebas controladas que establezcan horas fijas para estas ediciones. Parfum es una sugerencia para probar en invierno, no una promesa de mayor proyección ni mejor valor. Compara durante un uso normal y no reapliques solo porque dejes de percibirlo.')}
 ];eros.tips=[];eros.faq=[];
 for(const slug of ['best-office-colognes-for-men','best-winter-colognes-for-men','is-creed-authentic-how-to-verify','best-niche-unisex-fragrances-2024']){
  const g=own(slug);g.modifiedDate=revisedDate;
  const en=slug.includes('office')?'For work, confirm fragrance restrictions before choosing a bottle. A concentration label cannot guarantee discretion. Compare an exact sample away from shared spaces and do not use perfume where it is prohibited.':slug.includes('winter')?'Winter does not guarantee better longevity or justify a fixed spray count. Choose an exact edition you enjoy, try it in your own routine and compare the listed bottle size and complete cost.':slug.includes('creed')?'If you have an authenticity concern, retain your order details and clear photographs and contact the seller or manufacturer about the exact item. A matching batch code, familiar smell or packaging detail alone cannot authenticate its contents.':'Unisex is a shopping category, not a guarantee of a particular scent or niche status. Compare identifiable fragrances rather than treating an entire category as citrus, musk or woods. The 2024 URL is retained for continuity; the buying guidance was revised in 2026.';
  const es=slug.includes('office')?'Para el trabajo, confirma las restricciones antes de elegir un frasco. La concentración no garantiza discreción. Compara una muestra exacta fuera de espacios compartidos y no uses perfume donde esté prohibido.':slug.includes('winter')?'El invierno no garantiza mayor duración ni justifica una dosis fija. Elige una edición que disfrutes, pruébala en tu rutina y compara tamaño y coste completo.':slug.includes('creed')?'Ante dudas de autenticidad, conserva datos del pedido y fotografías claras y consulta al vendedor o fabricante por el artículo exacto. Un código coincidente, un olor familiar o un detalle del embalaje no autentican su contenido.':'Unisex es una categoría comercial, no garantía de aroma ni de pertenencia a la perfumería de nicho. Compara fragancias identificables, sin reducir la categoría a cítricos, almizcle o maderas. Conservamos la URL de 2024; los consejos se revisaron en 2026.';
  g.intro=[pair(en,es),...(g.intro||[]).slice(1)];g.metaDescription=pair(en.slice(0,175),es.slice(0,175));
 }
 const beginner=own('best-beginner-fragrances-for-men');beginner.modifiedDate=revisedDate;beginner.showCatalogPrices=false;
 // Replace rather than append so repeated sync builds remain idempotent.
 const occasions=[['Casual days','Días informales'],['An everyday sample shortlist','Para comparar uso diario'],['Relaxed weekends','Fines de semana'],['A social evening sample','Para probar en una salida'],['A winter evening sample','Para probar en invierno']];
 beginner.table.cols[3]=pair('Budget and occasion','Presupuesto y ocasión');
 const catalog=JSON.parse(fs.readFileSync(path.join(root,'products.json'),'utf8')),policy=require('../assets/catalog-policy.js');
 beginner.table.rows.forEach((row,i)=>{const p=catalog.find(p=>beginner.featuredSkus.includes(String(p.id))&&p.name===row[0]);if(!p){row[3]=pair('Not in the current catalog; no purchase link.','No figura en el catálogo actual; sin enlace de compra.');return;}row[3]=pair('$'+policy.retailPrice(p.price).toFixed(2)+' USD snapshot; '+occasions[i][0],'Referencia: '+policy.retailPrice(p.price).toFixed(2)+' USD; '+occasions[i][1]);});
 const first=own('best-first-perfume-for-teenagers');first.modifiedDate=revisedDate;
 first.title=pair('First Perfume and Cologne: Beginner Bottles by Budget and Occasion','Primer perfume o colonia: opciones por presupuesto y ocasión');
 first.metaDescription=pair('Compare entry level perfume and cologne bottles by exact size, budget and occasion. Let the wearer choose and check fragrance restrictions before buying.','Compara perfumes y colonias para empezar por tamaño, presupuesto y ocasión. Deja elegir a quien los usará y consulta las restricciones antes de comprar.');first.excerpt=first.metaDescription;
 first.intro=[pair('A first fragrance should suit the person wearing it, not a gender or age stereotype. These catalog examples offer different bottle sizes and budgets, not a guarantee that anyone will enjoy them. Ask about preferences and sample where practical before choosing.','Un primer perfume debe gustar a quien lo usa, sin estereotipos de edad o género. Estos ejemplos del catálogo ofrecen tamaños y presupuestos distintos, sin garantizar gustos. Pregunta por preferencias y prueba una muestra cuando sea posible.')];
 first.featuredSkus=['400050','402424','425075'];first.showCatalogPrices=true;
 first.items=first.featuredSkus.map((id,i)=>{const p=catalog.find(p=>p.id===id);if(!p)return null;return {name:pair(p.name,require('../assets/spanish-product-title.js').title(p.name,p.type)),tagline:pair(['A smaller EDP bottle to compare','An EDT for a relaxed weekend shortlist','An EDT for casual day sampling'][i],['Un frasco EDP pequeño para comparar','Un EDT para comparar en fin de semana','Un EDT para probar en días informales'][i]),body:pair('This exact '+p.size+' listing is $'+policy.retailPrice(p.price).toFixed(2)+' USD in the catalog snapshot, before shipping and applicable tax. Open the product page for the current price and availability. This occasion suggestion is not a wear test or a promise of suitability.','Esta ficha de '+p.size+' cuesta '+policy.retailPrice(p.price).toFixed(2)+' USD en la referencia del catálogo, antes de envío e impuestos aplicables. Abre la ficha para consultar precio y disponibilidad actuales. La sugerencia de uso no es una prueba ni garantiza idoneidad.')};}).filter(Boolean);
 first.featuredSkus=first.featuredSkus.filter(id=>catalog.some(p=>String(p.id)===id));
 first.tips=[{label:pair('Check the setting','Consulta las normas del lugar'),text:pair('Respect school, workplace and household fragrance restrictions. Where fragrance is not allowed, a lighter concentration is not a workaround. No universal spray count makes perfume appropriate everywhere.','Respeta las normas de escuela, trabajo y hogar. Una concentración más ligera no permite eludir una prohibición. No existe una dosis que resulte apropiada en todos los lugares.')}];
 first.faq=[{q:pair('Is there a safe blind buy for a first perfume?','¿Hay un primer perfume infalible para comprar sin probar?'),a:pair('No fragrance is universally liked. Ask the wearer what they enjoy and compare suitable samples instead of choosing by gender, age or a promise of compliments.','Ningún perfume gusta a todo el mundo. Pregunta por gustos y compara muestras adecuadas en vez de elegir por género, edad o promesas de cumplidos.')},{q:pair('Should I start with EDT or EDP?','¿Conviene empezar con EDT o EDP?'),a:pair('Compare the exact fragrances rather than assuming EDT is always lighter, cheaper or more suitable. The label alone cannot determine your preference or a fixed duration.','Compara perfumes concretos sin asumir que EDT siempre es más ligero, barato o apropiado. La etiqueta no determina preferencias ni una duración fija.')}];
 first.table=null;first.relatedBrandAnchor=pair('Browse current fragrances','Ver fragancias actuales');first.productsHeading=pair('Exact bottle examples and catalog prices','Ejemplos de frascos exactos y precios del catálogo');

 // Preserve the comparison while removing stale prices and a different Dior
 // fragrance line. Keep exact Sauvage EDP SKUs only while currently orderable.
 const blue=own('bleu-de-chanel-vs-dior-sauvage');
 blue.featuredSkus=['542014','545327'].filter(id=>{const p=catalog.find(x=>String(x.id)===id);return p&&require('../assets/pdp-comparison.js').eligible(p);});
 blue.tips=blue.tips.map(t=>t.label==='Check the catalog'?{...t,text:pair('Check each exact Sauvage or Bleu de Chanel listing for its current price and availability before buying.','Comprueba el precio y la disponibilidad actuales de cada ficha concreta de Sauvage o Bleu de Chanel antes de comprar.')}:t);
 const listing=blue.table?.rows.find(row=>row[0]==='Catalog listing');if(!listing)throw Error('Missing Bleu/Sauvage catalog listing row');listing[1]=pair('Check current Bleu de Chanel listings and availability.','Consulta las fichas y la disponibilidad actuales de Bleu de Chanel.');listing[2]=pair('Check current Sauvage EDP listings and prices.','Consulta las fichas y los precios actuales de Sauvage EDP.');

 // Avoid static prices in a legacy HTML article: supplier prices change.
 const summer=own('longest-lasting-summer-perfumes');
 for(const [old,en,es] of [
  ['3.4 oz $126.99; refillable 1 oz $85.99','Check current EDT sizes, prices and availability on each listing.','Consulta tamaños, precios y disponibilidad actuales de EDT en cada ficha.'],
  ['2 oz $185.99; 3.4 oz $222.99','Check current EDP sizes, prices and availability on each listing.','Consulta tamaños, precios y disponibilidad actuales de EDP en cada ficha.']
 ]){if(summer.content.includes(old))summer.content=summer.content.replace(old,pair(en,es));else if(!summer.content.includes(en))throw Error('Summer catalog price boundary changed');else pair(en,es);}

 // Cycle26: remove newly inspected buyer-guide contradictions; preserve owners and publication evidence.
 for(const entry of require('./data/cycle26-guide-copy.json')){
  const g=own(entry.slug);
  if(entry.title){g.title=pair(...entry.title);g.breadcrumb=g.title;}
  g.intro=[pair(...entry.intro)];g.content='';g.items=entry.sections.map(s=>({name:pair(...s.heading),tagline:'',body:pair(...s.text)}));g.tips=[];g.table=null;
  if(entry.clearFeatured)g.featuredSkus=[];
  if(entry.answers)g.faq=(g.faq||[]).map((f,i)=>({...f,a:pair(...entry.answers[Math.min(i,entry.answers.length-1)])}));
  g.metaDescription=pair('Compare exact fragrance editions, packaging and complete costs. Use the buyer checklist and current catalog filters without promised wear times.','Compara versiones, embalaje y costes completos. Usa la lista de compra y los filtros actuales del catálogo sin promesas de duración.');
  // Unique descriptions retain the actual guide subject, without a shared duplicate snippet.
  g.metaDescription=pair(g.title+'. Compare exact editions, packaging and current catalog choices.',dict[g.title]+'. Compara versiones, embalaje y opciones del catálogo.');g.excerpt=g.metaDescription;
  g.modifiedDate=revisedDate;
 }
 // Remove the old embedded legacy office article that contradicted its already-revised body.
 own('best-office-colognes-for-men').content='';
 for(const section of Object.values(require('./lib/buyer-decisions.cjs').groups))for(const slug of section.slugs)own(slug).modifiedDate=revisedDate;

 const file=require('./lib/catalog-build-config.cjs').configPath(root);let config=fs.readFileSync(file,'utf8');
 // Replace the source objects in place: never ship both old and corrected copies to browsers.
 const start='// BEGIN legacy guide claim corrections',end='// END legacy guide claim corrections';
 if(config.includes(start)){
  const a=config.indexOf(start),b=config.indexOf(end,a);if(b<a)throw Error('Malformed correction block');
  config=config.slice(0,a)+config.slice(b+end.length+1);
 }
 const ast=require('acorn').parse(config,{ecmaVersion:'latest'}),edits=[],found=new Set();
 (function walk(node){
  if(!node||typeof node!=='object')return;
  if(node.type==='Property'&&node.value?.type==='ObjectExpression'){
   const key=node.key.value||node.key.name;
   if(Object.hasOwn(guides,key)&&node.value.properties.some(p=>(p.key?.value||p.key?.name)==='slug')){
    if(found.has(key))throw Error('Ambiguous guide source: '+key);
    found.add(key);edits.push({start:node.value.start,end:node.value.end,text:JSON.stringify(guides[key])});
   }
  }
  for(const value of Object.values(node))if(Array.isArray(value))value.forEach(walk);else if(value&&typeof value==='object')walk(value);
 })(ast);
 // A small number of older guide owners still live in the view source map.
 const viewFile=path.join(root,'assets/view.js');let viewSource=fs.readFileSync(viewFile,'utf8');const viewEdits=[];
 (function walk(node){if(!node||typeof node!=='object')return;
  if(node.type==='Property'&&node.value?.type==='ObjectExpression'){const key=node.key.value||node.key.name;if(Object.hasOwn(guides,key)&&!found.has(key)&&node.value.properties.some(p=>(p.key?.value||p.key?.name)==='slug')){found.add(key);viewEdits.push({start:node.value.start,end:node.value.end,text:JSON.stringify(guides[key])});}}
  for(const v of Object.values(node))if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v);
 })(require('acorn').parse(viewSource,{ecmaVersion:'latest'}));
 if(found.size!==Object.keys(guides).length)throw Error('Some correction targets have no unique source object');
 for(const edit of viewEdits.sort((a,b)=>b.start-a.start))viewSource=viewSource.slice(0,edit.start)+edit.text+viewSource.slice(edit.end);
 fs.writeFileSync(viewFile,viewSource);

 for(const edit of edits.sort((a,b)=>b.start-a.start))config=config.slice(0,edit.start)+edit.text+config.slice(edit.end);
 for(const [slug,title] of Object.entries(require('./data/spanish-guide-title-polish.json'))){
  if(!load()[slug])throw Error('Unknown Spanish title owner: '+slug);
  dict[load()[slug].title]=title;
 }
 const c={window:{},document:{getElementById(){}}};require('node:vm').runInNewContext(config,c);
 const dior=c.window.BRAND_HUBS.dior;
 for(const [field,en,es]of [
 ['metaTitle','Dior Perfume & Cologne: Sauvage, Miss Dior & More | PerfumeRegistry','Perfumes Dior: Sauvage, Miss Dior y más | PerfumeRegistry'],
 ['metaDescription','Shop listed Dior Sauvage, Miss Dior and other editions. Compare exact concentration, size, price and tester or retail packaging before choosing.','Consulta Dior Sauvage, Miss Dior y otras versiones. Compara concentración, tamaño, precio y embalaje de tester o de venta antes de elegir.']]){
  config=config.replace(JSON.stringify(dior[field]),JSON.stringify(pair(en,es)));
 }
 for(const copy of Object.values(cycle10b))dict[copy.title[0]]=copy.title[1];
 fs.writeFileSync(file,config);fs.writeFileSync(path.join(root,'assets/spanish-ui-overrides.json'),JSON.stringify(dict,null,2)+'\n');
 console.log(`Corrected claim templates and Spanish prose for ${Object.keys(guides).length} legacy guides. Individual source review remains pending.`);
}
module.exports={revise};if(require.main===module)revise();
