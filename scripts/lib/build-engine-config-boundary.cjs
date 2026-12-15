'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),p=require('../data/build-engine-config-boundary.json'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function historicalSource(file,source){if(file!=='wrangler.jsonc')return source;source=source.toString();if(sha(source)===p.beforeSHA256)return source;assert.equal(sha(source),p.afterSHA256,'Unreviewed build command configuration');assert.equal(source.split(p.after).length,2);source=source.replace(p.after,p.before);assert.equal(sha(source),p.beforeSHA256);return source;}
module.exports={historicalSource};
