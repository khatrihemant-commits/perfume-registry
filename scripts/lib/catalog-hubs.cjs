'use strict';
const {concentration,priceTier,listingPrice,display}=require('./catalog-segments.cjs');
const {availability,validBrand}=require('./product-feed.cjs');
const {productImage}=require('../../assets/catalog-policy.js');
const MINIMUM=12;
const tiers={'under-25':['Under $25','Menos de 25 USD'],'25-50':['$25–under $50','De 25 a menos de 50 USD'],'50-100':['$50–under $100','De 50 a menos de 100 USD'],'100-plus':['$100 and up','100 USD o más']};
function hubs(catalog){const output=[];for(const [dimension,keys] of [['concentration',Object.keys(display)],['price',Object.keys(tiers)]])for(const key of keys){
 const items=catalog.filter(p=>p.active!==false&&p.orderable!==false&&p.status!=='archived'&&p.id&&/^[a-z0-9-]+$/.test(p.slug||'')&&validBrand(p.brand)&&productImage(p)&&listingPrice(p)!==null&&availability(p)==='in_stock'&&(dimension==='price'?priceTier(p):concentration(p))===key).sort((a,b)=>String(a.id).localeCompare(String(b.id)));
 if(items.length<MINIMUM)continue;output.push({key:dimension+'-'+key,en:'/discover/'+dimension+'-'+key,es:'/es/descubrir/'+dimension+'-'+key,titleEn:dimension==='price'?tiers[key][0]+' fragrances':display[key]+' fragrances',titleEs:dimension==='price'?'Fragancias: '+tiers[key][1]:'Fragancias '+display[key],dimension,items});
 }return output;}
module.exports={hubs,MINIMUM};
