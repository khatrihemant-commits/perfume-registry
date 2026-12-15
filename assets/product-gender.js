/* Catalog metadata normalization only; never infer from names or scent notes. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.ProductGender=factory();})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const aliases={men:'Men',man:'Men',male:'Men',mens:'Men',hombre:'Men',hombres:'Men',women:'Women',woman:'Women',female:'Women',womens:'Women',mujer:'Women',mujeres:'Women',unisex:'Unisex'};
 const clean=value=>String(value??'').normalize('NFKC').trim().toLowerCase();
 function normalize(product){const p=product||{},raw=clean(p.gender),gender=aliases[raw]||null,category={mens:'Men',womens:'Women',unisex:'Unisex'}[clean(p.category)]||null;
  // The explicit unisex category repairs the legacy binary supplier mapping.
  if(category==='Unisex')return 'Unisex';
  if(raw&&!gender)return null;
  if(gender&&category&&gender!==category)return null;
  return gender||category;
 }
 function label(product,es=false){const value=normalize(product);return (es?{Men:'Hombre',Women:'Mujer',Unisex:'Unisex'}:{Men:'Men',Women:'Women',Unisex:'Unisex'})[value]||(es?'No indicado':'Not specified');}
 function text(product,es=false){return(es?'Género: ':'Gender: ')+label(product,es);}
 function item(line,product,es=false){const source=product||{},value=normalize(source),display=text(source,es),strip=s=>String(s||'').replace(/(?:\s*·\s*)?(?:Gender|Género):[^·]*(?=·|$)/gi,'').trim();return {...line,gender:value,genderLabel:label(source,es),type:source.type||line.type||'',variant:[strip(line.variant),display].filter(Boolean).join(' · '),displayName:[strip(line.displayName||line.name),display].filter(Boolean).join(' · ')};}
 return Object.freeze({normalize,label,text,item});
});
