'use strict';
// Shared catalog facts for XML and OpenAI CSV. Prices are supplier input amounts,
// so always apply the storefront policy exactly once.
const {retailPrice,productDescription,productImage}=require('../../assets/catalog-policy.js');
const availabilityValues=new Set(['in_stock','out_of_stock','pre_order','backorder','unknown']);
let textElement;
function plainText(value){
 let text=String(value??'');
 if(/[<&]/.test(text)){
  if(!textElement){const {JSDOM}=require('jsdom');textElement=new JSDOM('').window.document.createElement('template');}
  textElement.innerHTML=text;
  for(const node of textElement.content.querySelectorAll('script,style'))node.remove();
  text=textElement.content.textContent;
 }
 return text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').replace(/\s+/g,' ').trim();
}
function validBrand(value){
 const brand=plainText(value);
 return !!brand&&!/^(?:unknown|n\/?a|none|null|unbranded|generic|not available|not specified|-)$/i.test(brand);
}
function availability(p){
 if(p.availability!==undefined&&p.availability!==null&&p.availability!==''){
  if(!availabilityValues.has(p.availability))throw Error('Unrecognized availability for '+p.id);
  if(p.availability!=='unknown')return p.availability;
 }
 if(p.in_stock===true)return 'in_stock';
 if(p.in_stock===false)return 'out_of_stock';
 if(p.in_stock!==undefined&&p.in_stock!==null)throw Error('in_stock must be a boolean for '+p.id);
 // Owner-authorized listing policy: published, orderable active-feed records
 // are listed in stock unless an explicit supplier status overrides it.
 if(p.orderable!==false&&p.active!==false&&p.status!=='archived'&&p.id&&p.slug&&Number(p.price)>0)return 'in_stock';
 return 'unknown';
}
function normalizeProduct(p){
 return {...require('./merchant-parity.cjs').facts(p),id:String(p.id??'').trim(),title:require('./catalog-segments.cjs').merchantTitle({...p,title:plainText(p.title||p.name),brand:plainText(p.brand)}),description:plainText(productDescription(p)),link:'https://www.perfumeregistry.com/products/'+p.slug,brand:plainText(p.brand),image_link:productImage(p),price:retailPrice(p.price).toFixed(2)+' USD',availability:availability(p),...(p.availability_date?{availability_date:String(p.availability_date)}:{})};
}
module.exports={plainText,availability,normalizeProduct,availabilityValues,validBrand};
