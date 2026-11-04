/* Translate only known descriptive terms in a product's separately supplied type.
   The brand, fragrance name, numbers and units are never machine-translated. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.SpanishProductTitle=factory();})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const terms=[[/\bBody Spray\b/gi,'espray corporal'],[/\bBody Mist\b/gi,'bruma corporal'],[/\bFragrance Mist\b/gi,'bruma perfumada'],[/\bShower Gel\b/gi,'gel de ducha'],[/\bBody Lotion\b/gi,'loción corporal'],[/\bAfter Shave Balm\b/gi,'bálsamo para después del afeitado'],[/\bAfter Shave\b/gi,'loción para después del afeitado'],[/\bDeodorant Stick\b/gi,'desodorante en barra'],[/\bDeodorant Spray\b/gi,'desodorante en espray'],[/\bGift Set\b/gi,'set de regalo'],[/\bCologne Spray\b/gi,'colonia en vaporizador'],[/\bRefillable Spray\b/gi,'vaporizador recargable'],[/\bSpray\b/gi,'vaporizador'],[/\bTester\b/gi,'probador'],[/\bUnboxed\b/gi,'sin caja'],[/\bNew Packaging\b/gi,'nuevo envase']];
 function type(value){let out=String(value||'');for(const [re,replacement] of terms)out=out.replace(re,replacement);return out;}
 function title(name,productType){const n=String(name||''),t=String(productType||'').trim();if(!t||n.length<=t.length||!n.endsWith(t))return n;return n.slice(0,-t.length)+type(t);}
 return {type,title};
});
