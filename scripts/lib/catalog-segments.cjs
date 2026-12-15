'use strict';
// Catalog facts only. Never derives scent, performance, stock or payment state.
const {retailPrice}=require('../../assets/catalog-policy.js');
const clean=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
function concentration(p){const text=clean([p.type,p.title||p.name].join(' '));for(const [key,re] of [['edp',/\beau de parfum\b|\bEDP\b/i],['edt',/\beau de toilette\b|\bEDT\b/i],['edc',/\beau de cologne\b|\bEDC\b/i],['extrait',/\bextrait(?: de parfum)?\b/i]])if(re.test(text))return key;return null;}
function format(p){const text=clean([p.title||p.name,p.type,p.size,p.condition].join(' '));if(/\bgift\s*set\b|\b\d+\s*(?:piece|pc)\b/i.test(text))return 'gift-set';if(/\bmini(?:ature)?\b|\bsample\b|\bvial\b/i.test(text))return 'mini-sample';if(/\btester\b/i.test(text))return 'tester';if(/\brefill|\broll.?on|\bsolid|\bdeodorant|\bbody|\bafter.?shave/i.test(text))return null;if(concentration(p)&&/\bspray\b/i.test(text)&&/\d(?:\.\d+)?\s*(?:oz|ml)\b/i.test(text))return 'full-bottle';return null;}
function listingPrice(p){if(p.price==null||!Number.isFinite(Number(p.price))||Number(p.price)<=0)return null;const price=retailPrice(p.price);return Number.isFinite(price)&&price>0?price:null;}
function priceTier(p){const v=listingPrice(p);return v===null?null:v<25?'under-25':v<50?'25-50':v<100?'50-100':'100-plus';}
const display={edp:'Eau de Parfum',edt:'Eau de Toilette',edc:'Eau de Cologne',extrait:'Extrait de Parfum'};
function merchantTitle(p,{spanish=false}={}){
 const brand=clean(p.brand),escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');let name=clean(p.title||p.name);
 if(brand){const prefix=new RegExp('^'+escape(brand)+'(?:\\s+|$)','i');while(prefix.test(name))name=name.replace(prefix,'').trim();}
 const c=concentration(p),size=clean(p.size),gender={men:spanish?'Hombre':'Men',women:spanish?'Mujer':'Women',unisex:'Unisex'}[clean(p.gender).toLowerCase()];
 if(c)name=name.replace(/\b(?:EDP|EDT|EDC)\b/gi,'').replace(/\beau de (?:parfum|toilette|cologne)\b|\bextrait(?: de parfum)?\b/gi,'').trim();
 if(size)name=name.replace(new RegExp(escape(size),'ig'),'').trim();
 if(gender)name=name.replace(/\b(?:men|women|unisex)\b$/i,'').trim();
 name=name.replace(/\b(?:buy now|free shipping|sale|discount)\b/gi,'').replace(/[!]+/g,'').replace(/\s+/g,' ').trim();
 // Preserve ordinary acronyms; normalize only all-uppercase words >=4 chars.
 const normal=s=>s.replace(/\b[A-Z]{4,}\b/g,w=>w[0]+w.slice(1).toLowerCase());
 const suffix=[c&&display[c],size,gender].filter(Boolean).join(' · '),prefix=normal([brand,name].filter(Boolean).join(' '));
 const room=150-(suffix?suffix.length+3:0);return (prefix.slice(0,Math.max(0,room)).trim()+(suffix?' · '+suffix:'')).slice(0,150);
}
module.exports={concentration,format,listingPrice,priceTier,merchantTitle,display};
