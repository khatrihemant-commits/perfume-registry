'use strict';
// Local Worker only. No live origin, GSC, order, or search submission requests.
const fs=require('node:fs'),path=require('node:path'),{observe,assertUnchanged}=require('./lib/spanish-ranking-protection.cjs'),root=path.resolve(__dirname,'..');
async function audit(){const expected=require('./data/spanish-ranking-baseline.json'),w=require('./audit-route-rendering.cjs').createWorker();let checked=0;try{for(const p of expected.pages){assertUnchanged(p.observed,await observe(w,p.url),p.url);checked++;}}finally{await w.dispose();}return {scope:'Local rendered ranking content only; not live rank or HTTP evidence',protectedPagesChecked:checked,modifiedProtectedSpanishPages:[],passed:true};}
module.exports={audit};if(require.main===module)audit().then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e.message);process.exitCode=1;});
