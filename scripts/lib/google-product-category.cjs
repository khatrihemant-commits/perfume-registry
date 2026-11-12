'use strict';
// Google US taxonomy: https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt
// Prefer a supported parent over inventing a leaf ID for ambiguous supplier types.
const categories=Object.freeze({fragrance:'479',deodorant:'484',moisturizer:'2592',personalCare:'2915',home:'536',petFragrance:'503733'});
function googleProductCategory(p){
 const type=String(p.type||'').trim();
 if(/\b(?:dogs?|pets?)\b/i.test(type))return categories.petFragrance;
 if(/\b(?:incense|bakhoor|candle|diffuser|linen spray|room fragrance|ambiance)\b/i.test(type))return categories.home;
 // Mixed gift sets are not all perfume; classify under the shared personal-care parent.
 if(/gift set|travel set|collection set/i.test(type))return categories.personalCare;
 if(/deodor|anti[ -]?perspirant/i.test(type))return categories.deodorant;
 if(/after\s*shave|shaving|shower|wash|soap|powder|talc|exfoliant|atomizer|refillable.*any fragrance bottle/i.test(type))return categories.personalCare;
 if(/lotion|moisturiz|body (?:cream|milk|balm|oil)|foot cream|coconut oil/i.test(type))return categories.moisturizer;
 if(/parfum|perfume|cologne|toilette|\bED[PTC]\b|fragrance|\bmist\b|body sp[ar]+y|attar|eau fraiche|vial|sample|travel spray|scent|fragrant|all over spray|roller ball/i.test(type))return categories.fragrance;
 return categories.personalCare;
}
module.exports={googleProductCategory,categories};
