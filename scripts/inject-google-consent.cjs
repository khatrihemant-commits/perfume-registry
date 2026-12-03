'use strict';
// Build output only; private/admin/untagged articles are never modified.
const fs=require('node:fs'),path=require('node:path');
const marker='data-cycle77-google-defaults';
const bootstrap='<script '+marker+'>window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};window.gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});</script><script src="/assets/google-consent.js" data-cycle77-google-bridge></script>';
function inject(html){if(html.includes(marker)||!html.includes('G-JDKC89837Y')||!/<head\b[^>]*>/i.test(html))return html;return html.replace(/<head\b[^>]*>/i,m=>m+bootstrap);}
function generate(dir='public'){let changed=0;function walk(folder){for(const e of fs.readdirSync(folder,{withFileTypes:true})){if(e.name==='_private'||e.name==='admin.html')continue;const file=path.join(folder,e.name);if(e.isDirectory())walk(file);else if(e.name.endsWith('.html')){const before=fs.readFileSync(file,'utf8'),after=inject(before);if(before!==after){fs.writeFileSync(file,after);changed++;}}}}walk(dir);return {changed};}
module.exports={inject,generate,bootstrap};if(require.main===module)console.log(JSON.stringify(generate(process.argv[2]||'public')));
