'use strict';
const fs=require('fs');const {load}=require('./generate-citation-guides.cjs');const {config}=require('./audit-guide-library.cjs');
const texts=new Set();const add=s=>{if(typeof s==='string'&&s.trim()&&/[a-zA-Z]/.test(s))texts.add(s.trim());};
const html=s=>{for(const text of String(s||'').split(/<[^>]*>/g))add(text);};
for(const g of Object.values(load())){
 for(const k of ['title','metaDescription','excerpt','productsHeading','tipsHeading','ctaHeading'])add(g[k]);
 for(const s of g.intro||[])add(s);for(const item of g.items||[])for(const k of ['name','tagline','body'])add(item[k]);
 for(const tip of g.tips||[])for(const k of ['label','text'])add(tip[k]);
 for(const f of g.faq||[])for(const k of ['q','a'])add(f[k]);for(const f of g.faqReferences||[])add(f.question);
 if(g.table){add(g.table.heading);for(const c of g.table.cols||[])add(c);for(const row of g.table.rows||[])row.forEach(add);}
 for(const s of g.sources||[])add(s.label);html(g.ctaText);html(g.content);
}
const protectedNames=[...new Set(Object.values(config().BRAND_HUBS).map(x=>x.name))];
fs.writeFileSync(process.argv[2]||'/tmp/guide-translation-input.json',JSON.stringify({texts:[...texts].sort(),protectedNames},null,2));console.log('Guide strings:',texts.size);
