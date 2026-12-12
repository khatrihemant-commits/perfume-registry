'use strict';
// Supplement TAP/JUnit with API-readable failure annotations on GitHub only.
// No retries, filtering, exit-code changes or workflow/dependency changes.
const escape=s=>String(s??'').replace(/%/g,'%25').replace(/\r/g,'%0D').replace(/\n/g,'%0A');
function annotation(data){const e=data.details?.error,cause=e?.cause;return '::error title=Regression test failure::'+escape([data.name,e?.code,e?.message,cause?.message,cause?.stack||e?.stack].filter(Boolean).join(' | ').slice(0,6000))+'\n';}
async function* reporter(source){for await(const event of source)if(event.type==='test:fail')yield annotation(event.data);}
module.exports=reporter;module.exports.annotation=annotation;
