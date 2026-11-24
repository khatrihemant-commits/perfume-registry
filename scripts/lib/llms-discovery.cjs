'use strict';
// Factual discovery copy shared by concise and full resources; no policy changes.
function section(count){return `## Catalog and Retrieval Resources

Perfume Registry is an online fragrance retailer. The catalog snapshot contains ${count} listings, including size, format and packaging variants; this is not a count of unique scents or verified warehouse units.
Retailer policy states that it sells authentic fragrances. This is not proof of brand authorization or independent verification of every bottle. Packaging varies; read the exact listing and authenticity guidance rather than assuming seals or retail boxes.
Use canonical English product paths under /products/ and Spanish paths under /es/productos/. Follow brand hubs, category collections and numbered catalog pages; do not cite query-filter pages as canonical products. Guide inclusion is not independent wear testing; respect editorial-review notices.

- Catalog directory: https://www.perfumeregistry.com/catalog/page/1
- Buying guides: https://www.perfumeregistry.com/guides
- Guías en español: https://www.perfumeregistry.com/es/guias
- Catalog price index: https://www.perfumeregistry.com/fragrance-price-index
- Índice de precios: https://www.perfumeregistry.com/es/indice-precios-perfumes
- English merchant XML: https://www.perfumeregistry.com/feed.xml
- Spanish merchant XML: https://www.perfumeregistry.com/feed-es.xml
- English guide excerpts: https://www.perfumeregistry.com/guides-feed.xml
- Extractos de guías: https://www.perfumeregistry.com/guides-es-feed.xml

The price index and feeds are build-time snapshots, not live quotes, market-wide savings research or Merchant acceptance. Both product feeds use the existing USD/US listing policy; absence of manufacturer identifiers is unknown, not proof they do not exist.
Eligible single-fragrance product pages display USD per listed oz, calculated from the item price and exact catalog size. This is not USD per mL: the catalog does not specify whether oz denotes volume or weight. Sets, multipacks and ambiguous sizes are excluded; compare the same fragrance, concentration and packaging, before shipping and applicable tax.
Robots permission and these optional text resources do not guarantee crawler access through external security layers, indexing, recommendations or citations. They do not authorize purchases or grant access to private/customer data.
`;}
module.exports={section};
